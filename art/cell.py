"""
One living cell, as a glassmaker would make it: a paperweight.

The membrane is the clear, slightly irregular outside of the glass, with a
base it rests on. The nucleus is a ball of deeper blue glass, and in it, as
milk-white threads are laid into Venetian glass, lies one long coiled thread:
the DNA. One short length of it holds first light. The small lenses around it
stand for everything else a cell carries.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import bpy
import numpy as np
import world
from ice_and_glass import ball, daylight, hang_windows, open_to_daylight, start, window_light
from world import lin, ramp, smooth

out, final, rest = world.arguments()
option = lambda key, default: type(default)(next((a.split("=")[1] for a in rest if a.startswith(key + "=")), default))
SIZE = option("size", 1300 if final else 480)

IOR = 1.45                                      # of the clear glass; what lies in it is given relative to this
BASE = option("base", -0.90)                    # the height of the flat base it rests on
HEART = np.array([-0.05, -0.04, 0.03])          # the middle of the nucleus
NUCLEUS = option("nucleus", 0.315)              # its radius; the glass around it magnifies it by half
BLUE = option("blue", "#2580b4")                # the nucleus, looking through the middle of it


# ---------------------------------------------------------------- the light

def quiet_light():
    """
    First light without the sun, as for the two drops: pale behind the glass
    and deeper at the sides, which is what draws its edge. Clear glass turns
    the world upside down, so the sky is painted below and the water above.
    """
    x, y, z = world._directions()
    color = ramp(z, [(-1.0, "#4d9ccb"), (-0.72, "zenith"), (-0.40, "sky"), (-0.10, "haze"), (0.16, "#f6fcff"), (0.30, "#eaf7fe"),
                     (0.48, "haze"), (0.66, "sky"), (0.84, "zenith"), (1.0, "#4d9ccb")])
    away = np.degrees(np.arccos(np.clip(y, -1, 1)))
    around = smooth(option("e0", 44.0), option("e1", 74.0), away)[..., None] * option("edge", 0.95)
    edge = ramp(away, [(44, "#8ccbef"), (58, "#5fb0de"), (72, "#2f86b8"), (86, "tide"), (104, "tide"), (130, "#2f86b8"), (180, "#5fb0de")])
    color = color * (1 - around) + edge * around
    world._use_world(color.astype(np.float32))

    lights = window_light(x, y, z, (option("k0", 130.0), option("k1", 108.0)), (12, 64), 2.5) * option("key", 24.0)
    lights = lights + window_light(x, y, z, (-118, -111), (-26, 40), 1.6) * option("fill", 7.0)
    hang_windows(lights, within=option("within", 0.10))


# ---------------------------------------------------------------- the forms

def wander(d, seed, amount, waves=7, pitch=2.2):
    """A few slow waves over a sphere: what makes a living thing not quite round."""
    rng = np.random.default_rng(seed)
    total = np.zeros(d.shape[:-1])
    for _ in range(waves):
        total += np.cos(d @ (rng.normal(size=3) * pitch) + rng.uniform(0, 6.28))
    return total * amount / math.sqrt(waves / 2)


def membrane(d):
    """The outside: a soft pebble, a little wider than high, polished flat underneath."""
    p = d * (1 + wander(d, option("seed", 5), option("wander", 0.018)))[:, None] * [1.0, 0.95, option("tall", 0.95)]
    floor, soft = BASE, option("foot", 0.16)
    near = np.maximum(soft - np.abs(p[:, 2] - floor), 0)
    p[:, 2] = np.maximum(p[:, 2], floor) + near * near / (4 * soft)
    return p


def inner_wall(d):
    """The inside of the membrane. The glass magnifies it by half, so this stands just within the edge."""
    p = d * (1 + wander(d, option("seed", 5), option("wander", 0.018)))[:, None]
    p = p * [option("wall", 0.67), 0.64, option("wall_z", 0.612)] + [0, 0, option("wall_up", 0.012)]
    if option("wall_floor", -9.0) > -9:
        floor, soft = option("wall_floor", -9.0), option("wall_foot", 0.20)
        near = np.maximum(soft - np.abs(p[:, 2] - floor), 0)
        p[:, 2] = np.maximum(p[:, 2], floor) + near * near / (4 * soft)
    return p


def lens(middle, axis, size, thin):
    """A small lentil of glass."""
    axis = np.asarray(axis, dtype=float) / np.linalg.norm(axis)

    def shape(d):
        along = d @ axis
        return np.asarray(middle) + size * (d - np.outer(along, axis) * (1 - thin))

    return shape


def thread():
    """
    The one long thread, as points along its middle: wound turn beside turn on
    a ball inside the nucleus, not quite evenly, with both ends curling away
    into the middle of it.
    """
    turns = option("loops", 8.0)
    t = np.linspace(0, 1, 9000)
    low, high = option("first", 0.10), option("last", 0.92)
    lift = np.cos(math.pi * (low + (high - low) * t)) + option("uneven", 0.012) * np.sin(2 * math.pi * 5.3 * t + 0.6)
    wide = np.sqrt(np.clip(1 - lift * lift, 0, 1))
    angle = 2 * math.pi * turns * t + math.radians(option("from", 0.0))
    path = np.stack([wide * np.cos(angle), wide * np.sin(angle), lift], -1)
    path *= (1 - option("breath", 0.05) * (0.5 + 0.5 * np.sin(2 * math.pi * 6.1 * t + 1.0)))[:, None]
    dive = option("dive", 0.10)
    path *= (0.25 + 0.75 * smooth(0, dive, np.minimum(t, 1 - t)))[:, None]
    path *= NUCLEUS * option("skein", 0.80)
    # Turned to face us a little from above.
    tilt, roll = math.radians(option("tilt", 28.0)), math.radians(option("roll", 24.0))
    turn = np.array([[1, 0, 0], [0, math.cos(tilt), math.sin(tilt)], [0, -math.sin(tilt), math.cos(tilt)]])
    turn = turn @ np.array([[math.cos(roll), 0, math.sin(roll)], [0, 1, 0], [-math.sin(roll), 0, math.cos(roll)]])
    return path @ turn + HEART


def twisted(path, apart, pitch):
    """Two strands wound closely around that line, right-handed, as DNA is."""
    ahead = np.gradient(path, axis=0)
    ahead /= np.linalg.norm(ahead, axis=1, keepdims=True)
    outward = path - HEART
    outward = outward - ahead * np.sum(outward * ahead, axis=1, keepdims=True)
    outward /= np.maximum(np.linalg.norm(outward, axis=1, keepdims=True), 1e-9)
    side = np.cross(ahead, outward)
    length = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])
    turned = 2 * math.pi * length / pitch
    around = outward * np.cos(turned)[:, None] + side * np.sin(turned)[:, None]
    return path + around * apart, path - around * apart


def cord(name, points, thick, material):
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "3D"
    data.bevel_depth, data.bevel_resolution, data.use_fill_caps = thick, 4, True
    spline = data.splines.new("POLY")
    spline.points.add(len(points) - 1)
    spline.points.foreach_set("co", np.concatenate([points, np.ones((len(points), 1))], 1).astype(np.float32).ravel())
    spline.use_smooth = True
    data.materials.append(material)
    item = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(item)
    return item


def taken(color, depth):
    """What colored glass takes out of the light over each unit of its depth, if it shows this color where it is this deep."""
    return -np.log(np.maximum(lin(color), 1e-4)) / depth


def stained(name, color, depth, ior):
    """Colored glass: it shows this color where it is this deep, and pales as it thins."""
    absorbed = taken(color, depth)
    density = float(absorbed.max()) * 1.02
    material = world.glass(name, tint="white", density=density, ior=ior)
    volume = next(node for node in material.node_tree.nodes if node.type == "VOLUME_ABSORPTION")
    volume.inputs["Color"].default_value = (*(1 - absorbed / density), 1)
    return material


def milk(letter):
    """
    Milk glass: white, and lit through as well as lit. Around one point of the
    thread it holds first light, which fades out along the thread both ways.
    """
    material, nodes, links, shader, output = world._principled("milk")
    shader.inputs["Base Color"].default_value = (*lin("#f4fafe"), 1)
    shader.inputs["Roughness"].default_value = 0.22
    shader.inputs["Emission Color"].default_value = (*lin("#dff0fb"), 1)
    shader.inputs["Emission Strength"].default_value = option("milk", 0.10)
    through = nodes.new("ShaderNodeBsdfTranslucent")
    through.inputs["Color"].default_value = (*lin("#f4fafe"), 1)
    thin = nodes.new("ShaderNodeMixShader")
    thin.inputs[0].default_value = option("thin", 0.30)
    links.new(shader.outputs[0], thin.inputs[1])
    links.new(through.outputs[0], thin.inputs[2])

    place = nodes.new("ShaderNodeNewGeometry")
    away = nodes.new("ShaderNodeVectorMath")
    away.operation = "DISTANCE"
    away.inputs[1].default_value = tuple(letter)
    near = nodes.new("ShaderNodeMapRange")
    near.interpolation_type = "SMOOTHSTEP"
    near.inputs["From Min"].default_value = option("l0", 0.012)
    near.inputs["From Max"].default_value = option("l1", 0.045)
    near.inputs["To Min"].default_value, near.inputs["To Max"].default_value = 1, 0
    glow = nodes.new("ShaderNodeEmission")
    glow.inputs["Strength"].default_value = option("glint", 1.05)
    # It is given what the blue glass before it will take out, so that it leaves as dawn.
    depth = NUCLEUS * (1 - option("skein", 0.80)) * 1.1
    glow.inputs["Color"].default_value = (*(lin("dawn") * np.exp(taken(BLUE, 2 * NUCLEUS) * depth)), 1)
    mix = nodes.new("ShaderNodeMixShader")
    links.new(place.outputs["Position"], away.inputs[0])
    links.new(away.outputs["Value"], near.inputs["Value"])
    links.new(near.outputs["Result"], mix.inputs[0])
    links.new(thin.outputs[0], mix.inputs[1])
    links.new(glow.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], output.inputs["Surface"])
    return material


# ---------------------------------------------------------------- the picture

def picture():
    scene = start(SIZE, SIZE, option("spp", 320 if final else 64))
    quiet_light()
    daylight(option("day", 5.0), toward=(0.42, 0.66, -0.62), angle=option("soft", 25.0))
    clear = world.glass("clear", tint="#5fb0de", density=option("density", 0.10), ior=IOR)
    ball("membrane", membrane, open_to_daylight(clear), 8 if final else 7)
    # The membrane has a second wall, where the glass within begins: the fine line inside the edge.
    if option("wall_on", 1):
        ball("wall", inner_wall, open_to_daylight(world.glass("within", ior=option("w_ior", 0.95))), 8 if final else 7)

    nucleus = lambda d: HEART + d * (NUCLEUS * (1 + wander(d, 11, 0.012)))[:, None]
    ball("nucleus", nucleus, open_to_daylight(stained("nucleus", BLUE, 2 * NUCLEUS, option("n_ior", 1.05))))
    points = thread()
    letter = points[int(len(points) * option("at", 0.50))]
    if option("twist", 0.0) > 0:
        for strand in twisted(points, option("twist", 0.0), option("pitch", 0.045)):
            cord("thread", strand, option("thick", 0.0070), milk(letter))
    else:
        cord("thread", points, option("thick", 0.0070), milk(letter))

    if option("bare", 0):
        world.camera((0, -14, 0.0), (0, 0, 0), lens=235)
        return world.render(out)
    clear = world.glass("lens", ior=option("l_ior", 0.80))
    shader = next(node for node in clear.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    shader.inputs["Base Color"].default_value = (*lin("#e3f2fc"), 1)
    for middle, axis, size, thin in [
        # Three together at the right, two at the left, and a pair of small ones.
        ((0.46, -0.12, -0.05), (0.8, -0.6, 0.35), 0.118, 0.44),
        ((0.55, 0.02, 0.17), (0.6, -0.5, 0.6), 0.062, 0.50),
        ((0.30, -0.22, -0.36), (0.4, -0.5, 0.8), 0.088, 0.42),
        ((-0.52, -0.12, -0.16), (-0.8, -0.6, 0.3), 0.104, 0.44),
        ((-0.40, -0.16, 0.36), (-0.6, -0.5, -0.5), 0.076, 0.48),
        ((-0.10, -0.18, 0.50), (0.1, -0.4, 0.9), 0.050, 0.46),
        ((-0.22, -0.24, -0.45), (-0.2, -0.4, 0.9), 0.056, 0.46),
    ]:
        ball("lens", lens(middle, axis, size, thin), clear, 5)
    world.camera((0, -14, 0.0), (0, 0, 0), lens=235)
    world.render(out)


if __name__ == "__main__":
    picture()
