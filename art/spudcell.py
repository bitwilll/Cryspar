"""
The cell that was built from parts, for /science/spudcell, and the parts.

It is the glass of cell.py without a nucleus: a wall, and loose inside it
seven small rings of DNA. Every form here is worked out as a distance to a
surface, so that two lobes can share one skin and part from each other the way
a drop does.

  Blender -b --factory-startup -P art/spudcell.py -- <out.png> [draft|final] scene=<name>

Scenes: pair (the cell dividing, one lobe resting on the water), afloat (the
same cell where there is no water under it), wall, rings, enzymes, ribosome.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import bpy
import numpy as np
import openvdb
import cell
import world
from ice_and_glass import daylight, open_to_daylight, start
from world import lin

out, final, rest = world.arguments()
option = cell.option
SCENE = option("scene", "pair")
SIZE = option("size", 1300 if final else 480)
MILK, BLUE_THREAD = "#f6fbfe", "#4d87a3"


# ---------------------------------------------------------------- forms, as distances

def join(a, b, soft):
    """Two forms as one, with a soft passage where they meet."""
    h = np.clip(0.5 + 0.5 * (b - a) / soft, 0, 1)
    return b * (1 - h) + a * h - soft * h * (1 - h)


def cut(a, b, soft):
    """What lies in both, with the edge between them rounded."""
    return -join(-a, -b, soft)


def globe(p, middle, radius):
    return np.linalg.norm(p - np.asarray(middle), axis=-1) - radius


def skin(name, distance, box, step, material, level=0.0):
    """
    The surface where `distance` is `level`, as a mesh. The points are pulled
    onto the true surface and take their facing from it, so the glass is as
    smooth as the formula and not as the grid.
    """
    low, high = (np.asarray(corner, dtype=float) for corner in box)
    count = np.ceil((high - low) / step).astype(int) + 1
    axes = [low[i] + step * np.arange(count[i]) for i in range(3)]
    field = np.stack([distance(np.stack(np.meshgrid([x], axes[1], axes[2], indexing="ij"), -1))[0] for x in axes[0]])
    grid = openvdb.FloatGrid(float(field.max()))
    grid.copyFromArray(field.astype(np.float32))
    points, _, quads = grid.convertToPolygons(isovalue=level)
    points = low + points.astype(float) * step

    def slope(p):
        e = step * 0.25
        return np.stack([(distance(p + d) - distance(p - d)) / (2 * e) for d in np.eye(3) * e], -1)

    for _ in range(4):
        way = slope(points)
        points = points - way * ((distance(points) - level) / np.maximum(np.sum(way * way, -1), 1e-6))[:, None]
    facing = slope(points)
    facing /= np.maximum(np.linalg.norm(facing, axis=1, keepdims=True), 1e-9)

    quads = np.asarray(quads)[:, ::-1]
    a, b, c = (points[quads[:, i]] for i in range(3))
    if np.mean(np.sum(np.cross(b - a, c - a) * facing[quads[:, 0]], -1)) < 0:
        quads = quads[:, ::-1]
    data = bpy.data.meshes.new(name)
    data.vertices.add(len(points))
    data.vertices.foreach_set("co", points.astype(np.float32).ravel())
    data.loops.add(quads.size)
    data.loops.foreach_set("vertex_index", quads.astype(np.int32).ravel())
    data.polygons.add(len(quads))
    data.polygons.foreach_set("loop_start", np.arange(0, quads.size, 4, dtype=np.int32))
    data.update()
    data.shade_smooth()
    data.normals_split_custom_set_from_vertices(facing.astype(np.float32))
    data.materials.append(material)
    item = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(item)
    return item


# ---------------------------------------------------------------- the rings of DNA

def turned(tilt, roll, spin=0.0):
    """A turn of the plane a ring lies in, in degrees."""
    a, b, c = (math.radians(v) for v in (tilt, roll, spin))
    x = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]])
    y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]])
    z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]])
    return y @ x @ z


def ring(middle, radius, turn, seed, lit=None, thick=0.0060, twist=0.0165, pitch=0.084, color=MILK):
    """
    One small ring of DNA: a closed thread of two strands, wound around each
    other, and never quite round. `lit` is the place on it, 0 to 1, that holds
    first light.
    """
    rng = np.random.default_rng(seed)
    t = np.linspace(0, 2 * math.pi, 1400)
    wide = 1 + 0.055 * np.cos(2 * t + rng.uniform(0, 6)) + 0.035 * np.cos(3 * t + rng.uniform(0, 6))
    lift = 0.10 * np.sin(2 * t + rng.uniform(0, 6)) + 0.05 * np.sin(3 * t + rng.uniform(0, 6))
    path = np.stack([wide * np.cos(t), wide * np.sin(t), lift], -1) * radius @ turn.T + np.asarray(middle)
    ahead = np.gradient(path, axis=0)
    ahead /= np.linalg.norm(ahead, axis=1, keepdims=True)
    outward = path - np.asarray(middle)
    outward -= ahead * np.sum(outward * ahead, axis=1, keepdims=True)
    outward /= np.linalg.norm(outward, axis=1, keepdims=True)
    side = np.cross(ahead, outward)
    # A whole number of turns, so that the strands meet where the ring closes.
    wound = t * round(2 * math.pi * radius / pitch)
    around = outward * np.cos(wound)[:, None] + side * np.sin(wound)[:, None]
    letter = path[int(lit * (len(t) - 1))] if lit is not None else (99, 99, 99)
    material = milk(letter, radius, color)
    for strand in (path + around * twist, path - around * twist):
        cell.cord("ring", strand, thick, material)


def milk(letter, radius, color=MILK):
    """Milk glass, as in cell.py, but with clear glass before it: its first light needs nothing added."""
    material, nodes, links, shader, output = world._principled("milk")
    shader.inputs["Base Color"].default_value = (*lin(color), 1)
    shader.inputs["Roughness"].default_value = 0.22
    shader.inputs["Emission Color"].default_value = (*lin(option("thread", "#8fc3e2")), 1)
    shader.inputs["Emission Strength"].default_value = option("milk", 0.05) if color == MILK else 0
    place = nodes.new("ShaderNodeNewGeometry")
    away = nodes.new("ShaderNodeVectorMath")
    away.operation = "DISTANCE"
    away.inputs[1].default_value = tuple(letter)
    near = nodes.new("ShaderNodeMapRange")
    near.interpolation_type = "SMOOTHSTEP"
    near.inputs["From Min"].default_value = radius * 0.16
    near.inputs["From Max"].default_value = radius * 0.62
    near.inputs["To Min"].default_value, near.inputs["To Max"].default_value = 1, 0
    glow = nodes.new("ShaderNodeEmission")
    glow.inputs["Strength"].default_value = option("glint", 1.0)
    glow.inputs["Color"].default_value = (*lin("sunrise"), 1)
    mix = nodes.new("ShaderNodeMixShader")
    links.new(place.outputs["Position"], away.inputs[0])
    links.new(away.outputs["Value"], near.inputs["Value"])
    links.new(near.outputs["Result"], mix.inputs[0])
    links.new(shader.outputs[0], mix.inputs[1])
    links.new(glow.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], output.inputs["Surface"])
    return material


# Where the seven lie in a cell of radius 1, how large each is, and which way it is turned. The first holds the light.
LOOSE = [
    ((-0.02, -0.14, 0.02), 0.180, (66, 10)),
    ((-0.32, 0.04, 0.22), 0.150, (34, -30)),
    ((0.27, 0.06, 0.30), 0.165, (58, 40)),
    ((0.37, -0.06, -0.10), 0.135, (28, 26)),
    ((0.12, 0.10, -0.36), 0.155, (72, -26)),
    ((-0.30, -0.02, -0.22), 0.145, (24, 38)),
    ((-0.04, 0.20, 0.40), 0.125, (18, -12)),
]


def seven(middle, size, seed, spin=0.0):
    """The seven in one lobe. The same seven lie in the other, only not in the same places."""
    c, s = math.cos(math.radians(spin)), math.sin(math.radians(spin))
    for i, ((x, y, z), radius, (tilt, roll)) in enumerate(LOOSE):
        place = np.array([x * c - z * s, y, x * s + z * c])
        ring(np.asarray(middle) + place * size, radius * size, turned(tilt, roll + spin * 0.4), seed + i, lit=0.60 if i == 0 else None)


# ---------------------------------------------------------------- the scenes

def clear(name="clear", density=None, ior=cell.IOR):
    return open_to_daylight(world.glass(name, tint="#5fb0de", density=option("density", 0.10) if density is None else density, ior=ior))


def light():
    """The light of cell.py, with the deep sides brought closer: two lobes need the finer edge."""
    cell.option = lambda key, default: option(key, {"e0": 38.0, "e1": 60.0, "edge": 1.0}.get(key, default) if SCENE in ("pair", "afloat") else default)
    cell.quiet_light()
    daylight(option("day", 5.0), toward=(0.42, 0.66, -0.62), angle=25.0)


def pair(rests=True):
    """
    The cell as it divides: one lobe rests on the water, the other is already
    lifting away from it, and each has its own seven rings.
    """
    lean = math.radians(option("lean", 27.0))
    apart = option("apart", 1.50)
    way = np.array([math.cos(lean), 0, math.sin(lean)])
    one, two = -way * apart / 2, way * apart / 2
    r1, r2 = option("r1", 0.86), option("r2", 0.80)
    waist = option("waist", 0.30)
    floor = one[2] - r1 * 0.93
    foot = floor - 0.1 if rests else one[2] - r1 - 0.15

    def wall(p):
        q = p + 0.012 * np.sin(p[..., [1, 2, 0]] * 2.6 + [0.4, 1.9, 3.1])
        both = join(globe(q, one, r1), globe(q, two, r2), waist)
        return cut(both, floor - p[..., 2], 0.16) if rests else both

    box = ((one[0] - r1 - 0.15, -r1 - 0.15, foot), (two[0] + r2 + 0.15, r1 + 0.15, two[2] + r2 + 0.15))
    step = 0.02 if final else 0.035
    skin("wall", wall, box, step, clear())
    skin("within", wall, box, step, open_to_daylight(world.glass("within", ior=option("w_ior", 0.955))), level=-option("depth", 0.29))
    seven(one, r1, 20)
    seven(two, r2, 20, spin=option("spin", 74.0))
    width, height = box[1][0] - box[0][0], box[1][2] - box[0][2]
    middle = ((box[0][0] + box[1][0]) / 2, 0, (box[0][2] + box[1][2]) / 2)
    return width, height, middle


def empty():
    """The wall alone: a bubble of lipid, two molecules thick, with nothing in it yet."""
    def wall(p):
        q = p + 0.02 * np.sin(p[..., [1, 2, 0]] * 2.6 + [0.4, 1.9, 3.1])
        return globe(q, (0, 0, 0), 0.9)

    box = ((-1.05,) * 3, (1.05,) * 3)
    step = 0.022 if final else 0.04
    skin("wall", wall, box, step, clear())
    skin("within", wall, box, step, open_to_daylight(world.glass("within", ior=1 / cell.IOR)), level=-option("depth", 0.085))
    return 2.1, 2.1, (0, 0, 0)


def rings():
    """The seven rings of DNA by themselves, lying loose, and bluer than in the cell: here a pale page is behind them."""
    places = [((-0.62, 0.00, 0.40), 0.30, (64, 14)), ((0.02, 0.05, 0.58), 0.33, (52, -22)), ((0.66, 0.00, 0.34), 0.28, (70, 30)),
              ((-0.36, -0.10, -0.12), 0.34, (58, -28)), ((0.32, -0.12, -0.10), 0.32, (48, 26)), ((-0.68, 0.02, -0.52), 0.26, (72, 20)),
              ((0.10, 0.00, -0.62), 0.31, (56, -10))]
    for i, (place, radius, (tilt, roll)) in enumerate(places):
        ring(place, radius, turned(tilt, roll), 40 + i, lit=0.60 if i == 3 else None, thick=0.0105, twist=0.029, pitch=0.145, color=option("blue_thread", BLUE_THREAD))
    return 2.1, 2.1, (0, 0, 0)


def enzymes():
    """Thirty-six small folded bodies, no two alike, in a loose field."""
    rng = np.random.default_rng(option("seed", 36))
    material = clear("folded", density=option("density", 1.6))
    for row in range(6):
        for column in range(6):
            middle = np.array([(column - 2.5) * 0.335, 0, (2.5 - row) * 0.335]) + rng.normal(size=3) * [0.018, 0.02, 0.018]
            lobes = [(middle + rng.normal(size=3) * 0.042, rng.uniform(0.052, 0.082)) for _ in range(rng.integers(3, 6))]

            def folded(p, lobes=lobes):
                body = globe(p, *lobes[0])
                for lobe in lobes[1:]:
                    body = join(body, globe(p, *lobe), 0.05)
                return body

            skin("enzyme", folded, (middle - 0.24, middle + 0.24), 0.011 if final else 0.02, material)
    return 2.1, 2.1, (0, 0, 0)


def ribosome():
    """The machine that builds proteins: a small part lying over a large one, with the message running between them."""
    def large(p):
        q = p + 0.030 * np.sin(p[..., [1, 2, 0]] * 5.6 + [0.2, 1.1, 2.7])
        body = globe(q * [0.96, 1, 1.10], (-0.03, 0, -0.30), 0.63)
        for middle, radius in (((-0.44, 0, -0.10), 0.30), ((0.36, 0, -0.52), 0.34), ((-0.20, 0, -0.74), 0.26)):
            body = join(body, globe(q, middle, radius), 0.14)
        # The one stalk that stands out from its side.
        body = join(body, globe(q, (0.70, 0, -0.10), 0.12), 0.20)
        return cut(body, p[..., 2] - 0.17 - 0.05 * p[..., 0], 0.14)

    def small(p):
        q = p + 0.028 * np.sin(p[..., [2, 0, 1]] * 5.6 + [1.2, 0.1, 2.2])
        body = globe(q * [0.86, 1, 1.45], (0.04, 0, 0.76), 0.50)
        body = join(body, globe(q, (-0.44, 0, 0.62), 0.22), 0.16)
        body = join(body, globe(q, (0.34, 0, 0.80), 0.25), 0.12)
        return cut(body, 0.30 + 0.05 * p[..., 0] - p[..., 2], 0.12)

    step = 0.018 if final else 0.035
    skin("large", large, ((-1, -1, -1.1), (1, 1, 0.5)), step, clear("large", density=option("density", 0.9)))
    skin("small", small, ((-1, -1, 0.1), (1, 1, 1.1)), step, clear("small", density=option("density", 0.5)))
    t = np.linspace(-1, 1, 500)
    message = np.stack([t * 1.09, np.full_like(t, -0.05), 0.235 + 0.05 * t + 0.024 * np.sin(t * 7)], -1)
    cell.cord("message", message, 0.020, milk((0.16, -0.05, 0.255), 0.16, option("blue_thread", BLUE_THREAD)))
    return 2.26, 2.26, (0, 0, 0)


if __name__ == "__main__":
    scene = start(SIZE, SIZE, option("spp", 320 if final else 64))
    light()
    scenes = {"pair": pair, "afloat": lambda: pair(rests=False), "wall": empty, "rings": rings, "enzymes": enzymes, "ribosome": ribosome}
    width, height, middle = scenes[SCENE]()
    widest = max(width, height) * 1.02
    scene.render.resolution_y = round(SIZE * height / width)
    world.camera((middle[0], -14, middle[2]), middle, ortho=widest)
    world.render(out)
