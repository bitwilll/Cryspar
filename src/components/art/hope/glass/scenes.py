"""
The glass of /hope, in the same world as the renders in /art:

- kidney: a glass kidney with its tree of vessels laid into it in milk glass;
- egg, worm, tissue: three things too small to see, as a lens would show them:
  a human egg, a millimeter of worm, and lab-grown brain tissue with its cells
  joined up. One point in each holds first light;
- tardigrade: a water bear, several hundred times larger than life, with its
  clutch of eggs. One of them holds first light;
- person: no render, but the great vessels of the site's own figure, drawn in
  white exactly where they lie in `figure-dawn`, and where its kidneys are.

Afterwards the pictures are trimmed, the kidney's cut vessels are faded out as
the helix's ends are, and all are stored beside this file as WebP.

Run, from anywhere:
  Blender -b --factory-startup -P scenes.py -- <out.png> draft|final kidney|egg|worm|tissue|tardigrade|person [key=value ...]
"""
import math
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, *[".."] * 5, "art")))
sys.dont_write_bytecode = True
import bpy
import numpy as np
import openvdb
import world
from world import lin, ramp, smooth

out, final, rest = world.arguments()
started = time.time()
tell = lambda what: print(f"{what}: {time.time() - started:.0f} s", file=sys.stderr, flush=True)
option = lambda key, default: type(default)(next((a.split("=")[1] for a in rest if a.startswith(key + "=")), default))


# ---------------------------------------------------------------- the light

def window_light(x, y, z, azimuths, heights, soft):
    """A tall window behind the camera, between two azimuths and two heights in degrees."""
    angle = np.degrees(np.arctan2(x, y)) * np.sign(azimuths[0])
    up = np.degrees(np.arcsin(np.clip(z, -1, 1)))
    inner, outer = abs(azimuths[0]), abs(azimuths[1])
    low, high = heights
    mask = smooth(outer - soft, outer + soft, angle) * (1 - smooth(inner - soft, inner + soft, angle))
    mask = mask * smooth(low - soft, low + soft, up) * (1 - smooth(high - soft, high + soft, up))
    fall = 0.45 + 0.55 * np.clip((inner - angle) / (inner - outer), 0, 1)
    return mask * fall * (0.12 + 0.88 * np.clip((up - low) / (high - low), 0, 1))


def quiet_light(e0=44.0, e1=78.0, strength=1.0):
    """
    First light without the sun: pale behind the glass, deeper blue at the
    sides, which is what draws its edge. The tall lights are reflected in full
    and only faintly seen through the glass, so they lie on its surface.
    """
    x, y, z = world._directions()
    color = ramp(z, [(-1.0, "#4d9ccb"), (-0.72, "zenith"), (-0.40, "sky"), (-0.12, option("low", "#b9dff5")), (0.12, option("pale", "#d3ebf9")),
                     (0.34, option("high", "#aedaf4")), (0.62, "sky"), (0.84, "zenith"), (1.0, "#4d9ccb")])
    away = np.degrees(np.arccos(np.clip(y, -1, 1)))
    around = smooth(option("e0", e0), option("e1", e1), away)[..., None] * option("edge", strength)
    edge = ramp(away, [(50, "#9ad2f1"), (66, "#6db6e2"), (82, "#3f95c8"), (98, "#23739f"), (116, "#2f86b8"), (180, "#6db6e2")])
    world._use_world((color * (1 - around) + edge * around).astype(np.float32))

    lights = window_light(x, y, z, (option("k0", 130.0), option("k1", 108.0)), (12, 64), 2.5) * option("key", 22.0)
    lights = lights + window_light(x, y, z, (-118, -111), (-26, 40), 1.6) * option("fill", 7.0)
    image = bpy.data.images.new("tall lights", x.shape[1], x.shape[0], float_buffer=True, alpha=False)
    image.colorspace_settings.name = "Linear Rec.709"
    rgba = np.ones((*x.shape, 4), dtype=np.float32)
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
    through = nodes.new("ShaderNodeMath")
    through.operation = "MULTIPLY"
    through.inputs[1].default_value = 1 - option("through", 0.12)
    links.new(path.outputs["Is Transmission Ray"], through.inputs[0])
    reflected = nodes.new("ShaderNodeMath")
    reflected.operation, reflected.use_clamp = "SUBTRACT", True
    links.new(path.outputs["Is Glossy Ray"], reflected.inputs[0])
    links.new(through.outputs[0], reflected.inputs[1])
    add = nodes.new("ShaderNodeMix")
    add.data_type, add.blend_type, add.clamp_result = "RGBA", "ADD", False
    links.new(reflected.outputs[0], add.inputs[0])
    links.new(sky.outputs["Color"], next(i for i in add.inputs if i.identifier == "A_Color"))
    links.new(texture.outputs["Color"], next(i for i in add.inputs if i.identifier == "B_Color"))
    links.new(next(o for o in add.outputs if o.identifier == "Result_Color"), background.inputs["Color"])


# ---------------------------------------------------------------- the materials

def stained(name, color, depth, ior=1.45):
    """Colored glass: it shows this color where it is this deep, and pales as it thins."""
    absorbed = -np.log(np.maximum(lin(color), 1e-4)) / depth
    density = float(absorbed.max()) * 1.02
    material = world.glass(name, tint="white", density=density, ior=ior)
    volume = next(node for node in material.node_tree.nodes if node.type == "VOLUME_ABSORPTION")
    volume.inputs["Color"].default_value = (*(1 - absorbed / density), 1)
    return material


def milk(strength):
    """Milk glass: white, soft, and never quite dark, because light has wandered through all of it."""
    material, nodes, links, shader, output = world._principled("milk")
    shader.inputs["Base Color"].default_value = (*(lin("#f6fbff") * 0.4), 1)
    shader.inputs["Roughness"].default_value = 0.25
    shader.inputs["Emission Color"].default_value = (*lin("#f1f8fd"), 1)
    shader.inputs["Emission Strength"].default_value = strength
    return material


# ---------------------------------------------------------------- forms, as distances

def oval(p, middle, radii):
    """About the distance to an ellipsoid."""
    q = (p - middle) / radii
    a = np.linalg.norm(q, axis=-1)
    b = np.linalg.norm(q / radii, axis=-1)
    return a * (a - 1) / np.maximum(b, 1e-6)


def cone(p, a, b, ra, rb):
    """A capsule from a to b whose radius goes from ra to rb."""
    a, b = np.asarray(a, dtype=float), np.asarray(b, dtype=float)
    along = b - a
    t = np.clip((p - a) @ along / (along @ along), 0, 1)
    return np.linalg.norm(p - a - t[..., None] * along, axis=-1) - (ra + (rb - ra) * t)


def join(a, b, k):
    """The two together, with a fillet of about k between them."""
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k / 4


def carve(a, b, k):
    return -join(-a, b, k)


def cast(name, distance, low, high, step, material, relax=1.6):
    """A mesh of where distance(p) is zero, relaxed a little, as water wears a stone."""
    low, high = np.asarray(low, dtype=float), np.asarray(high, dtype=float)
    size = np.ceil((high - low) / step).astype(int)
    x, y = (low[i] + step * np.arange(size[i]) for i in (0, 1))
    grid = np.empty(size, dtype=np.float32)
    flat = np.stack(np.meshgrid(x, y, indexing="ij"), axis=-1)
    for k in range(size[2]):
        points = np.concatenate([flat, np.full((*flat.shape[:2], 1), low[2] + step * k)], axis=-1)
        grid[:, :, k] = distance(points)
    reach = int(math.ceil(relax * 3))
    kernel = np.exp(-0.5 * (np.arange(-reach, reach + 1) / relax) ** 2)
    kernel /= kernel.sum()
    for axis in range(3):
        grid = sum(weight * np.roll(grid, offset, axis=axis) for offset, weight in zip(range(-reach, reach + 1), kernel)).astype(np.float32)
    band = step * 4
    volume = openvdb.FloatGrid(float(band))
    volume.copyFromArray(np.clip(grid, -band, band))
    points, quads = volume.convertToQuads(0.0)
    data = bpy.data.meshes.new(name)
    data.vertices.add(len(points))
    data.vertices.foreach_set("co", (points * step + low).astype(np.float32).ravel())
    data.loops.add(len(quads) * 4)
    data.loops.foreach_set("vertex_index", np.asarray(quads)[:, ::-1].astype(np.int32).ravel())
    data.polygons.add(len(quads))
    data.polygons.foreach_set("loop_start", np.arange(0, len(quads) * 4, 4, dtype=np.int32))
    data.update(calc_edges=True)
    data.validate()
    data.shade_smooth()
    data.materials.append(material)
    item = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(item)
    return item


def thread(points, radii, material, name="thread"):
    """A round thread through these points, as thick at each as given."""
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "3D"
    data.bevel_depth, data.bevel_resolution, data.use_fill_caps = 1.0, 3, True
    spline = data.splines.new("POLY")
    spline.points.add(len(points) - 1)
    spline.points.foreach_set("co", np.concatenate([points, np.ones((len(points), 1))], 1).astype(np.float32).ravel())
    spline.points.foreach_set("radius", np.asarray(radii, dtype=np.float32))
    spline.use_smooth = True
    data.materials.append(material)
    item = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(item)
    return item


# ---------------------------------------------------------------- the kidney

# One unit is half its length, so 1 is 5.6 cm in a grown person.
HILUM = np.array([0.24, 0.0, 0.02])


def straight(p):
    """The point as it would be if the bean were not bent."""
    q = p.copy()
    q[..., 0] = p[..., 0] - option("bend", 0.24) * p[..., 2] ** 2 + 0.05
    return q


def bean(p):
    q = straight(p)
    # Fuller above than below, as a kidney is.
    wide = 1 + 0.07 * np.clip(q[..., 2], -1, 1)
    q[..., 0] = q[..., 0] / wide
    q[..., 1] = q[..., 1] / wide
    body = oval(q, np.zeros(3), np.array([option("wide", 0.50), option("deep", 0.37), 1.0]))
    hollow = oval(p, np.array([0.62, -0.02, 0.0]), np.array([0.27, 0.30, 0.34]))
    return carve(body, hollow, 0.22)


STEMS = [
    # Artery, vein and the ureter, which runs down.
    ([(0.16, 0.04, 0.10), (0.40, 0.03, 0.17), (0.62, 0.00, 0.26), (0.90, -0.02, 0.33)], (0.040, 0.046)),
    ([(0.16, -0.06, -0.02), (0.40, -0.08, 0.02), (0.62, -0.10, 0.05), (0.92, -0.10, 0.08)], (0.054, 0.062)),
    ([(0.14, 0.05, -0.12), (0.36, 0.05, -0.17), (0.49, 0.03, -0.36), (0.54, 0.00, -0.66), (0.56, -0.02, -1.10)], (0.046, 0.032)),
]


def curve(knots, count=60):
    """A smooth line through the knots (Catmull-Rom)."""
    knots = np.asarray(knots, dtype=float)
    padded = np.concatenate([[2 * knots[0] - knots[1]], knots, [2 * knots[-1] - knots[-2]]])
    line = []
    for i in range(len(knots) - 1):
        a, b, c, d = padded[i : i + 4]
        t = np.linspace(0, 1, count // (len(knots) - 1) + 1)[:, None]
        line.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3))
    return np.concatenate([line[0]] + [part[1:] for part in line[1:]])


def kidney_form(p):
    d = bean(p)
    for knots, (first, last) in STEMS:
        line = curve(knots, 24)
        radii = np.linspace(first, last, len(line))
        tube = np.full(p.shape[:-1], 9.0)
        for i in range(len(line) - 1):
            tube = np.minimum(tube, cone(p, line[i], line[i + 1], radii[i], radii[i + 1]))
        d = join(d, tube, 0.09)
    return d


def tree(rng, leaves):
    """
    The vessels: from the hilum to a few hundred points under the surface,
    dividing as real ones do, each a little thinner than the one it left.
    """
    spots = []
    while len(spots) < leaves * 26:
        p = rng.uniform([-0.62, -0.42, -1.02], [0.62, 0.42, 1.02], size=(4000, 3))
        d = bean(p)
        keep = p[(d < -0.050) & (d > -0.085) & ~((p[:, 0] > 0.30) & (np.abs(p[:, 2]) < 0.34))]
        spots.extend(keep)
    spots = np.array(spots[: leaves * 26])
    chosen = [0]
    gap = np.linalg.norm(spots - spots[0], axis=1)
    for _ in range(leaves - 1):
        chosen.append(int(np.argmax(gap)))
        gap = np.minimum(gap, np.linalg.norm(spots - spots[chosen[-1]], axis=1))
    ends = spots[chosen]
    lines = []

    def width(count):
        return option("thin", 0.0032) * count ** option("murray", 0.42)

    def grow(at, heading, mine, level):
        parts = 5 if level == 0 else (3 if len(mine) > 14 else 2)
        if len(mine) <= parts:
            groups = [mine[i : i + 1] for i in range(len(mine))]
        else:
            middles = mine[rng.choice(len(mine), parts, replace=False)]
            for _ in range(12):
                side = np.argmin(np.linalg.norm(mine[:, None] - middles[None], axis=2), axis=1)
                middles = np.array([mine[side == g].mean(axis=0) if (side == g).any() else middles[g] for g in range(parts)])
            groups = [mine[side == g] for g in range(parts) if (side == g).any()]
        for group in groups:
            leaf = len(group) == 1
            goal = group[0] if leaf else at + (group.mean(axis=0) - at) * (0.42 if level == 0 else 0.52)
            reach = np.linalg.norm(goal - at)
            if reach < 1e-4:
                continue
            leaving = (goal - at) / reach
            if not leaf:
                onward = group.mean(axis=0) - goal
                onward /= max(np.linalg.norm(onward), 1e-6)
            else:
                onward = leaving
            t = np.linspace(0, 1, 14)[:, None]
            start = heading * 0.62 + leaving * 0.38
            a, b, c, d = at, at + start * reach * 0.36, goal - onward * reach * 0.30, goal
            line = (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t**2 * c + t**3 * d
            wide = width(len(mine)) if level else width(len(group)) * 1.05
            near = width(len(group))
            taper = np.interp(np.linspace(0, 1, 14), [0, 0.22, 1], [min(wide, near * 1.25), near, near * (0.45 if leaf else 0.94)])
            lines.append((line, taper))
            if not leaf:
                grow(goal, onward, group, level + 1)

    grow(HILUM, np.array([-1.0, 0.0, 0.0]), ends, 0)
    return lines


def kidney():
    size = option("size", 1500 if final else 520)
    scene = world.start(int(size * option("aspect", 0.80)), size, samples=option("spp", 160 if final else 40))
    scene.cycles.denoising_use_gpu = True
    if not final:
        bpy.context.preferences.addons["cycles"].preferences.kernel_optimization_level = "OFF"
    quiet_light()
    clear = stained("clear", option("tint", "#6fbde8"), option("depth", 0.45), option("ior", 1.24))
    cast("kidney", kidney_form, (-0.80, -0.62, -1.26), (1.12, 0.62, 1.24), option("step", 0.009 if final else 0.013), clear)
    tell("form")
    white = milk(option("milk", 1.0))
    for line, wide in tree(np.random.default_rng(option("seed", 4)), option("leaves", 720)):
        thread(line, wide, white, "vessel")
    if option("cores", 1):
        for (knots, (first, last)), share in zip(STEMS, (0.50, 0.50, 0.42)):
            line = curve([HILUM + (0, 0, 0), *knots[1:]], 40)
            fade = np.linspace(first, last, len(line)) * share
            thread(line[:-1], fade[:-1], white, "core")
    world.camera((0.10, -14, 0.0), (0.10, 0, 0.0), lens=option("lens", 218))
    tell("scene")
    world.render(out)
    tell("render")


# ---------------------------------------------------------------- three things for a lens

def small(half):
    """The frame of the small ones: square, `half` units from its middle to its edge."""
    size = option("size", 640 if final else 360)
    scene = world.start(size, size, samples=option("spp", 128 if final else 40))
    scene.cycles.denoising_use_gpu = True
    if not final:
        bpy.context.preferences.addons["cycles"].preferences.kernel_optimization_level = "OFF"
    quiet_light()
    world.camera((0, -14, 0), (0, 0, 0), lens=36 * 14 / (2 * half))


def egg():
    small(1.06)
    # The clear coat, the egg itself, and the small cell that lies between them.
    bead("coat", (0, 0, 0), 1.0, stained("coat", "#b9e0f6", option("clear", 4.0), option("coat", 1.12)))
    bead("egg", (-0.02, 0, -0.02), 0.735, stained("yolk", option("tint", "#7cc3ea"), option("depth", 2.6), option("ior", 1.24)))
    bead("polar body", (0.52, -0.30, 0.66), 0.115, stained("polar body", "#7cc3ea", 0.25, 1.12))
    bead("nucleus", (0.16, -0.36, 0.14), 0.205, milk(option("milk", 0.9)))
    bead("light", (0.18, -0.60, 0.15), 0.075, world.light("first light", "sunrise", option("glint", 1.3)))
    world.render(out)


def worm():
    small(1.06)
    line = curve([(-0.86, 0, 0.36), (-0.62, 0, 0.66), (-0.27, 0, 0.55), (-0.13, 0, 0.12), (-0.02, 0, -0.36), (0.34, 0, -0.56), (0.62, 0, -0.26), (0.80, 0, 0.22), (0.93, 0, 0.62)], 88)
    t = np.linspace(0, 1, len(line))
    # Blunt at the head, a long fine tail.
    wide = option("girth", 0.125) * np.interp(t, [0, 0.03, 0.12, 0.45, 0.72, 0.90, 1.0], [0.62, 0.80, 0.94, 1.0, 0.86, 0.42, 0.06])

    def form(p):
        d = np.full(p.shape[:-1], 9.0)
        for i in range(len(line) - 1):
            d = np.minimum(d, cone(p, line[i], line[i + 1], wide[i], wide[i + 1]))
        return d

    cast("worm", form, (-1.12, -0.20, -0.80), (1.08, 0.20, 0.90), option("step", 0.010 if final else 0.014), stained("clear", option("tint", "#6fbde8"), option("depth", 0.20), option("ior", 1.20)), relax=1.2)
    white = milk(option("milk", 0.95))
    at = lambda s: np.array([np.interp(s, t, line[:, axis]) for axis in range(3)])
    # Its throat, with two bulbs; its gut; and its eggs, in a row along the middle.
    thread(np.array([at(s) for s in np.linspace(0.01, 0.20, 24)]), np.full(24, 0.020), white, "throat")
    bead("bulb", at(0.105), 0.048, white)
    bead("bulb", at(0.195), 0.058, white)
    thread(np.array([at(s) + (0, 0.04, 0) for s in np.linspace(0.20, 0.93, 80)]), np.interp(np.linspace(0, 1, 80), [0, 0.1, 0.8, 1], [0.020, 0.030, 0.024, 0.006]), white, "gut")
    for s in np.linspace(0.44, 0.64, 6):
        bead("egg", at(s) + (0, -0.045, 0), 0.050, white)
    # The ring of nerves around its throat: where it keeps what it has learned.
    bead("light", at(0.150) + (0, -0.03, 0), 0.052, world.light("first light", "sunrise", option("glint", 1.3)))
    world.render(out)


def tissue():
    small(1.06)
    rng = np.random.default_rng(option("seed", 11))
    # A ball of cells, folding as it grows.
    turn = math.pi * (3 - math.sqrt(5))
    count = 19
    lumps = []
    for i in range(count):
        z = 1 - 2 * (i + 0.5) / count
        r = math.sqrt(1 - z * z)
        lumps.append((np.array([r * math.cos(i * turn), r * math.sin(i * turn), z]) * rng.uniform(0.47, 0.56), rng.uniform(0.36, 0.43)))

    def form(p):
        d = np.linalg.norm(p, axis=-1) - 0.70
        for middle, radius in lumps:
            d = join(d, np.linalg.norm(p - middle, axis=-1) - radius, 0.10)
        return d

    cast("tissue", form, (-1.08, -1.08, -1.08), (1.08, 1.08, 1.08), option("step", 0.013 if final else 0.018), stained("clear", option("tint", "#6fbde8"), option("depth", 1.0), option("ior", 1.16)))
    white, dawn = milk(option("milk", 0.95)), world.light("first light", "sunrise", option("glint", 1.3))
    # Its cells, and the threads between them.
    cells = []
    while len(cells) < option("cells", 30):
        p = rng.uniform(-0.74, 0.74, 3)
        if np.linalg.norm(p) < 0.74 and all(np.linalg.norm(p - q) > 0.25 for q in cells):
            cells.append(p)
    cells = np.array(cells)
    lit = np.argsort(np.linalg.norm(cells - np.array([0.20, -0.46, 0.12]), axis=1))[: option("lit", 3)]
    for i, p in enumerate(cells):
        bead("cell", p, 0.062 if i in lit else rng.uniform(0.040, 0.054), dawn if i in lit else white)
    done = set()
    for i, p in enumerate(cells):
        for j in np.argsort(np.linalg.norm(cells - p, axis=1))[1:5]:
            if (min(i, j), max(i, j)) in done:
                continue
            done.add((min(i, j), max(i, j)))
            sag = rng.normal(0, 0.05, 3)
            way = curve([p, (p + cells[j]) / 2 + sag, cells[j]], 16)
            glow = i in lit and j in lit
            thread(way, np.interp(np.linspace(0, 1, len(way)), [0, 0.2, 0.8, 1], [0.024, 0.011, 0.011, 0.024]), dawn if glow else white, "thread")
    world.render(out)


# ---------------------------------------------------------------- the water bear

def turned(yaw, pitch, roll=0.0):
    """How the animal stands to us: turned about the upright axis, then tipped towards the viewer."""
    a, b, c = (math.radians(v) for v in (yaw, pitch, roll))
    about_z = np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]])
    about_x = np.array([[1, 0, 0], [0, math.cos(b), -math.sin(b)], [0, math.sin(b), math.cos(b)]])
    about_y = np.array([[math.cos(c), 0, math.sin(c)], [0, 1, 0], [-math.sin(c), 0, math.cos(c)]])
    return about_x @ about_z @ about_y


# Its length runs along x, the head at +x. How far its skin lies from its spine, from tail to head.
GIRTH = ([-0.92, -0.72, -0.46, -0.12, 0.26, 0.56, 0.78, 0.94], [0.20, 0.31, 0.385, 0.405, 0.390, 0.340, 0.292, 0.262])
FOLDS = [-0.62, -0.31, 0.06, 0.40, 0.70]
# Hip, foot and which way the foot points. Each on both sides, a little out of step.
LEGS = [
    ((0.55, 0.17, -0.17), (0.62, 0.33, -0.36), 0.10),
    ((0.55, -0.17, -0.17), (0.57, -0.33, -0.38), 0.04),
    ((0.23, 0.21, -0.20), (0.22, 0.40, -0.38), -0.02),
    ((0.23, -0.21, -0.20), (0.27, -0.40, -0.38), 0.06),
    ((-0.13, 0.22, -0.20), (-0.15, 0.41, -0.38), -0.02),
    ((-0.13, -0.22, -0.20), (-0.18, -0.41, -0.39), -0.05),
    ((-0.74, 0.12, -0.10), (-0.97, 0.21, -0.27), -0.42),
    ((-0.74, -0.12, -0.10), (-0.94, -0.23, -0.31), -0.36),
]


def spine(x):
    return 0.055 - 0.075 * np.clip(np.abs(x + 0.08) / 0.9, 0, 1.2) ** 2


def bear(p):
    x = np.clip(p[..., 0], -0.80, 0.80)
    # A smooth barrel, drawn in a little at each fold.
    girth = np.interp(x, *GIRTH)
    for fold in FOLDS:
        girth = girth - option("fold", 0.030) * np.exp(-0.5 * ((x - fold) / 0.042) ** 2)
    away = np.stack([p[..., 0] - x, p[..., 1], (p[..., 2] - spine(x)) * 1.03], axis=-1)
    d = np.linalg.norm(away, axis=-1) - girth
    # The mouth: a short soft tube, open at its end.
    d = join(d, cone(p, (1.00, 0, -0.045), (1.105, 0, -0.060), 0.088, 0.076), 0.045)
    d = carve(d, oval(p, np.array([1.186, 0, -0.068]), np.array([0.046, 0.046, 0.046])), 0.02)
    for hip, foot, _ in LEGS:
        hip, foot = np.array(hip), np.array(foot)
        knee = hip * 0.4 + foot * 0.6 + np.array([0, np.sign(hip[1]) * 0.02, 0.035])
        leg = join(cone(p, hip, knee, 0.138, 0.120), cone(p, knee, foot, 0.120, 0.092), 0.04)
        d = join(d, leg, 0.075)
    return d


def tardigrade():
    size = option("size", 1500 if final else 560)
    scene = world.start(size, int(size * option("aspect", 0.62)), samples=option("spp", 160 if final else 40))
    scene.cycles.denoising_use_gpu = True
    if not final:
        bpy.context.preferences.addons["cycles"].preferences.kernel_optimization_level = "OFF"
    quiet_light(50.0, 92.0, 0.92)
    stance = turned(option("yaw", -36.0), option("pitch", 19.0), option("roll", 0.0))
    placed = lambda points: np.asarray(points, dtype=float) @ stance.T
    # Towards the viewer, in the animal's own directions: what lies just under the near skin is seen as it is.
    near = np.array([0.0, -1.0, 0.0]) @ stance
    clear = stained("clear", option("tint", "#7cc3ea"), option("depth", 0.6), option("ior", 1.22))
    reach = option("half", 1.30)
    cast("tardigrade", lambda p: bear(p @ stance), (-reach, -1.1, -0.86), (reach, 1.1, 0.80), option("step", 0.009 if final else 0.013), clear)
    tell("form")

    white = milk(option("milk", 0.85))
    ink = stained("ink", "#0b3954", 0.02, 1.0 + option("eye", 0.12))
    for side in (1, -1):
        bead("eye", placed([(0.945, 0.158 * side, 0.080)])[0], 0.025, ink)
    # What it eats with: a fine tube from the mouth to the round muscle behind it.
    thread(placed(curve([(1.135, 0, -0.062), (0.96, 0, -0.035), (0.74, 0, 0.0)], 24)), np.full(25, 0.011), white, "tube")
    bead("pharynx", placed([(0.65, 0, 0.005)])[0], 0.066, white)
    # The clutch it went on to lay, in the widest part of it. One of them holds first light.
    clutch = np.array([-0.14, 0, 0.09]) + near * option("shallow", 0.16)
    # Two loose rows along the back, as they lie in life. The lit one is at the end: in the middle it would make a flower.
    eggs = [(-0.300, 0, 0.000), (-0.165, 0, 0.078), (-0.158, 0, -0.058), (-0.022, 0, 0.022), (0.108, 0, 0.102), (0.118, 0, -0.036), (0.246, 0, 0.046)]
    dawn = world.light("first light", "sunrise", option("glint", 1.3))
    for i, egg in enumerate(eggs):
        bead("egg", placed([clutch + np.array(egg)])[0], option("egg", 0.064), dawn if i == option("lit", 6) else white)
    for hip, foot, lean in LEGS:
        foot, side = np.array(foot), np.sign(foot[1])
        down = np.array([lean, side * 0.16, -1.0])
        down /= np.linalg.norm(down)
        along = np.array([1.0, 0.0, lean])
        for spread in (-0.070, -0.024, 0.024, 0.070):
            root = foot + along * spread * 0.7 + down * 0.074
            tip = root + down * 0.070 + along * (spread * 0.5 + 0.050)
            bent = (root + tip) / 2 + down * 0.026 - along * 0.014
            line = curve([root, bent, tip], 12)
            # Not seen through the body: the far feet would show there as dark fans.
            thread(placed(line), np.linspace(0.0125, 0.003, len(line)), ink, "claw").visible_transmission = False
    world.camera((option("cx", 0.0), -14, option("cz", 0.0)), (option("cx", 0.0), 0, option("cz", 0.0)), lens=option("lens", 200))
    tell("scene")
    world.render(out)
    tell("render")


# ---------------------------------------------------------------- a whole person

def person():
    """An SVG in the frame of `figure-dawn.webp` (its picture is cut at the silhouette), and the places on it in percent."""
    import body
    import figure
    import vessels

    scene = world.start(760, 1900, samples=1)
    eye = figure.camera()
    bpy.context.view_layer.update()
    view = np.array(eye.calc_matrix_camera(bpy.context.evaluated_depsgraph_get(), x=760, y=1900)) @ np.array(eye.matrix_world.inverted())
    turn = math.radians(-16)
    about = np.array([[math.cos(turn), -math.sin(turn), 0], [math.sin(turn), math.cos(turn), 0], [0, 0, 1]])

    def seen(points):
        q = np.c_[np.asarray(points, dtype=float) @ about.T, np.ones(len(points))] @ view.T
        return np.c_[(q[:, 0] / q[:, 3] + 1) / 2 * 760, (1 - q[:, 1] / q[:, 3]) / 2 * 1900]

    skin, _ = body.build(0.004)
    tell("body")
    outline = seen(skin)
    low, high = outline.min(0), outline.max(0)
    size = high - low
    at, width, lines = vessels.grow(skin)
    tell("vessels")
    flat, meter = (seen(at) - low), size[1] / (skin[:, 2].max() - skin[:, 2].min())
    drawn = []
    for line in lines:
        wide = width[line] * meter
        line = line[wide > option("least", 0.42)]
        if len(line) < 6:
            continue
        # In a few pieces, so that a line thins as it goes.
        for part in np.array_split(np.arange(len(line)), max(1, len(line) // 24)):
            part = np.r_[part, min(part[-1] + 1, len(line) - 1)]
            points = "L".join(f"{x:.1f} {y:.1f}" for x, y in flat[line[part]][::3])
            drawn.append(f'<path d="M{points}" stroke-width="{max(1.3, 2.3 * float(np.mean(width[line[part]])) * meter):.2f}"/>')
    with open(os.path.splitext(out)[0] + ".svg", "w") as file:
        file.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size[0]:.1f} {size[1]:.1f}" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">{"".join(drawn)}</svg>')
    place = lambda p: np.round(100 * (seen(np.array([p])) - low)[0] / size, 2)
    print("frame", size, "lines", len(drawn), "tall", skin[:, 2].max(), file=sys.stderr)
    # The kidneys lie where their arteries end; the brain is the upper half of the head.
    for name, spot in {"right kidney": (-0.066, 0.045, 1.140), "left kidney": (0.066, 0.045, 1.150), "brain": (0, 0, 1.700)}.items():
        print(name, "at", place(spot), "percent", file=sys.stderr)


def bead(name, middle, radius, material):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=radius, location=tuple(middle))
    item = bpy.context.object
    item.name = name
    item.data.shade_smooth()
    item.data.materials.append(material)


if __name__ == "__main__":
    next((scene for scene in (egg, worm, tissue, tardigrade, person) if scene.__name__ in rest), kidney)()
