"""
A letter to the people you love: two sheets of paper, folded once, in an
envelope of thin clear glass, closed with one dawn-coloured seal. No writing.

It stands on the water by itself, the way a bent sheet stands on its edge. The
eye is at the level of the water, so everything that touches the water lies on
one straight line: the page can stand the picture on its horizon and mirror it
there, and the two halves meet.

The morning is painted into the sheets rather than thrown on them. Each point
of paper and glass knows how much light reaches it, most at the upper left and
least at the far foot; the glass over it is real, and so are its edges.

  Blender -b --factory-startup -P art/letter.py -- <out.png> [draft|final]
"""
import math
import os
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
import world
from world import lin, ramp, smooth

out, final, _ = world.arguments()

W, H = 1.0, 1.30             # half the width, and the height
GAP, FOLD = 0.014, 0.003     # from one layer to the next, in the middle and at the folds
TIP = H * 0.40               # the lowest point of the lid
ROUND = 0.05                 # how round the tip of a flap is
SEAL, RADIUS = (0.0, TIP + 0.085), 0.120


# -------------------------------------------------------------- the form

def mesh(label, points, quads, material):
    """A smooth mesh. Sheets are given their material afterwards, with their light."""
    data = bpy.data.meshes.new(label)
    data.vertices.add(len(points))
    data.vertices.foreach_set("co", points.astype(np.float32).ravel())
    data.loops.add(quads.size)
    data.loops.foreach_set("vertex_index", quads.astype(np.int32).ravel())
    data.polygons.add(len(quads))
    data.polygons.foreach_set("loop_start", np.arange(0, quads.size, 4, dtype=np.int32))
    data.update()
    data.shade_smooth()
    if material:
        data.materials.append(material)
    item = bpy.data.objects.new(label, data)
    bpy.context.scene.collection.objects.link(item)
    return item


def grid(label, points, material=None):
    """An open sheet through a grid of points (rows, columns, xyz)."""
    rows, columns, _ = points.shape
    index = np.arange(rows * columns).reshape(rows, columns)
    quads = np.stack([index[:-1, :-1], index[:-1, 1:], index[1:, 1:], index[1:, :-1]], -1).reshape(-1, 4)
    return mesh(label, points.reshape(-1, 3), quads, material)


def loops(label, rows, material):
    """A closed form through rows of points (rows, around, xyz)."""
    count, around, _ = rows.shape
    index = np.arange(count * around).reshape(count, around)
    near, far = index[:-1], index[1:]
    quads = np.stack([near, far, np.roll(far, -1, 1), np.roll(near, -1, 1)], -1).reshape(-1, 4)
    return mesh(label, rows.reshape(-1, 3), quads, material)


def stand(s, h):
    """Where a point of the bent sheet stands: `s` along it from the middle, `h` above the water."""
    t = np.linspace(-1.2, 1.2, 2401) * W
    turn = np.radians(20.0 + 17.0 * t / W + 4.0 * (t / W) ** 2)
    px, py = np.cumsum(np.cos(turn)) * (t[1] - t[0]), np.cumsum(np.sin(turn)) * (t[1] - t[0])
    px, py = px - np.interp(0, t, px), py - np.interp(0, t, py)
    # It leans back a little, and a little more towards the top.
    lean, turn = 0.05 * h + 0.05 * (h / H) ** 2, np.interp(s, t, turn)
    return np.stack([np.interp(s, t, px) - np.sin(turn) * lean, np.interp(s, t, py) + np.cos(turn) * lean, h], -1)


def off(s, h, d):
    """The same place, `d` nearer to us than the sheet; and the way out from it."""
    e = 1e-3
    out_ = np.cross(stand(s + e, h) - stand(s - e, h), stand(s, h + e) - stand(s, h - e))
    out_ /= np.linalg.norm(out_, axis=-1, keepdims=True)
    return stand(s, h) + out_ * np.asarray(d)[..., None], out_


def spread(v):
    """How wide a flap is at `v`, from its rounded tip (0) to its fold (1), with sides that bow out a little."""
    straight = np.sqrt((v + ROUND) ** 2 - ROUND**2) / math.sqrt((1 + ROUND) ** 2 - ROUND**2)
    return straight * (1 + 0.05 * np.sin(math.pi * v))


def risen(layer, distance, over):
    """How far a sheet stands off the back, `distance` in from its fold: `layer` sheets' worth once it is `over` past it."""
    return layer * (FOLD + (GAP - FOLD) * smooth(0, over, distance))


def flap(tip, middle, half, layer, lift=0.0):
    """
    A folded flap from its tip back to its fold, which runs `half` either way of
    `middle`. Seen from the front, `half` is a quarter turn to the right of the
    way from the tip to the fold, so that the face of the glass is towards us.
    """
    count = 420 if final else 240
    v, u = np.linspace(0, 1, count) ** 1.6, np.linspace(-1, 1, count)
    tip, middle, half = (np.array(p, float) for p in (tip, middle, half))
    place = tip + v[:, None, None] * (middle - tip) + u[None, :, None] * spread(v)[:, None, None] * half
    s, h = place[..., 0], place[..., 1]
    from_fold = (1 - v)[:, None] * np.linalg.norm(middle - tip)
    from_edge = (1 - np.abs(u))[None, :] * (spread(v) * np.linalg.norm(half))[:, None]
    # In the corners the flaps close up like a fan, and each must stay clear of the one below it.
    d = risen(layer, from_fold, 0.21 * np.linalg.norm(middle - tip) / np.linalg.norm(half))
    # The free edge of the lid lifts a hair between its corners and the seal.
    d = d + lift * smooth(0.25, 0.0, from_edge) * smooth(0, 0.5, from_fold) * smooth(0.0, 0.35, v)[:, None]
    return s, h, d, from_edge, from_fold[:, 0]


def page(inset, corner, layer, shift=(0.0, 0.0), turn=0.0):
    """A flat sheet with rounded corners. Inside the envelope it always lies behind the flaps."""
    rows, columns = (520, 760) if final else (300, 420)
    w, tall = W - inset, H / 2 - inset
    y = tall * np.sin(np.linspace(-math.pi / 2, math.pi / 2, rows))
    past = np.maximum(np.abs(y) - (tall - corner), 0)
    x = (w - corner + np.sqrt(np.maximum(corner**2 - past**2, 0)))[:, None] * np.linspace(-1, 1, columns)
    y = np.repeat(y[:, None], columns, 1)
    a = math.radians(turn)
    s, h = x * math.cos(a) - y * math.sin(a) + shift[0], H / 2 + x * math.sin(a) + y * math.cos(a) + shift[1]
    from_side = np.minimum(np.minimum(W - np.abs(s), h), H - h)
    return s, h, risen(layer, from_side, 0.32)


def rod(label, points, outward, radius, material, closed=False):
    """A fine rounded edge of glass laid along `points`. `radius` is one number, or one for each point."""
    radius = np.broadcast_to(radius, len(points))
    keep = np.concatenate([[True], np.linalg.norm(np.diff(points, axis=0), axis=1) > 1e-5])
    points, outward, radius = points[keep], outward[keep], radius[keep]
    if closed:
        points, outward, radius = (np.concatenate([part, part[:1]]) for part in (points, outward, radius))
    along = np.gradient(points, axis=0)
    if closed:
        along[0] = along[-1] = points[1] - points[-2]
    along /= np.linalg.norm(along, axis=1)[:, None]
    side = np.cross(along, outward)
    side /= np.linalg.norm(side, axis=1)[:, None]
    up = np.cross(side, along)
    angle = np.linspace(0, -2 * math.pi, 24, endpoint=False)[None, :, None]
    return loops(label, points[:, None] + radius[:, None, None] * (np.cos(angle) * up[:, None] + np.sin(angle) * side[:, None]), material)


def border(corner):
    """The outer edge of the envelope as a closed path, in even steps so that its corners are round."""
    quarter, parts = np.linspace(0, math.pi / 2, 60), []
    for x, y, start in ((W - corner, H - corner, 0), (corner - W, H - corner, 1), (corner - W, corner, 2), (W - corner, corner, 3)):
        a = quarter + start * math.pi / 2
        parts.append(np.stack([x + corner * np.cos(a), y + corner * np.sin(a)], -1))
    path = np.vstack(parts + [parts[0][:1]])
    length = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])
    at = np.linspace(0, length[-1], 2400, endpoint=False)
    return np.interp(at, length, path[:, 0]), np.interp(at, length, path[:, 1])


# ------------------------------------------------------- the light in it

def lit(s, h):
    """How much of the morning reaches this place."""
    away = np.hypot((s + 0.45) / 1.55, (h - 1.10) / 1.25)
    return np.exp(-(away**2) * 1.4)


def shade(amount):
    """From the white of paper in the light to the blue of still water."""
    return ramp(np.clip(amount, 0, 1), [(0.0, "#5fb1e2"), (0.18, "#98cff0"), (0.42, "#cfe8f8"), (0.70, "#eef7fd"), (1.0, "white")])


def lay(color, cover, over, amount):
    """Lay the colour `over` on a milky layer; where it lies, the layer hides more of what is behind."""
    amount = np.asarray(amount)[..., None]
    whole = cover[..., None] * (1 - amount) + amount
    return (color * cover[..., None] * (1 - amount) + lin(over) * amount) / np.maximum(whole, 1e-6), whole[..., 0]


def beneath(spec, s, h, strength, soft):
    """The soft shadow of a flap on what lies below its edge, a little stronger away from the light."""
    tip, middle, half = (np.array(p, float) for p in spec)
    back, wide = middle - tip, np.linalg.norm(half)
    long = np.linalg.norm(back)
    x, y = s - tip[0], h - tip[1]
    v, u = (x * back[0] + y * back[1]) / long**2, np.abs(x * half[0] + y * half[1]) / wide
    past = (u - spread(np.clip(v, 0, 1)) * wide) * math.cos(math.atan(wide / long)) + np.maximum(-v, 0) * long * 0.7
    return strength * np.exp(-np.maximum(past, 0) / soft) * smooth(-0.004, 0.004, past) * (0.75 + 0.25 * smooth(-0.2, 0.2, s))


def painted(item, color, cover, tint="white", gloss=0.75):
    """
    Milky glass with its light already in it: `color` where the milk is and
    `cover` for how milky, and between the milk clear glass that tints what
    lies behind. Its polish goes over both.
    """
    paint = np.ones((len(item.data.vertices), 4), dtype=np.float32)
    paint[:, :3], paint[:, 3] = color.reshape(-1, 3), cover.reshape(-1)
    item.data.attributes.new("paint", "FLOAT_COLOR", "POINT").data.foreach_set("color", paint.ravel())
    material, nodes, links, shader, output = world._principled(item.name)
    nodes.remove(shader)
    source = nodes.new("ShaderNodeAttribute")
    source.attribute_name = "paint"
    through = nodes.new("ShaderNodeBsdfTransparent")
    through.inputs["Color"].default_value = (*lin(tint), 1)
    glow = nodes.new("ShaderNodeEmission")
    links.new(source.outputs["Color"], glow.inputs["Color"])
    body = nodes.new("ShaderNodeMixShader")
    links.new(source.outputs["Alpha"], body.inputs[0])
    links.new(through.outputs[0], body.inputs[1])
    links.new(glow.outputs[0], body.inputs[2])
    if gloss > 0:
        polish = nodes.new("ShaderNodeBsdfGlossy")
        polish.inputs["Color"].default_value = (1, 1, 1, 1)
        polish.inputs["Roughness"].default_value = 0.10
        fresnel = nodes.new("ShaderNodeFresnel")
        fresnel.inputs["IOR"].default_value = 1 + 0.5 * gloss
        whole = nodes.new("ShaderNodeMixShader")
        links.new(fresnel.outputs[0], whole.inputs[0])
        links.new(body.outputs[0], whole.inputs[1])
        links.new(polish.outputs[0], whole.inputs[2])
        body = whole
    links.new(body.outputs[0], output.inputs["Surface"])
    item.data.materials.append(material)


def wax():
    """The seal: the one dawn-coloured thing here, lit from within, with a quiet polish on its face."""
    material, nodes, links, shader, output = world._principled("wax")
    nodes.remove(shader)
    facing = nodes.new("ShaderNodeLayerWeight")
    facing.inputs["Blend"].default_value = 0.42

    def tones(stops):
        node = nodes.new("ShaderNodeValToRGB")
        while len(node.color_ramp.elements) < len(stops):
            node.color_ramp.elements.new(0.5)
        for element, (at, color) in zip(node.color_ramp.elements, stops):
            element.position, element.color = at, (*lin(color), 1)
        links.new(facing.outputs["Facing"], node.inputs["Fac"])
        return node.outputs["Color"]

    glow = nodes.new("ShaderNodeEmission")
    links.new(tones([(0.0, "#fff0cc"), (0.42, "sunrise"), (0.95, "#f6ae58")]), glow.inputs["Color"])
    polish = nodes.new("ShaderNodeBsdfGlossy")
    polish.inputs["Color"].default_value = (*lin("#fff6ec"), 1)
    polish.inputs["Roughness"].default_value = 0.12
    # Its rim would mirror the water beside it as a cold line, so the polish ends before the rim.
    amount = nodes.new("ShaderNodeMix")
    amount.data_type = "FLOAT"
    links.new(tones([(0.0, "white"), (0.55, "white"), (0.80, "#000000")]), amount.inputs["Factor"])
    amount.inputs["A"].default_value, amount.inputs["B"].default_value = 0.0, 0.11
    mix = nodes.new("ShaderNodeMixShader")
    links.new(amount.outputs["Result"], mix.inputs[0])
    links.new(glow.outputs[0], mix.inputs[1])
    links.new(polish.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], output.inputs["Surface"])
    return material


# -------------------------------------------------------------- the world

def light():
    """Pale behind and deeper at the sides, for the edges of the glass; and two tall windows behind us, for its sheen."""
    x, y, z = world._directions()
    color = ramp(z, [(-1.0, "sky"), (-0.4, "#a9d5ef"), (-0.05, "haze"), (0.06, "white"), (0.4, "mist"), (0.75, "sky"), (1.0, "zenith")])
    away = np.degrees(np.arccos(np.clip(y, -1, 1)))
    around = smooth(10.0, 60.0, away)[..., None] * 0.95
    edge = ramp(away, [(14, "sky"), (30, "zenith"), (46, "#5aaede"), (66, "#2f88bf"), (100, "#6fbce8"), (140, "haze")])
    color = color * (1 - around) + edge * around
    color = color + world._softbox(x, y, z, 150, 15, -0.45, 0.86, 5.0, 0.09)
    color = color + world._softbox(x, y, z, -128, 8, -0.1, 0.75, 3.0)
    world._use_world(color.astype(np.float32))


# --------------------------------------------------------------- the piece

SIDES = [((side * 0.05, H * 0.48), (side * (W - 0.004), H / 2), (0, side * (0.02 - H / 2))) for side in (-1, 1)]
FOOT = ((0, H * 0.56), (0, 0.004), (0.02 - W, 0))
LID = ((0, TIP), (0, H - 0.004), (W - 0.02, 0))


def shaded(color, cover, s, h, above):
    """The shadows of the flaps that lie above this layer."""
    for spec in above:
        strength, soft = (0.46, 0.045) if spec is LID else (0.30, 0.028)
        color, cover = lay(color, cover, "#45a9d6", beneath(spec, s, h, strength, soft))
    return color, cover


def leaf(label, spec, layer, milk, edge, above=(), lift=0.0):
    """A flap of the envelope with its light and its polished edge. `above` are the flaps folded over it."""
    s, h, d, from_edge, from_fold = flap(*spec, layer, lift)
    points, outward = off(s, h, d)
    color, cover = shaded(shade(lit(s, h) - 0.12), milk + 0 * s, s, h, above)
    # The seal is lit from within, and the glass beside it takes a little of that.
    near = np.maximum(np.hypot(s - SEAL[0], h - SEAL[1]) - RADIUS * 0.9, 0)
    color, cover = lay(color, cover, "dawn", np.exp(-near / 0.07) * 0.28)
    # Light runs along inside a sheet of glass and comes out at its edge.
    color, cover = lay(color, cover, "white", np.exp(-from_edge / 0.018) * 0.75)
    painted(grid(label, points), color, cover, tint="#eaf5fc")
    # Its rounded edge thins out into the corners, where the folds meet.
    fine = 0.0070 * smooth(0.0, 0.30, from_fold) + 0.0004
    around = lambda part: np.concatenate([part[::-1, 0], part[1:, -1]])
    rod(label + " edge", around(points), around(outward), np.concatenate([fine[::-1], fine[1:]]), edge)


def sheet_of_paper(label, inset, layer, **place):
    s, h, d = page(inset, 0.010, layer, **place)
    # Folded once, across the middle: a line, and the turn of the paper below it.
    below = H / 2 - h
    fold = 0.10 * np.exp(-((below / 0.007) ** 2)) + 0.05 * np.exp(-np.maximum(below, 0) / 0.05) * (below > 0)
    # Its own edge holds a little light too.
    rim = np.exp(-np.minimum(np.minimum(W - inset - np.abs(s), h - inset), H - inset - h).clip(0) / 0.006)
    color, cover = shaded(shade(lit(s, h) - fold), 0.96 + 0 * s, s, h, (*SIDES, FOOT, LID))
    color, cover = lay(color, cover, "white", rim * 0.6)
    painted(grid(label, off(s, h, d)[0]), color, cover, gloss=0.0)


def seal(material):
    """Pressed with two rings, the mark a drop leaves on still water, and by hand: not quite a circle."""
    r, angle = np.linspace(0, 1, 260), np.linspace(0, 2 * math.pi, 360, endpoint=False)
    ring = lambda centre: np.exp(-(((r - centre) / 0.075) ** 2))
    height = 0.036 * np.sqrt(np.clip(1 - r**5, 0, 1)) - 0.011 * ring(0.70) - 0.011 * ring(0.38)
    wobble = 0.020 * np.sin(3 * angle + 0.6) + 0.012 * np.sin(5 * angle + 2.0)
    reach = RADIUS * r[:, None] * (1 + wobble * r[:, None] ** 2)
    s, h = SEAL[0] + reach * np.cos(angle), SEAL[1] + reach * np.sin(angle)
    loops("seal", off(s, h, GAP * 4 + height[:, None] + 0 * s)[0], material)


def letter():
    edge = world.glass("edge", tint="#4aa3d8", density=2.0, ior=1.45)
    s, h, d = page(0.0, 0.05, 0.0)
    painted(grid("back", off(s, h, d)[0]), shade(lit(s, h) * 0.8 - 0.26), 0.68 + 0 * s, tint="#e3f2fb")
    sheet_of_paper("page behind", 0.088, 0.4, shift=(0.010, 0.006), turn=-0.5)
    sheet_of_paper("page", 0.098, 0.9)
    for spec in SIDES:
        leaf("side", spec, 2, 0.16, edge, above=(FOOT, LID))
    leaf("foot", FOOT, 3, 0.16, edge, above=(LID,))
    leaf("lid", LID, 4, 0.22, edge, lift=0.014)
    s, h = border(0.05)
    points, outward = off(s, h, 0 * s)
    rod("border", points, outward, 0.015, edge, closed=True)
    seal(wax())


# ----------------------------------------------------------------- scene

width = 1690 if final else 780
scene = world.start(width, round(width * 9 / 13), samples=320 if final else 48)
scene.cycles.max_bounces = scene.cycles.transmission_bounces = 24
scene.cycles.transparent_max_bounces = 24
light()
letter()
# The eye rests on the water, looking straight ahead; the lens is shifted up to the letter rather than tilted.
camera = world.camera((0, -5.6, 0), (0, 0, 0), lens=99.0)
camera.data.shift_x, camera.data.shift_y = -0.0553, 0.335
world.render(out)
