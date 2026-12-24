"""
The one world every Cryspar render is made in: still water at first light.

Everything is glass, because vitrification turns water to glass rather than
ice. The light is the site's own palette, so a render with a transparent
background sits on the page's sky as if it had been drawn there.

Run a scene with:
  Blender -b --factory-startup -P art/<scene>.py -- <out.png> [draft|final]
"""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

HEX = {
    "zenith": "#86c7ee",
    "sky": "#b5ddf5",
    "haze": "#d9eefa",
    "mist": "#f1f8fd",
    "low": "#e6f3fc",
    "sea": "#c5e3f6",
    "tide": "#1b6a94",
    "tide_deep": "#135377",
    "abyss": "#0b3954",
    "trench": "#072a40",
    "dawn": "#ffe8b8",
    "sunrise": "#ffd08f",
    "white": "#ffffff",
}


def lin(value):
    """An sRGB hex color (or a palette name) as a linear RGB array."""
    value = HEX.get(value, value).lstrip("#")
    srgb = np.array([int(value[i : i + 2], 16) / 255 for i in (0, 2, 4)])
    return np.where(srgb <= 0.04045, srgb / 12.92, ((srgb + 0.055) / 1.055) ** 2.4)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def ramp(x, stops):
    """Piecewise-linear color over x. `stops` is [(position, color), ...] in rising order."""
    positions = [stop[0] for stop in stops]
    colors = np.array([lin(stop[1]) if isinstance(stop[1], str) else stop[1] for stop in stops])
    return np.stack([np.interp(x, positions, colors[:, c]) for c in range(3)], axis=-1)


def start(width, height, samples=64, transparent=True):
    """An empty scene with the site's color handling: what is #b5ddf5 here is #b5ddf5 there."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    for device in prefs.devices:
        device.use = device.type != "CPU"
    scene.render.engine = "CYCLES"
    scene.cycles.device = "GPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.012
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 24
    scene.cycles.transmission_bounces = 20
    scene.cycles.glossy_bounces = 8
    scene.cycles.transparent_max_bounces = 16
    scene.cycles.caustics_reflective = True
    scene.cycles.caustics_refractive = True
    scene.cycles.sample_clamp_indirect = 6.0
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = transparent
    # The body of the glass shows the refracted world; only the space around it is clear.
    scene.cycles.film_transparent_glass = False
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0
    scene.view_settings.gamma = 1
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "16"
    return scene


def _directions(width=2048, height=1024):
    """The world direction of every pixel of an equirectangular map, as Cycles reads it."""
    u = (np.arange(width) + 0.5) / width
    v = (np.arange(height) + 0.5) / height
    phi = -(u - 0.5) * 2 * math.pi
    theta = (1 - v) * math.pi
    sin_t = np.sin(theta)[:, None]
    x = sin_t * np.cos(phi)[None, :]
    y = sin_t * np.sin(phi)[None, :]
    z = np.repeat(np.cos(theta)[:, None], width, axis=1)
    return x, y, z


def _use_world(pixels):
    height, width, _ = pixels.shape
    image = bpy.data.images.new("light", width, height, float_buffer=True, alpha=False)
    image.colorspace_settings.name = "Linear Rec.709"
    rgba = np.ones((height, width, 4), dtype=np.float32)
    rgba[..., :3] = pixels
    image.pixels.foreach_set(rgba.ravel())
    image.pack()
    world = bpy.data.worlds.new("light")
    bpy.context.scene.world = world
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    nodes.clear()
    texture = nodes.new("ShaderNodeTexEnvironment")
    texture.image = image
    texture.interpolation = "Cubic"
    background = nodes.new("ShaderNodeBackground")
    output = nodes.new("ShaderNodeOutputWorld")
    links.new(texture.outputs["Color"], background.inputs["Color"])
    links.new(background.outputs["Background"], output.inputs["Surface"])


def _softbox(x, y, z, azimuth, width, low, high, strength, soft=0.05):
    """A tall light behind the camera. Azimuth in degrees from the view axis (0 = behind the object)."""
    angle = np.degrees(np.arctan2(x, y))
    distance = np.abs((angle - azimuth + 180) % 360 - 180)
    edge = width * soft * 6
    band = 1 - smooth(width / 2 - edge, width / 2 + edge, distance)
    lift = smooth(low - 0.05, low + 0.05, z) * (1 - smooth(high - 0.05, high + 0.05, z))
    return (band * lift * strength)[..., None]


def dawn(sun_azimuth=-24.0, sun_strength=5.0, edge=0.85, boxes=True):
    """
    First light, for renders on the page's pale sky. The camera looks along +Y.

    Behind the object is the site's own sky and sea. To the sides the light
    deepens to blue, which is what draws the edge of clear glass, and two
    tall lights behind the camera give it its long highlights.
    """
    x, y, z = _directions()
    # The horizon is a soft passage of light here, never a hard line: glass would
    # repeat a line as bands across the object.
    color = ramp(
        z,
        [(-1.0, "haze"), (-0.55, "#cfe7f7"), (-0.24, "#a9d5ef"), (-0.10, "sea"), (0.02, "white"),
         (0.12, "low"), (0.34, "sky"), (0.78, "zenith"), (1.0, "zenith")],
    )
    # The deepening at the sides.
    front = y / np.maximum(np.sqrt(x * x + y * y), 1e-6)
    side = smooth(0.62, 0.05, front) * (1 - smooth(0.25, 0.8, -front) * 0.55)
    lift = 1 - 0.45 * smooth(0.35, 0.95, np.abs(z))
    amount = (side * lift * edge)[..., None]
    deep = ramp(np.abs(z), [(0.0, "tide"), (0.5, "#2f7fab"), (1.0, "sky")])
    color = color * (1 - amount) + deep * amount
    # The sun, low, with its halo.
    azimuth = math.radians(sun_azimuth)
    sun = np.array([math.sin(azimuth), math.cos(azimuth), 0.035])
    sun /= np.linalg.norm(sun)
    angle = np.degrees(np.arccos(np.clip(x * sun[0] + y * sun[1] + z * sun[2], -1, 1)))
    disc = (1 - smooth(4.0, 5.6, angle)) * sun_strength
    halo = np.exp(-((angle / 13.0) ** 2)) * 0.55
    color = color + (disc + halo)[..., None] * lin("dawn")
    if boxes:
        color = color + _softbox(x, y, z, 146, 20, 0.0, 0.86, 3.4)
        color = color + _softbox(x, y, z, -128, 9, -0.05, 0.7, 2.2)
    _use_world(color.astype(np.float32))


def deep(glow=1.0, rim=3.0):
    """Deep water, for renders on the dark sections of the page."""
    x, y, z = _directions()
    color = ramp(z, [(-1.0, "#031a29"), (-0.2, "trench"), (0.15, "abyss"), (0.6, "tide_deep"), (1.0, "tide")])
    # A pale glow behind the object, as if light were reaching down through water.
    centre = np.degrees(np.arccos(np.clip(y * 0.97 + z * 0.24, -1, 1)))
    color = color + (np.exp(-((centre / 34.0) ** 2)) * 0.34 * glow)[..., None] * lin("zenith")
    color = color + _softbox(x, y, z, 104, 13, -0.35, 0.9, rim) * lin("sky")
    color = color + _softbox(x, y, z, -108, 9, -0.35, 0.9, rim * 0.8) * lin("zenith")
    color = color + _softbox(x, y, z, 152, 12, 0.05, 0.8, rim * 0.45) * lin("white")
    top = smooth(0.90, 0.985, z)[..., None] * lin("haze") * 1.6 * glow
    _use_world((color + top).astype(np.float32))


def _principled(name):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    shader = next(node for node in nodes if node.type == "BSDF_PRINCIPLED")
    output = next(node for node in nodes if node.type == "OUTPUT_MATERIAL")
    return material, nodes, material.node_tree.links, shader, output


def glass(name="glass", tint="sky", density=0.0, roughness=0.0, ior=1.45):
    """Clear glass. `density` tints it by thickness, so the deeper the glass the bluer it reads."""
    material, nodes, links, shader, output = _principled(name)
    shader.inputs["Base Color"].default_value = (1, 1, 1, 1)
    shader.inputs["Transmission Weight"].default_value = 1
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["IOR"].default_value = ior
    if density > 0:
        volume = nodes.new("ShaderNodeVolumeAbsorption")
        volume.inputs["Color"].default_value = (*lin(tint), 1)
        volume.inputs["Density"].default_value = density
        links.new(volume.outputs["Volume"], output.inputs["Volume"])
    return material


def light(name, color="dawn", strength=2.0):
    """A shape that gives light: the sun, a warm rung, a vessel carrying the solution."""
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes, links = material.node_tree.nodes, material.node_tree.links
    nodes.clear()
    emission = nodes.new("ShaderNodeEmission")
    emission.inputs["Color"].default_value = (*lin(color), 1)
    emission.inputs["Strength"].default_value = strength
    output = nodes.new("ShaderNodeOutputMaterial")
    links.new(emission.outputs["Emission"], output.inputs["Surface"])
    return material


def camera(location, target, lens=85.0, sensor=36.0, ortho=None):
    data = bpy.data.cameras.new("camera")
    data.sensor_width = sensor
    data.lens = lens
    if ortho:
        data.type = "ORTHO"
        data.ortho_scale = ortho
    item = bpy.data.objects.new("camera", data)
    item.location = location
    direction = Vector(target) - Vector(location)
    item.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(item)
    bpy.context.scene.camera = item
    return item


def mesh(name, vertices, faces, material=None, smooth_shading=True):
    data = bpy.data.meshes.new(name)
    data.from_pydata([tuple(v) for v in vertices], [], [tuple(int(i) for i in f) for f in faces])
    data.update()
    if smooth_shading:
        data.shade_smooth()
    if material:
        data.materials.append(material)
    item = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(item)
    return item


def arguments():
    """The output path and whether this is a draft."""
    rest = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    out = os.path.abspath(rest[0]) if rest else "/tmp/render.png"
    return out, (len(rest) > 1 and rest[1] == "final"), rest[2:]


def render(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
