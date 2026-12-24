"""
The principle, in one look: the same drop of water twice, in the same light.

The left one froze the ordinary way, so ice crystals have grown through it and
clouded it. The right one was vitrified, so it is clear glass, and the sky and
the still water behind it can be seen in it.
"""
import functools
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import bmesh
import bpy
import numpy as np
import world
from world import lin, ramp, smooth

out, final, rest = world.arguments()
option = lambda key, default: type(default)(next((a.split("=")[1] for a in rest if a.startswith(key + "=")), default))
SIZE = option("size", 1000 if final else 520)


# ---------------------------------------------------------------- the light

def drift(u, v, seed, octaves=5):
    """Soft noise over a plane, about 0 to 1: what thin cloud and still water are made of."""
    rng = np.random.default_rng(seed)
    total, weight = np.zeros_like(u), 0.0
    for octave in range(octaves):
        lattice = rng.random((256, 256))
        a, b = u * 2.0 ** octave + 17.3 * octave, v * 2.0 ** octave + 5.9 * octave
        i, j = np.floor(a).astype(int), np.floor(b).astype(int)
        f, g = a - i, b - j
        f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g)
        i0, i1, j0, j1 = i & 255, (i + 1) & 255, j & 255, (j + 1) & 255
        value = (lattice[i0, j0] * (1 - f) + lattice[i1, j0] * f) * (1 - g) + (lattice[i0, j1] * (1 - f) + lattice[i1, j1] * f) * g
        total += value * 0.55 ** octave
        weight += 0.55 ** octave
    return total / weight


def window_light(x, y, z, azimuths, heights, soft=0.8):
    """
    A tall window behind the camera, between two azimuths and two heights in
    degrees (azimuth 0 is behind the drop, 180 behind the camera). It is
    brightest at its outer, upper corner and fades to nothing downwards.
    """
    angle = np.degrees(np.arctan2(x, y)) * np.sign(azimuths[0])
    up = np.degrees(np.arcsin(np.clip(z, -1, 1)))
    inner, outer = abs(azimuths[0]), abs(azimuths[1])
    low, high = heights
    mask = smooth(outer - soft, outer + soft, angle) * (1 - smooth(inner - soft, inner + soft, angle))
    mask = mask * (1 - smooth(high - soft, high + soft, up))
    fall = 0.55 + 0.45 * np.clip((inner - angle) / (inner - outer), 0, 1)
    return mask * fall * np.clip((up - low) / (high - low), 0, 1) ** 1.5


@functools.cache
def painted():
    """
    First light without the sun, so there is no dawn color anywhere in it.

    Clear glass turns the world behind it upside down. This world is painted
    the other way up, water above and sky below, so that the drop holds the
    site's own view the right way round: a pale sky with thin high cloud, a
    line of light, still water. It deepens to the sides, which is what draws
    the edge of clear glass on a white page.
    """
    x, y, z = (v.astype(np.float32) for v in np.broadcast_arrays(*world._directions(*((4096, 2048) if final else (2048, 1024)))))
    h = option("h", 0.27)
    color = ramp(z, [(-1.0, "#4d9ccb"), (-0.80, "#6fb8e2"), (-0.58, "zenith"), (-0.26, "sky"), (h - 0.18, "#e2f3fc"), (h, "#f8fdff"),
                     (h + 0.006, "sea"), (h + 0.16, "#cfe7f7"), (0.62, "sky"), (0.80, "zenith"), (1.0, "#4d9ccb")])
    # The light is stronger towards one side of the horizon, and lies on the water under it.
    azimuth = np.degrees(np.arctan2(x, y))
    side = np.exp(-(((azimuth - option("glow", 20.0)) / 24) ** 2))
    glow = side * np.where(z < h, np.exp(-(((z - h) / 0.26) ** 2)), 0.75 * np.exp(-np.maximum(z - h, 0) / 0.10))
    color = color + (lin("#eefaff") - color) * np.clip(glow, 0, 1)[..., None] * 0.9
    # Thin cloud on a flat ceiling, so that it closes up towards the horizon as cloud does.
    rise = np.maximum(h - z, 0)
    far = 1 / (rise + 0.10)
    veil = drift(x * far * 0.55 + 3.1, y * far * 1.5, option("sky", 2))
    veil = smooth(0.46, 0.80, veil) * smooth(0.03, 0.16, rise) * (1 - smooth(0.85, 1.15, rise)) * (y > 0)
    color = color + (lin("#f4fcff") - color) * (veil * option("veil", 0.75))[..., None]
    # The faintest ripple on the water.
    fall = np.maximum(z - h, 0)
    far = 1 / (fall + 0.03)
    ripple = (drift(x * far * 1.2, y * far * 9.0, 9, 3) - 0.5) * smooth(0.0, 0.03, fall) * (1 - smooth(0.2, 0.5, fall)) * (y > 0)
    color = color * (1 + ripple * option("ripple", 0.13))[..., None]

    away = np.degrees(np.arccos(np.clip(y, -1, 1)))
    turn = np.abs(x) / np.maximum(np.sqrt(x * x + z * z), 1e-6)
    around = (smooth(option("e0", 46.0), option("e1", 72.0), away) * (0.45 + 0.55 * smooth(0.1, 0.8, turn)))[..., None]
    edge = ramp(away, [(46, "#8ccbef"), (58, "#5fb0de"), (70, "#2f86b8"), (84, "tide"), (100, "tide_deep"), (130, "#2f86b8"), (180, "#5fb0de")])
    color = color * (1 - around) + edge * around

    lights = window_light(x, y, z, (148, 126), (10, 62), 2.0) * option("key", 26.0)
    lights = lights + window_light(x, y, z, (-116, -110), (-28, 38), 1.4) * option("fill", 7.0)
    return color.astype(np.float32), lights


def hang_windows(lights, within=0.10):
    """
    Adds tall lights to the world that are only ever seen reflected: in full on
    the outside of the glass, and as a trace of that from the walls within it.
    The three science objects (the drops, the cell, the helix) all use this.
    """
    height, width = lights.shape
    image = bpy.data.images.new("tall lights", width, height, float_buffer=True, alpha=False)
    image.colorspace_settings.name = "Linear Rec.709"
    rgba = np.ones((height, width, 4), dtype=np.float32)
    rgba[..., :3] = lights[..., None]
    image.pixels.foreach_set(rgba.ravel())
    image.pack()
    tree = bpy.context.scene.world.node_tree
    nodes, links = tree.nodes, tree.links
    background = next(node for node in nodes if node.type == "BACKGROUND")
    sky = background.inputs["Color"].links[0].from_node
    texture = nodes.new("ShaderNodeTexEnvironment")
    texture.image = image
    path = nodes.new("ShaderNodeLightPath")
    inside = nodes.new("ShaderNodeMapRange")
    inside.inputs["To Min"].default_value = 1
    inside.inputs["To Max"].default_value = within
    links.new(path.outputs["Transmission Depth"], inside.inputs["Value"])
    seen = nodes.new("ShaderNodeMath")
    seen.operation = "GREATER_THAN"
    seen.inputs[1].default_value = 0.5
    links.new(path.outputs["Glossy Depth"], seen.inputs[0])
    reflected = nodes.new("ShaderNodeMath")
    reflected.operation = "MULTIPLY"
    links.new(seen.outputs[0], reflected.inputs[0])
    links.new(inside.outputs["Result"], reflected.inputs[1])
    add = nodes.new("ShaderNodeMix")
    add.data_type, add.blend_type, add.clamp_result = "RGBA", "ADD", False
    links.new(reflected.outputs[0], add.inputs[0])
    links.new(sky.outputs["Color"], next(i for i in add.inputs if i.identifier == "A_Color"))
    links.new(texture.outputs["Color"], next(i for i in add.inputs if i.identifier == "B_Color"))
    links.new(next(o for o in add.outputs if o.identifier == "Result_Color"), background.inputs["Color"])


def start(width, height, samples):
    """
    The world's own start, but light may go round inside the glass for longer.
    Cut off early, it leaves black lines and grey patches near the edges.
    """
    scene = world.start(width, height, samples=samples)
    scene.cycles.max_bounces = scene.cycles.transmission_bounces = scene.cycles.glossy_bounces = 64
    if not final:
        # Compiling kernels for one small picture takes longer than it saves.
        bpy.context.preferences.addons["cycles"].preferences.kernel_optimization_level = "OFF"
    return scene


def quiet_light():
    color, lights = painted()
    world._use_world(color)
    hang_windows(lights, within=0)


def daylight(strength, toward, angle=70.0, color="white"):
    """Soft daylight, for the ice: clear glass neither reflects it nor passes it on."""
    data = bpy.data.lights.new("daylight", "SUN")
    data.energy = strength
    data.color = lin(color)
    data.angle = math.radians(angle)
    item = bpy.data.objects.new("daylight", data)
    item.rotation_euler = world.Vector(toward).to_track_quat("-Z", "Y").to_euler()
    item.visible_glossy = False
    item.visible_transmission = False
    bpy.context.scene.collection.objects.link(item)


# ---------------------------------------------------------------- the drop

SHAPE = np.array([1.0, option("deepness", 0.95), option("tall", 0.96)])
BASE, FOOT = option("base", -0.915), option("foot", 0.17)


def shape(d):
    """The surface in direction d: a drop of water at rest, nearly round, and flattened where it stands."""
    p = d * SHAPE
    p[..., :2] *= 1 - 0.03 * d[..., 2:]
    near = np.maximum(FOOT - np.abs(p[..., 2] - BASE), 0)
    p[..., 2] = np.maximum(p[..., 2], BASE) + near * near / (4 * FOOT)
    return p


def inside(p, margin=0.96, skin=None):
    """
    Whether ice may stand at these points: within the drop, but clear of the
    thin zone the eye looks through at its very edge. So the frozen drop keeps
    the same crisp outline as the clear one, and is clouded at heart, as a
    ball of ice is.
    """
    skin = option("skin", 0.94) if skin is None else skin
    x, y, z = np.moveaxis(p / SHAPE, -1, 0)
    wide = np.sqrt(x * x + z * z)
    # The ray that enters at `skin` from the middle bends inwards at this slope.
    front = -math.sqrt(1 - skin * skin)
    slope = math.tan(math.asin(skin) - math.asin(skin / 1.45))
    within = (x * x + y * y + z * z < margin * margin) & (wide < skin - slope * np.maximum(y - front, 0))
    return within & (p[..., 2] > BASE + 0.05)


def ball(name, place, material, detail=6):
    """A closed smooth form: place() puts every direction of a sphere where it belongs."""
    form = bmesh.new()
    bmesh.ops.create_icosphere(form, subdivisions=detail, radius=1.0)
    data = bpy.data.meshes.new(name)
    form.to_mesh(data)
    form.free()
    d = np.empty(len(data.vertices) * 3, dtype=np.float32)
    data.vertices.foreach_get("co", d)
    data.vertices.foreach_set("co", place(d.reshape(-1, 3).astype(float)).astype(np.float32).ravel())
    data.update()
    data.shade_smooth()
    data.materials.append(material)
    item = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(item)
    return item


# ---------------------------------------------------------------- the ice

def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


class Blades:
    """
    Blades of ice, gathered up and built as one mesh. Each is a thin tapering
    blade from a to b, lying flat in the shell its crystal grew over (normal n).
    """

    PROFILE = [(0.0, 1.0), (0.45, 0.88), (0.82, 0.52)]

    def __init__(self):
        self.parts = []

    def add(self, a, b, n, width, thickness):
        if len(a):
            self.parts.append((a, b, n, np.broadcast_to(width, a.shape[:1]), np.broadcast_to(thickness, a.shape[:1])))

    def build(self, name, material):
        a, b, n = (np.concatenate([p[i] for p in self.parts]) for i in range(3))
        w, t = (np.concatenate([p[i] for p in self.parts]) for i in (3, 4))
        side = unit(np.cross(n, b - a))
        rings = []
        for along, size in self.PROFILE:
            centre = a + (b - a) * along
            for u, v in ((1, 0), (0, 1), (-1, 0), (0, -1)):
                rings.append(centre + side * (u * size * w / 2)[:, None] + n * (v * size * t / 2)[:, None])
        rings.append(b)
        count = len(a)
        vertices = np.stack(rings, axis=1).reshape(-1, 3)
        faces = []
        for r in range(len(self.PROFILE) - 1):
            for k in range(4):
                p, q = r * 4 + k, r * 4 + (k + 1) % 4
                faces += [(p, q, q + 4), (p, q + 4, p + 4)]
        last, tip = (len(self.PROFILE) - 1) * 4, len(self.PROFILE) * 4
        faces += [(last + k, last + (k + 1) % 4, tip) for k in range(4)]
        faces = np.array(faces)
        faces = (faces[None] + (np.arange(count) * (tip + 1))[:, None, None]).reshape(-1, 3)
        data = bpy.data.meshes.new(name)
        data.vertices.add(len(vertices))
        data.vertices.foreach_set("co", vertices.astype(np.float32).ravel())
        data.loops.add(len(faces) * 3)
        data.loops.foreach_set("vertex_index", faces.astype(np.int32).ravel())
        data.polygons.add(len(faces))
        data.polygons.foreach_set("loop_start", np.arange(0, len(faces) * 3, 3, dtype=np.int32))
        data.update(calc_edges=True)
        data.materials.append(material)
        item = bpy.data.objects.new(name, data)
        bpy.context.scene.collection.objects.link(item)
        print("ice:", count, "blades,", len(faces), "faces")
        return item


class Crystal:
    """
    A crystal that began at one point just under the surface and grew over the
    drop from there. It is drawn in a flat plane of its own, in radians from
    where it began, and that plane is rolled onto the shell.
    """

    def __init__(self, middle, spin, born, depth):
        self.middle = unit(np.array(middle, dtype=float))
        first = unit(np.cross(self.middle, np.array([0.0, 0, 1])))
        a = math.radians(spin)
        self.u = math.cos(a) * first + math.sin(a) * np.cross(self.middle, first)
        self.v = np.cross(self.middle, self.u)
        self.born, self.depth = born, depth
        self.rivals = []

    def toward(self, q):
        far = np.linalg.norm(q, axis=-1, keepdims=True)
        return np.cos(far) * self.middle + np.sinc(far / math.pi) * (q[..., :1] * self.u + q[..., 1:] * self.v)

    def reached(self, d):
        """When this crystal would come to d: all of them grow at the same pace."""
        return self.born + np.arccos(np.clip(d @ self.middle, -1, 1))

    def free(self, q):
        """Whether the water at q is still this crystal's to take: no other came there first."""
        d = self.toward(q)
        ok = inside(shape(d) * self.depth)
        mine = self.reached(d) + 0.012
        for rival in self.rivals:
            ok &= mine < rival.reached(d)
        return ok

    def blades(self, ice, a, b, width, thickness):
        away, to = self.toward(a), self.toward(b)
        ice.add(shape(away) * self.depth, shape(to) * self.depth, unit(away + to), width, thickness)


def ways(angle):
    return np.stack([np.cos(angle), np.sin(angle)], -1)


def arm(ice, crystal, rng, angle, length, step, fine, reach):
    """
    One arm of a crystal. Ice branches at sixty degrees, and a branch has had
    as long to grow as its arm has grown past it, so an arm keeps the outline
    of a feather. Near the root two arms share the water between them, and
    neither can branch past the middle.
    """
    pace = 0.02
    s = np.arange(0, length, pace)
    angle = angle + rng.uniform(-1, 1) * option("bend", 0.09) * s
    spine = np.concatenate([[[0.0, 0.0]], np.cumsum(ways(angle[:-1]) * pace, 0)])
    open_ = crystal.free(spine)
    stop = len(s) if open_.all() else int(np.argmin(open_))
    if stop < 4:
        return
    length = s[stop - 1]
    ahead = np.minimum(np.arange(stop - 1) + 3, stop - 1)
    size = option("stem", 0.020) * (1 - s[: stop - 1] / length) ** 0.6 + 0.005
    crystal.blades(ice, spine[: stop - 1], spine[ahead], size, size * 0.9)

    for sign in (1, -1):
        r = np.arange(step * 0.6, length, step)
        r = np.clip(r + rng.uniform(-0.22, 0.22, len(r)) * step, 0, length)
        root = np.stack([np.interp(r, s[:stop], spine[:stop, k]) for k in (0, 1)], -1)
        heading = np.interp(r, s[:stop], angle[:stop]) + sign * math.pi / 3
        out_ = ways(heading)
        # Some branches take the water from their neighbours, and leave them short.
        vigour = rng.uniform(0.5, 1.0, len(r)) ** 0.6
        vigour[(np.roll(vigour, 1) > vigour) & (np.roll(vigour, -1) > vigour)] *= option("beaten", 0.66)
        grown = np.minimum(np.minimum((length - r) * option("full", 0.84), r * 0.97), reach) * vigour + 0.010
        part = np.linspace(0, 1, 16)
        good = crystal.free(root[:, None] + out_[:, None] * (grown[:, None] * part)[..., None])
        good = np.logical_and.accumulate(good, axis=1)
        grown *= np.maximum(good.sum(1) - 1, 0) / 15
        keep = grown > 0.012
        root, out_, heading, grown = root[keep], out_[keep], heading[keep], grown[keep]
        # A branch is laid in short lengths, so that it follows the shell.
        for k in range(6):
            a, b = root + out_ * (grown * k / 6)[:, None], root + out_ * (grown * min(k + 1.9, 6) / 6)[:, None]
            size = option("branch", 0.0100) * (1 - 0.40 * k / 6)
            crystal.blades(ice, a, b, size, size * 0.9)
        # The finest barbs, on both sides of every branch.
        along = np.arange(1, int(reach / fine) + 2) * fine
        i, k = np.nonzero(along[None] < grown[:, None] - 0.004)
        for twist in (-1, 1):
            t = along[k] + rng.uniform(-0.2, 0.2, len(k)) * fine
            base = root[i] + out_[i] * t[:, None]
            span = np.minimum((grown[i] - t) * 0.62, step * option("barb", 0.62)) * rng.uniform(0.72, 1.0, len(k)) + 0.004
            end = base + ways(heading[i] + twist * math.pi / 3) * span[:, None]
            fit = crystal.free(end)
            size = option("hair", 0.0050)
            crystal.blades(ice, base[fit], end[fit], size, size * 0.9)


def grow(seed):
    """
    The drop as it froze: a few crystals began just under the surface, each at
    its own moment, and grew until they met. More lie under them, deeper in.
    """
    rng = np.random.default_rng(seed)
    first = [
        # Where it began (x, y, z; the viewer is at -y), its turn, and when.
        ((-0.30, -0.88, -0.20), option("spin", 14.0), 0.0),
        ((0.52, -0.72, 0.42), option("spin2", 40.0), 0.16),
        ((0.46, -0.72, -0.50), option("spin3", 8.0), 0.26),
        ((-0.54, -0.64, 0.54), option("spin4", 27.0), 0.27),
        ((0.92, -0.38, -0.04), 20.0, 0.34),
        ((-0.93, -0.36, -0.06), 51.0, 0.32),
        ((0.06, -0.52, -0.85), 5.0, 0.30),
        ((-0.68, -0.44, -0.60), 38.0, 0.28),
        ((0.02, -0.50, 0.88), 33.0, 0.30),
    ]
    under = [(rng.normal(size=3) * [0.55, 0.25, 0.55] + [0, -0.8, 0], rng.uniform(0, 60), rng.uniform(0, 0.3)) for _ in range(6)]
    ice = Blades()
    for layer, depth, step, fine, reach in [
        (first, option("shell", 0.87), 0.050, option("fine", 0.0125), 0.46),
        (under, option("under", 0.74), 0.056, 0.020, 0.36),
    ]:
        crystals = [Crystal(middle, spin, born, depth) for middle, spin, born in layer]
        for crystal in crystals:
            crystal.rivals = [other for other in crystals if other is not crystal]
            for k in range(6):
                arm(ice, crystal, rng, math.radians(60 * k), 1.75, step, fine, reach)
    return ice


def ice_material():
    """White, and lit through: a thin blade of ice passes on a part of the light that lands on it."""
    material, nodes, links, shader, output = world._principled("ice")
    shader.inputs["Base Color"].default_value = (*lin("#f4fafe"), 1)
    shader.inputs["Roughness"].default_value = 0.35
    # Ice is never dark inside: light that has wandered through the cloud reaches every face.
    shader.inputs["Emission Color"].default_value = (*lin("#dff0fb"), 1)
    shader.inputs["Emission Strength"].default_value = option("lift_ice", 0.18)
    through = nodes.new("ShaderNodeBsdfTranslucent")
    through.inputs["Color"].default_value = (*lin("#f4fafe"), 1)
    mix = nodes.new("ShaderNodeMixShader")
    mix.inputs[0].default_value = option("thin", 0.30)
    links.new(shader.outputs[0], mix.inputs[1])
    links.new(through.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], output.inputs["Surface"])
    return material


def open_to_daylight(material):
    """Lets daylight in to what is inside this glass: its surface casts no shadow."""
    nodes, links = material.node_tree.nodes, material.node_tree.links
    output = next(node for node in nodes if node.type == "OUTPUT_MATERIAL")
    shader = next(node for node in nodes if node.type == "BSDF_PRINCIPLED")
    path = nodes.new("ShaderNodeLightPath")
    clear = nodes.new("ShaderNodeBsdfTransparent")
    mix = nodes.new("ShaderNodeMixShader")
    links.new(path.outputs["Is Shadow Ray"], mix.inputs[0])
    links.new(shader.outputs[0], mix.inputs[1])
    links.new(clear.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], output.inputs["Surface"])
    return material


def cloud(size, density, blue):
    """
    The milky heart of the ice: air and fine crystals too small to see. It lies
    behind the first crystal, and a few of these one inside another give it a
    soft edge. Deep ice is blue, so it takes a little of the red out of the light.
    """
    material = bpy.data.materials.new("cloud")
    material.use_nodes = True
    nodes, links = material.node_tree.nodes, material.node_tree.links
    nodes.clear()
    output = nodes.new("ShaderNodeOutputMaterial")
    scatter = nodes.new("ShaderNodeVolumeScatter")
    scatter.inputs["Color"].default_value = (*lin("#fbfdff"), 1)
    scatter.inputs["Density"].default_value = density
    absorb = nodes.new("ShaderNodeVolumeAbsorption")
    absorb.inputs["Color"].default_value = (*lin("#8fcdf2"), 1)
    absorb.inputs["Density"].default_value = blue
    add = nodes.new("ShaderNodeAddShader")
    links.new(scatter.outputs[0], add.inputs[0])
    links.new(absorb.outputs[0], add.inputs[1])
    links.new(add.outputs[0], output.inputs["Volume"])

    def place(d):
        middle = np.array([0.0, 0.06, 0.0])
        near, far = np.zeros(len(d)), np.full(len(d), 1.2)
        for _ in range(24):
            half = (near + far) / 2
            q = middle + d * half[:, None]
            good = inside(q, option("heart", 0.80))
            near, far = np.where(good, half, near), np.where(good, far, half)
        return middle + d * (near * size)[:, None]

    ball("cloud", place, material, 5)


# ---------------------------------------------------------------- the picture

def photograph(frozen):
    """One drop, alone in the light, as linear premultiplied pixels."""
    scene = start(SIZE, SIZE, option("spp", 256 if final else 64))
    quiet_light()
    if frozen:
        scene.cycles.volume_bounces = 16
        daylight(option("day", 5.8), toward=(0.45, 0.72, -0.62))
        # The water gives some of it back, from below.
        daylight(option("back", 1.5), toward=(-0.20, 0.70, 0.70), angle=170.0, color="#d3ebfa")
        grow(option("seed", 3)).build("ice", ice_material())
        for size in (1.0, 0.88, 0.74):
            cloud(size, option("cloud", 1.6), option("blue", 0.12))
        ball("drop", shape, open_to_daylight(world.glass("window")), 8 if final else 7)
    else:
        ball("drop", shape, world.glass("clear", tint="#5fb0de", density=option("density", 0.10)), 8 if final else 7)
    world.camera((0, -14, 0.0), (0, 0, 0), lens=235)
    path = os.path.join(bpy.app.tempdir, "drop.exr")
    scene.render.image_settings.file_format = "OPEN_EXR"
    scene.render.image_settings.color_depth = "32"
    world.render(path)
    image = bpy.data.images.load(path)
    pixels = np.empty(SIZE * SIZE * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    return pixels.reshape(SIZE, SIZE, 4)


def picture():
    """The two drops side by side, from the same place in the same light."""
    only = option("only", "both")
    drops = [photograph(kind == "ice") for kind in ("ice", "glass") if only in (kind, "both")]
    if len(drops) == 2:
        drops.insert(1, np.zeros((SIZE, SIZE // 24, 4), dtype=np.float32))
    pixels = np.concatenate(drops, axis=1)
    scene = world.start(pixels.shape[1], pixels.shape[0])
    image = bpy.data.images.new("both", pixels.shape[1], pixels.shape[0], alpha=True, float_buffer=True)
    image.colorspace_settings.name = "Linear Rec.709"
    image.alpha_mode = "PREMUL"
    image.pixels.foreach_set(pixels.ravel())
    image.save_render(out, scene=scene)


if __name__ == "__main__":
    picture()
