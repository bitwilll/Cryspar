"""
The three memberships: three glass objects by one maker, each on its own thin
disc of still water, with one small dawn light in it.

  horizon    a half dome with the sun on its horizon: one person, one region
  meridian   a globe with fine meridians and a bead on one of them: a traveller
  continuum  one unbroken loop that turns through itself, with a bead resting
             in it: a family

Same camera, same light, same water and same frame, so they stand side by side.

  Blender -b --factory-startup -P art/tiers.py -- <out.png> [draft|final] <name>
"""
import math
import os
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
import world

out, final, rest = world.arguments()
name = rest[0]

RADIUS, EDGE = 1.3, 0.04       # the disc of water, and its rounded rim
RISE = math.radians(10.0)      # how far above the water the eye is


# -------------------------------------------------------------- the forms

def surface(label, rows, material):
    """A smooth surface through rows of points (rows, around, xyz), closed the short way round."""
    count, around, _ = rows.shape
    index = np.arange(count * around).reshape(count, around)
    near, far = index[:-1], index[1:]
    quads = np.stack([near, np.roll(near, -1, 1), np.roll(far, -1, 1), far], -1).reshape(-1, 4)
    return mesh(label, rows.reshape(-1, 3), quads, material)


def mesh(label, points, quads, material):
    data = bpy.data.meshes.new(label)
    data.vertices.add(len(points))
    data.vertices.foreach_set("co", points.astype(np.float32).ravel())
    data.loops.add(quads.size)
    data.loops.foreach_set("vertex_index", quads.astype(np.int32).ravel())
    data.polygons.add(len(quads))
    data.polygons.foreach_set("loop_start", np.arange(0, quads.size, 4, dtype=np.int32))
    data.update()
    data.shade_smooth()
    data.materials.append(material)
    item = bpy.data.objects.new(label, data)
    bpy.context.scene.collection.objects.link(item)
    return item


def turned(profile, segments=640):
    """Points of a form turned on a lathe. The profile runs (radius, height), up the outside."""
    profile = np.array(profile, dtype=float)
    angle = np.linspace(0, 2 * math.pi, segments, endpoint=False)
    radius, height = profile[:, 0, None], profile[:, 1, None]
    return np.stack([radius * np.cos(angle), radius * np.sin(angle), np.repeat(height, segments, 1)], -1)


def arc(radius, start, stop, count):
    """A run of profile points along a circle about the axis, angles in degrees above the horizon."""
    angle = np.radians(np.linspace(start, stop, count))
    return [(max(radius * math.cos(a), 1e-5), radius * math.sin(a)) for a in angle]


def thread(label, points, outward, radius, material, closed=False):
    """
    A fine wire laid along `points`; `outward` is the direction away from the
    glass at each. `radius` is one number, or one for each point.
    """
    points, outward = np.asarray(points, float), np.asarray(outward, float)
    radius = np.broadcast_to(radius, len(points) + closed)[:, None, None]
    if closed:
        points, outward = np.vstack([points, points[:1]]), np.vstack([outward, outward[:1]])
    along = np.gradient(points, axis=0)
    if closed:
        along[0] = along[-1] = points[1] - points[-2]
    along /= np.linalg.norm(along, axis=1)[:, None]
    side = np.cross(along, outward)
    side /= np.linalg.norm(side, axis=1)[:, None]
    up = np.cross(side, along)
    angle = np.linspace(0, 2 * math.pi, 12, endpoint=False)[None, :, None]
    return surface(label, points[:, None] + radius * (np.cos(angle) * up[:, None] + np.sin(angle) * side[:, None]), material)


# ---------------------------------------------------------------- light

def light():
    """
    First light, with the tall lights moved to the sides: on round forms the
    world's own pair lands in the middle of the glass and veils it.
    """
    world.dawn(sun_strength=5.0, edge=0.95, boxes=False)
    image = bpy.data.images["light"]
    width, height = image.size
    pixels = np.empty(width * height * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    pixels = pixels.reshape(height, width, 4)[..., :3].copy()
    x, y, z = world._directions(width, height)
    # The one warm light is inside each piece, so the sun outside is made plain white.
    azimuth = math.radians(-24.0)
    beside = np.degrees(np.arccos(np.clip(x * math.sin(azimuth) + y * math.cos(azimuth), -1, 1)))
    plain = np.exp(-((beside / 32.0) ** 2))[..., None]
    bright = (pixels @ np.array([0.2126, 0.7152, 0.0722]))[..., None] * np.array([0.93, 1.01, 1.08])
    pixels = pixels * (1 - plain) + bright * plain
    # Deep water brought in close on both sides, as a photographer sets flags
    # beside glass: it is what draws the edge.
    front = y / np.maximum(np.sqrt(x * x + y * y), 1e-6)
    flag = world.smooth(0.88, 0.45, front) * world.smooth(-0.5, 0.1, front) * (1 - world.smooth(0.35, 0.8, np.abs(z)))
    flag = np.maximum(flag * 0.35, 0.55 * world.smooth(-0.45, -0.92, z))[..., None]
    pixels = pixels * (1 - flag) + world.lin("tide") * flag
    # Straight behind the glass lies a small sky of its own, deeper at the top
    # of the piece and pale at its foot. Clear walls show it as it is.
    above = np.degrees(np.arcsin(np.clip(z * math.cos(RISE) + y * math.sin(RISE), -1, 1)))
    away = np.degrees(np.arccos(np.clip(y * math.cos(RISE) - z * math.sin(RISE), -1, 1)))
    foot, top = -3.9, {"horizon": 2.4, "meridian": 5.6, "continuum": 6.0}[name]
    small = world.ramp((above - foot) / (top - foot), [(-0.6, "sky"), (0.0, "mist"), (0.35, "haze"), (0.7, "#a4d6f3"), (1.0, "#62b4e4"), (1.8, "#3f97cb")])
    near = world.smooth(24.0, 10.0, away)[..., None]
    pixels = pixels * (1 - near) + small * near
    # And the piece of sky the still water mirrors to us: paler far off, bluer at our feet.
    lift = np.degrees(np.arcsin(np.clip(z, -1, 1)))
    mirrored = np.degrees(np.arccos(np.clip(y * math.cos(RISE) + z * math.sin(RISE), -1, 1)))
    calm = world.ramp(lift, [(12.0, "#e9f5fc"), (13.6, "#c8e7f8"), (15.8, "#93cdef")])
    near = world.smooth(17.0, 9.0, mirrored)[..., None]
    pixels = pixels * (1 - near) + calm * near
    pixels += world._softbox(x, y, z, -112.0, 16, 0.12, 0.86, 4.5)
    pixels += world._softbox(x, y, z, 100.0, 5, 0.0, 0.75, 3.0)
    world._use_world(pixels)


# ------------------------------------------------------------- materials

def tones(nodes, links, value, stops):
    """A colour ramp over `value`. A stop may also be a plain number, for how much of something."""
    node = nodes.new("ShaderNodeValToRGB")
    while len(node.color_ramp.elements) < len(stops):
        node.color_ramp.elements.new(0.5)
    for element, (at, tone) in zip(node.color_ramp.elements, stops):
        element.position = at
        element.color = (tone, tone, tone, 1) if isinstance(tone, float) else (*world.lin(tone), 1)
    links.new(value, node.inputs["Fac"])
    return node.outputs["Color"]


def blend(nodes, links, amount, first, second):
    """`first` where the amount is nothing, `second` where it is one."""
    mix = nodes.new("ShaderNodeMixShader")
    if isinstance(amount, float):
        mix.inputs[0].default_value = amount
    else:
        links.new(amount, mix.inputs[0])
    links.new(first, mix.inputs[1])
    links.new(second, mix.inputs[2])
    return mix.outputs[0]


def mirror(nodes, links, least, ior):
    """A polished surface and how much it mirrors: `least` straight on, and all of it at a low angle."""
    polish = nodes.new("ShaderNodeBsdfGlossy")
    polish.inputs["Roughness"].default_value = 0.0
    polish.inputs["Color"].default_value = (1, 1, 1, 1)
    fresnel = nodes.new("ShaderNodeFresnel")
    fresnel.inputs["IOR"].default_value = ior
    amount = nodes.new("ShaderNodeMapRange")
    amount.inputs["To Min"].default_value = least
    links.new(fresnel.outputs[0], amount.inputs["Value"])
    return polish.outputs[0], amount.outputs["Result"]


def glow(nodes, color, strength=1.0):
    lit = nodes.new("ShaderNodeEmission")
    lit.inputs["Color"].default_value = (*world.lin(color), 1)
    lit.inputs["Strength"].default_value = strength
    return lit.outputs[0]


def pearl(reflected):
    """
    The one dawn-coloured thing in each piece: lit from within, paler at the
    heart. `reflected` is how much of it shows in the water and the glass.
    """
    material, nodes, links, shader, output = world._principled("pearl")
    nodes.remove(shader)
    facing = nodes.new("ShaderNodeLayerWeight")
    facing.inputs["Blend"].default_value = 0.35
    lit = nodes.new("ShaderNodeEmission")
    links.new(tones(nodes, links, facing.outputs["Facing"], [(0.0, "#fff6e2"), (0.3, "dawn"), (0.85, "sunrise")]), lit.inputs["Color"])
    polish, amount = mirror(nodes, links, 0.0, 1.5)
    whole = blend(nodes, links, amount, lit.outputs[0], polish)
    # In a reflection it is fainter than itself, and its far side is not seen at all.
    ray, place = nodes.new("ShaderNodeLightPath"), nodes.new("ShaderNodeNewGeometry")
    faint = nodes.new("ShaderNodeMath")
    faint.operation = "MULTIPLY"
    faint.inputs[1].default_value = 1 - reflected
    links.new(ray.outputs["Is Reflection Ray"], faint.inputs[0])
    hidden = nodes.new("ShaderNodeMath")
    hidden.operation = "MAXIMUM"
    links.new(faint.outputs[0], hidden.inputs[0])
    links.new(place.outputs["Backfacing"], hidden.inputs[1])
    links.new(blend(nodes, links, hidden.outputs[0], whole, nodes.new("ShaderNodeBsdfTransparent").outputs[0]), output.inputs["Surface"])
    return material


def platinum():
    """
    The fine wire the maker sets in the glass. It pales as it passes behind,
    so the near lines lead and the far ones only answer them.
    """
    material, nodes, links, shader, output = world._principled("platinum")
    shader.inputs["Base Color"].default_value = (*world.lin("#5f9cc4"), 1)
    shader.inputs["Metallic"].default_value = 1.0
    shader.inputs["Roughness"].default_value = 0.22
    place = nodes.new("ShaderNodeSeparateXYZ")
    links.new(nodes.new("ShaderNodeNewGeometry").outputs["Position"], place.inputs[0])
    behind = nodes.new("ShaderNodeMapRange")
    behind.interpolation_type = "SMOOTHSTEP"
    behind.inputs["From Min"].default_value, behind.inputs["From Max"].default_value = -0.25, 0.35
    behind.inputs["To Max"].default_value = 0.8
    links.new(place.outputs["Y"], behind.inputs["Value"])
    links.new(blend(nodes, links, behind.outputs["Result"], shader.outputs[0], glow(nodes, "#c9e4f5")), output.inputs["Surface"])
    return material


# ----------------------------------------------------------------- water

def water(rings, stands=0.0):
    """
    A thin disc of still water: a mirror at this low angle, over a pale body
    that is half clear, so it takes on the page it stands on. `rings` are the
    quiet ripples, (radius, height, width). Within `stands` there is glass,
    and the surface stops.
    """
    material, nodes, links, shader, output = world._principled("film")
    nodes.remove(shader)
    pale = nodes.new("ShaderNodeBsdfDiffuse")
    pale.inputs["Color"].default_value = (*world.lin("#e8f4fc"), 1)
    body = blend(nodes, links, 0.6, pale.outputs[0], glow(nodes, "haze"))
    body = blend(nodes, links, 0.5, nodes.new("ShaderNodeBsdfTransparent").outputs[0], body)
    polish, amount = mirror(nodes, links, 0.8, 1.38)
    links.new(blend(nodes, links, amount, body, polish), output.inputs["Surface"])

    radius = np.linspace(RADIUS - EDGE, max(stands, 1e-4), int((RADIUS - EDGE - stands) * 700))
    level = np.zeros_like(radius)
    for centre, height, width in rings:
        x = (radius - centre) / width
        level += height * np.cos(2 * math.pi * x) * np.exp(-((x / np.where(x < 0, 0.75, 2.0)) ** 2))
    surface("film", turned(np.stack([radius, level], -1)), material)
    # The rim has a real thickness, a rounded edge that bends the light into one fine line.
    a = np.linspace(0, 2 * math.pi, 640, endpoint=False)[:, None]
    b = np.linspace(0, 2 * math.pi, 48, endpoint=False)[None, :]
    out_ = RADIUS - EDGE + EDGE * np.cos(b)
    ring = np.stack([out_ * np.cos(a), out_ * np.sin(a), 0 * a + 0.024 * (np.sin(b) - 1)], -1)
    surface("rim", np.concatenate([ring, ring[:1]])[::-1], world.glass("rim", tint="#5fb0de", density=0.5, ior=1.33))


# --------------------------------------------------------------- horizon

def morning(room):
    """
    First light on the far wall of the dome: the sun, a flat disc as the eye
    sees it, cut by the line of the small sea, and the halo it gives the air.
    """
    core, reach = 0.21, 0.78  # the sun's own radius, and its halo's
    turn, climb = np.linspace(0, math.pi, 260)[None, :], np.linspace(0, math.pi / 2, 160)[:, None]
    points = room * np.stack([np.cos(climb) * np.cos(turn), np.cos(climb) * np.sin(turn), np.sin(climb) + 0 * turn], -1)
    index = np.arange(points.shape[0] * points.shape[1]).reshape(points.shape[:2])
    quads = np.stack([index[:-1, :-1], index[1:, :-1], index[1:, 1:], index[:-1, 1:]], -1).reshape(-1, 4)
    material, nodes, links, shader, output = world._principled("morning")
    nodes.remove(shader)
    # Measured as we see it, across and up the picture, so the disc is round to us.
    place = nodes.new("ShaderNodeNewGeometry").outputs["Position"]
    up = nodes.new("ShaderNodeVectorMath")
    up.operation = "DOT_PRODUCT"
    up.inputs[1].default_value = (0, math.sin(RISE), math.cos(RISE))
    links.new(place, up.inputs[0])
    across = nodes.new("ShaderNodeSeparateXYZ")
    links.new(place, across.inputs[0])
    seen = nodes.new("ShaderNodeCombineXYZ")
    links.new(across.outputs["X"], seen.inputs["X"])
    links.new(up.outputs["Value"], seen.inputs["Y"])
    centre = nodes.new("ShaderNodeVectorMath")
    centre.operation = "DISTANCE"
    centre.inputs[1].default_value = (0, room * math.sin(RISE), 0)
    links.new(seen.outputs["Vector"], centre.inputs[0])
    far = nodes.new("ShaderNodeMapRange")
    far.inputs["From Max"].default_value = reach
    links.new(centre.outputs["Value"], far.inputs["Value"])

    disc = core / reach
    lit = nodes.new("ShaderNodeEmission")
    lit.inputs["Strength"].default_value = 1.18
    links.new(tones(nodes, links, far.outputs["Result"], [(0.0, "#fff8e8"), (disc * 0.6, "#fff0cf"), (disc, "#ffe2a8"), (disc * 1.1, "#ffdd9f"), (0.5, "#ffeccb"), (0.75, "#fff8ea"), (1.0, "white")]), lit.inputs["Color"])
    fade = [(disc + (1 - disc) * t, 0.80 * (1 - t) ** 2.2) for t in (0.02, 0.12, 0.25, 0.4, 0.6, 0.8, 1.0)]
    amount = tones(nodes, links, far.outputs["Result"], [(0.0, 1.0), (disc * 0.985, 1.0)] + fade)
    links.new(blend(nodes, links, amount, nodes.new("ShaderNodeBsdfTransparent").outputs[0], lit.outputs[0]), output.inputs["Surface"])
    mesh("morning", points.reshape(-1, 3), quads, material)


def sea(radius):
    """The water inside the dome: a sea in small, deeper than the disc outside, with the first breath of wind on it."""
    count = 900
    axis = np.linspace(-radius, radius, count)
    x, y = np.meshgrid(axis, axis, indexing="xy")
    # Long low crests lying across the view, so the sun lays a path on them.
    level, rng = np.zeros_like(x), np.random.default_rng(7)
    for _ in range(26):
        length = 0.045 * 3.2 ** rng.random()
        heading = math.pi / 2 + rng.normal(0, 0.34)
        level += length * np.sin(2 * math.pi * (x * math.cos(heading) + y * math.sin(heading)) / length + rng.random() * 6.3)
    level *= 0.010 / 26 ** 0.5
    # The sun's path: where a crest leans towards the light, it holds a little of it.
    lean = np.gradient(level, axis, axis=0)
    path = np.exp(-((x / (0.13 + 0.06 * (radius - y))) ** 2)) * world.smooth(-0.95 * radius, 0.75 * radius, y)
    path *= world.smooth(-0.6, 1.6, -lean / lean.std())
    level *= world.smooth(radius, radius * 0.86, np.hypot(x, y))
    index = np.arange(count * count).reshape(count, count)
    quads = np.stack([index[:-1, :-1], index[:-1, 1:], index[1:, 1:], index[1:, :-1]], -1).reshape(-1, 4)
    quads = quads[(np.hypot(x, y) <= radius).ravel()[quads].all(axis=1)]
    material, nodes, links, shader, output = world._principled("sea")
    nodes.remove(shader)
    polish, amount = mirror(nodes, links, 0.25, 1.33)
    held = nodes.new("ShaderNodeAttribute")
    held.attribute_name = "path"
    body = blend(nodes, links, amount, glow(nodes, "#4a9fd2"), polish)
    links.new(blend(nodes, links, held.outputs["Fac"], body, glow(nodes, "#ffe9bf", 1.12)), output.inputs["Surface"])
    item = mesh("sea", np.stack([x, y, level], -1).reshape(-1, 3), quads, material)
    item.data.attributes.new("path", "FLOAT", "POINT").data.foreach_set("value", (path * 0.8).astype(np.float32).ravel())


def horizon(clear):
    radius, wall, foot = 1.12, 0.135, -0.006
    inside = radius - wall
    profile = arc(inside, 90, 0, 240) + [(inside, foot), (inside + 0.004, foot - 0.004), (radius - 0.004, foot - 0.004), (radius, foot)] + arc(radius, 0, 90, 240)
    surface("dome", turned(profile), clear)
    # One wire over the dome: the way the sun will go.
    tilt, a = math.radians(34.0), np.linspace(0, math.pi, 400)
    outward = np.stack([np.cos(a), np.sin(a) * math.sin(tilt), np.sin(a) * math.cos(tilt)], -1)
    thread("path", outward * radius, outward, 0.0045, platinum())
    morning(inside - 0.004)
    sea(inside)
    water([(radius + 0.10, 0.003, 0.10)], stands=radius)


# -------------------------------------------------------------- meridian

def meridian(clear):
    radius, wall = 0.86, 0.12
    centre = radius + 0.002
    globe = surface("globe", turned(arc(radius, -90, 90, 320)), clear)
    # Two shells in one mesh, so the space between them is glass and the heart is air.
    hollow = surface("air", turned(arc(radius - wall, -90, 90, 320)), clear)
    hollow.data.flip_normals()
    with bpy.context.temp_override(active_object=globe, object=globe, selected_objects=[globe, hollow], selected_editable_objects=[globe, hollow]):
        bpy.ops.object.join()
    globe.location[2] = centre
    axis = bpy.data.objects.new("axis", None)
    bpy.context.scene.collection.objects.link(axis)
    axis.location[2] = centre
    axis.rotation_euler = (math.radians(16.0), math.radians(22.0), 0)
    # Each line thins out as it nears a pole and ends just short of it, so they meet in a small clear star.
    wire, count, phase, pole = platinum(), 10, math.radians(28.0), 84.0
    latitude = np.radians(np.linspace(-pole, pole, 500))
    taper = 0.0050 * world.smooth(pole + 1, 60, np.abs(np.degrees(latitude))) ** 0.5
    for line in range(count):
        turn = 2 * math.pi * line / count + phase
        outward = np.stack([np.cos(latitude) * math.cos(turn), np.cos(latitude) * math.sin(turn), np.sin(latitude)], -1)
        thread("meridian", outward * radius, outward, taper, wire).parent = axis
    # The traveller, on the line nearest to us.
    turn, up, size = 2 * math.pi * 7 / count + phase, math.radians(38.0), 0.085
    bead = surface("bead", turned(arc(size, -90, 90, 80), 160), pearl(reflected=0.45))
    bead.parent = axis
    bead.location = np.array([math.cos(up) * math.cos(turn), math.cos(up) * math.sin(turn), math.sin(up)]) * (radius + size * 0.55)
    water([(0.20, 0.005, 0.13)])


# ------------------------------------------------------------- continuum

def continuum(clear):
    radius, half, thick, square = 0.73, 0.33, 0.055, 2.6  # of the loop, and of the band it is made of
    lift, facing = radius + thick + 0.003, math.radians(22.0)

    def frame(angle):
        """Outward, across and through the band at `angle` round the loop: it turns over once on the way."""
        outward = np.stack([np.sin(angle), 0 * angle, -np.cos(angle)], -1)
        axis = np.array([0, 1.0, 0])
        turn = (angle / 2 + 0.4 * np.sin(angle))[:, None]
        return outward, axis * np.cos(turn) + outward * np.sin(turn), -axis * np.sin(turn) + outward * np.cos(turn)

    outward, across, through = frame(np.linspace(0, 2 * math.pi, 1201))
    # The faces of the band look inward on purpose. Light then meets it as it
    # meets the inside of a prism: the parts that turn away from us become
    # whole mirrors of the deep water at the sides, and the turn can be read.
    s = np.linspace(0, 2 * math.pi, 160, endpoint=False)
    power = lambda v: np.sign(v) * np.abs(v) ** (2 / square)
    rows = outward[:, None] * radius + half * power(np.cos(s))[None, :, None] * across[:, None] + thick * power(np.sin(s))[None, :, None] * through[:, None]
    band = surface("band", rows, clear)
    # One wire along the edge. It goes round twice before it meets itself.
    outward, across, through = frame(np.linspace(0, 4 * math.pi, 2400, endpoint=False))
    at = 0.8
    line = thread("edge", outward * radius + across * half * at + through * thick * (1 - at**square) ** (1 / square), through, 0.0045, platinum(), closed=True)
    for item in (band, line):
        item.location[2] = lift
        item.rotation_euler[2] = facing
    size = 0.095
    bead = surface("bead", turned(arc(size, -90, 90, 80), 160), pearl(reflected=0.6))
    bead.location[2] = lift - radius + thick + size + 0.002
    water([(0.16, 0.005, 0.13)])


# ----------------------------------------------------------------- scene

size = 1260 if final else 560
scene = world.start(size, size, samples=320 if final else 48)
# Light is let run its whole way through thick glass, or its paths end in black.
scene.cycles.max_bounces = scene.cycles.transmission_bounces = 48
scene.cycles.glossy_bounces = scene.cycles.transparent_max_bounces = 32
light()
{"horizon": horizon, "meridian": meridian, "continuum": continuum}[name](world.glass("clear", tint="#5fc0de", density=0.6))
distance, aim = 11.0, 0.745
world.camera((0, -distance * math.cos(RISE), aim + distance * math.sin(RISE)), (0, 0, aim), lens=143.0)
world.render(out)
