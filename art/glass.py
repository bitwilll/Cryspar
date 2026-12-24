"""
The glass of the figure, shared by figure.py, stages.py and family.py.

Real glass in the shape of a body is restless: light is mirrored about inside
it and comes out as knots and sparks at the jaw, in the armpits and between the
thighs. So what the eye sees is worked out from the form instead. A limb of
glass is a lens. It takes in the world from one side to the other, turns it
around and squeezes it into its own width. `seen` follows that one bend, in and
out again, and looks up what lies there in a painted world; `polish` lays the
mirrored light on top.

Both follow the form a little softened, so that a band of light runs clean from
hip to ankle, and both grow quiet where two limbs meet: over the hips and in
front of the shoulders. All of that is worked out once for the body (`dress`)
and carried by the mesh.
"""
import math
import os

import bpy
import numpy as np
import body
import world
from world import lin, smooth

TURN = math.radians(-16)  # the figure stands turned a little toward the left of the page


# ------------------------------------------------------------------- the form
def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


class Net:
    """A surface as a net of points, over which values can run as warmth would."""

    def __init__(self, points, faces, group=None):
        one, two = faces.ravel(), np.roll(faces, -1, axis=1).ravel()
        if group is not None:
            one, two = group[one], group[two]
        count = len(points)
        apart = one != two
        ways = np.unique(np.minimum(one, two)[apart].astype(np.int64) * count + np.maximum(one, two)[apart])
        self.one, self.two = ways // count, ways % count
        length = np.linalg.norm(points[self.one] - points[self.two], axis=1)
        self.weight = 1 / np.maximum(length, length.mean() / 6)  # near points count for more, so that nothing drifts
        self.total = self._sum(self.weight, self.weight)
        self.step = (self._sum(self.weight * length**2, self.weight * length**2) / self.total).mean()

    def _sum(self, one, two):
        return np.bincount(self.one, one, self._count()) + np.bincount(self.two, two, self._count())

    def _count(self):
        return int(max(self.one.max(), self.two.max())) + 1

    def spread(self, values, reach):
        """The values after each has spread out by `reach` meters."""
        for _ in range(round(4 * reach**2 / self.step)):
            around = [self._sum(self.weight * values[self.two, i], self.weight * values[self.one, i]) for i in range(3)]
            values = 0.5 * values + 0.5 * np.stack(around, 1) / self.total[:, None]
        return values


def facings(points, faces, size=1.0):
    """
    Which way the surface faces at every point: closely, as the limb there does,
    and as the whole body does. `size` is that of the person, against the one figure.
    """
    a, b, c, d = (points[faces[:, i]] for i in range(4))
    flat = np.cross(c - a, d - b)
    raw = np.stack([sum(np.bincount(faces[:, i], flat[:, axis], len(points)) for i in range(4)) for axis in range(3)], 1)
    net = Net(points, faces)
    near = net.spread(unit(raw), 0.008 * size)
    limb = net.spread(near, math.sqrt(0.014**2 - 0.008**2) * size)
    # The widest is worked out on a coarse copy, one point to every 9 mm. What faces left and what faces right
    # stay apart there, or the thighs would run into each other, and the arms into the trunk.
    cell = np.floor(points / (0.009 * size)).astype(np.int64) + 500
    _, group = np.unique(((cell[:, 0] * 2000 + cell[:, 1]) * 2000 + cell[:, 2]) * 2 + (near[:, 0] > 0), return_inverse=True)
    group = group.ravel()
    members = np.bincount(group)
    gather = lambda v: np.stack([np.bincount(group, v[:, i]) for i in range(3)], 1) / members[:, None]
    whole = net.spread(Net(gather(points), faces, group).spread(gather(near), 0.035 * size)[group], 0.007 * size)
    return unit(near), unit(limb), unit(whole)


def dress(points, faces, own=None, size=1.0):
    """
    The mesh, and what the glass reads from it at every point. `own` is where
    the points lie on the one figure of body.py, for a person made from it.
    """
    near, limb, whole = facings(points, faces, size)
    x, _, z = (points if own is None else own).T
    out = np.abs(x)

    def spot(cx, cz, wide, tall, lean, inner, outer):
        """1 in the middle of an oval on the front of the body, 0 outside it."""
        c, s = math.cos(math.radians(lean)), math.sin(math.radians(lean))
        dx, dz = x - cx, z - cz
        return 1 - smooth(inner, outer, np.hypot((dx * c + dz * s) / wide, (dz * c - dx * s) / tall))

    # The quiet places. Over the hips the form is taken from the whole body, not from the thighs.
    hips = smooth(0.46, 0.72, z) * (1 - smooth(0.86, 1.06, z)) * (1 - smooth(0.03, 0.11, out))
    left, right = spot(-0.100, 1.410, 0.050, 0.115, -20, 0.1, 1.6), spot(0.107, 1.375, 0.045, 0.100, 20, 0.3, 1.6)
    # The long highlight stops for the hips, passes by the shoulders and leaves out hands and toes.
    hand = smooth(0.165, 0.180, out)
    light = np.maximum(np.maximum(smooth(0.95, 1.24, z), 1 - smooth(0.50, 0.76, z)), hand)
    light *= np.maximum(smooth(0.80, 0.98, z), 1 - hand) * smooth(0.05, 0.10, z)
    creases = (-0.108, 1.395, 0.058, 0.092), (0.108, 1.395, 0.058, 0.092), (-0.155, 1.375, 0.035, 0.055), (0.162, 1.325, 0.030, 0.055)
    pass_by = lambda inner, outer: 1 - np.maximum.reduce([spot(*crease, 0, inner, outer) for crease in creases])
    # Sideways a limb bends the view by its own curve; up and down only as the body does, and not at the feet.
    form = limb * (1 - hips)[:, None] + whole * hips[:, None]
    form[:, 2] = whole[:, 2] * 0.5 * smooth(0.05, 0.22, z) * (1 - 0.4 * smooth(1.62, 1.80, z))
    return dict(
        points=points, faces=faces, near=near, limb=limb, form=form, height=z, light=light * pass_by(0.85, 1.55), glow=light * pass_by(0.3, 2.6),
        hush=np.maximum.reduce([0.92 * hips, 0.95 * left, 0.92 * right]),
        slim=np.maximum(0.30 * smooth(0.17, 0.19, out), 0.14 * (1 - smooth(0.12, 0.62, z))),
        sole=0.40 * (1 - smooth(0.03, 0.17, z)),
    )


def dressed(step, folder=""):
    """The one figure, dressed. If a folder is given it is kept there, for the next draft."""
    kept = os.path.join(folder, f"figure-{step:g}.npz") if folder else ""
    if kept and os.path.exists(kept):
        return dict(np.load(kept))
    points, faces = body.build(step)
    made = {key: np.asarray(value, np.int32 if key == "faces" else np.float32) for key, value in dress(np.asarray(points, float), faces).items()}
    if kept:
        np.savez(kept, **made)
    return made


def solid(name, points, faces, material, near=None, **carried):
    """A smooth form of quads. What it carries is there for the material to read, by name."""
    data = bpy.data.meshes.new(name)
    data.vertices.add(len(points))
    data.vertices.foreach_set("co", np.asarray(points, np.float32).ravel())
    data.loops.add(faces.size)
    data.loops.foreach_set("vertex_index", np.asarray(faces, np.int32).ravel())
    data.polygons.add(len(faces))
    data.polygons.foreach_set("loop_start", np.arange(0, faces.size, 4, dtype=np.int32))
    for key, value in carried.items():
        value = np.asarray(value, np.float32)
        kind, field = ("FLOAT_VECTOR", "vector") if value.ndim == 2 else ("FLOAT", "value")
        data.attributes.new(key, kind, "POINT").data.foreach_set(field, value.ravel())
    data.update()
    data.shade_smooth()
    if near is not None:
        data.normals_split_custom_set_from_vertices(np.asarray(near, np.float32))
    data.materials.append(material)
    item = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(item)
    return item


# ------------------------------------------------------------------- the light
def around(azimuth, stops, soft):
    """Color from side to side, in degrees from straight behind the figure, + to the right, with every edge softened a little."""
    line = world.ramp(azimuth[0], stops)
    reach = soft / 360 * azimuth.shape[1]
    size = int(4 * reach) + 1
    kernel = np.exp(-0.5 * (np.arange(-size, size + 1) / reach) ** 2)
    line = np.stack([np.convolve(np.r_[line[-size:, c], line[:, c], line[:size, c]], kernel / kernel.sum(), "valid") for c in range(3)], 1)
    return np.repeat(line[None], azimuth.shape[0], axis=0)


def directions(width=1024):
    """For every direction of a painted world: its azimuth in degrees and its height, -1 to 1."""
    x, y, z = world._directions(width, width // 2)
    return np.degrees(np.arctan2(x, y)), z


def picture(name, pixels):
    """A painted world, for a material to look into."""
    height, width, _ = pixels.shape
    image = bpy.data.images.new(name, width, height, float_buffer=True, alpha=False)
    image.colorspace_settings.name = "Linear Rec.709"
    rgba = np.ones((height, width, 4), dtype=np.float32)
    rgba[..., :3] = pixels
    image.pixels.foreach_set(rgba.ravel())
    image.pack()
    return image


# --------------------------------------------------------------- the material
def paint(value):
    return (*lin(value), 1.0)


class Nodes:
    """A few short words for building node trees."""

    def __init__(self, tree):
        self.tree = tree

    def add(self, kind, **settings):
        node = self.tree.nodes.new("ShaderNode" + kind)
        for key, value in settings.items():
            setattr(node, key, value)
        return node

    def join(self, value, socket):
        if hasattr(value, "is_linked"):
            self.tree.links.new(value, socket)
        else:
            socket.default_value = value

    def math(self, operation, a, b=0.0, c=0.0, clamp=False):
        node = self.add("Math", operation=operation, use_clamp=clamp)
        for value, socket in zip((a, b, c), node.inputs):
            self.join(value, socket)
        return node.outputs[0]

    def vector(self, operation, a, b=None, scale=None):
        node = self.add("VectorMath", operation=operation)
        self.join(a, node.inputs[0])
        if b is not None:
            self.join(b, node.inputs[1])
        if scale is not None:
            self.join(scale, node.inputs["Scale"])
        return node.outputs["Value" if operation in ("DOT_PRODUCT", "LENGTH") else "Vector"]

    def ease(self, value, low, high, start=0.0, end=1.0):
        node = self.add("MapRange", interpolation_type="SMOOTHSTEP")
        for key, item in (("Value", value), ("From Min", low), ("From Max", high), ("To Min", start), ("To Max", end)):
            self.join(item, node.inputs[key])
        return node.outputs["Result"]

    def blend(self, factor, a, b):
        """Two colors mixed as light."""
        node = self.add("Mix", data_type="RGBA")
        for key, item in (("Factor_Float", factor), ("A_Color", a), ("B_Color", b)):
            self.join(item, next(s for s in node.inputs if s.identifier == key))
        return next(s for s in node.outputs if s.identifier == "Result_Color")

    def fade(self, factor, a, b):
        """Two colors mixed in steps that look even, so that deep blue pales through blue and not through grey."""
        a, b = (self._power(item, 0.3) for item in (a, b))
        return self._power(self.blend(factor, a, b), 1 / 0.3)

    def _power(self, color, power):
        node = self.add("Gamma")
        self.join(color, node.inputs[0])
        node.inputs[1].default_value = power
        return node.outputs[0]

    def mix(self, factor, a, b):
        """Two shaders mixed."""
        node = self.add("MixShader")
        for item, socket in zip((factor, a, b), node.inputs):
            self.join(item, socket)
        return node.outputs[0]

    def shine(self, color, strength=1.0):
        node = self.add("Emission")
        self.join(color, node.inputs["Color"])
        self.join(strength, node.inputs["Strength"])
        return node.outputs[0]

    def look(self, image, way):
        """What lies in that direction of a painted world."""
        node = self.add("TexEnvironment", image=image, interpolation="Cubic")
        self.join(way, node.inputs["Vector"])
        return node.outputs["Color"]

    def value(self, name):
        """A number the mesh carries."""
        return self.add("Attribute", attribute_name=name).outputs["Fac"]

    def way(self, name):
        """A direction the mesh carries, as it lies in the world."""
        node = self.add("VectorTransform", vector_type="VECTOR", convert_from="OBJECT", convert_to="WORLD")
        self.join(self.add("Attribute", attribute_name=name).outputs["Vector"], node.inputs[0])
        return node.outputs[0]

    def toward(self, share, a, b):
        """A direction between two others."""
        one = self.vector("SCALE", a, scale=self.math("SUBTRACT", 1.0, share))
        return self.vector("ADD", one, self.vector("SCALE", b, scale=share))


def material(name):
    """An empty material: itself, its nodes and its output."""
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    made.node_tree.nodes.clear()
    made.cycles.emission_sampling = "NONE"
    n = Nodes(made.node_tree)
    return made, n, n.add("OutputMaterial")


def lens(n, form, view, image):
    """What a round limb shows: the view bent once going in and once coming out, by the law of refraction, and what lies there."""
    form = n.vector("NORMALIZE", form)
    square = n.math("MINIMUM", n.math("MAXIMUM", n.vector("DOT_PRODUCT", form, view), 0.0), 0.99999)
    outside = n.math("ARCCOSINE", square)
    inside = n.math("ARCSINE", n.math("DIVIDE", n.math("SINE", outside), 1.45))
    bend = n.math("MULTIPLY", n.math("SUBTRACT", outside, inside), 2.0)
    across = n.vector("NORMALIZE", n.vector("SUBTRACT", n.vector("SCALE", view, scale=square), form))
    return n.look(image, n.vector("SUBTRACT", n.vector("SCALE", across, scale=n.math("SINE", bend)), n.vector("SCALE", view, scale=n.math("COSINE", bend))))


def seen(n, image):
    """What shows inside the glass. In the quiet places the form is taken to be nearly flat from side to side, and there the bands along the contours fade."""
    view = n.add("NewGeometry").outputs["Incoming"]
    form = n.toward(n.value("sole"), n.way("form"), view)
    flat = n.vector("ADD", n.toward(0.8, form, view), n.vector("MULTIPLY", form, (0.0, 0.0, 0.8)))
    return n.fade(n.value("hush"), lens(n, form, view, image), lens(n, flat, view, image))


def tones(n, stops):
    """A color by height on the body, passing softly from one to the next."""
    node = n.add("ValToRGB")
    ramp = node.color_ramp
    ramp.interpolation = "B_SPLINE"
    while len(ramp.elements) < len(stops):
        ramp.elements.new(1.0)
    for element, (height, _) in zip(ramp.elements, stops):
        element.position = height / 2
    for element, (_, color) in zip(ramp.elements, stops):
        element.color = paint(color)
    n.join(n.math("DIVIDE", n.value("height"), 2.0), node.inputs[0])
    return node.outputs[0]


def polish(n, inner, image, lights, wet=1.0):
    """
    What the surface mirrors, laid over the glass: a painted world, and tall
    lamps. Each lamp is (where, half as wide, strength, softness, color, brush),
    in degrees around the figure. A brush stroke narrows to nothing where it
    ends; the others fade.
    """
    place = n.add("NewGeometry")

    def mirrored(form):
        """Where the surface sends the eye: the direction, its azimuth, and how much of a tall lamp still stands that high."""
        way = n.vector("SCALE", n.vector("REFLECT", place.outputs["Incoming"], n.vector("NORMALIZE", n.way(form))), scale=-1.0)
        to = n.add("SeparateXYZ")
        n.join(way, to.inputs[0])
        stands = n.math("MULTIPLY", n.ease(to.outputs["Z"], -0.55, 0.0), n.ease(to.outputs["Z"], 0.10, 0.55, 1.0, 0.0))
        return way, n.math("ARCTAN2", to.outputs["X"], to.outputs["Y"]), stands

    near, broad = mirrored("limb"), mirrored("form")
    color = n.look(image, near[0])
    for where, half, strength, soft, tint, brush in lights:
        _, azimuth, stands = near if brush else broad
        reach = n.math("MULTIPLY", stands, n.value("light" if brush else "glow"))
        off = n.math("ABSOLUTE", n.math("WRAP", n.math("SUBTRACT", azimuth, math.radians(where)), math.pi, -math.pi))
        wide = n.math("ADD", n.math("MULTIPLY", reach, math.radians(half)), 1e-4) if brush else math.radians(half)
        much = n.math("MULTIPLY", n.ease(reach, 0.0, 0.12) if brush else reach, strength)
        lit = n.ease(off, n.math("MULTIPLY", wide, 1 - soft), n.math("MULTIPLY", wide, 1 + soft), much, 0.0)
        color = n.vector("ADD", color, n.vector("SCALE", tuple(lin(tint)), scale=lit))
    edge = n.add("Fresnel")
    edge.inputs["IOR"].default_value = 1.45
    share = n.math("MULTIPLY", edge.outputs[0], n.math("SUBTRACT", 1.0, place.outputs["Backfacing"]))
    share = n.math("MULTIPLY", share, n.math("SUBTRACT", 1.0, n.value("hush")))
    share = n.math("MULTIPLY", share, n.add("LightPath").outputs["Is Camera Ray"])
    return n.mix(n.math("MULTIPLY", share, wet), inner, n.shine(color))


# ---------------------------------------------------------------- the picture
def start(width, height, samples, clean=False):
    """An empty scene for this glass. It is worked out, not left to chance, so it needs few samples and no cleaning."""
    scene = world.start(width, height, samples=samples)
    # The general kernels are quick enough, and need no compiling for each new scene.
    bpy.context.preferences.addons["cycles"].preferences.kernel_optimization_level = "OFF"
    scene.cycles.use_adaptive_sampling = scene.cycles.use_denoising = clean
    return scene


def develop(path):
    """
    Render, and write the PNG. Light stronger than white keeps its hue and pales,
    as on film; cut off color by color, blue would turn to turquoise. And a
    highlight on a clear wall is bright but nearly transparent, which a PNG
    cannot say: there the cover is raised until it can carry the light.
    """
    import OpenImageIO as oiio

    settings = bpy.context.scene.render.image_settings
    settings.file_format, settings.color_mode, settings.color_depth = "OPEN_EXR", "RGBA", "32"
    raw = path[:-4] + ".exr"
    world.render(raw)
    file = oiio.ImageInput.open(raw)
    pixels = np.asarray(file.read_image("float"))[..., :4]
    file.close()
    os.remove(raw)
    color, cover = np.maximum(pixels[..., :3], 0), np.clip(pixels[..., 3], 0, 1)
    cover = np.maximum(cover, np.minimum(color.max(-1), 1))
    color = color / np.maximum(cover, 1e-6)[..., None]
    top = np.maximum(color.max(-1, keepdims=True), 1)
    color = 1 - (1 - color / top) * np.exp(-(top - 1) * 2.5)
    color = np.where(color <= 0.0031308, color * 12.92, 1.055 * color ** (1 / 2.4) - 0.055)
    done = np.round(np.concatenate([color, cover[..., None]], -1) * 65535).astype(np.uint16)
    spec = oiio.ImageSpec(done.shape[1], done.shape[0], 4, "uint16")
    spec.alpha_channel = 3
    spec.attribute("oiio:UnassociatedAlpha", 1)
    file = oiio.ImageOutput.create(path)
    if not (file and file.open(path, spec) and file.write_image(done) and file.close()):
        raise OSError(f"{path} could not be written.")
