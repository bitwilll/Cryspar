"""
A family in clear glass at first light, on a transparent background: `family`.

  Blender -b --factory-startup -P art/family.py -- <out.png> [draft|final] [key=value ...]
  options: h=<frame height> spp=<samples> step=<mesh grid, m> cache=<folder that keeps the people between drafts>

Two adults, an older child and a small one stand close together on the same
ground, turned toward the morning. All four are the one figure of art/body.py,
in the glass, the light and the view of art/figure.py, so they come from the
same hand.

A child is not a small adult. The head is nearly full size, the limbs are
short, the shoulders narrow and the waist round. So the figure is not scaled:
it is measured once, and then every height of it is given its new place and
its own width and depth, in curves smooth enough that glass shows no seam. The
arms are treated apart from the trunk they hang beside, and moved a little at
the shoulder and elbow, until hands come close to hands.
"""
import hashlib
import os
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import body
import figure
import glass
import world
from world import smooth

# ------------------------------------------------------------------ the people
# The one figure is 1.80 m and eight heads tall. For each person: where every
# part of it goes, and how wide and how deep it is there, against the original.
#        sole  ankle  calf   knee   thigh  groin  hips   waist  chest  shldrs neck   chin   crown
AT = [   0.00, 0.10,  0.32,  0.47,  0.70,  0.85,  0.95,  1.12,  1.30,  1.42,  1.53,  1.60,  1.80]
TALL = dict(
    rise=AT, wide=[1] * 13, deep=[1] * 13,
    shoulder=(1.0, 1.385), arm=(1.0, 1.0, 1.0))
SLIGHT = dict(  # 1.68 m
    rise=[0, 0.094, 0.300, 0.440, 0.657, 0.800, 0.893, 1.050, 1.214, 1.326, 1.424, 1.484, 1.680],
    wide=[0.90, 0.90, 0.89, 0.90, 0.92, 0.95, 0.96, 0.87, 0.86, 0.86, 0.93, 0.96, 0.95],
    deep=[0.92, 0.91, 0.90, 0.91, 0.92, 0.93, 0.94, 0.88, 0.90, 0.88, 0.88, 0.95, 0.95],
    shoulder=(0.86, 1.294), arm=(0.925, 0.86, 0.88))
OLDER = dict(  # 1.40 m, 6.3 heads
    rise=[0, 0.082, 0.252, 0.366, 0.544, 0.650, 0.731, 0.860, 0.994, 1.072, 1.134, 1.190, 1.400],
    wide=[0.83, 0.85, 0.80, 0.81, 0.76, 0.755, 0.76, 0.83, 0.765, 0.745, 0.90, 1.00, 1.01],
    deep=[0.80, 0.85, 0.81, 0.82, 0.77, 0.75, 0.76, 0.86, 0.79, 0.80, 0.88, 0.98, 1.00],
    shoulder=(0.75, 1.037), arm=(0.735, 0.77, 0.80))
SMALL = dict(  # 1.05 m, 4.6 heads
    rise=[0, 0.068, 0.187, 0.268, 0.384, 0.452, 0.515, 0.618, 0.724, 0.782, 0.818, 0.848, 1.050],
    wide=[0.72, 0.76, 0.67, 0.70, 0.63, 0.615, 0.62, 0.735, 0.645, 0.61, 0.84, 0.99, 1.03],
    deep=[0.66, 0.74, 0.67, 0.70, 0.64, 0.635, 0.67, 0.88, 0.71, 0.72, 0.82, 0.96, 1.00],
    shoulder=(0.61, 0.748), arm=(0.575, 0.635, 0.69))
# `shoulder` is how far out the joint sits, against the original, and its height.
# `arm` is the length of the arm, and the thickness of the arm and of the hand.

# How each one stands, left to right on the page. Everything is as the viewer sees it.
#   at       from the middle of the group, and away from the viewer, in meters
#   toward   how far hips, chest and head are turned to the light, in degrees
#   nod, lean   the head: down, and to the right, in degrees
#   left, right   the arms: away from the body, forward, then the same again for the elbow
#   step     one foot ahead of the other, and the feet drawn together, in meters
#   mirror   the weight on the other leg
FAMILY = [
    dict(OLDER, name="older child", at=(-0.455, -0.20), toward=(20, 22, 28), nod=-2, lean=1, step=(-0.022, 0.004),
         left=(6.0, 2, 0, 3), right=(6.0, 3, 1, 5)),
    dict(TALL, name="tall", at=(-0.105, 0.08), toward=(8, 10, 19), nod=0, lean=1.5, step=(0, 0),
         left=(7.0, 0, 1, 3), right=(5.5, -2, 1, 0)),
    dict(SMALL, name="small child", at=(0.215, -0.16), toward=(14, 16, 27), nod=-5, lean=0, step=(0.012, -0.004), mirror=True,
         left=(8.0, 3, 0, 4), right=(8.0, 0, 0, 4)),
    dict(SLIGHT, name="slight", at=(0.480, 0.05), toward=(20, 22, 26), nod=0, lean=-2.5, step=(0.020, 0.010), mirror=True,
         left=(5.5, 2, 1, 2), right=(5.0, 0, 0, 3)),
]
JOINT, ELBOW, WRIST = 1.385, 1.105, 0.875  # heights on the one figure


# ------------------------------------------------------------- the one figure
def line(at, value, fair=0.035):
    """A curve by height: straight from point to point, then relaxed until no corner is left."""
    at, value = np.asarray(at, float), np.asarray(value, float)
    slope = np.diff(value) / np.diff(at)
    # It runs on past both ends in the same direction, so that relaxing it does not move them.
    at = np.r_[at[0] - 1, at, at[-1] + 1]
    value = np.r_[value[0] - slope[0], value, value[-1] + slope[-1]]
    reach = np.arange(-4 * fair, 4 * fair, 0.002)
    kernel = np.exp(-0.5 * (reach / fair) ** 2)
    fine = np.arange(-0.3, 2.1, 0.002)
    wider = np.arange(len(fine) + len(reach) - 1) * 0.002 + fine[0] + reach[0]
    drawn = np.convolve(np.interp(wider, at, value), kernel / kernel.sum(), "valid")
    return lambda z: np.interp(z, fine, drawn)


class Figure:
    """The one figure, and which of its points belong to an arm."""

    def __init__(self, step):
        self.points, self.quads = body.build(step)
        x, y, z = self.points.T
        self.side = np.where(x < 0, -1.0, 1.0)
        one = self.quads.ravel()
        two = np.roll(self.quads, -1, axis=1).ravel()
        arm = np.zeros(len(x), bool)
        centre = []
        for side in (-1, 1):
            limb, armpit = self._hanging(side, one, two)
            # Above the armpit the arm begins where it left the trunk.
            at = np.abs(z - armpit + 0.012) < 0.008
            inner = np.abs(x[at & limb]).min()
            outer = np.abs(x[at & ~limb & (self.side == side)]).max()
            arm |= limb | ((z > armpit - 0.004) & (side * x > (inner + outer) / 2) & (z < 1.5))
            heights = np.arange(z[limb].min() + 0.004, armpit - 0.004, 0.008)
            rows = [limb & (np.abs(z - h) < 0.006) for h in heights]
            centre.append([np.interp(np.arange(0.6, 1.6, 0.01), heights, [np.mean(v[r]) for r in rows]) for v in (side * x, y)])
        middle_x, middle_y = np.mean(centre, axis=0)
        heights = np.arange(0.6, 1.6, 0.01)
        self.middle = line(heights, middle_x, 0.02), line(heights, middle_y, 0.02)
        # The arm passes into the trunk across the whole shoulder.
        share = arm.astype(float)
        count = np.maximum(np.bincount(one, minlength=len(x)) + np.bincount(two, minlength=len(x)), 1)
        for _ in range(int(0.0027 / step**2)):
            around = np.bincount(one, share[two], len(x)) + np.bincount(two, share[one], len(x))
            share = 0.4 * share + 0.6 * around / count
        self.arm = share

    def _hanging(self, side, one, two):
        """The points of an arm below the armpit, where it hangs free, and the height of that armpit."""
        x, _, z = self.points.T
        beside = (side * x > 0.08) & (z > 0.6) & (z < 1.36)
        both = beside[one] & beside[two]
        one, two = one[both], two[both]
        limb = np.zeros(len(x), bool)
        limb[np.argmax(np.where((z > 0.95) & (z < 1.10), side * x, -1))] = True
        # Grow along the mesh from one point of the arm, letting it climb until it runs into the trunk.
        for ceiling in np.arange(1.15, 1.36, 0.01):
            before, size = limb.copy(), 0
            while size < limb.sum():
                size = limb.sum()
                limb[two[limb[one]]] = True
                limb[one[limb[two]]] = True
                limb &= z < ceiling
            if (side * x[limb]).min() < 0.10:
                break
        if before.sum() < 100:
            raise ValueError("The arms of the figure must hang free of the body.")
        return before, ceiling - 0.01


def turned(points, centre, axis, degrees):
    """Points turned about an axis through a centre; `degrees` may differ from point to point."""
    axis = np.asarray(axis, float)
    arm = points - centre
    angle = np.radians(degrees) * np.ones(len(points))
    c, s = np.cos(angle)[:, None], np.sin(angle)[:, None]
    return centre + arm * c + np.cross(axis, arm) * s + axis * (arm @ axis)[:, None] * (1 - c)


def person(one, who):
    """One of the family, made from the one figure."""
    x, y, z = one.points.T
    side, arm = one.side, one.arm
    rise, wide, deep = line(AT, who["rise"]), line(AT, who["wide"]), line(AT, who["deep"])
    middle_x, middle_y = one.middle
    out, high = who["shoulder"]
    long, thick, hand = who["arm"]

    # Proportion. The trunk, legs and head by height; the arms along their own line.
    trunk = np.stack([x * wide(z), y * deep(z), rise(z)], axis=1)
    centre = np.stack([side * middle_x(z), middle_y(z), z], axis=1)
    old = np.array([0.93 * middle_x(1.27), middle_y(1.27), JOINT])
    new = np.array([old[0] * out, old[1] * deep(JOINT), high])
    girth = thick + (hand - thick) * smooth(WRIST + 0.05, WRIST - 0.03, z)
    mirrored = np.stack([side, np.ones_like(z), np.ones_like(z)], axis=1)
    limb = new * mirrored + (centre - old * mirrored) * long + (one.points - centre) * girth[:, None]
    p = trunk + (limb - trunk) * arm[:, None]

    # The arms. They turn from the shoulder down, not all at once, so nothing folds there.
    mirror = -1 if who.get("mirror") else 1
    hangs = np.degrees(np.arctan2(middle_x(0.80) - old[0], JOINT - 0.80))
    for s, (away, forward, elbow_away, elbow_forward) in ((-mirror, who["left"]), (mirror, who["right"])):
        flip = np.array([s, 1, 1])
        mine = arm * (side == s) * (0.12 + 0.88 * smooth(1.47, 1.25, z))
        fore = mine * smooth(ELBOW + 0.075, ELBOW - 0.075, z)
        elbow = (new + (np.array([middle_x(ELBOW), middle_y(ELBOW), ELBOW]) - old) * long) * flip
        p = turned(p, elbow, (1, 0, 0), -elbow_forward * fore)
        p = turned(p, elbow, (0, 1, 0), -s * elbow_away * fore)
        p = turned(p, new * flip, (1, 0, 0), -forward * mine)
        p = turned(p, new * flip, (0, 1, 0), -s * (away - hangs) * mine)

    # The legs: one foot a little ahead, or the feet closer together.
    apart = 1 - np.clip(3 * arm, 0, 1)
    leg = smooth(0.92, 0.10, z) * apart
    ahead, close = who["step"]
    p[:, 1] -= side * ahead * leg
    p[:, 0] -= side * close * leg

    # Hips, chest and head each turn a little further toward the light.
    hips, chest, head = who["toward"]
    own = np.degrees(body.HEAD_TURN)  # the one figure already turns its head a little
    p = turned(p, np.zeros(3), (0, 0, 1), -mirror * (chest - hips) * smooth(0.92, 1.36, z))
    neck = smooth(1.475, 1.60, z) * apart
    pivot = np.array([0, 0.012, rise(1.55)])
    p = turned(p, pivot, (1, 0, 0), who["nod"] * neck)
    p = turned(p, pivot, (0, 1, 0), mirror * who["lean"] * neck)
    p = turned(p, pivot, (0, 0, 1), -(mirror * (head - chest) + own) * neck)
    p[:, 0] *= mirror
    p[:, 2] -= p[:, 2].min()
    p = turned(p, np.zeros(3), (0, 0, 1), -hips)
    return p + np.array([*who["at"], 0]), one.quads[:, ::mirror]


# ------------------------------------------------------------------- the scene
def family(step, folder=""):
    """All four, dressed for the glass. If a folder is given they are kept there, each until its proportions or its pose change."""
    one, made = None, []
    for who in FAMILY:
        mark = hashlib.md5(repr((step, sorted(who.items()))).encode()).hexdigest()[:10]
        kept = os.path.join(folder, f"person-{mark}.npz") if folder else ""
        if not (kept and os.path.exists(kept)):
            one = one or Figure(step)
            points, faces = person(one, who)
            own = one.points * (-1 if who.get("mirror") else 1, 1, 1)
            size = who["rise"][-1] / AT[-1]
            dressed = glass.dress(points, faces, own, size)
            if size < 0.8:  # a child's neck is too short to hold a highlight
                dressed["light"] *= 1 - smooth(1.44, 1.48, one.points[:, 2]) * (1 - smooth(1.60, 1.63, one.points[:, 2]))
            dressed = {key: np.asarray(value, np.int32 if key == "faces" else np.float32) for key, value in dressed.items()}
            if kept:
                np.savez(kept, **dressed)
        else:
            dressed = dict(np.load(kept))
        made.append((who["name"], dressed))
    return made


def main():
    out, final, rest = world.arguments()
    given = dict(a.split("=", 1) for a in rest if "=" in a)
    option = lambda key, default: type(default)(given.get(key, default))
    height = option("h", 1500 if final else 560)
    glass.start(round(height * 1.42), height, option("spp", 100 if final else 24))
    material = figure.clear_glass()
    for name, dressed in family(option("step", 0.004), option("cache", "")):
        glass.solid(name, material=material, **dressed)
    figure.camera()
    glass.develop(out)


if __name__ == "__main__":
    main()
