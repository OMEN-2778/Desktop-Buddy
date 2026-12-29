"""Surface reflections, sunken cargo and cold-water corals in 草帽湾."""
from math import sin, cos
import random
from pixelkit import P


def shoals(s, left, waterline, floor, water):
    """Distant slopes seen through the water. Cut in profile behind the two reefs."""
    rng = random.Random(67)
    for group in range(left + 245, len(floor) - 128, 88):
        x0 = group + rng.randint(-25, 25)
        y0 = max(waterline + 66, floor[x0] - rng.randint(56, 158))
        w = rng.randint(17, 40)
        skew = rng.uniform(-0.23, .43)
        for dx in range(-w, w + 1):
            x = x0 + dx
            t = dx / w
            y = y0 + round((84 + 31 * sin(x0)) * abs(t + skew) ** 2
                           + 9 * cos(x * .12) + 2 * sin(x * .34) + 3 * sin(x * .61)
                           + 125 * abs(t) ** 4)
            end = floor[x] + 3
            if end <= y:
                continue
            slope = .63 if t + skew < -.12 or (dx + 3) % 15 < 2 else .55
            s.px[y:end, x, :3] = water[y:end] * slope
            s.px[y:y + 2, x, :3] = water[y:y + 2] * .72
    # Breaking crests, then short streaks of reflected sky underneath.
    for x in range(left, len(floor) - 145, 37):
        dx, y = rng.randrange(10), waterline + rng.randint(2, 5)
        s.hline(x + dx, x + dx + 7, y, P.porcelain[3])
        s.hline(x + dx + 8, x + dx + 12, y - 1, P.porcelain[3])
        s.hline(x + dx + 13, x + 21, y + 3, P.reef_cyan[4])


def wreck(s, x, y):
    """Patchwork repairs, broken spars and algae on the wreck."""
    W, C, G = P.walnut, P.cedar_honey, P.teal
    for dx in (30, 45, 79, 94, 109):
        cx, cy = x + dx, y - (14 if dx in (30, 109) else 20)
        s.ellipse(cx, cy, 4, 4, W[0]).ellipse(cx, cy, 3, 3, C[2])
        s.ellipse(cx, cy, 2, 2, P.reef_night[0]).hline(cx - 1, cx + 1, cy - 3, C[4])
        s.set(cx - 1, cy - 1, P.sea[4])
    for dx in (19, 37, 51, 83, 101, 117):
        cy = y - int(30 * sin(3.14159 * dx * 1.1 / 140) + 4)
        cx = x + dx
        s.line(cx - 3, cy, cx + 2, cy + 11, W[0])
        s.line(cx - 4, cy, cx + 1, cy + 11, W[3])
        s.set(cx - 3, cy + 2, C[4])
        for i in (0, 4, 6):
            s.line(cx - 4, cy + 1, cx - 7 + i, cy - 2 - (dx + i) % 5, G[2])
            s.set(cx - 7 + i, cy - 2 - (dx + i) % 5, G[4])


def abyss(s, center, floor):
    """Branching colonies hug the slope. A diver's helmet catches their light."""
    ink, glow, violet = P.reef_night, P.reef_cyan, P.reef_blue
    for i, dx in enumerate((-198, -144, -98, -78, -43, 43, 73, 107, 159, 195)):
        x = center + dx
        y = floor[x] + 1
        c = violet if i % 3 == 1 else glow
        for a, h in ((-5, 11), (0, 20), (4, 13)):
            h += (i * 3 + a) % 10
            root = x + a
            s.line(x, y, root, y - 5, ink[2])
            s.vline(root, y - h, y - 5, c[1])
            for j in range(6, h, 6):
                k = (-1 if (j // 6) % 2 else 1) * 3
                s.line(root, y - j, root + k, y - j - 3, c[1])
                s.vline(root + k, y - j - 5, y - j - 3, c[2])
                s.set(root + k, y - j - 6, c[3])
            s.ellipse(root, y - h, 1, 2, c[2]).set(root, y - h - 1, c[4])
        for j in range(5):
            s.hline(x - 8 + j * 3, x - 6 + j * 3, floor[x - 8 + j * 3], c[1])
    x = center - 20
    y = floor[x] - 9
    C = P.cedar_honey
    s.rect(x - 9, y - 3, 18, 6, ink[3]).rect(x - 5, y - 9, 9, 4, C[1])
    s.ellipse(x, y, 8, 8, ink[0]).ellipse(x, y, 7, 7, C[1])
    s.ellipse(x - 1, y - 1, 6, 6, C[2]).hline(x - 3, x, y - 6, C[4])
    s.rect(x - 7, y + 6, 16, 3, ink[3]).hline(x - 6, x + 5, y + 6, C[3])
    s.ellipse(x + 1, y, 5, 5, ink[1]).ellipse(x + 1, y, 4, 4, C[3])
    s.ellipse(x + 1, y, 3, 3, ink[0])
    for v in (-1, 1):
        s.vline(x + 1 + v, y - 3, y + 3, ink[3])
    s.hline(x - 2, x + 4, y, ink[3]).set(x - 1, y - 2, glow[4])
    # Existing chest clasp and corner straps are readable even in the deepest water.
    x, y = center, floor[center] + 1
    s.hline(x + 1, x + 11, y - 11, C[2]).hline(x, x + 13, y - 8, C[1])
    s.rect(x + 6, y - 9, 2, 3, C[3]).set(x + 6, y - 9, C[4])
    for k in (x, x + 13):
        s.vline(k, y - 11, y - 2, C[1]).set(k, y - 11, C[3])
