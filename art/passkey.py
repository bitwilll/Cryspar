"""
The key that is only you: a clear glass pebble, smooth as one the sea has
worked on, with fine ridges on its face. They are the rings a drop leaves on
still water, and they are the ridges of a fingertip. One dawn glint lies at
the centre, where the finger would rest.

  Blender -b --factory-startup -P art/passkey.py -- <out.png> [draft|final]
"""
import math
import os
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
import world
from mathutils import Matrix

out, final, rest = world.arguments()

FACE, BACK, SQUARE = 0.32, 0.28, 2.3  # how high the pebble rises to us and away from us, and how full its sides are
CORE, DROP = (0.0, 0.16), 0.092       # where the drop fell and the finger rests, and how large the drop is
SPACING, RIDGE = 0.074, 0.018         # from one ridge to the next, and how high they stand
# Where a ridge begins or forks, as on every finger: (across, up, which way).
FORKS = [(-0.46, 0.30, 1), (0.40, 0.52, -1), (0.55, -0.02, 1), (-0.50, -0.34, -1), (0.16, -0.62, 1), (-0.18, 0.78, -1), (0.62, -0.52, -1), (-0.70, 0.02, 1)]


# ---------------------------------------------------------------- pebble

def surface(label, rows, material):
    """A smooth surface through rows of points (rows, around, xyz), closed the short way round."""
    count, around, _ = rows.shape
    index = np.arange(count * around).reshape(count, around)
    near, far = index[:-1], index[1:]
    quads = np.stack([near, np.roll(near, -1, 1), np.roll(far, -1, 1), far], -1).reshape(-1, 4)
    data = bpy.data.meshes.new(label)
    data.vertices.add(count * around)
    data.vertices.foreach_set("co", rows.astype(np.float32).ravel())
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


def outline(angle):
    """The edge of the pebble: an oval that water has made, not a compass."""
    oval = 1 / np.sqrt(np.cos(angle) ** 2 + (np.sin(angle) / 1.24) ** 2)
    return oval * (1 + 0.018 * np.cos(angle - 2.4) + 0.014 * np.cos(2 * angle + 0.7) + 0.008 * np.cos(3 * angle + 1.9))


def ridges(x, y, rho):
    """Rings about the core: true circles at the heart, the long ovals of a fingertip further out."""
    x, y = x - CORE[0], y - CORE[1]
    r = np.hypot(x, y)
    long = 1 + 0.30 * world.smooth(0.05, 0.75, r)
    # Below the core the ridges of a finger open out and flatten.
    wide = 1 + 0.20 * world.smooth(0.0, 0.9, -y)
    phase = 2 * math.pi * (np.sqrt((x / wide) ** 2 + (y / long) ** 2) - DROP) / SPACING
    # One turn of the phase about a point, and there the count of ridges changes by one: a true fork.
    for across, up, way in FORKS:
        phase = phase + way * np.arctan2(y - up, x - across)
    # They die away before the edge, which stays as smooth as the back, and leave the drop its place.
    here = world.smooth(0.985, 0.80, rho) * world.smooth(DROP * 0.9, DROP + SPACING * 0.5, r)
    return RIDGE * (0.5 - 0.5 * np.cos(phase)) * here


def pebble(material):
    rows, around = (1500, 2200) if final else (620, 960)
    t = np.linspace(math.pi, 0, rows)
    angle = np.linspace(0, 2 * math.pi, around, endpoint=False)
    rho = np.sin(t) ** (2 / SQUARE)
    z = np.sign(np.cos(t)) * np.abs(np.cos(t)) ** (2 / SQUARE)
    edge = outline(angle)
    x, y = rho[:, None] * edge * np.cos(angle), rho[:, None] * edge * np.sin(angle)
    up = z[:, None] * np.where(z > 0, FACE, BACK)[:, None]
    up = up + np.where((t < math.pi / 2)[:, None], ridges(x, y, rho[:, None]), 0)
    return surface("pebble", np.stack([x, y, up], -1), material)


# ------------------------------------------------------------------ dawn

def lit(label, rows, color, amount, polish):
    """
    Something that glows of itself, seen where the eye looks straight at it.
    What the glass passes round and round inside would come back as brown
    lines in its rim, so after its first turn light no longer meets it.
    """
    material, nodes, links, shader, output = world._principled(label)
    nodes.remove(shader)

    def painted(name):
        node = nodes.new("ShaderNodeAttribute")
        node.attribute_name = name
        return node

    glow = nodes.new("ShaderNodeEmission")
    links.new(painted("paint").outputs["Color"], glow.inputs["Color"])
    gloss = nodes.new("ShaderNodeBsdfGlossy")
    gloss.inputs["Roughness"].default_value = 0.04
    body = nodes.new("ShaderNodeMixShader")
    body.inputs[0].default_value = polish
    links.new(glow.outputs[0], body.inputs[1])
    links.new(gloss.outputs[0], body.inputs[2])
    first = nodes.new("ShaderNodeMath")
    first.operation = "LESS_THAN"
    first.inputs[1].default_value = 1.5
    links.new(nodes.new("ShaderNodeLightPath").outputs["Ray Depth"], first.inputs[0])
    seen = nodes.new("ShaderNodeMath")
    seen.operation = "MULTIPLY"
    links.new(first.outputs[0], seen.inputs[0])
    links.new(painted("amount").outputs["Fac"], seen.inputs[1])
    mix = nodes.new("ShaderNodeMixShader")
    links.new(seen.outputs[0], mix.inputs[0])
    links.new(nodes.new("ShaderNodeBsdfTransparent").outputs[0], mix.inputs[1])
    links.new(body.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], output.inputs["Surface"])
    item = surface(label, rows, material)
    paint = np.ones((*rows.shape[:2], 4), dtype=np.float32)
    paint[..., :3] = color
    item.data.attributes.new("paint", "FLOAT_COLOR", "POINT").data.foreach_set("color", paint.ravel())
    item.data.attributes.new("amount", "FLOAT", "POINT").data.foreach_set("value", np.broadcast_to(amount, rows.shape[:2]).astype(np.float32).ravel())
    return item


def glint():
    """The dawn at the centre: a drop of light, half sunk in the glass where it fell, and what it lends the first rings."""
    rho = math.hypot(*CORE) / float(outline(math.atan2(CORE[1], CORE[0])))
    level = FACE * (1 - rho**SQUARE) ** (1 / SQUARE)
    a = np.linspace(0, 2 * math.pi, 160, endpoint=False)
    t = np.linspace(math.pi, 0, 80)[:, None]
    shade = world.ramp(np.sin(t), [(0.0, "#fff3d6"), (0.55, "dawn"), (0.85, "sunrise"), (1.0, "#ffc06a")])
    drop = lit("drop", DROP * np.stack([np.sin(t) * np.cos(a), np.sin(t) * np.sin(a), 0.7 * np.cos(t) + 0 * a], -1), shade, 1.0, polish=0.05)
    drop.location = (*CORE, level)
    r = np.linspace(0, 1, 120)[:, None]
    lent = lit("lent", 0.36 * np.stack([r * np.cos(a), r * np.sin(a), 0 * r * a], -1), world.lin("#ffe2a4"), 0.95 * (1 - r) ** 1.5, polish=0.0)
    lent.location = (*CORE, level - 0.10)
    return drop, lent


# ----------------------------------------------------------------- light

def light():
    """
    White light straight behind the glass, falling away on every side through
    blue to deep water. A ridge bends the view a little one way on its near
    side and the other way on its far side, so it is this fall of light that
    draws it, all the way round. Behind the camera a pale sky and two tall
    windows give the polish.
    """
    x, y, z = world._directions()
    lift = np.degrees(np.arcsin(np.clip(z, -1, 1)))
    aside = np.degrees(np.arctan2(x, np.maximum(y, 1e-6)))
    away = np.hypot(aside, lift - 5.0)
    ahead = world.ramp(away, [(0, "white"), (7, "mist"), (15, "sky"), (27, "#55a9da"), (47, "tide"), (76, "#2f86b8")])
    behind = world.ramp(lift, [(-90, "sky"), (-20, "#8ecbee"), (12, "haze"), (40, "white"), (90, "haze")])
    part = world.smooth(-0.15, 0.25, y)[..., None]
    color = behind * (1 - part) + ahead * part
    color = color + world._softbox(x, y, z, 142.0, 30.0, 0.10, 0.92, 7.0)
    color = color + world._softbox(x, y, z, -124.0, 10.0, -0.1, 0.80, 5.0)
    world._use_world(color.astype(np.float32))


# ----------------------------------------------------------------- scene

size = 1500 if final else 560
scene = world.start(size, size, samples=320 if final else 48)
scene.cycles.max_bounces = scene.cycles.transmission_bounces = 32
light()
# Held towards us, its face a little to the sky.
held = Matrix.Rotation(math.radians(62.0), 4, "X")
for item in (pebble(world.glass("pebble", tint="#5fc0de", density=0.4)), *glint()):
    item.matrix_world = held @ Matrix.Translation(item.location)
world.camera((0, -12, 0), (0, 0, 0), lens=186.0)
world.render(out)
