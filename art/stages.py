"""
The procedure, told five times on one body, as its temperature falls: `stage-37` to `stage-196`.

  Blender -b --factory-startup -P art/stages.py -- <out.png> [draft|final] <stage> [key=value ...]

  37    body temperature: soft milky opal glass
  10    cooled and protected: the same opal, cooler, in clear water to the chest
  0     the cryoprotectant carried in: half clear, with the body's own vessels
  130   turned to glass, not ice: clear glass all through
  196   kept in liquid nitrogen: the clear glass figure in a tall insulated vessel

  options: h=<frame height> spp=<samples> step=<mesh grid, m> cache=<folder that keeps mesh and vessels between drafts>

The body is art/body.py, its vessels are art/vessels.py, and how glass bends and
mirrors light is art/glass.py. Here is the light, which is that of deep water,
for the dark sections of the page, and what stands around the figure.

One frame, one camera, one pose and one light, so the page can lay the five over
each other and fade from one to the next. An illustration of the principle: no
vessel, room or device here is a real one.
"""
import math
import os
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
import body
import figure
import glass
import world
from glass import paint
from world import lin, ramp, smooth

TALL, FOOT = 2.03, 0.062  # the frame shows this many meters at the figure, this many of them under the soles
WATER = 1.30  # how high the water stands, at the chest
LEAN = math.tan(math.radians(10.5))  # its surface is drawn a little tipped, so that it is seen from above


# ------------------------------------------------------------- the clear glass
# The water behind the figure, by height: the glass is as dark as the page, and
# a little clearer at the waist.
NIGHT = [(0.0, "#062539"), (0.40, "#082e47"), (0.80, "#0a344f"), (1.08, "#0f4869"), (1.34, "#0e405f"), (1.60, "#134f74"), (1.86, "#175a82")]

# The long light behind the camera's left shoulder, a soft one beside it, and a faint one across:
# where, half as wide, strength, softness, color, drawn like a brush stroke.
LIGHTS = [(-108, 6.0, 40.0, 0.25, "#dcf0fb", True), (-128, 24, 1.2, 0.95, "zenith", False), (112, 2.2, 7.0, 0.5, "zenith", True)]


def water_through(azimuth):
    """How much of the water shows through the glass: all of it in the middle, little toward the sides."""
    grey = lambda much: np.full(3, float(much))
    stops = [(-180, 0.8), (-60, 0.30), (-48, 0.35), (-34, 0.70), (-20, 0.95), (0, 1.0), (20, 0.95), (34, 0.70), (48, 0.35), (60, 0.30), (180, 0.8)]
    return glass.around(azimuth, [(at, grey(much)) for at, much in stops], 1.5)


def light_through(azimuth, z):
    """
    The light that stands around the figure, as the glass gathers it at its
    sides: a brilliant rim, and inside it a soft band of blue. On the left the
    band is drawn together into a thin line, as thick glass shows one.
    """
    dark = np.zeros(3)
    rim = [(22, dark), (34, lin("tide") * 0.06), (50, lin("tide") * 0.20), (57, lin("#58b0e4") * 0.45), (63, lin("sky") * 0.9), (70, lin("#dcf0fb") * 1.1), (180, lin("#dcf0fb") * 1.1)]
    color = glass.around(azimuth, [(-at, tint) for at, tint in reversed(rim)] + rim, 1.5)
    for at, wide, tint, much in ((-38, 6.2, "#58b0e4", 0.55), (-25, 9.0, "#2f86ba", 0.28), (34, 7.2, "#2f86ba", 0.30), (41, 2.8, "zenith", 0.60)):
        color = color + np.exp(-0.5 * ((azimuth - at) / wide) ** 2)[..., None] * lin(tint) * much
    return color * np.interp(z, [-1.0, -0.2, 0.0, 0.4, 1.0], [0.6, 0.9, 1.0, 1.25, 1.6])[..., None]


def on_the_skin(azimuth, z):
    """What every surface mirrors: dark water, and the light around the figure at its very edge."""
    color = ramp(z, [(-1.0, "trench"), (-0.3, "trench"), (0.0, "abyss"), (0.5, "tide_deep"), (1.0, "tide")]) * 0.8
    rim = np.interp(np.abs(azimuth), [0, 14, 26], [0.7, 0.6, 0.0]) * smooth(-0.7, -0.3, z) * (1 - smooth(0.3, 0.6, z))
    return color + rim[..., None] * lin("sky")


def clear(n):
    """The color of clear glass in dark water."""
    azimuth, z = glass.directions()
    water = n.vector("MULTIPLY", glass.seen(n, glass.picture("water", water_through(azimuth))), glass.tones(n, NIGHT))
    light = glass.seen(n, glass.picture("light", light_through(azimuth, z)))
    # Light that has run around inside the wall and comes out along the edge, most of it from above.
    # Where the thighs meet and in front of the shoulders there is an edge in the form, but none to be seen.
    place, up = n.add("NewGeometry"), n.add("SeparateXYZ")
    n.join(place.outputs["Normal"], up.inputs[0])
    away = n.math("SUBTRACT", 1.0, n.math("ABSOLUTE", n.vector("DOT_PRODUCT", place.outputs["Normal"], place.outputs["Incoming"])))
    edge = n.math("MULTIPLY", n.math("POWER", away, 2.4), n.ease(up.outputs["Z"], -0.4, 0.9, 0.65, 1.9))
    still = n.math("MULTIPLY", n.value("hush"), n.ease(n.value("height"), 0.52, 0.70))
    edge = n.math("MULTIPLY", edge, n.math("SUBTRACT", 1.0, still))
    light = n.vector("ADD", light, n.vector("SCALE", tuple(lin("#58b0e4")), scale=edge))
    return n.vector("ADD", water, n.vector("SCALE", light, scale=n.ease(n.value("height"), 0.03, 0.24, 0.5, 1.0)))  # the feet are quiet too


# -------------------------------------------------------------------- the opal
def lamp(name, place, size, power, color="white"):
    """A soft lamp for the opal."""
    data = bpy.data.lights.new(name, "AREA")
    data.shape = "RECTANGLE"
    data.size, data.size_y = size
    data.energy = power
    data.color = lin(color)
    item = bpy.data.objects.new(name, data)
    item.location = place
    item.rotation_euler = (world.Vector((0, 0, 1.0)) - world.Vector(place)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(item)


def calm(form, points):
    """The form the opal is lit by. In front of the hips it is that of one round trunk, without the fold above the thighs."""
    x, _, z = points.T
    hips = smooth(0.50, 0.74, z) * (1 - smooth(0.90, 1.12, z)) * (1 - smooth(0.04, 0.15, np.abs(x)))
    trunk = np.stack([2.8 * x, np.full_like(x, -1.0), 0.0 * x], 1)
    return glass.unit(form * (1.0, 1.0, 2.0)) * (1 - hips)[:, None] + glass.unit(trunk) * hips[:, None]


KEY = (-3.4, -4.4, 3.6)  # where the opal's main light stands: in front, to the left, above


def opal(n, color, reach, shade, key, plain):
    """
    Milky glass: light goes a little way in, `reach` in meters, and comes back
    out. `shade` is the color of the light in its shadows. No lamp reaches down
    into the fold above the thighs, and it would draw a dark line there, so
    over the hips the opal is given the tone it has beside the fold: its color
    times `plain`, by how squarely the calm form faces the key light.
    """
    lamp("key", KEY, (1.4, 2.6), 260.0, key)
    lamp("left", (-2.6, 2.4, 1.9), (0.7, 3.0), 120.0, "haze")
    lamp("right", (3.0, 2.0, 1.6), (0.7, 3.0), 110.0, "sky")
    around = bpy.data.worlds.new("around")
    around.use_nodes = True
    back = next(node for node in around.node_tree.nodes if node.type == "BACKGROUND")
    back.inputs["Color"].default_value, back.inputs["Strength"].default_value = paint(shade), 0.30
    bpy.context.scene.world = around
    node = n.add("BsdfPrincipled")
    n.join(color, node.inputs["Base Color"])
    for name, value in (("Subsurface Weight", 1.0), ("Subsurface Radius", (1.0, 0.94, 0.88)), ("Subsurface Scale", reach), ("Specular IOR Level", 0.0), ("Roughness", 0.6)):
        node.inputs[name].default_value = value
    faces = n.vector("DOT_PRODUCT", n.add("NewGeometry").outputs["Normal"], tuple(glass.unit(np.array(KEY) - (0, 0, 0.9))))
    tone = n.vector("SCALE", n.vector("MULTIPLY", color, tuple(lin(plain))), scale=n.math("MAXIMUM", faces, 0.66))
    return n.mix(n.math("MULTIPLY", n.value("hush"), n.ease(n.value("height"), 1.02, 1.12, 1.0, 0.0)), node.outputs[0], n.shine(tone))


# ------------------------------------------------------------------- the water
def sheet(name, rows, material, closed=False, **carried):
    """A smooth surface through a grid of points (rows, columns, xyz), closed into a round if asked."""
    tall, wide, _ = rows.shape
    index = np.arange(tall * wide).reshape(tall, wide)
    if closed:
        index = np.c_[index, index[:, :1]]
    quads = np.stack([index[:-1, :-1], index[:-1, 1:], index[1:, 1:], index[1:, :-1]], -1).reshape(-1, 4)
    return glass.solid(name, rows.reshape(-1, 3), quads, material, **{key: np.ravel(value) for key, value in carried.items()})


def veil(name, low, high, much):
    """Light on a clear ground: as much cover as there is light, and nothing else. Its color runs from `low` to `high` by what the sheet carries as `much`."""
    made, n, output = glass.material(name)
    shine = n.shine(n.blend(n.value(much), paint(low), paint(high)))
    n.join(n.mix(n.value("cover"), n.add("BsdfTransparent").outputs[0], shine), output.inputs["Surface"])
    return made


def water():
    """
    Still water at the height of the chest. The surface is drawn as the light on
    it: a sheen that fades outwards, and two rings running out from where it
    meets the body. Under it, light goes a little way down.
    """
    side = np.linspace(-0.43, 0.43, 431)
    x, y = np.meshgrid(side, side)
    level = WATER + LEAN * y
    c, s = math.cos(glass.TURN), math.sin(glass.TURN)
    away = body.field(np.stack([c * x + s * y, c * y - s * x, level], -1))
    ring = lambda at, wide: np.exp(-(((away - at) / wide) ** 2))
    light = ring(0.0, 0.006) * 0.95 + ring(0.040, 0.006) * 0.60 + ring(0.090, 0.008) * 0.42
    sheen = 0.085 + 0.10 * smooth(0.25, 0.0, away)
    cover = np.clip((light + sheen) * (1 - smooth(0.70, 1.0, np.hypot(x, y) / 0.43)) * (away > -0.004), 0, 1)
    sheet("surface", np.stack([x, y, level], -1), veil("surface", "sky", "white", "light"), cover=cover, light=np.clip(light * 1.3, 0, 1))
    # The light under the surface, behind the body.
    x, z = np.meshgrid(np.linspace(-0.43, 0.43, 141), np.linspace(-0.75, 0.0, 151))
    cover = (0.30 * np.exp(z / 0.17) + 0.06 * np.exp(z / 0.45)) * (1 - smooth(0.35, 1.0, np.abs(x) / 0.43)) * (1 - smooth(-0.55, -0.75, z))
    sheet("light in the water", np.stack([x, 0 * x + 0.13, WATER + LEAN * 0.13 + z], -1), veil("light in the water", "sky", "#5fa8d2", "deep"), cover=cover, deep=smooth(0.0, -0.35, z))


# ----------------------------------------------------------------- the vessels
def threads(at, width, lines, material, sides=8):
    """Round threads along the lines, each as wide as the vessel is there, closing to a point at its end."""
    order, sizes = np.concatenate(lines), np.array([len(line) for line in lines])
    first = np.r_[0, np.cumsum(sizes)[:-1]]
    last = first + sizes - 1
    p, r = at[order], width[order].copy()
    r[last] *= 0.35
    before, after = np.maximum(np.arange(len(p)) - 1, 0), np.minimum(np.arange(len(p)) + 1, len(p) - 1)
    before[first], after[last] = first, last
    along = glass.unit(p[after] - p[before])
    # Most vessels run up, down or across, so depth is a safe side to measure from.
    aside = np.where((np.abs(along[:, 1]) > 0.9)[:, None], (1.0, 0.0, 0.0), (0.0, 1.0, 0.0))
    one = glass.unit(np.cross(along, aside))
    two = np.cross(one, along)
    turn = np.linspace(0, 2 * math.pi, sides, endpoint=False)[None, :, None]
    ring = p[:, None] + r[:, None, None] * (np.cos(turn) * one[:, None] + np.sin(turn) * two[:, None])
    index = np.arange(len(p) * sides).reshape(-1, sides)
    near, far = (index[np.delete(np.arange(len(p)), last) + step] for step in (0, 1))
    quads = np.stack([near, np.roll(near, -1, 1), np.roll(far, -1, 1), far], -1).reshape(-1, 4)
    return glass.solid("vessels", ring.reshape(-1, 3), quads, material, width=np.repeat(r, sides))


def filigree():
    """
    The vessels as white threads set in the glass, the way Venetian glass holds
    them: lit from the upper left, white where they are great and near, paler
    and bluer where they are fine or lie deep.
    """
    made, n, output = glass.material("filigree")
    place = n.add("SeparateXYZ")
    n.join(n.add("TexCoord").outputs["Object"], place.inputs[0])
    lit = n.vector("DOT_PRODUCT", n.add("NewGeometry").outputs["Normal"], tuple(glass.unit(np.array([-0.55, -0.62, 0.56]))))
    color = n.blend(n.ease(lit, -0.7, 0.75), paint("#6fb0d9"), paint("white"))
    color = n.blend(n.ease(n.value("width"), 0.0004, 0.0030, 0.65, 0.0), color, paint("#b9def4"))
    n.join(n.shine(color, n.ease(place.outputs["Y"], -0.09, 0.08, 0.95, 0.38)), output.inputs["Surface"])
    return made


def tree(folder):
    """The vessels of this body, grown by vessels.py. That takes a while, so with a folder they are kept there."""
    kept = os.path.join(folder, "vessels.npz") if folder else ""
    if kept and os.path.exists(kept):
        grown = np.load(kept)
        return grown["at"], grown["width"], np.split(grown["order"], np.cumsum(grown["sizes"])[:-1])
    import vessels
    at, width, lines = vessels.grow(np.asarray(body.build(0.004)[0], float))
    if kept:
        np.savez(kept, at=at, width=width, order=np.concatenate(lines), sizes=[len(line) for line in lines])
    return at, width, lines


# ------------------------------------------------------------------ the vessel
INNER, OUTER, FLOOR, RIM, LEVEL = 0.315, 0.348, -0.004, 1.858, 1.826
MIST = 4.5  # how thick the mist lies at its foot


def strip(azimuth, z, centre, width, low, high, strength, color, soft):
    """A tall light. `centre` and `width` in degrees around the vessel: 0 is behind it, + to the right."""
    away = np.abs((azimuth - centre + 180) % 360 - 180)
    band = 1 - smooth(width / 2 * (1 - soft), width / 2 * (1 + soft), away)
    lift = smooth(low - 0.15, low + 0.15, z) * (1 - smooth(high - 0.15, high + 0.15, z))
    return (band * lift * strength)[..., None] * lin(color)


def turned(name, profile, material, **carried):
    """A round form: its profile runs (radius, height)."""
    profile = np.array(profile, float)
    angle = np.linspace(0, 2 * math.pi, 360, endpoint=False)
    radius, height = profile[:, 0, None], profile[:, 1, None]
    carried = {key: np.repeat(value, 360) for key, value in carried.items()}
    return sheet(name, np.stack([radius * np.cos(angle), radius * np.sin(angle), np.repeat(height, 360, 1)], -1), material, closed=True, **carried)


def hoop(low, high, inside, outside):
    """The profile of a flat ring with softened edges."""
    turn, r = np.radians(np.linspace(0, 90, 7)), 0.004
    corner = lambda x, z, start: [(x + r * math.cos(t + start), z + r * math.sin(t + start)) for t in turn]
    o, i, quarter = outside - r, inside + r, math.pi / 2
    points = corner(o, low + r, -quarter) + corner(o, high - r, 0) + corner(i, high - r, quarter) + corner(i, low + r, 2 * quarter)
    return points + points[:1]


def shell(name, front, back, strength):
    """A thin clear wall. It bends nothing behind it, so the figure stays exactly where it was. Its far half is quieter, or every light would show twice."""
    made, n, output = glass.material(name)
    place, at = n.add("NewGeometry"), n.add("SeparateXYZ")
    n.join(place.outputs["Position"], at.inputs[0])
    away = n.math("SUBTRACT", 1.0, n.math("ABSOLUTE", n.vector("DOT_PRODUCT", place.outputs["Normal"], place.outputs["Incoming"])))
    cover = n.math("MULTIPLY", n.math("ADD", 0.05, n.math("MULTIPLY", n.math("POWER", away, 4.0), 0.95)), strength, clamp=True)
    mirror = n.add("TexCoord").outputs["Reflection"]
    shine = n.shine(n.blend(n.math("GREATER_THAN", at.outputs["Y"], 0.0), n.look(front, mirror), n.look(back, mirror)))
    n.join(n.mix(cover, n.add("BsdfTransparent").outputs[0], shine), output.inputs["Surface"])
    return made


def satin(name, image):
    """Satin metal, by the soft light it mirrors."""
    made, n, output = glass.material(name)
    n.join(n.shine(n.vector("MULTIPLY", tuple(lin("#dfeaf1")), n.look(image, n.add("TexCoord").outputs["Reflection"]))), output.inputs["Surface"])
    return made


def cloud(p, seed):
    """Soft noise in space, about 0 to 1."""
    rng = np.random.default_rng(seed)
    total, weight = np.zeros(p.shape[:-1]), 0.0
    for octave in range(4):
        lattice = rng.random((32, 32, 32))
        q = p * 2.0**octave + 7.3 * octave
        i = np.floor(q).astype(int)
        f = q - i
        f = f * f * (3 - 2 * f)
        for corner in np.ndindex(2, 2, 2):
            share = np.prod(np.where(np.array(corner, bool), f, 1 - f), axis=-1)
            a, b, c = np.moveaxis(i + corner, -1, 0) & 31
            total = total + share * lattice[a, b, c] * 0.5**octave
        weight += 0.5**octave
    return total / weight


def mist():
    """A little cold air lying low around the foot of the vessel, thinning out before the edge of the picture."""
    x, z = np.meshgrid(np.linspace(-0.43, 0.43, 259), np.linspace(-0.058, 0.20, 78))
    for name, depth, reach in (("mist behind", OUTER + 0.02, np.arange(0.02, 0.44, 0.025)), ("mist in front", -OUTER - 0.02, np.arange(-0.43, 0.0, 0.025))):
        total = np.zeros_like(x)
        for y in reach:
            r = np.hypot(x, y)
            wisp = smooth(0.36, 0.70, cloud(np.stack([x * 5.0, np.full_like(x, y * 5.0), z * 13], -1) + 3.0, 11))
            low = np.exp(-np.maximum(z + 0.01, 0) / (0.018 + 0.040 * wisp)) * smooth(-0.056, -0.012, z)
            total += (0.25 + 0.75 * wisp) * low * smooth(OUTER - 0.05, OUTER + 0.02, r) * (1 - smooth(OUTER + 0.005, 0.425, r)) * 0.025
        cover = (1 - np.exp(-total * MIST)) * (1 - smooth(0.12, 0.19, z)) * (1 - smooth(0.36, 0.425, np.abs(x)))
        sheet(name, np.stack([x, np.full_like(x, depth), z], -1), veil(name, "zenith", "sky", "high"), cover=cover, high=smooth(-0.03, 0.06, z))


def vessel():
    """A tall double-walled vessel with a fine metal rim, foot and lid, filled above the head. A drawing of the principle."""
    at = glass.directions()
    quiet = ramp(at[1], [(-1.0, "abyss"), (0.0, "tide"), (1.0, "sky")]) * 0.5 + strip(*at, 0, 64, -0.7, 0.8, 1.3, "sky", 0.5)
    outer = quiet + strip(*at, -75, 6, -0.6, 0.7, 15.0, "sky", 0.5) + strip(*at, 75, 4, -0.6, 0.7, 6.0, "sky", 0.6)
    metal = ramp(at[1], [(-1.0, "abyss"), (-0.35, "#0f4260"), (-0.05, "#2b7097"), (0.10, "#7fb6d6"), (0.5, "sky"), (1.0, "mist")])
    metal = metal + strip(*at, -122, 26, -0.7, 0.8, 1.1, "white", 0.95) + strip(*at, 112, 20, -0.7, 0.8, 0.6, "sky", 0.95) + strip(*at, -60, 30, -0.7, 0.8, 0.5, "haze", 0.95)
    quiet, outer = glass.picture("quiet", quiet), glass.picture("outer", outer)
    turned("outer wall", [(OUTER, h) for h in np.linspace(FLOOR - 0.02, RIM + 0.004, 40)], shell("outer wall", outer, quiet, 0.9))
    turned("inner wall", [(INNER, h) for h in np.linspace(FLOOR, RIM + 0.004, 40)], shell("inner wall", quiet, quiet, 0.63))
    steel = satin("satin metal", glass.picture("metal", metal))
    turned("rim", hoop(RIM, RIM + 0.016, INNER - 0.003, OUTER + 0.003), steel)
    turned("foot", hoop(FLOOR - 0.044, FLOOR - 0.018, INNER - 0.003, OUTER + 0.003), steel)
    turned("lid", [(0.0, RIM + 0.020)] + hoop(RIM + 0.020, RIM + 0.036, 0.0, OUTER + 0.006)[:14] + [(0.0, RIM + 0.036)], steel)
    turned("inner floor", [(INNER, FLOOR - 0.006), (INNER, FLOOR)], veil("inner floor", "sky", "sky", "cover"), cover=np.array([0.30, 0.45]))
    # The floor the figure stands on, and the level of the nitrogen above its head.
    r = np.linspace(0.0, INNER, 120)
    ring = np.exp(-(((r - INNER + 0.003) / 0.004) ** 2))
    for name, height, sheen, line in (("floor", FLOOR, 0.10, 0.42), ("nitrogen", LEVEL, 0.05, 0.55)):
        turned(name, np.stack([r, np.full_like(r, height)], -1), veil(name, "sky", "sky", "cover"), cover=sheen * smooth(0.0, INNER, r) + line * ring)
    mist()


# ----------------------------------------------------------------- the picture
def main():
    out, final, rest = world.arguments()
    given = dict(a.split("=", 1) for a in rest if "=" in a)
    option = lambda key, default: type(default)(given.get(key, default))
    stage, height, cache = rest[0], option("h", 1500 if final else 750), option("cache", "")
    milky = stage in ("37", "10")
    scene = glass.start(round(height * 32 / 75), height, option("spp", (400 if final else 48) if milky else (100 if final else 24)), clean=milky)
    scene.cycles.transparent_max_bounces = scene.cycles.min_transparent_bounces = 48
    # The one frame of all five: the eye of figure.py, with the soles near the bottom and room for the vessel.
    eye = figure.camera(tall=TALL)
    eye.data.shift_y = (TALL / 2 - FOOT - 0.90) / TALL

    skin, n, output = glass.material("figure")
    wet = 1.0
    if stage == "37":
        milk = n.add("RGB")
        milk.outputs[0].default_value = paint("#fff8ee")
        inner = opal(n, milk.outputs[0], 0.026, "#efe4d5", "#fffaf2", "#f2f5f5")
    elif stage == "10":
        place = n.add("SeparateXYZ")
        n.join(n.add("NewGeometry").outputs["Position"], place.inputs[0])
        # How far each point of the skin lies under the water.
        under = n.math("SUBTRACT", n.math("ADD", WATER, n.math("MULTIPLY", place.outputs["Y"], LEAN)), place.outputs["Z"])
        color = n.blend(n.ease(under, 0.0, 0.85), paint("#c3e0f2"), paint("#9cc9e5"))
        inner = opal(n, n.blend(n.ease(under, -0.001, 0.001), paint("#e6f1f8"), color), 0.016, "#7fbce2", "white", "#e3f5ff")
        wet = n.ease(under, -0.001, 0.003, 1.0, 0.45)
        water()
    elif stage == "0":
        # The eye goes straight through to the vessels, and their light is added to that of the glass.
        add, through = n.add("AddShader"), n.add("BsdfTransparent")
        n.join(n.shine(n.fade(0.30, clear(n), paint("#7fb8dc"))), add.inputs[0])
        n.join(through.outputs[0], add.inputs[1])
        inner, wet = add.outputs[0], 0.6
        item = threads(*tree(cache), filigree())
        item.rotation_euler[2] = glass.TURN
    else:
        inner = n.shine(clear(n))
    azimuth, z = glass.directions()
    finish = glass.polish(n, inner, glass.picture("on the skin", on_the_skin(azimuth, z)), LIGHTS, wet)
    if stage == "10":
        # The line where the water meets the skin.
        near = n.math("ABSOLUTE", under)
        line = n.math("ADD", n.ease(near, 0.0011, 0.0024, 1.0, 0.0), n.ease(near, 0.001, 0.016, 0.22, 0.0), clamp=True)
        finish = n.mix(line, finish, n.shine((1, 1, 1, 1)))
    # Behind the vessels, that way of looking ends in the dark.
    far = n.add("NewGeometry").outputs["Backfacing"]
    n.join(n.mix(far, finish, n.shine((0, 0, 0, 1))) if stage == "0" else finish, output.inputs["Surface"])
    carried = glass.dressed(option("step", 0.003), cache)
    if milky:
        carried["near"] = calm(carried["form"], carried["points"])
    item = glass.solid("figure", material=skin, **carried)
    item.rotation_euler[2] = glass.TURN
    if stage == "196":
        vessel()
    glass.develop(out)


if __name__ == "__main__":
    main()
