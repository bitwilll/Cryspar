"""
The body's own vessels: one branching tree that fills the figure, for `stage-0`.

The great arteries are laid by hand along the middle lines of trunk, neck and
limbs. Those lines are read off the finished mesh, so the vessels follow if the
body changes. The rest grows out of them in three rounds, coarse to fine,
toward points spread evenly through the body: every point draws a vessel toward
itself until it is met. In the end each vessel is as wide as what it feeds asks
for, from the aorta down to threads half a millimeter thick.

  at, width, lines = grow(vertices)

`at` are points in the body's own meters, `width` the radius of the vessel at
each, `lines` the runs of points that make one unbroken vessel. The seeds are
fixed, so the same body always gets the same tree. A drawing of the principle,
not an anatomical plate.
"""
import math

import numpy as np

import body
from body import _ease as ease

SLICE = 0.008  # the mesh is measured in slices this thick, in meters
RIGHT, LEFT = -1, 1  # the figure's own sides: its left is +x
ROUNDS = (  # distance between the points to feed, how far they reach, how near is met, seed, angle of the branches, distance kept from the great arteries
    (0.055, 0.25, 0.012, 1, 35, 0.0),
    (0.034, 0.14, 0.008, 2, 42, 0.010),
    (0.021, 0.07, 0.005, 3, 52, 0.014),
)


def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def inside(p, margin):
    return body.field(p) < -margin


# ---------------------------------------------------------------- where each limb is

class Limbs:
    """The middle, half width and half depth of the trunk, each arm and each leg at every height."""

    def __init__(self, vertices):
        self.z = np.arange(SLICE / 2, 1.80, SLICE)
        rows = np.floor(vertices[:, 2] / SLICE).astype(int)
        slices = [vertices[rows == i] for i in range(len(self.z))]
        # Between the legs, which touch to above the knee; and the gap between each arm and the trunk.
        self.between = (body.STANCE(self.z) + body.FREE(self.z)) / 2
        self.beside = np.stack([self._gap(slices, side) for side in (RIGHT, LEFT)])
        arm, leg = (lambda s, i, k: (2 * k - 1) * s[:, 0] > self.beside[k, i]), (lambda s, i, k: ((2 * k - 1) * (s[:, 0] - self.between[i]) > 0) & (np.abs(s[:, 0]) < self.beside[k, i]))
        self.arm = [self._measure(slices, lambda s, i, k=k: arm(s, i, k), 0.70, 1.33) for k in (0, 1)]
        self.leg = [self._measure(slices, lambda s, i, k=k: leg(s, i, k), 0.09, 0.87) for k in (0, 1)]
        self.trunk = self._measure(slices, lambda s, i: (s[:, 0] < self.beside[1, i]) & (-s[:, 0] < self.beside[0, i]), 0.90, 1.80)

    def _gap(self, slices, side):
        """The middle of the widest empty space between trunk and arm, at every height; above the armpit it goes on as it was."""
        found = np.full(len(self.z), np.nan)
        for i, s in enumerate(slices):
            if 0.72 < self.z[i] < 1.32:
                x = np.sort(side * s[:, 0])
                space, middle = np.diff(x), (x[1:] + x[:-1]) / 2
                space = np.where((middle > 0.09) & (middle < 0.26), space, 0)
                if space.max() > 0.010:
                    found[i] = middle[space.argmax()]
        good = ~np.isnan(found)
        return np.interp(self.z, self.z[good], found[good])

    def _measure(self, slices, pick, low, high):
        table = np.full((len(self.z), 4), np.nan)
        for i, s in enumerate(slices):
            if low < self.z[i] < high:
                s = s[pick(s, i)]
                if len(s) > 3:
                    a, b = s.min(0), s.max(0)
                    table[i] = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / 2, (b[1] - a[1]) / 2
        good = ~np.isnan(table[:, 0])
        return np.stack([np.interp(self.z, self.z[good], table[good, c]) for c in range(4)], 1)

    def look(self, table, z):
        return np.stack([np.interp(z, self.z, table[:, c]) for c in range(4)], -1)

    def part(self, p):
        """0 trunk, neck and head, 1 and 2 the arms, 3 and 4 the legs (right, left)."""
        x, z = p[:, 0], p[:, 2]
        part = np.zeros(len(p), int)
        for k, side in enumerate((RIGHT, LEFT)):
            part[(z < 0.88) & (side * (x - np.interp(z, self.z, self.between)) > 0)] = 3 + k
        for k, side in enumerate((RIGHT, LEFT)):
            part[(z < 1.35) & (side * x > np.interp(z, self.z, self.beside[k]))] = 1 + k
        return part


# ---------------------------------------------------------------- the tree

class Tree:
    """Points, and for each the point it grew from, which always comes before it."""

    def __init__(self, root, limbs, seed=4):
        self.at, self.back = np.array([root], float), np.array([0])
        self.limbs = limbs
        self.rng = np.random.default_rng(seed)
        self.drawn = 1  # so many points were laid by hand; the others have grown

    def vessel(self, knots, step=0.004, fair=0.010, wander=0.0012):
        """One named artery: a fair line through the knots, from the nearest point already there."""
        knots = np.array(knots, float)
        first = np.linalg.norm(self.at - knots[0], axis=1).argmin()
        knots[0] = self.at[first]
        length = np.r_[0, np.cumsum(np.linalg.norm(np.diff(knots, axis=0), axis=1))]
        even = np.linspace(0, length[-1], int(length[-1] / step) + 2)
        path = np.stack([np.interp(even, length, knots[:, i]) for i in range(3)], 1)
        for _ in range(int(2 * (fair / step) ** 2)):
            path[1:-1] += 0.5 * ((path[:-2] + path[2:]) / 2 - path[1:-1])
        # No artery is quite straight.
        phase, wave = self.rng.uniform(0, 6.28, (3, 2)), np.array([0.052, 0.113])
        sway = np.sin(even[:, None, None] / wave * 6.28 + phase).sum(-1) * wander
        path += sway * (ease(0, 0.02, even) * ease(0, 0.02, length[-1] - even))[:, None]
        start = len(self.at)
        self.at = np.vstack([self.at, path[1:]])
        self.back = np.r_[self.back, first, np.arange(start, start + len(path) - 2)]
        self.drawn = len(self.at)

    def grow(self, points, reach, met, fork, shy, turns=5):
        """Feed these points, a fifth of them at a time, so that later branches fill in between earlier ones."""
        for some in np.array_split(self.rng.permutation(len(points)), turns):
            self._feed(points[some], reach, met, math.cos(math.radians(fork)), shy)

    def _feed(self, points, reach, met, fork, shy, step=0.004, hold=0.55):
        """
        Space colonisation: each point draws a vessel toward itself until it is met.

        Way along the flow is cheap and way across it is not, so a point is fed
        from upstream and branches leave at about the angle `fork`, as arteries
        do. `shy` keeps small twigs off the great arteries.
        """
        # Points in another limb are taken to be meters away, so nothing grows across a gap.
        label = lambda p: self.limbs.part(p)[:, None] * 9.0
        goals = np.c_[points, label(points)]
        near, cost = np.full(len(goals), np.inf), np.full(len(goals), np.inf)
        who, tired = np.zeros(len(goals), int), np.zeros(len(goals), int)

        def meet(first):
            """See whether the vessel's points from `first` on are a better way to each goal."""
            new = self.at[first:]
            flow = unit(new - self.at[self.back[first:]])
            cold = np.where(np.arange(first, len(self.at)) < self.drawn, shy, 0.0)
            here, own_way = np.c_[new, label(new)], (new * flow).sum(1)
            for some in np.array_split(np.arange(len(goals)), len(goals) * len(new) // 5_000_000 + 1):
                g = goals[some]
                away = np.sqrt(np.maximum((here ** 2).sum(1)[None] - 2 * g @ here.T + (g ** 2).sum(1)[:, None], 0))
                d = away - fork * (g[:, :3] @ flow.T - own_way[None]) + cold[None]
                j = d.argmin(1)
                d = d[np.arange(len(some)), j]
                better = d < cost[some] - 1e-7
                cost[some[better]], who[some[better]] = d[better], j[better] + first
                near[some] = np.minimum(near[some], away.min(1))

        meet(0)
        for _ in range(400):
            keep = (near > met) & (near < reach) & (tired < 4)
            goals, near, cost, who, tired = goals[keep], near[keep], cost[keep], who[keep], tired[keep]
            if not len(goals):
                break
            tips, index = np.unique(who, return_inverse=True)
            way = np.zeros((len(tips), 3))
            np.add.at(way, index, unit(goals[:, :3] - self.at[who]))
            # A branch leaves with the flow and only then turns toward what it feeds.
            flow = unit(self.at[tips] - self.at[self.back[tips]])
            new = self.at[tips] + step * unit(unit(way) + hold * flow + self.rng.normal(0, 0.22, way.shape))
            first, before = len(self.at), near.copy()
            self.at, self.back = np.vstack([self.at, new]), np.r_[self.back, tips]
            meet(first)
            tired += near > before - 0.1 * step

    def keep(self, good):
        """Keep these points, and only those whose way back to the heart is kept as well."""
        good = good.copy()
        good[0] = True
        for i in range(1, len(good)):
            good[i] = good[i] and good[self.back[i]]
        name = np.cumsum(good) - 1
        self.drawn = int(good[: self.drawn].sum())
        self.at, self.back = self.at[good], name[self.back[good]]

    def widen(self, tip, power):
        """Every vessel is as wide as what it feeds asks for (Murray's law)."""
        n = len(self.at)
        flow = np.where(np.bincount(self.back[1:], minlength=n) == 0, 1.0, 0.0)
        for i in range(n - 1, 0, -1):
            flow[self.back[i]] += flow[i]
        width = tip * flow ** (1 / power)
        for _ in range(6):
            width[1:] = 0.6 * width[1:] + 0.4 * np.minimum(width[self.back[1:]], width[1:] * 1.6)
        self.flow, self.width = flow, width

    def heirs(self):
        """At every fork, the larger branch: the one that carries the line on."""
        heir, best = np.full(len(self.at), -1), np.zeros(len(self.at))
        for i in range(1, len(self.at)):
            b = self.back[i]
            if self.flow[i] > best[b]:
                best[b], heir[b] = self.flow[i], i
        return heir

    def finish(self, tip=0.0005, power=2.85, rounds=14, thorn=(0.008, 4.0)):
        """Keep what lies inside the body, smooth it, give every vessel its width, and take off the thorns."""
        self.keep(inside(self.at, 0.0015))
        for _ in range(3):  # twigs that are only a step long
            children = np.bincount(self.back[1:], minlength=len(self.at))
            self.keep(~((children == 0) & (children[self.back] > 1) & (np.arange(len(self.at)) >= self.drawn)))
        n = len(self.at)
        children = np.bincount(self.back[1:], minlength=n)
        for _ in range(rounds):
            total = np.zeros((n, 3))
            np.add.at(total, self.back[1:], self.at[1:])
            middle = np.where(children[:, None] > 0, (self.at[self.back] + total / np.maximum(children, 1)[:, None]) / 2, self.at)
            step = 0.5 * (middle - self.at)
            step[: self.drawn] = 0
            self.at = self.at + step
        self.widen(tip, power)
        for _ in range(2):
            # A twig that is short for the vessel it stands on is a thorn.
            heir, n = self.heirs(), len(self.at)
            below, own = np.zeros(n), np.linalg.norm(self.at - self.at[self.back], axis=1)
            for i in range(n - 1, 0, -1):
                below[self.back[i]] = max(below[self.back[i]], below[i] + own[i])
            side = (heir[self.back] != np.arange(n)) & (np.arange(n) >= self.drawn)
            self.keep(~(side & (below + own < thorn[0] + thorn[1] * self.width[self.back])))
            self.widen(tip, power)
        # The first of the aorta swells out of the heart.
        run = np.zeros(len(self.at))
        for i in range(1, len(run)):
            run[i] = run[self.back[i]] + np.linalg.norm(self.at[i] - self.at[self.back[i]])
        self.width = self.width * (0.30 + 0.70 * ease(-0.004, 0.022, run))

    def lines(self):
        """The tree as separate lines, each following the larger vessel at every fork."""
        heir, found = self.heirs(), []
        for i in range(len(self.at)):
            if i == 0 or heir[self.back[i]] != i:
                line = [self.back[i]] if i else []
                j = i
                while j >= 0:
                    line.append(j)
                    j = heir[j]
                found.append(np.array(line))
        return found


# ---------------------------------------------------------------- the great arteries

HEART = 1.292  # the height the aorta rises from


def arteries(tree, limbs):
    """
    The great arteries, laid along the figure's own middle lines.

    `core` places a point in the trunk: meters to the side of its middle line,
    depth from the front of the body (0) to its back (1), height. `head` is the
    same with the side in half widths. In a limb both x (outward) and y (back)
    run from -1 to 1.
    """
    def core(x, depth, z):
        cx, cy, a, b = limbs.look(limbs.trunk, z)
        return cx + x, cy + (2 * depth - 1) * b, z

    def head(x, depth, z):
        cx, cy, a, b = limbs.look(limbs.trunk, z)
        return cx + x * a, cy + (2 * depth - 1) * b, z

    def limb(table, side, x, y, z):
        cx, cy, a, b = limbs.look(table, z)
        return cx + side * x * a, cy + y * b, z

    # The aorta: up from the heart, over, and down in front of the spine.
    tree.vessel([core(0.010, 0.36, HEART), core(-0.006, 0.31, 1.325), core(-0.008, 0.33, 1.362), core(0.002, 0.42, 1.388), core(0.015, 0.54, 1.384),
                 core(0.021, 0.62, 1.352), core(0.019, 0.64, 1.30), core(0.013, 0.63, 1.20), core(0.006, 0.60, 1.12), core(0.003, 0.57, 1.058)], fair=0.008)
    # The heart's own, which draw the heart around the place the aorta rises from.
    tree.vessel([core(0.010, 0.36, 1.296), core(-0.018, 0.29, 1.286), core(-0.034, 0.26, 1.256), core(-0.027, 0.27, 1.222), core(0.000, 0.28, 1.205), core(0.026, 0.27, 1.199)], fair=0.007)
    tree.vessel([core(0.010, 0.36, 1.296), core(0.029, 0.26, 1.286), core(0.043, 0.22, 1.256), core(0.054, 0.23, 1.222), core(0.050, 0.27, 1.196)], fair=0.007)
    tree.vessel([core(0.024, 0.28, 1.288), core(0.050, 0.36, 1.282), core(0.069, 0.46, 1.258), core(0.070, 0.52, 1.226)], fair=0.007)
    tree.vessel([core(0.040, 0.23, 1.264), core(0.058, 0.29, 1.246), core(0.069, 0.36, 1.222)], fair=0.007)
    tree.vessel([core(0.045, 0.22, 1.250), core(0.030, 0.21, 1.232), core(0.024, 0.22, 1.214)], fair=0.007)
    for k, side in enumerate((RIGHT, LEFT)):
        # To the lungs.
        tree.vessel([core(0.010, 0.36, HEART), core(0.012, 0.36, 1.320), core(0.010 + side * 0.022, 0.50, 1.334), core(side * 0.055, 0.52, 1.338), core(side * 0.082, 0.50, 1.368)])
        tree.vessel([core(side * 0.050, 0.52, 1.338), core(side * 0.074, 0.46, 1.312), core(side * 0.092, 0.44, 1.275)])
        tree.vessel([core(side * 0.050, 0.52, 1.338), core(side * 0.062, 0.60, 1.295), core(side * 0.072, 0.62, 1.235)])

        # Neck and head.
        root = core(-0.006, 0.36, 1.376) if side == RIGHT else core(0.006, 0.45, 1.389)
        tree.vessel([root, core(side * 0.018, 0.46, 1.425), core(side * 0.025, 0.50, 1.470), core(side * 0.028, 0.52, 1.520), core(side * 0.030, 0.50, 1.566)])
        tree.vessel([core(side * 0.030, 0.50, 1.566), head(side * 0.38, 0.54, 1.598), head(side * 0.32, 0.48, 1.628), head(side * 0.20, 0.42, 1.650), head(side * 0.30, 0.42, 1.664),
                     head(side * 0.52, 0.42, 1.678), head(side * 0.66, 0.50, 1.702), head(side * 0.62, 0.60, 1.735), head(side * 0.48, 0.66, 1.758)])
        tree.vessel([head(side * 0.20, 0.42, 1.650), head(side * 0.10, 0.34, 1.668), head(side * 0.07, 0.24, 1.700), head(side * 0.07, 0.27, 1.742), head(side * 0.08, 0.46, 1.766), head(side * 0.10, 0.68, 1.752)])
        tree.vessel([head(side * 0.40, 0.42, 1.670), head(side * 0.46, 0.32, 1.700), head(side * 0.42, 0.30, 1.735), head(side * 0.32, 0.38, 1.760)])
        tree.vessel([head(side * 0.27, 0.42, 1.660), head(side * 0.30, 0.34, 1.685), head(side * 0.24, 0.28, 1.722), head(side * 0.20, 0.32, 1.752)])
        tree.vessel([head(side * 0.20, 0.42, 1.650), head(side * 0.24, 0.62, 1.656), head(side * 0.40, 0.76, 1.676), head(side * 0.42, 0.80, 1.712)])
        tree.vessel([core(side * 0.029, 0.50, 1.550), head(side * 0.60, 0.44, 1.600), head(side * 0.74, 0.52, 1.640), head(side * 0.80, 0.56, 1.680)])

        # Shoulder, arm and hand.
        at = lambda x, y, z: limb(limbs.arm[k], side, x, y, z)
        root = core(-0.010, 0.38, 1.405) if side == RIGHT else core(0.014, 0.52, 1.386)
        tree.vessel([root, core(side * 0.026, 0.50, 1.424), core(side * 0.055, 0.52, 1.440), core(side * 0.095, 0.52, 1.434), core(side * 0.135, 0.50, 1.408), core(side * 0.160, 0.50, 1.372),
                     at(-0.38, 0.0, 1.325), at(-0.42, 0.05, 1.25), at(-0.36, -0.05, 1.16), at(-0.05, -0.22, 1.105), at(0.22, -0.25, 1.06), at(0.32, -0.28, 0.97), at(0.32, -0.30, 0.89),
                     at(0.20, -0.30, 0.845), at(0.05, -0.20, 0.815), at(0.0, 0.0, 0.805)])
        tree.vessel([at(-0.02, -0.22, 1.10), at(-0.34, 0.0, 1.055), at(-0.40, 0.10, 0.97), at(-0.38, 0.10, 0.89), at(-0.20, 0.20, 0.845), at(-0.05, 0.15, 0.812), at(0.0, 0.0, 0.805)])
        tree.vessel([at(-0.42, 0.05, 1.29), at(0.10, 0.42, 1.24), at(0.30, 0.36, 1.17), at(0.45, 0.10, 1.10)])
        for finger in (-0.62, 0.0, 0.62):  # along the broad side of the hand, which is turned a little
            tree.vessel([at(0.0, 0.0, 0.808), at(0.40 * finger, 0.60 * finger, 0.784), at(0.60 * finger, 0.90 * finger, 0.735)], fair=0.005)

        # Belly.
        if side == RIGHT:
            tree.vessel([core(0.011, 0.62, 1.185), core(0.004, 0.42, 1.192), core(-0.030, 0.38, 1.205), core(-0.066, 0.40, 1.212), core(-0.092, 0.46, 1.232)])
            tree.vessel([core(0.010, 0.62, 1.165), core(0.004, 0.40, 1.140), core(-0.008, 0.34, 1.090), core(-0.026, 0.34, 1.045)])
        else:
            tree.vessel([core(0.011, 0.62, 1.185), core(0.020, 0.46, 1.196), core(0.052, 0.52, 1.200), core(0.088, 0.62, 1.214)])
            tree.vessel([core(0.004, 0.58, 1.090), core(0.022, 0.42, 1.060), core(0.044, 0.40, 1.030)])
        tree.vessel([core(0.008, 0.62, 1.148), core(side * 0.034, 0.68, 1.144), core(side * 0.066, 0.72, 1.150)])

        # Hip and leg.
        at = lambda x, y, z: limb(limbs.leg[k], side, x, y, z)
        tree.vessel([core(0.003, 0.57, 1.058), core(side * 0.026, 0.58, 1.020), core(side * 0.050, 0.50, 0.985), core(side * 0.070, 0.34, 0.950), core(side * 0.080, 0.24, 0.915),
                     at(-0.10, -0.52, 0.865), at(-0.28, -0.42, 0.79), at(-0.38, -0.15, 0.69), at(-0.34, 0.18, 0.595), at(-0.10, 0.40, 0.52), at(0.0, 0.40, 0.455),
                     at(-0.05, 0.28, 0.41), at(-0.18, 0.22, 0.35), at(-0.32, 0.22, 0.27), at(-0.42, 0.28, 0.18), at(-0.52, 0.30, 0.11)])
        tree.vessel([core(side * 0.040, 0.56, 1.00), core(side * 0.042, 0.70, 0.965), core(side * 0.056, 0.76, 0.925), core(side * 0.064, 0.72, 0.885)])
        tree.vessel([at(-0.04, -0.50, 0.87), at(0.10, -0.20, 0.83), at(0.16, 0.10, 0.76), at(0.12, 0.28, 0.67), at(0.08, 0.36, 0.59)])
        tree.vessel([at(0.06, -0.30, 0.845), at(0.46, -0.38, 0.81), at(0.52, -0.34, 0.72), at(0.44, -0.36, 0.61), at(0.40, -0.40, 0.52)])
        tree.vessel([at(-0.03, 0.30, 0.42), at(0.24, 0.0, 0.385), at(0.32, -0.34, 0.31), at(0.18, -0.46, 0.20), at(0.04, -0.50, 0.12), at(0.0, -0.66, 0.092)])
        tree.vessel([at(-0.14, 0.24, 0.365), at(0.24, 0.30, 0.31), at(0.32, 0.32, 0.21), at(0.42, 0.34, 0.12)])


def feet(tree, limbs, vertices):
    """One artery under the arch of each foot and two over its back, from heel to toe."""
    for k, side in enumerate((RIGHT, LEFT)):
        foot = vertices[(vertices[:, 2] < 0.075) & (side * (vertices[:, 0] - limbs.between[2]) > 0)]
        steps = np.arange(0.03, foot[:, 1].min() + 0.018, -0.01)
        rows = [(y, foot[np.abs(foot[:, 1] - y) < 0.006]) for y in steps]
        middle = np.array([((r[:, 0].min() + r[:, 0].max()) / 2, y, (r[:, 0].max() - r[:, 0].min()) / 2) for y, r in rows if len(r) > 4])
        share = np.linspace(0, 1, len(middle))
        at = lambda t, u, h: (np.interp(t, share, middle[:, 0]) + side * u * np.interp(t, share, middle[:, 2]), np.interp(t, share, middle[:, 1]), h)
        ankle, instep = limbs.look(limbs.leg[k], 0.11), limbs.look(limbs.leg[k], 0.092)
        tree.vessel([(ankle[0] - side * 0.52 * ankle[2], ankle[1] + 0.30 * ankle[3], 0.11), at(0.22, -0.45, 0.045), at(0.45, -0.30, 0.026), at(0.72, 0.05, 0.022), at(0.90, 0.0, 0.020)], fair=0.006)
        for u in (-0.42, 0.42):
            tree.vessel([(instep[0], instep[1] - 0.66 * instep[3], 0.092), at(0.50, 0.3 * u, 0.060), at(0.70, 0.8 * u, 0.036), at(0.92, u, 0.022)], fair=0.006)


# ---------------------------------------------------------------- what is to be fed

def points_to_feed(limbs, spacing, seed, slab=0.05, margin=0.005):
    """Points about evenly spread through the body, fewer in hands and feet, where the threads would run together."""
    low, high = np.array((-0.30, -0.23, 0.0)), np.array((0.30, 0.12, 1.81))
    rng = np.random.default_rng(seed)
    count = ((high - low) / spacing).astype(int) + 1
    p = np.stack(np.meshgrid(*[np.arange(c) for c in count], indexing="ij"), -1).reshape(-1, 3).astype(float)
    p[:, :2] += 0.5 * (p[:, 2:] % 2)
    p = low + spacing * (p + rng.uniform(-0.38, 0.38, p.shape))
    # In the trunk they keep near the middle of its depth, so the tree reads clearly from the front.
    part, trunk = limbs.part(p), limbs.look(limbs.trunk, p[:, 2])
    p = p[(part > 0) | (np.abs(p[:, 1] - trunk[:, 1] + 0.012) < slab) | (p[:, 2] > 1.60)]
    p = p[inside(p, margin)]
    part = limbs.part(p)
    hand, foot = (part > 0) & (part < 3) & (p[:, 2] < 0.86), (part > 2) & (p[:, 2] < 0.10)
    return p[rng.random(len(p)) < np.where(hand, 0.35, np.where(foot, 0.22, 1.0))]


def grow(vertices):
    """The tree for the finished body: its points, their widths, and the lines it is drawn with."""
    limbs = Limbs(vertices)
    x, y, _, deep = limbs.look(limbs.trunk, HEART)
    tree = Tree((x + 0.010, y - 0.28 * deep, HEART), limbs)
    arteries(tree, limbs)
    feet(tree, limbs, vertices)
    for spacing, reach, met, seed, fork, shy in ROUNDS:
        tree.grow(points_to_feed(limbs, spacing, seed), reach, met, fork, shy)
    tree.finish()
    return tree.at, tree.width, tree.lines()
