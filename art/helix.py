"""
DNA in clear blue glass, with one rung in first light: the one letter that
gene editing would change. It rises out of still water and fades into the
light above: the bottom edge of the picture is the waterline, where the page
draws its reflection.

The proportions follow the molecule where they matter to the eye. It is
right-handed; ten pairs make a turn; the two strands stand closer on one side
than the other, which is what makes a narrow groove and a wide one; and each
rung is a long base meeting a short one.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import bpy
import numpy as np
import openvdb
import world
from ice_and_glass import hang_windows, start
from mathutils import Matrix
from world import lin, ramp, smooth

out, final, rest = world.arguments()
option = lambda key, default: type(default)(next((a.split("=")[1] for a in rest if a.startswith(key + "=")), default))

PITCH = option("pitch", 2.9)          # height of one turn, where the radius is 1
TURNS = option("turns", 2.5)
PAIRS = 10                            # to a turn
GROOVE = math.radians(option("groove", 146.0))  # the angle between the strands, across the narrow groove
HEIGHT = PITCH * TURNS
BELOW = 0.45 * PITCH                  # how far it goes on under the water
STRAND = (option("thick", 0.105), option("wide", 0.150))  # half its depth, half its width
RUNG = (0.050, 0.078)                 # half its height, half its width
LIT = option("lit", 12)               # the rung that holds the light


# ---------------------------------------------------------------- the molecule

def strands(x, y, z):
    """Distance to the two backbones. A strand is a slightly flattened rod, so it catches light along its face."""
    rho = np.sqrt(x * x + y * y)
    theta = np.arctan2(y, x)
    climb = PITCH / (2 * math.pi)
    square = math.cos(math.atan(climb))
    d = np.full(x.shape, 9.0, dtype=np.float32)
    for side in (-GROOVE / 2, GROOVE / 2):
        # Right-handed: the angle grows with the height.
        above = z - (theta - side) * climb
        above = (above + PITCH / 2) % PITCH - PITCH / 2
        q = np.sqrt(((rho - 1) / STRAND[0]) ** 2 + (above * square / STRAND[1]) ** 2)
        d = np.minimum(d, (q - 1) * STRAND[0])
    return d


def rung(i):
    """The two halves of rung i, as (from, to) pairs. They stop just short of the strands, which stay clear and whole."""
    z = (i + 0.5) * PITCH / PAIRS
    middle = z / PITCH * 2 * math.pi
    a, b = (np.array([math.cos(middle + s * GROOVE / 2), math.sin(middle + s * GROOVE / 2), 0]) for s in (-1, 1))
    along = (b - a) / np.linalg.norm(b - a)
    length = np.linalg.norm(b - a)
    a, b = a + along * option("inset", 0.16), b - along * option("inset", 0.16)
    # A long base meets a short one, on either side.
    meet = a + (b - a) * (0.57 if (i * 7) % 5 in (0, 1, 3) else 0.43)
    gap = 0.030
    up = np.array([0, 0, z])
    return [(a + up, meet - along * gap + up), (meet + along * gap + up, b + up)], along


def bar(p, a, b, across):
    """A flat rounded bar from a to b."""
    axis = b - a
    length = np.linalg.norm(axis)
    axis = axis / length
    q = p - a
    t = q @ axis
    ends = RUNG[0]
    over = t - np.clip(t, ends, length - ends)
    side = q @ across
    return (np.sqrt((over / ends) ** 2 + (side / RUNG[1]) ** 2 + (q[..., 2] / RUNG[0]) ** 2) - 1) * RUNG[0]


def surface(distance, low, high, step):
    """The surface where distance() is zero, found on a fine grid between two corners."""
    low = np.asarray(low, dtype=np.float32)
    counts = np.ceil((np.asarray(high) - low) / step).astype(int) + 1
    x, y, z = (low[i] + step * np.arange(counts[i], dtype=np.float32) for i in range(3))
    grid = np.empty(counts, dtype=np.float32)
    for first in range(0, counts[2], 32):
        grid[:, :, first : first + 32] = distance(*np.meshgrid(x, y, z[first : first + 32], indexing="ij"))
    volume = openvdb.FloatGrid(float(step * 4))
    volume.copyFromArray(np.clip(grid, -step * 4, step * 4))
    points, quads = volume.convertToQuads(0.0)
    return points * step + low, quads


def pieces(step):
    """The two strands, as one mesh; the rungs but the lit one, as another; and the lit rung."""
    backbone = surface(strands, (-1.25, -1.25, -BELOW), (1.25, 1.25, HEIGHT + 0.02), step)
    rungs = {i: [] for i in range(-int(BELOW / PITCH * PAIRS), int(TURNS * PAIRS)) if not at_the_waterline(i)}
    for i in rungs:
        halves, along = rung(i)
        across = np.cross([0, 0, 1], along)
        for a, b in halves:
            part = lambda x, y, z: bar(np.stack([x, y, z], -1), a, b, across).astype(np.float32)
            rungs[i].append(surface(part, np.minimum(a, b) - 0.12, np.maximum(a, b) + 0.12, step * 0.75))
    lit = rungs.pop(LIT)
    return backbone, joined([half for halves in rungs.values() for half in halves]), joined(lit)


def at_the_waterline(i):
    """Whether the edge of the picture would slice through rung i. Such a sliver is left out."""
    heights = [height(end[None])[0] for half in rung(i)[0] for end in half]
    return min(heights) < 0.03 and max(heights) > -0.10


def joined(meshes):
    before = np.cumsum([0] + [len(points) for points, _ in meshes])
    return np.concatenate([points for points, _ in meshes]), np.concatenate([quads + n for (_, quads), n in zip(meshes, before)])


def quick_mesh(name, points, quads, material):
    data = bpy.data.meshes.new(name)
    data.vertices.add(len(points))
    data.vertices.foreach_set("co", np.asarray(points, dtype=np.float32).ravel())
    data.loops.add(len(quads) * 4)
    data.loops.foreach_set("vertex_index", np.asarray(quads, dtype=np.int32).ravel())
    data.polygons.add(len(quads))
    data.polygons.foreach_set("loop_start", np.arange(0, len(quads) * 4, 4, dtype=np.int32))
    data.update(calc_edges=True)
    data.shade_smooth()
    data.materials.append(material)
    item = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(item)
    return item


# ---------------------------------------------------------------- the light

def quiet_light():
    """
    First light without the sun: the lit rung is the only warm thing here. Pale
    behind the glass and deeper at the sides, which is what draws its edges;
    and two tall windows behind the camera, which only its surface reflects.
    """
    x, y, z = world._directions()
    color = ramp(z, [(-1.0, "zenith"), (-0.5, "sky"), (-0.1, "haze"), (0.25, "white"), (0.6, "mist"), (1.0, "sky")])
    away = np.degrees(np.arccos(np.clip(y, -1, 1)))
    around = smooth(option("e0", 40.0), option("e1", 84.0), away)[..., None] * option("edge", 0.9)
    edge = ramp(away, [(40, "zenith"), (62, "#6fbce8"), (86, option("side", "#2f86b8")), (120, "#5fb0de"), (180, "zenith")])
    color = color * (1 - around) + edge * around
    world._use_world(color.astype(np.float32))

    lights = world._softbox(x, y, z, 128, 22, -0.35, 0.86, option("key", 7.0)) + world._softbox(x, y, z, -120, 9, -0.35, 0.7, option("fill", 3.0))
    hang_windows(lights[..., 0], within=0)


# ---------------------------------------------------------------- the picture

FAR = option("far", 19.0)
LOW, HIGH = option("water", -2.96), option("top", 4.02)          # the picture's edges, where the molecule stands
LEFT, RIGHT = -2.36, 2.10


def pose():
    """Leaning a little, and its top a little away from us."""
    # Turned so that the lit rung lies across the middle of a wide groove, with nothing in front of it.
    middle = (LIT + 0.5) / PAIRS * 360
    turn = Matrix.Rotation(math.radians(90 - middle + option("spin", 0.0)), 4, "Z")
    away = Matrix.Rotation(math.radians(-option("away", 10.0)), 4, "X")
    lean = Matrix.Rotation(math.radians(option("lean", -17.0)), 4, "Y")
    return lean @ away @ turn @ Matrix.Translation((0, 0, -HEIGHT / 2))


def height(points):
    """How far above the waterline we see these points."""
    turned = (points - [0, 0, HEIGHT / 2]) @ np.array(pose().to_3x3()).T
    return turned[:, 2] * FAR / (FAR + turned[:, 1]) - LOW


def presence(points):
    """How much of the glass is here: it thins out into the light above, and pales with distance and close to the water."""
    turned = (points - [0, 0, HEIGHT / 2]) @ np.array(pose().to_3x3()).T
    top = 1 - smooth(HEIGHT - option("fade", 1.05), HEIGHT, points[:, 2])
    water = 1 - option("mist", 0.30) * (1 - smooth(0.0, 0.34, height(points)))
    return top * water * (1 - option("pale", 0.45) * smooth(-0.4, 1.7, turned[:, 1]))


def lit_glass():
    """
    Glass with light in it: palest where you look straight into it, deeper at
    the edges. The glass near it reflects it. Seen through a strand, though, it
    is as blue as the other rungs: warm light filtered by blue glass only
    turns to olive and grey.
    """
    material = bpy.data.materials.new("letter")
    material.use_nodes = True
    nodes, links = material.node_tree.nodes, material.node_tree.links
    nodes.clear()
    facing = nodes.new("ShaderNodeLayerWeight")
    facing.inputs["Blend"].default_value = 0.5
    shade = nodes.new("ShaderNodeValToRGB")
    stops = [(0.0, "#fff6e0"), (0.30, "dawn"), (0.72, "sunrise"), (1.0, "#f7b45c")]
    while len(shade.color_ramp.elements) < len(stops):
        shade.color_ramp.elements.new(0.5)
    for element, (at, color) in zip(shade.color_ramp.elements, stops):
        element.position, element.color = at, (*lin(color), 1)
    path = nodes.new("ShaderNodeLightPath")
    through = nodes.new("ShaderNodeMix")
    through.data_type = "RGBA"
    next(i for i in through.inputs if i.identifier == "B_Color").default_value = (*lin("#9fd0f0"), 1)
    emission = nodes.new("ShaderNodeEmission")
    gloss = nodes.new("ShaderNodeBsdfGlossy")
    gloss.inputs["Roughness"].default_value = 0.04
    fresnel = nodes.new("ShaderNodeFresnel")
    fresnel.inputs["IOR"].default_value = 1.45
    mix = nodes.new("ShaderNodeMixShader")
    output = nodes.new("ShaderNodeOutputMaterial")
    links.new(facing.outputs["Facing"], shade.inputs["Fac"])
    links.new(path.outputs["Transmission Depth"], through.inputs[0])
    links.new(shade.outputs["Color"], next(i for i in through.inputs if i.identifier == "A_Color"))
    links.new(next(o for o in through.outputs if o.identifier == "Result_Color"), emission.inputs["Color"])
    links.new(fresnel.outputs[0], mix.inputs[0])
    links.new(emission.outputs[0], mix.inputs[1])
    links.new(gloss.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], output.inputs["Surface"])
    return material


def photograph(parts, mask):
    """The molecule as linear premultiplied pixels; or, as a mask, how much of it should show."""
    high = 1800 if final else option("h", 760)
    wide = round(high * (RIGHT - LEFT) / (HIGH - LOW))
    scene = start(wide, high, 32 if mask else option("spp", 256 if final else 64))
    if mask:
        scene.cycles.use_denoising = False
        shown = bpy.data.materials.new("mask")
        shown.use_nodes = True
        nodes, links = shown.node_tree.nodes, shown.node_tree.links
        nodes.clear()
        attribute = nodes.new("ShaderNodeAttribute")
        attribute.attribute_name = "presence"
        emission = nodes.new("ShaderNodeEmission")
        output = nodes.new("ShaderNodeOutputMaterial")
        links.new(attribute.outputs["Fac"], emission.inputs["Strength"])
        links.new(emission.outputs[0], output.inputs["Surface"])
        materials = [shown, shown, world.light("letter", "white", 1.0)]
    else:
        quiet_light()
        clear = world.glass("strands", tint="#4ba3d6", density=option("density", 1.1), ior=option("ior", 1.33))
        # The rungs are colored at their surface, not in their depth, or they would be dark where one is seen end on.
        blue = world.glass("rungs", ior=option("ior", 1.33))
        shader = next(node for node in blue.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
        shader.inputs["Base Color"].default_value = (*lin(option("rungs", "#a3d3f0")), 1)
        materials = [clear, blue, lit_glass()]
    for name, (points, quads), material in zip(("strands", "rungs", "letter"), parts, materials):
        item = quick_mesh(name, points, quads, material)
        item.matrix_world = pose()
        item.data.attributes.new("presence", "FLOAT", "POINT").data.foreach_set("value", presence(points).astype(np.float32))
    camera = world.camera((0, -FAR, 0), (0, 0, 0), lens=36 * FAR / (HIGH - LOW))
    camera.data.shift_x = (LEFT + RIGHT) / 2 / (HIGH - LOW)
    camera.data.shift_y = (LOW + HIGH) / 2 / (HIGH - LOW)
    camera.data.dof.use_dof = option("blur", 1.0) > 0
    camera.data.dof.focus_distance = FAR - option("focus", 0.7)
    camera.data.dof.aperture_fstop = option("fstop", 0.42)
    path = os.path.join(bpy.app.tempdir, "helix.exr")
    scene.render.image_settings.file_format = "OPEN_EXR"
    scene.render.image_settings.color_depth = "32"
    world.render(path)
    image = bpy.data.images.load(path)
    pixels = np.empty(wide * high * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    return pixels.reshape(high, wide, 4)


def picture():
    parts = pieces(option("step", 0.010 if final else 0.016))
    glass, mask = photograph(parts, mask=False), photograph(parts, mask=True)
    pixels = glass * np.clip(mask[..., :1] / np.maximum(mask[..., 3:], 1e-4), 0, 1)
    high, wide, _ = pixels.shape
    scene = world.start(wide, high)
    image = bpy.data.images.new("helix", wide, high, alpha=True, float_buffer=True)
    image.colorspace_settings.name = "Linear Rec.709"
    image.alpha_mode = "PREMUL"
    image.pixels.foreach_set(pixels.astype(np.float32).ravel())
    image.save_render(out, scene=scene)


if __name__ == "__main__":
    picture()
