"""
The figure: one faceless, simplified human form, 1.8 m tall, standing.

Drawn the way a sculptor would block it out: a few long, fair contours (front
and side) carry the head, neck and trunk, each leg, each arm and each foot.
The parts are joined softly, the broad planes are pressed in, and the whole is
relaxed once more on a grid and turned into a mesh.

Axes: x to the figure's side, y depth (the front faces -y), z up, soles at 0.
"""
import numpy as np
import openvdb

FAR = 0.12


def _ease(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def _relax(values, reach):
    """Gaussian smoothing of evenly spaced samples. `reach` is in samples."""
    size = int(np.ceil(reach * 4))
    kernel = np.exp(-0.5 * (np.arange(-size, size + 1) / reach) ** 2)
    return np.convolve(np.pad(values, size, mode="edge"), kernel / kernel.sum(), "valid")


def _line(knots, fair=0.018):
    """A fair contour: straight from knot to knot, then relaxed until no corner is left."""
    at, value = np.array(sorted(knots), dtype=np.float64).T
    fine = np.arange(-0.30, 2.10, 0.002)
    drawn = _relax(np.interp(fine, at, value), fair / 0.002)
    return lambda z: np.interp(z, fine, drawn)


def _unit(n):
    return n / np.maximum(np.sqrt(np.einsum("ij,ij->i", n, n)), 1e-9)[:, None]


def _join(one, two, k, facing=0.4):
    """
    Union of two parts with a soft join of width k.

    Where two surfaces run side by side there is nothing to fill, so they join
    without a bulge; the join is full where they meet at an angle, and thinner
    (`facing`) where they only face each other across a gap.
    """
    (a, na), (b, nb) = one, two
    close = np.abs(a - b) < np.max(k)
    d = np.minimum(a, b)
    n = np.where((a < b)[:, None], na, nb)
    if close.any():
        a, b, na, nb = a[close], b[close], na[close], nb[close]
        k = k[close] if np.ndim(k) else k
        along = np.einsum("ij,ij->i", na, nb)
        k = np.maximum(k * (0.22 + 0.78 * _ease(1.0, 0.2, along)) * (1 - (1 - facing) * _ease(-0.2, -1.0, along)), 1e-5)
        h = np.clip(0.5 + 0.5 * (b - a) / k, 0.0, 1.0)
        d[close] = b + (a - b) * h - k * h * (1.0 - h)
        n[close] = _unit(h[:, None] * na + (1 - h)[:, None] * nb)
    return d, n


def _oval(u, v, w, a, b, n):
    """
    Distance to a rounded section, and the way its surface faces.

    a and b are the half axes, w is the depth into a closing cap (0 to 1), n is
    the squareness: 2 is an ellipse, more is fuller.
    """
    pu, pv, pw = (np.abs(u) / a) ** (n - 1), (np.abs(v) / b) ** (n - 1), np.abs(w[0]) ** (n - 1)
    total = np.maximum(pu * np.abs(u) / a + pv * np.abs(v) / b + pw * np.abs(w[0]), 1e-9)
    gu, gv, gw = pu / a * np.sign(u), pv / b * np.sign(v), pw / w[1] * np.sign(w[0])
    slope = np.sqrt(gu * gu + gv * gv + gw * gw)
    d = (total ** (1 / n) - 1) / np.maximum(slope * total ** (1 / n - 1), 1e-6)
    slope = np.maximum(slope, 1e-9)
    return d, gu / slope, gv / slope, gw / slope


def _press(d, p, centre, spread, height):
    """Add (or, below zero, take away) a soft thumb of clay."""
    q = (p - np.array(centre)) / np.array(spread)
    r = np.einsum("ij,ij->i", q, q)
    near = r < 12
    d[near] -= height * np.exp(-0.5 * r[near])


def _cone(p, a, b, ra, rb):
    a, b = np.array(a), np.array(b)
    ba = b - a
    pa = p - a
    h = np.clip((pa @ ba) / float(ba @ ba), 0.0, 1.0)
    off = pa - h[:, None] * ba
    size = np.sqrt(np.einsum("ij,ij->i", off, off))
    return size - (ra + (rb - ra) * h), off / np.maximum(size, 1e-9)[:, None]


def _near(p, low, high, shape):
    """Work a part out only where it is; elsewhere it is far away."""
    inside = np.all((p > np.array(low)) & (p < np.array(high)), axis=-1)
    d, n = np.full(len(p), FAR), np.zeros_like(p)
    if inside.any():
        found, n[inside] = shape(p[inside])
        d[inside] = np.minimum(found, FAR)
    return d, n


# ---------------------------------------------------------------- the stance
# A little weight on the figure's left leg (x > 0). The hips rise on that side,
# the shoulders answer the other way, and the head stays level.
SWAY = _line([(0.80, 0.012), (0.95, 0.012), (1.10, 0.009), (1.25, 0.003), (1.40, 0.0), (1.80, 0.0)], 0.05)
TILT = _line([(0.60, 0.0), (0.80, 0.042), (1.00, 0.042), (1.18, 0.0), (1.32, -0.026), (1.46, -0.026), (1.56, 0.0)], 0.04)
TURN = _line([(1.46, 0.0), (1.50, 0.0), (1.64, 1.0), (1.80, 1.0)], 0.02)
HEAD_TURN = np.radians(-7)

# --------------------------------------------- head, neck and trunk, one form
WIDE = _line([(0.80, 0.150), (0.86, 0.160), (0.90, 0.1640), (0.93, 0.1635), (0.96, 0.1595), (1.00, 0.1500), (1.04, 0.1392),
              (1.07, 0.1320), (1.10, 0.1277), (1.13, 0.1265), (1.18, 0.1288), (1.23, 0.1335), (1.27, 0.1380), (1.30, 0.1415), (1.33, 0.1450),
              (1.36, 0.1465), (1.39, 0.1440), (1.42, 0.1370), (1.45, 0.1190), (1.475, 0.0930), (1.49, 0.0775), (1.505, 0.0675), (1.52, 0.0618),
              (1.54, 0.0586), (1.555, 0.0578), (1.57, 0.0580), (1.585, 0.0604), (1.60, 0.0642), (1.62, 0.0688), (1.64, 0.0718), (1.67, 0.0746),
              (1.70, 0.0760), (1.72, 0.0762), (1.80, 0.0762)], 0.009)
FRONT = _line([(0.80, -0.078), (0.86, -0.081), (0.90, -0.0855), (0.95, -0.0895), (1.00, -0.0925), (1.05, -0.0940), (1.10, -0.0945),
               (1.16, -0.0965), (1.22, -0.1015), (1.27, -0.1070), (1.31, -0.1085), (1.35, -0.1035), (1.39, -0.0900), (1.43, -0.0685),
               (1.46, -0.0490), (1.485, -0.0385), (1.51, -0.0370), (1.54, -0.0420), (1.560, -0.0480), (1.573, -0.0600),
               (1.585, -0.0750), (1.597, -0.0828), (1.612, -0.0868), (1.635, -0.0895), (1.665, -0.0915), (1.695, -0.0920), (1.72, -0.0905), (1.80, -0.0870)], 0.008)
BACK = _line([(0.80, 0.092), (0.84, 0.100), (0.88, 0.1090), (0.92, 0.1130), (0.95, 0.1105), (0.99, 0.1005), (1.03, 0.0880),
              (1.07, 0.0790), (1.11, 0.0755), (1.15, 0.0770), (1.20, 0.0835), (1.25, 0.0915), (1.30, 0.0980), (1.35, 0.1010), (1.40, 0.0985),
              (1.45, 0.0880), (1.49, 0.0735), (1.52, 0.0640), (1.55, 0.0590), (1.58, 0.0590), (1.60, 0.0630), (1.62, 0.0710), (1.65, 0.0840),
              (1.68, 0.0930), (1.71, 0.0965), (1.80, 0.0955)], 0.010)
SQUARE = _line([(0.80, 2.25), (1.00, 2.30), (1.12, 2.20), (1.30, 2.28), (1.42, 2.25), (1.50, 2.05), (1.58, 2.05), (1.63, 2.18), (1.80, 2.12)], 0.02)
EGG = _line([(0.80, 0.0), (1.48, 0.0), (1.55, 0.05), (1.585, 0.24), (1.62, 0.20), (1.68, 0.12), (1.80, 0.07)], 0.012)
# The line of the jaw: from the chin the head rises toward the ear, so the neck reaches higher behind.
JAW = _line([(1.52, 0.0), (1.56, 0.40), (1.64, 0.40), (1.70, 0.0)], 0.012)


def _axis(p):
    """Pelvis to crown."""
    x, y, z = p[:, 0], p[:, 1], p[:, 2]
    x = x - SWAY(z)
    z = z - x * TILT(z)
    turn = TURN(z) * HEAD_TURN
    c, s = np.cos(turn), np.sin(turn)
    x, y = c * x + s * y, -s * x + c * y
    # The chin is lowest in the middle and the jaw rises to either side.
    front, back = FRONT(z - 20 * JAW(z) * x * x), BACK(z)
    b = (back - front) / 2
    v = y - (back + front) / 2
    a = WIDE(z - JAW(z) * y) * (1 + EGG(z) * np.clip(v / b, -1.2, 1.2))
    crown = np.maximum(z - 1.700, 0) / 0.100
    # The trunk ends in a shallow V, so that belly and thigh meet along the line of the groin.
    base = np.maximum(0.995 + 0.55 * np.abs(x) - z, 0) / 0.120
    below = base > crown
    d, nx, ny, nz = _oval(x, v, (np.where(below, -base, crown), np.where(below, 0.120, 0.100)), a, b, SQUARE(z))
    q = np.stack([np.abs(x), y, z], axis=-1)
    _press(d, q, (0.066, -0.105, 1.330), (0.046, 0.05, 0.042), 0.0050)   # chest
    _press(d, q, (0.0, -0.108, 1.215), (0.050, 0.04, 0.050), -0.0020)    # below the ribs
    _press(d, q, (0.0, -0.100, 1.030), (0.060, 0.04, 0.055), 0.0030)     # belly
    _press(d, q, (0.080, 0.098, 1.350), (0.040, 0.04, 0.060), 0.0050)    # shoulder blades
    _press(d, q, (0.0, 0.090, 1.200), (0.020, 0.05, 0.130), -0.0045)     # the back's long valley
    _press(d, q, (0.070, 0.112, 0.925), (0.046, 0.05, 0.050), 0.0070)    # seat
    _press(d, q, (0.0, 0.120, 0.900), (0.016, 0.05, 0.045), -0.0050)
    return d, np.stack([c * nx - s * ny, s * nx + c * ny, nz], axis=-1)


# ---------------------------------------------------------------------- legs
OUTER = _line([(1.14, 0.0400), (1.10, 0.0430), (1.07, 0.0475), (1.04, 0.0545), (1.00, 0.0655), (0.96, 0.0755), (0.93, 0.0800), (0.88, 0.0825), (0.84, 0.0815),
               (0.80, 0.0785), (0.75, 0.0735), (0.70, 0.0680), (0.65, 0.0625), (0.60, 0.0568), (0.55, 0.0517), (0.52, 0.0493), (0.49, 0.0476),
               (0.46, 0.0472), (0.43, 0.0490), (0.40, 0.0520), (0.37, 0.0535), (0.34, 0.0523), (0.30, 0.0477), (0.26, 0.0422), (0.22, 0.0370),
               (0.18, 0.0326), (0.14, 0.0295), (0.11, 0.0288), (0.08, 0.0308), (0.05, 0.0320)], 0.016)
INNER = _line([(1.10, 0.050), (1.04, 0.065), (0.95, 0.080), (0.90, 0.0840), (0.88, 0.0840), (0.86, 0.0826), (0.83, 0.0796), (0.80, 0.0766), (0.75, 0.0706), (0.70, 0.0640),
               (0.65, 0.0558), (0.60, 0.0513), (0.55, 0.0483), (0.52, 0.0478), (0.49, 0.0478), (0.46, 0.0455), (0.43, 0.0450), (0.40, 0.0474),
               (0.37, 0.0510), (0.34, 0.0533), (0.30, 0.0510), (0.26, 0.0445), (0.22, 0.0378), (0.18, 0.0326), (0.14, 0.0293), (0.11, 0.0291),
               (0.08, 0.0316), (0.05, 0.0320)], 0.014)
SHIN = _line([(1.10, -0.055), (1.04, -0.070), (1.00, -0.079), (0.95, -0.0855), (0.90, -0.0880), (0.85, -0.0895), (0.80, -0.0900), (0.75, -0.0892), (0.70, -0.0870),
              (0.65, -0.0832), (0.60, -0.0782), (0.55, -0.0720), (0.52, -0.0682), (0.49, -0.0645), (0.46, -0.0588), (0.43, -0.0535), (0.40, -0.0495),
              (0.36, -0.0455), (0.30, -0.0398), (0.24, -0.0340), (0.18, -0.0286), (0.14, -0.0252), (0.11, -0.0238), (0.08, -0.0260), (0.05, -0.0300)], 0.016)
CALF = _line([(1.10, 0.050), (1.04, 0.072), (1.00, 0.090), (0.95, 0.105), (0.90, 0.1095), (0.86, 0.105), (0.82, 0.0955), (0.78, 0.0872), (0.72, 0.0788), (0.66, 0.0714),
              (0.60, 0.0645), (0.55, 0.0590), (0.52, 0.0557), (0.49, 0.0537), (0.46, 0.0558), (0.43, 0.0620), (0.40, 0.0702), (0.37, 0.0760), (0.34, 0.0765),
              (0.30, 0.0725), (0.26, 0.0658), (0.22, 0.0594), (0.18, 0.0548), (0.14, 0.0527), (0.11, 0.0532), (0.08, 0.0577), (0.05, 0.0625)], 0.016)


def _leg(p, side, path, bend):
    """One leg. `path` is where its axis runs from side to side, `bend` how far it comes forward."""
    x, y, z = p[:, 0], p[:, 1], p[:, 2]
    x = (x - path(z)) * side
    y = y - bend(z)
    z = z - side * x * TILT(z)
    outer, inner, front, back = OUTER(z), INNER(z), SHIN(z), CALF(z)
    a, b = (outer + inner) / 2, (back - front) / 2
    top, heel = np.maximum(z - 1.02, 0) / 0.10, np.maximum(0.055 - z, 0) / 0.045
    cap = np.where(z > 0.5, top, -heel), np.where(z > 0.5, 0.10, 0.045)
    d, nx, ny, nz = _oval(x - (outer - inner) / 2, y - (back + front) / 2, cap, a, b, 2.12)
    return d, np.stack([side * nx, ny, nz], axis=-1)


# Heel to toe, measured forward from the ankle.
FOOT_OUT = _line([(-0.06, 0.028), (-0.03, 0.0305), (0.02, 0.0335), (0.07, 0.0405), (0.12, 0.0480), (0.15, 0.0485), (0.21, 0.0440)], 0.014)
FOOT_IN = _line([(-0.06, 0.028), (-0.03, 0.0305), (0.02, 0.0320), (0.07, 0.0350), (0.12, 0.0420), (0.15, 0.0435), (0.21, 0.0415)], 0.014)
FOOT_TOP = _line([(-0.06, 0.080), (-0.02, 0.105), (0.02, 0.108), (0.05, 0.090), (0.08, 0.073), (0.11, 0.058), (0.14, 0.046), (0.17, 0.0385), (0.21, 0.034)], 0.012)


def _foot(p, side, ankle, turn):
    """One foot, heel to toe, sole on the ground."""
    c, s = np.cos(turn), np.sin(turn)
    x, y = (p[:, 0] - ankle[0]) * side, p[:, 1] - ankle[1]
    u, along, z = c * x + s * y, s * x - c * y, p[:, 2]
    outer, inner, high = FOOT_OUT(along), FOOT_IN(along), FOOT_TOP(along)
    a = (outer + inner) / 2
    u = u - (outer - inner) / 2
    middle = 0.30 * high
    v = z - middle
    b = np.where(v > 0, high - middle, middle + 0.005)
    toe = np.maximum(along + 0.26 * u - 0.138, 0) / 0.064
    heel = np.maximum(-0.018 - along, 0) / 0.040
    cap = np.where(along > 0, toe, -heel), np.where(along > 0, 0.064, 0.040)
    d, nu, nv, nw = _oval(u, v, cap, a, b, 2.25)
    return d, np.stack([side * (c * nu + s * nw), s * nu - c * nw, nv], axis=-1)


# ---------------------------------------------------------------------- arms
# Neck to fingertips in one line: x, y, z, half width, half depth, turn of the section in degrees.
ARM = np.array([
    (0.0000, 0.0240, 1.4270, 0.0200, 0.0300, 0),
    (0.0400, 0.0240, 1.4460, 0.0320, 0.0430, 0),
    (0.0850, 0.0235, 1.4570, 0.0430, 0.0510, 0),
    (0.1360, 0.0210, 1.4470, 0.0455, 0.0525, 0),
    (0.1690, 0.0180, 1.4230, 0.0480, 0.0540, 0),
    (0.1860, 0.0160, 1.3830, 0.0496, 0.0545, 0),
    (0.1935, 0.0155, 1.3300, 0.0472, 0.0530, 0),
    (0.1970, 0.0165, 1.2800, 0.0426, 0.0492, 0),
    (0.1994, 0.0180, 1.2300, 0.0390, 0.0455, 0),
    (0.2020, 0.0190, 1.1800, 0.0370, 0.0422, 0),
    (0.2050, 0.0170, 1.1250, 0.0362, 0.0398, -4),
    (0.2080, 0.0090, 1.0750, 0.0372, 0.0406, -10),
    (0.2098, -0.0030, 1.0250, 0.0352, 0.0384, -16),
    (0.2102, -0.0155, 0.9750, 0.0306, 0.0342, -22),
    (0.2096, -0.0275, 0.9250, 0.0260, 0.0302, -26),
    (0.2086, -0.0360, 0.8850, 0.0228, 0.0280, -28),
    (0.2080, -0.0396, 0.8650, 0.0224, 0.0300, -29),
    (0.2072, -0.0428, 0.8450, 0.0226, 0.0340, -30),
    (0.2062, -0.0456, 0.8250, 0.0228, 0.0372, -30),
    (0.2048, -0.0482, 0.8050, 0.0226, 0.0386, -30),
    (0.2030, -0.0504, 0.7850, 0.0220, 0.0384, -30),
    (0.2006, -0.0520, 0.7650, 0.0212, 0.0370, -30),
    (0.1976, -0.0530, 0.7450, 0.0202, 0.0350, -30),
    (0.1946, -0.0534, 0.7280, 0.0190, 0.0324, -30),
    (0.1918, -0.0534, 0.7140, 0.0176, 0.0292, -30),
    (0.1896, -0.0532, 0.7060, 0.0162, 0.0262, -30),
])


def _strand(knots, fair):
    """A path through the knots at even steps, relaxed, with its frame."""
    length = np.r_[0, np.cumsum(np.linalg.norm(np.diff(knots[:, :3], axis=0), axis=1))]
    even = np.arange(0, length[-1], 0.003)
    path = np.stack([np.interp(even, length, knots[:, i]) for i in range(knots.shape[1])], axis=1)
    path = np.stack([_relax(path[:, i], fair / 0.003) for i in range(path.shape[1])], axis=1)
    run = np.gradient(path[:, :3], axis=0)
    step = np.linalg.norm(run, axis=1)
    run = run / step[:, None]
    deep = np.array([0.0, 1.0, 0.0]) - run[:, 1:2] * run
    deep /= np.linalg.norm(deep, axis=1)[:, None]
    wide = np.cross(run, deep)
    turn = np.radians(path[:, 5])[:, None]
    wide, deep = np.cos(turn) * wide + np.sin(turn) * deep, np.cos(turn) * deep - np.sin(turn) * wide
    return np.r_[0, np.cumsum(step[1:])], path, run, wide, deep


ARM_PATH = _strand(ARM, 0.012)


def _arm(p, side, drop, out):
    """One arm, from the neck over the shoulder to the closed hand. `out` is how far the hand hangs from its line."""
    q = p.copy()
    q[:, 0] *= side
    q[:, 2] -= drop
    q[:, 0] -= out * _ease(1.32, 0.98, q[:, 2])
    s, path, run, wide, deep = ARM_PATH
    lean = np.array([0.6, 0.0, -0.8])
    t = np.interp(q @ lean, path[:, :3] @ lean, s)
    look = lambda table, t: np.stack([np.interp(t, s, table[:, i]) for i in range(3)], axis=1)
    for _ in range(4):
        t = np.clip(t + 0.8 * np.einsum("ij,ij->i", q - look(path, t), look(run, t)), 0, s[-1])
    off, run, wide, deep = q - look(path, t), look(run, t), look(wide, t), look(deep, t)
    u, v, w = (np.einsum("ij,ij->i", off, frame) for frame in (wide, deep, run))
    a, b = np.interp(t, s, path[:, 3]), np.interp(t, s, path[:, 4])
    d, nu, nv, nw = _oval(u, v, (w / 0.020, 0.020), a, b, 2.1)
    arm = d, nu[:, None] * wide + nv[:, None] * deep + nw[:, None] * run
    # The thumb, lying along the front edge of the hand.
    thumb = _join(_cone(q, (0.1970, -0.0520, 0.872), (0.1890, -0.0720, 0.828), 0.0125, 0.0120),
                  _cone(q, (0.1890, -0.0720, 0.828), (0.1870, -0.0800, 0.776), 0.0120, 0.0085), 0.012)
    d, n = _join(arm, thumb, 0.022)
    n = n.copy()
    n[:, 0] *= side
    return d, n


STANCE = _line([(0.05, 0.053), (0.10, 0.054), (0.30, 0.060), (0.50, 0.066), (0.72, 0.078), (0.90, 0.090), (1.00, 0.093)], 0.05)
STANCE_BEND = _line([(0.0, 0.004), (0.50, 0.004), (0.90, 0.0)], 0.05)
FREE = _line([(0.05, -0.078), (0.10, -0.077), (0.30, -0.072), (0.50, -0.069), (0.72, -0.069), (0.90, -0.068), (1.00, -0.068)], 0.05)
FREE_BEND = _line([(0.05, -0.014), (0.10, -0.015), (0.50, -0.030), (0.90, -0.002), (1.00, 0.0)], 0.06)


def field(p):
    """Distance to the body, in meters, below zero inside. `p` is an array of points (..., 3)."""
    shape = p.shape[:-1]
    p = np.asarray(p, dtype=np.float64).reshape(-1, 3)
    body = _near(p, (-0.26, -0.18, 0.78), (0.28, 0.20, 1.88), _axis)

    legs = []
    for side, path, bend, ankle, turn in ((1, STANCE, STANCE_BEND, (0.054, 0.020), 6), (-1, FREE, FREE_BEND, (-0.079, 0.002), 11)):
        low, high = sorted((side * -0.05, side * 0.27))
        leg = _near(p, (low, -0.20, -0.04), (high, 0.19, 1.18), lambda q: _leg(q, side, path, bend))
        foot = _near(p, (low, -0.31, -0.04), (high, 0.16, 0.20), lambda q: _foot(q, side, ankle, np.radians(turn)))
        legs.append(_join(leg, foot, 0.040))
    body = _join(body, _join(*legs, 0.050, 0.8), 0.060)

    # The hips lean toward the figure's left, so that arm hangs a little further out and both keep the same distance.
    for side, drop, out in ((1, -0.005, 0.022), (-1, 0.005, 0.004)):
        low, high = sorted((side * -0.04, side * 0.36))
        body = _join(body, _near(p, (low, -0.16, 0.62), (high, 0.15, 1.58), lambda q: _arm(q, side, drop, out)), 0.055, 0.22)

    # Soles
    d = body[0]
    ground = -p[:, 2]
    h = np.clip(0.5 + 0.5 * (d - ground) / 0.010, 0, 1)
    d = ground + (d - ground) * h + 0.010 * h * (1 - h)
    return d.reshape(shape)


def _worn(grid, reach):
    """The whole form relaxed a little, as water wears a stone."""
    size = int(np.ceil(reach * 3))
    kernel = np.exp(-0.5 * (np.arange(-size, size + 1) / reach) ** 2)
    kernel = (kernel / kernel.sum()).astype(np.float32)
    for axis in range(3):
        total = np.zeros_like(grid)
        for offset, weight in zip(range(-size, size + 1), kernel):
            total += weight * np.roll(grid, offset, axis=axis)
        grid = total
    return grid


def build(step=0.004, relax=0.005):
    """Vertices and quads of the figure. `step` is the grid size in meters."""
    low, high = np.array([-0.40, -0.30, -0.06]), np.array([0.40, 0.22, 1.88])
    # In blocks of 8: first the middle of each block, then every point of those near the skin.
    blocks = np.ceil((high - low) / (8 * step)).astype(int)
    middle = np.stack(np.meshgrid(*[np.arange(n) * 8 + 3.5 for n in blocks], indexing="ij"), axis=-1)
    rough = field(low + step * middle)
    grid = np.empty((blocks[0], 8, blocks[1], 8, blocks[2], 8), dtype=np.float32)
    grid[...] = rough[:, None, :, None, :, None]
    inner = np.stack(np.meshgrid(*[np.arange(8)] * 3, indexing="ij"), axis=-1)
    near = np.argwhere(np.abs(rough) < 7 * step + 0.030)
    for some in np.array_split(near, len(near) // 600 + 1):
        points = some[:, None, None, None, :] * 8 + inner
        grid[some[:, 0], :, some[:, 1], :, some[:, 2], :] = field(low + step * points)
    grid = grid.reshape(blocks * 8)

    grid = _worn(grid, relax / step)
    # Hips and shoulders are worn further, so that trunk, thigh and arm read as one form.
    z = low[2] + step * np.arange(grid.shape[2])
    much = _ease(0.87, 0.92, z) * (1 - _ease(1.04, 1.12, z)) + _ease(1.33, 1.40, z) * (1 - _ease(1.51, 1.56, z))
    first, last = np.flatnonzero(much > 0)[[0, -1]]
    edge = int(0.05 / step)
    cut = slice(first - edge, last + edge)
    grid[:, :, cut] += (much[cut] * (_worn(grid[:, :, cut], 0.014 / step) - grid[:, :, cut])).astype(np.float32)

    band = step * 4
    volume = openvdb.FloatGrid(float(band))
    volume.copyFromArray(np.clip(grid, -band, band))
    points, quads = volume.convertToQuads(0.0)
    points = points * step + low
    points[:, 2] -= points[:, 2].min()
    return points, quads
