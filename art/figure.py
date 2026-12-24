"""
The figure in clear glass at first light, on a transparent background: `figure-dawn`.

  Blender -b --factory-startup -P art/figure.py -- <out.png> [draft|final] [key=value ...]
  options: h=<frame height> spp=<samples> step=<mesh grid, m> cache=<folder that keeps the mesh between drafts>

The body is art/body.py, and how glass bends and mirrors light is art/glass.py.
Here is only the light it stands in, drawn twice, once for each thing glass
does. `seen_through` is what shows inside it: clear in the middle, deep blue
toward the sides, which draws the dark line along every contour, then a bright
rim. The sun is low at the left, so that rim is warm there. `on_the_skin` is
what the surface mirrors: sky, and at the very edge the sun again.

The family stands in the same light: art/family.py uses `clear_glass()` and
`camera()` from here.
"""
import os
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import glass
import world
from world import lin, ramp, smooth

# The glass takes away red first, then green, in the proportions of the site's own
# blues: a wrist (5 cm) stays clear, the trunk (20 cm) turns the color of the sky.
TINT = np.array([1.0, 0.39, 0.12])
DENSITY = 2.4  # per meter

# The long light behind the camera's left shoulder, and a soft one beside it:
# where, half as wide, strength, softness, color, drawn like a brush stroke.
LIGHTS = [(-108, 7.0, 40.0, 0.22, "white", True), (-128, 24, 2.4, 0.95, "white", False)]

# The sky as it hangs in the body: deepest at the shoulders, first light at the
# waist, and from there down paling again toward the water it stands on.
SKY = [(0.0, "#e6f4fc"), (0.30, "#cfeafa"), (0.55, "sky"), (0.76, "#aed9f4"), (0.92, "#cfeafa"), (1.07, "white"), (1.18, "#f6fbfe"),
       (1.36, "#8fcbef"), (1.48, "#7fc2ea"), (1.58, "#cfeafa"), (1.70, "#f6fbfe"), (1.86, "#b9dff5")]


def seen_through(azimuth, z):
    """The world as it shows inside the glass, in degrees from straight behind the figure, + to the right."""
    color = glass.around(azimuth, [
        # What lies to the left shows along right-hand edges.
        (-180, "white"), (-66, "white"), (-64.6, "tide"), (-58, "#0f5282"), (-50, "tide"), (-44, "#3d97cf"), (-39, "#9fd4f2"),
        (-36, "white"), (-30, "#f1f9fe"), (-22, "#c3e4f7"), (-14, "#eef8fe"), (0, "white"),
        # And what lies to the right along left-hand edges, where the rim holds the sun.
        (10, "#f6fbfe"), (17, "#dcf0fb"), (22, "#a9d8f3"), (26, "#5aaede"), (29.5, "#1f78b0"), (36, "#0f5c90"), (46, "#12608f"),
        (51, "#1f78b0"), (52.5, "#ffd9b0"), (62, "#ffe4c8"), (180, "#fff0e0"),
    ], 0.9)
    # Sky above and sea below. The horizon between them is only a passage of light: a line would cut the body in two.
    return color * ramp(z, [(-1.0, "#5aaada"), (-0.45, "#83c3e8"), (-0.16, "sky"), (0.0, "white"), (0.09, "white"), (0.30, "#b9dff5"), (0.6, "#7fc2ea"), (1.0, "#5fb0e3")])


def on_the_skin(azimuth, z):
    """The world as the surface mirrors it. Toward the sides it darkens, or the milky sky would wash out the deep blue there."""
    color = ramp(z, [(-1.0, "#8cc6e8"), (-0.1, "#cfe8f7"), (0.05, "mist"), (0.5, "sky"), (1.0, "zenith")]) * 0.95
    color = color * ramp(np.abs(azimuth), [(0, "white"), (24, "white"), (38, "#5aaede"), (60, "#2f86ba"), (105, "#6fb9e4"), (130, "white"), (180, "white")])
    sun = np.interp(azimuth, [-54, -50, -34, -16, 4], [0.0, 1.6, 1.8, 1.0, 0.0])
    sun = sun * smooth(-0.80, -0.45, z) * (1 - smooth(0.3, 0.7, z))
    return color + sun[..., None] * lin("#ffd9a8")


def clear_glass(name="figure"):
    """Clear blue glass at first light."""
    azimuth, z = glass.directions()
    made, n, output = glass.material(name)
    # Straight through to the far wall, tinted on the way by what the lens shows and by the thickness of the glass.
    sky = glass.tones(n, SKY)
    color = n.vector("MULTIPLY", glass.seen(n, glass.picture("seen through", seen_through(azimuth, z))), sky)
    color = n.fade(n.value("slim"), color, n.vector("MULTIPLY", tuple(lin("#eef8fe")), sky))
    through, depth = n.add("BsdfTransparent"), n.add("VolumeAbsorption")
    n.join(color, through.inputs["Color"])
    depth.inputs["Color"].default_value = (*(1 - TINT), 1)
    depth.inputs["Density"].default_value = DENSITY
    n.join(depth.outputs[0], output.inputs["Volume"])
    front = glass.polish(n, through.outputs[0], glass.picture("on the skin", on_the_skin(azimuth, z)), LIGHTS)
    n.join(n.mix(n.add("NewGeometry").outputs["Backfacing"], front, n.shine((1, 1, 1, 1))), output.inputs["Surface"])
    return made


def camera(height=0.05, tall=1.90, far=14.0, middle=0.90):
    """
    From far off, with the eye at the water: the horizon runs behind the soles,
    so on the page the figure can stand exactly on the line between sea and sky.
    The frame shows `tall` meters at the figure.
    """
    item = world.camera((0, -far, height), (0, 0, middle), lens=36.0 * far / tall)
    item.data.sensor_fit = "VERTICAL"
    item.data.sensor_height = 36.0
    return item


def main():
    out, final, rest = world.arguments()
    given = dict(a.split("=", 1) for a in rest if "=" in a)
    option = lambda key, default: type(default)(given.get(key, default))
    height = option("h", 1720 if final else 760)
    glass.start(round(height * 0.40), height, option("spp", 100 if final else 24))
    item = glass.solid("figure", material=clear_glass(), **glass.dressed(option("step", 0.003), option("cache", "")))
    item.rotation_euler[2] = glass.TURN
    camera()
    glass.develop(out)


if __name__ == "__main__":
    main()
