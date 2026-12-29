"""夏日海岛 (Hawaiian-style summer getaway), shore part: art only, not in the game.
Two connected 342x118 screens at the house scale (1px ≈ 6cm, Buddy 20x28),
light from the top left, the same walking lane height as the other outdoor
places (feet y=103):

    lodge   旅舍     a small plantation-style cottage (the hostel) on lava-rock
                     piers: tin hip roof, lanai with rattan chairs, surfboards,
                     palms, hibiscus and plumeria, a volcanic ridge behind
    cabana  更衣室   a thatched changing hut with two curtained doors (bikini /
                     wetsuit), gear rack, outdoor shower, outrigger canoe; the
                     sand runs down into the water and a pier leads out: walking
                     off the right edge goes to the dive map (summer_sea.py)

Plus the lodge inside (compact: living room, kitchen, bath, bedroom) and live
layers (palm sway frames). Owner decisions and hand-off: docs/SUMMER_SEA.md.
"""
from __future__ import annotations

import math
import random

import numpy as np

from pixelkit import P, Sprite

import house as HS
import friend_houses as FH

W, H = 342, 118
PREVIEW_SCALE = 4
HORIZON = 54
LANE = (94, 107)          # sand path rows; feet at 103
FEET = 103
LODGE = (96, 232)         # cottage x0, x1
LODGE_DOOR = 164
CABANA = (70, 168)
CABANA_DOORS = {"bikini": 96, "wetsuit": 142}
PIER = (228, 342)

S = P.sand
WOOD = P.ash
LEAF = P.green
LEAF2 = P.grass


# ------------------------------------------------------------- sky, sea, ridge

def sky(s):
    R = P.sky_day
    for y in range(HORIZON):
        t = y / HORIZON
        c = R[1] if t < 0.3 else R[2] if t < 0.65 else R[3]
        s.hline(0, W - 1, y, c)
    for y0, a, b in ((int(HORIZON * 0.3), R[1], R[2]), (int(HORIZON * 0.65), R[2], R[3])):
        s.dither(0, y0 - 1, W, 2, a, b, "checker")


def clouds(s, seed):
    rnd = random.Random(seed)
    for _ in range(3):
        x, y = rnd.randint(10, W - 50), rnd.randint(6, 26)
        for dx, r in ((0, 5), (7, 8), (17, 7), (25, 4)):
            s.ellipse(x + dx, y, r, r * 0.6, P.porcelain[3])
        s.hline(x - 4, x + 28, y + 3, P.sky_day[3]).hline(x + 2, x + 24, y + 4, P.porcelain[2])


def ridge(s, x0, x1, peak, seed):
    """A lush volcanic ridge (pali): steep, deeply fluted green slopes,
    hazy with distance, a cloud cap on the summit."""
    rnd = random.Random(seed)
    top = []
    for x in range(W):
        if x0 <= x <= x1:
            u = (x - x0) / (x1 - x0)
            h = peak * math.sin(math.pi * u) ** 0.8
            h += 2.5 * math.sin(x * 0.11) + 1.2 * math.sin(x * 0.27 + 1)
            top.append(int(HORIZON - 2 - h))
        else:
            top.append(HORIZON)
    for x in range(W):
        if top[x] >= HORIZON:
            continue
        for y in range(top[x], HORIZON):
            fl = math.sin(x * 0.55 + (y - top[x]) * 0.08)        # vertical flutes
            c = P.mint[2] if fl > 0.3 else P.mint[1] if fl < -0.4 else P.teal[3]
            if y - top[x] < 2:
                c = P.mint[3]
            s.set(x, y, c)
    for _ in range(18):                                            # a few tree crowns on the lower slopes
        x = rnd.randint(max(0, x0 + 10), min(W - 1, x1 - 10))
        y = HORIZON - rnd.randint(2, 8)
        if top[x] < y:
            s.ellipse(x, y, 2.5, 1.6, P.green[2]).set(x - 1, y - 1, P.green[3])
    cx = min(W - 30, (x0 + x1) // 2)
    for dx, r in ((-10, 6), (0, 9), (11, 6)):                      # cloud cap
        s.ellipse(cx + dx, HORIZON - 2 - peak + 2, r, r * 0.45, P.porcelain[3])


def sea(s, x0=0, x1=W, y0=HORIZON, y1=72):
    R = P.sea
    rnd = random.Random(5)
    for y in range(y0, y1):
        t = (y - y0) / max(1, y1 - y0)
        c = R[2] if t < 0.25 else R[3] if t < 0.7 else P.teal[4]
        s.hline(x0, x1 - 1, y, c)
    s.hline(x0, x1 - 1, y0, R[1])
    for _ in range((x1 - x0) // 3):
        x, y = rnd.randint(x0, x1 - 6), rnd.randint(y0 + 2, y1 - 2)
        s.hline(x, x + rnd.randint(1, 4), y, R[4] if rnd.random() < 0.6 else R[3])


def beach(s, top=72):
    """Golden sand from the waterline to the lane, a foam line, shells."""
    rnd = random.Random(7)
    s.rect(0, top, W, LANE[0] - top, S[3])
    for y in range(top, top + 3):
        for x in range(W):
            if (x + y * 3) % 7 < 4:
                s.set(x, y, P.porcelain[3] if y == top else S[4])   # foam lace
    s.hline(0, W - 1, top + 3, S[2])                                # wet sand edge
    for _ in range(400):
        x, y = rnd.randrange(W), rnd.randint(top + 4, LANE[0] - 1)
        s.set(x, y, S[rnd.choice((2, 4, 4))])
    for _ in range(14):
        x, y = rnd.randrange(W - 2), rnd.randint(top + 6, LANE[0] - 2)
        C = rnd.choice((P.coral, P.blossom, P.porcelain + [P.porcelain[3]]))
        s.set(x, y, C[3]).set(x + 1, y, C[2])


def lane(s):
    """The walking lane: packed sand with footprints, edged by a line of
    lava stones at the back."""
    y0, y1 = LANE
    rnd = random.Random(9)
    s.rect(0, y0, W, y1 - y0, S[2])
    for _ in range(500):
        s.set(rnd.randrange(W), rnd.randint(y0, y1 - 1), S[rnd.choice((1, 3, 3))])
    for x in range(4, W, 11):                                       # footprints
        y = y0 + 4 + (x // 11) % 2 * 4
        s.set(x, y, S[1]).set(x + 1, y, S[1]).set(x, y + 1, S[1])
    for x in range(0, W, 5):                                        # lava stones along the back
        r = 2 + (x * 7) % 3 * 0.5
        s.ellipse(x + 2, y0, r, 1.5, P.slate[1]).set(x + 1, y0 - 1, P.slate[3])
    s.hline(0, W - 1, y1 - 1, S[1])


# ------------------------------------------------------------- plants

def palm(s, x, base, h, lean=1, frame=0, seed=0):
    """A coconut palm: a curving ringed trunk and arching fronds, lit from
    the top left; frame 1 lets the frond tips sway a pixel."""
    rnd = random.Random(seed)
    pts = []
    for i in range(h):
        t = i / h
        px = x + lean * (t ** 2) * h * 0.35
        pts.append((px, base - i))
    for i, (px, py) in enumerate(pts):                              # trunk, 4px, rings every 3
        w = 4 if i < h * 0.7 else 3
        for k in range(w):
            c = WOOD[3] if k == 0 else WOOD[1] if k == w - 1 else WOOD[2]
            if i % 3 == 0:
                c = WOOD[1] if k else WOOD[2]
            s.set(int(px) - w // 2 + k, int(py), c)
    tx, ty = pts[-1]
    tx, ty = int(tx), int(ty)
    for k in range(3):                                              # coconuts
        s.ellipse(tx - 2 + k * 2, ty + 3, 1.6, 1.6, P.walnut[2]).set(tx - 2 + k * 2, ty + 2, P.walnut[3])
    sway = 1 if frame else 0
    for a, L in ((-2.9, 20), (-2.4, 22), (-1.9, 17), (-0.3, 20), (-0.75, 22), (-1.25, 17), (-1.57, 12), (-3.3, 15), (0.15, 15)):
        a += rnd.uniform(-0.08, 0.08)
        for j in range(L):
            t = j / L
            ang = a + 0.9 * t * (1 if math.cos(a) > 0 else -1) * (0.6 if abs(math.cos(a)) > 0.3 else 0.2)
            fx = tx + math.cos(a) * j
            fy = ty + math.sin(a) * j + (t ** 2) * L * 0.55
            if t > 0.7:
                fx += sway
            light = 3 if math.sin(a) < -0.5 else 2
            s.set(int(fx), int(fy), LEAF[light])
            if j % 2 == 0 and j > 2:                                # leaflets hanging off the rib
                for d in range(1, 3 + int(2 * (1 - abs(t - 0.4)))):
                    s.set(int(fx) + (1 if math.cos(a) > 0 else -1) * (d // 2), int(fy) + d, LEAF[light - (d > 2)])
    s.ellipse(tx, ty, 2.5, 2, LEAF[3])


def hibiscus(s, cx, base, hw=10, ht=9, F=P.coral):
    rnd = random.Random(cx)
    for _ in range(int(hw * 2.4)):
        u = rnd.uniform(-1, 1)
        v = rnd.uniform(0, 1) * math.sqrt(max(0, 1 - u * u))
        x, y = cx + u * (hw - 2), base - v * (ht - 2)
        light = -u * 0.5 + v * 0.9
        t = 1 if light < 0.1 else 2 if light < 0.5 else 3 if light < 0.85 else 4
        s.ellipse(x, y, 2.6, 2.2, LEAF[t])
    for _ in range(hw // 2):                                        # big flowers: five petals, yellow stamen
        u, v = rnd.uniform(-0.8, 0.8), rnd.uniform(0.2, 0.9)
        x, y = int(cx + u * (hw - 3)), int(base - v * (ht - 3))
        s.rect(x - 1, y - 1, 3, 3, F[2]).set(x, y - 2, F[3]).set(x - 2, y, F[3]).set(x + 2, y, F[1]).set(x, y + 2, F[1])
        s.set(x, y, P.mustard[4]).set(x - 1, y - 1, F[4])


def plumeria(s, x, base, h=26):
    """A small frangipani tree: forked grey branches, leaf rosettes, white and
    yellow flowers."""
    s.vline(x, base - h, base, P.ash[1]).vline(x + 1, base - h, base, P.ash[2])
    for dx, dy in ((-7, -h - 4), (6, -h - 2), (-2, -h - 8)):
        s.line(x, base - h + 4, x + dx, base + dy + 2, P.ash[2])
        cx, cy = x + dx, base + dy
        for k in range(6):
            a = k * math.pi / 3
            s.line(cx, cy, int(cx + math.cos(a) * 4), int(cy + math.sin(a) * 2.5), LEAF[2 + (k % 2)])
        for fx, fy in ((cx - 1, cy - 2), (cx + 2, cy - 1)):
            s.set(fx, fy, P.porcelain[3]).set(fx + 1, fy, P.porcelain[3]).set(fx, fy + 1, P.porcelain[3]).set(fx + 1, fy + 1, P.mustard[4])


def ti_plants(s, x, base):
    for k in range(5):
        a = -math.pi / 2 + (k - 2) * 0.35
        for j in range(9):
            s.set(int(x + math.cos(a) * j), int(base + math.sin(a) * j), (P.green[2], P.coral[1], P.green[3])[k % 3])


def tropical_border(s, seed):
    """Below the lane: ferns, ti leaves and small hibiscus, close to us."""
    rnd = random.Random(seed)
    s.rect(0, LANE[1], W, H - LANE[1], S[1])
    x = -4
    while x < W + 4:
        kind = rnd.random()
        if kind < 0.45:                                             # fern fronds
            for k in range(5):
                a = -math.pi / 2 + (k - 2) * 0.5
                for j in range(8):
                    px, py = int(x + math.cos(a) * j), int(H + 1 + math.sin(a) * j)
                    s.set(px, py, LEAF[2 + (j % 2)])
                    if j % 2:
                        s.set(px + 1, py + 1, LEAF[1])
        elif kind < 0.75:
            ti_plants(s, x, H + 1)
        else:
            hibiscus(s, x, H + 2, 8, 9, rnd.choice((P.coral, P.blossom, P.mustard)))
        x += rnd.randint(7, 12)


# ------------------------------------------------------------- lodge (the hostel)

def lodge(s):
    """A plantation-style cottage on lava-rock piers: pale green board-and-
    batten walls, white trim, a red corrugated tin hip roof, a lanai with
    white posts and railing, louvred windows, a screen door, rattan chairs,
    surfboards and a ukulele, a lei on the post, a koa sign board."""
    x0, x1 = LODGE
    floor = LANE[0] - 8
    wall_top = floor - 30
    R = P.clay
    # Raised seams on the painted tin and a cool reflected strip under the
    # overhang. A little louvered dormer sits forward of the main ridge.
    for k in range(18):
        a, b = x0 - 8 + k, x1 + 8 - k
        y = wall_top - 2 - k
        s.hline(a,b,y,R[3] if k>8 else R[2])
        for x in range(a+1,b,6):
            s.hline(x,min(x+3,b),y,R[2] if k>7 else R[1])
            s.set(x,y,R[4] if k>7 else R[3]).set(x+1,y,R[2])
        s.set(a,y,R[1]).set(a+1,y,R[4]).set(b,y,R[0])
        if k in (1,8):
            s.hline(a,b,y,R[1]).hline(a+1,b-2,y-1,R[3])
    s.hline(x0+7,x1-7,wall_top-20,R[1]).hline(x0+8,x1-8,wall_top-21,R[4])
    s.hline(x0-9,x1+9,wall_top-1,R[0]).hline(x0-9,x1+9,wall_top,P.porcelain[3])
    mx, my = (x0+x1)//2,wall_top-26
    s.rect(mx-9,my+1,19,10,P.teal[1]).rect(mx-8,my,17,10,P.porcelain[3])
    for vent in (mx-6,mx+1):
        s.rect(vent,my+1,5,7,P.teal[1])
        for offset in (2,4,6):
            s.hline(vent,vent+4,my+offset,P.mint[2])
    for k in range(6):
        s.hline(mx-2*k,mx+2*k,my-5+k,R[2])
        s.set(mx-2*k,my-5+k,R[4]).set(mx+2*k,my-5+k,R[1])
    s.hline(mx-11,mx+11,my+1,R[0]).hline(mx-10,mx+9,my,R[3])
    # Weather vane. Low enough to clear the top of the bay viewport.
    s.vline(mx,my-11,my-5,P.walnut[1])
    s.hline(mx-5,mx+5,my-9,P.cedar_honey[2]).rect(mx+3,my-10,3,3,P.cedar_honey[3])
    s.vline(mx-4,my-10,my-8,P.cedar_honey[4])
    # walls
    Wl = P.mint
    s.rect(x0, wall_top + 1, x1 - x0, floor - wall_top - 1, Wl[3])
    for x in range(x0 + 2, x1, 4):
        s.vline(x, wall_top + 1, floor - 1, Wl[2])
    s.vline(x0, wall_top + 1, floor - 1, P.porcelain[3]).vline(x1 - 1, wall_top + 1, floor - 1, P.porcelain[2])
    s.rect(x0,wall_top+1,x1-x0,3,Wl[2]).hline(x0,x1-1,wall_top+1,Wl[1])
    for wx in (x0 + 12, x0 + 38, x1 - 54, x1 - 28):                 # louvred windows with white trim
        if abs(wx + 7 - LODGE_DOOR) < 14:
            continue
        s.rect(wx-2,wall_top+6,18,17,P.teal[1])
        s.rect(wx - 1, wall_top + 7, 16, 15, P.porcelain[3])
        s.rect(wx + 1, wall_top + 9, 12, 11, P.glass[1])
        for y in range(wall_top + 9, wall_top + 20, 2):
            s.hline(wx + 1, wx + 12, y, P.glass[3] if y % 4 == 1 else P.glass[2])
        s.line(wx+1,wall_top+14,wx+6,wall_top+9,P.sky_soft[3])
        s.line(wx+3,wall_top+14,wx+6,wall_top+11,P.mint[4])
        s.vline(wx+7,wall_top+9,wall_top+19,P.porcelain[2])
        s.hline(wx+1,wx+12,wall_top+14,P.porcelain[2])
        s.rect(wx - 2, wall_top + 22, 18, 2, P.porcelain[3]).hline(wx - 2, wx + 15, wall_top + 23, P.porcelain[1])
        hb = wall_top + 24                                          # window box with orchids
        s.rect(wx - 1, hb, 16, 3, WOOD[2]).hline(wx - 1, wx + 14, hb, WOOD[3])
        for k in range(0, 16, 2):
            s.set(wx - 1 + k, hb - 1, LEAF[2]).set(wx + k, hb - 2, (P.lilac, P.blossom, P.porcelain + [P.porcelain[3]])[k % 3][3])
    dx = LODGE_DOOR - 7                                             # screen door
    s.rect(dx - 1, wall_top + 5, 16, floor - wall_top - 5, P.porcelain[3])
    s.rect(dx + 1, wall_top + 7, 12, floor - wall_top - 7, P.teal[2])
    s.rect(dx + 2, wall_top + 8, 10, 12, P.slate[1]).hline(dx + 2, dx + 11, wall_top + 8, P.slate[2])
    s.hline(dx+1,dx+12,wall_top+21,P.porcelain[3]).set(dx+11,wall_top+24,P.mustard[3])
    s.rect(dx+2,wall_top+9,10,11,P.cedar_teal[1])
    s.line(dx+2,wall_top+15,dx+8,wall_top+9,P.cedar_teal[2])
    s.line(dx+2,wall_top+17,dx+10,wall_top+9,P.cedar_teal[3])
    s.vline(dx+6,wall_top+8,wall_top+19,P.teal[0])
    s.hline(dx+2,dx+11,wall_top+14,P.teal[0])
    # sign board over the door: a koa plank with a carved hibiscus
    s.rect(dx - 6, wall_top + 1, 26, 4, P.walnut[2]).hline(dx - 6, dx + 19, wall_top + 1, P.walnut[3])
    s.rect(dx + 5, wall_top + 2, 3, 2, P.coral[3]).set(dx + 6, wall_top + 2, P.mustard[4])
    # lanai: deck, posts, railing, steps
    s.rect(x0 - 6, floor, x1 - x0 + 12, 3, WOOD[3]).hline(x0 - 6, x1 + 5, floor, WOOD[4]).hline(x0 - 6, x1 + 5, floor + 2, WOOD[1])
    for px in range(x0 - 5, x1 + 6, 22):
        s.rect(px, wall_top + 1, 3, floor - wall_top - 1, P.porcelain[3]).vline(px + 2, wall_top + 1, floor - 1, P.porcelain[1])
        s.hline(px-1,px+3,wall_top+2,P.linen[3])
        s.hline(px-1,px+3,wall_top+3,P.oat[2])
        s.line(px+2,wall_top+7,px+6,wall_top+3,P.linen[3])
    for x in range(x0 - 5, x1 + 6):
        if abs(x - LODGE_DOOR) < 9:
            continue
        s.set(x, floor - 10, P.porcelain[3]).set(x, floor - 9, P.porcelain[1])
        if x % 3 == 0:
            s.vline(x, floor - 8, floor - 1, P.porcelain[2])
    for k in range(3):
        s.rect(dx - 2 + k, floor + 3 + k * 2, 18 - 2 * k, 2, WOOD[3]).hline(dx - 2 + k, dx + 15 - k, floor + 3 + k * 2, WOOD[4])
    # lava-rock piers and lattice skirt
    for px in range(x0 - 4, x1 + 4, 18):
        s.rect(px, floor + 3, 6, LANE[0] - floor - 3, P.slate[1]).set(px + 1, floor + 4, P.slate[3]).set(px + 3, floor + 6, P.slate[2])
    for x in range(x0, x1):
        for y in range(floor + 3, LANE[0] - 1):
            if (x + y) % 4 == 0 or (x - y) % 4 == 0:
                if not any(px <= x < px + 6 for px in range(x0 - 4, x1 + 4, 18)):
                    s.set(x, y, WOOD[2])
    # Keep the central steps clear of the footing lattice.
    for k in range(3):
        s.rect(dx-2-k,floor+3+2*k,18+2*k,2,P.walnut[1])
        s.hline(dx-2-k,dx+14+k,floor+3+2*k,P.sand[3])
    for xx in (x0+38,x1-54):
        s.rect(xx,floor-9,14,6,P.teal[0]).rect(xx+1,floor-8,12,4,P.teal[2])
        s.hline(xx-1,xx+14,floor-9,P.teal[3])
        for i in range(5):
            u,v=xx+i*3,floor-10-i%2
            s.ellipse(u,v,2,2,P.cedar_summer[1]).hline(u-2,u,v-1,P.cedar_summer[3])
            R=P.coral if i%2==0 else P.mustard
            s.vline(u,v-3,v-1,R[2]).hline(u-1,u+1,v-2,R[3]).set(u,v-2,P.sand[4])
    # rattan chairs, a little table with a pineapple, surfboards, ukulele, lei
    for cx in (x0 + 6, x1 - 22):
        s.rect(cx, floor - 9, 14, 3, P.oak[3]).hline(cx, cx + 13, floor - 9, P.oak[4])
        for k in range(10):
            s.set(cx + k // 2, floor - 12 - k, P.oak[2])
        s.ellipse(cx+3,floor-15,5,7,P.walnut[1]).ellipse(cx+3,floor-15,4,6,P.oak[3])
        for r in range(3):
            s.hline(cx,cx+6,floor-18+r*2,P.oak[1])
            s.hline(cx+1,cx+3,floor-19+r*2,P.oak[4])
        s.rect(cx + 4, floor - 11, 8, 2, P.coral[2]).set(cx + 6, floor - 11, P.mustard[4])   # cushion with a flower print
        s.vline(cx + 1, floor - 6, floor - 1, P.oak[1]).vline(cx + 12, floor - 6, floor - 1, P.oak[1])
    tx = x0 + 24
    s.rect(tx, floor - 8, 8, 2, WOOD[3]).vline(tx + 3, floor - 6, floor - 1, WOOD[1])
    s.ellipse(tx + 4, floor - 11, 2, 2.5, P.mustard[3]).set(tx + 3, floor - 12, P.mustard[4])
    for k in range(3):
        s.set(tx + 3 + k, floor - 14 - (k % 2), LEAF[3])
    for k, (bx, C) in enumerate(((x1 + 10, P.coral), (x1 + 16, P.hydrangea), (x1 + 22, P.mustard))):   # surfboards
        for y in range(floor - 34 + k * 3, LANE[0] - 1):
            t = (y - (floor - 34 + k * 3)) / 38
            hw = int(2.6 * math.sin(math.pi * min(1, t * 1.05)) + 0.5)
            s.hline(bx - hw, bx + hw, y, C[2])
            s.set(bx - hw, y, C[3]).set(bx + hw, y, C[1])
        s.vline(bx, floor - 30 + k * 3, LANE[0] - 3, P.porcelain[3])
        for j in (0,3):
            s.line(bx-2,floor-20+j+k*3,bx+2,floor-22+j+k*3,P.oat[4])
    ux = dx + 19
    s.ellipse(ux, floor - 14, 2.5, 3, P.walnut[3]).vline(ux, floor - 24, floor - 16, P.walnut[1]).set(ux, floor - 14, P.walnut[0])
    for k in range(9):                                              # lei draped on a post
        a = math.pi * k / 8
        s.set(x0 - 4 + int(4 * math.cos(a)), wall_top + 10 + int(4 * math.sin(a)), (P.coral, P.mustard, P.blossom)[k % 3][3])


def tiki_torch(s, x, base):
    s.vline(x, base - 20, base, P.walnut[2]).vline(x + 1, base - 20, base, P.walnut[1])
    for y in range(base - 20, base, 4):
        s.hline(x, x + 1, y, P.oat[2])
    s.rect(x - 1, base - 24, 4, 4, P.oak[3]).hline(x - 1, x + 2, base - 24, P.oak[4])


def mailbox_sign(s, x, base):
    """A surfboard-shaped direction sign: 旅舍 ← · → 潜水 (icons only)."""
    s.vline(x + 5, base - 18, base, WOOD[2])
    for k, (dy, C, d) in enumerate(((-18, P.coral, -1), (-12, P.sea, 1))):
        y = base + dy
        s.rect(x, y, 12, 4, C[3]).hline(x, x + 11, y, C[4]).set(x - 1 if d < 0 else x + 12, y + 1, C[3]).set(x - 1 if d < 0 else x + 12, y + 2, C[3])


# ------------------------------------------------------------- cabana (changing hut) and pier

def thatch(s, x0, x1, top, eave):
    """A pili-grass thatched roof: long straw strokes, a ragged eave."""
    T = P.mustard
    rnd = random.Random(x0)
    for y in range(top, eave + 1):
        t = (y - top) / max(1, eave - top)
        a, b = int((x0 + x1) / 2 - (x1 - x0) / 2 * (0.25 + 0.75 * t)), int((x0 + x1) / 2 + (x1 - x0) / 2 * (0.25 + 0.75 * t))
        for x in range(a, b + 1):
            c = T[2] if (x + y // 2) % 3 else T[1]
            if y - top < 2 or (x - a) < 2:
                c = T[3]
            s.set(x, y, c)
    for x in range(x0, x1 + 1):
        for k in range(rnd.randint(1, 3)):
            s.set(x, eave + 1 + k, T[1 + (k == 0)])
    s.rect((x0 + x1) // 2 - 6, top - 2, 12, 3, P.walnut[2])


def cabana(s):
    """The changing hut: bamboo walls under a thatch roof, two curtained
    doorways with signs (a bikini top / a mask-and-snorkel), a gear rack with
    wetsuits and fins, an outdoor shower, towels drying."""
    x0, x1 = CABANA
    base = LANE[0] - 1
    top = base - 34
    B = P.oak
    s.rect(x0, top, x1 - x0, base - top, B[2])
    for x in range(x0, x1, 3):                                      # bamboo poles with nodes
        s.vline(x, top, base - 1, B[3]).vline(x + 2, top, base - 1, B[1])
        for y in range(top + (x % 5), base, 7):
            s.hline(x, x + 2, y, B[1])
    thatch(s, x0 - 10, x1 + 10, top - 22, top + 2)
    for key, cx in CABANA_DOORS.items():
        C = P.coral if key == "bikini" else P.hydrangea
        s.rect(cx - 9, base - 26, 18, 26, P.walnut[0])
        for x in range(cx - 8, cx + 9):                             # curtain with folds
            c = C[3] if (x - cx) % 4 in (0, 1) else C[2]
            s.vline(x, base - 25, base - 2, c)
        for x in range(cx - 8, cx + 9, 2):
            s.set(x, base - 2, C[1])
        s.hline(cx - 9, cx + 9, base - 26, P.walnut[2])
        sy = base - 33                                              # the sign: a round koa plaque
        s.ellipse(cx, sy, 5, 4, P.walnut[3]).ellipse(cx, sy, 4, 3, P.oat[3])
        if key == "bikini":
            s.rect(cx - 3, sy - 1, 2, 2, C[2]).rect(cx + 1, sy - 1, 2, 2, C[2]).hline(cx - 1, cx, sy - 1, C[1]).set(cx - 4, sy - 2, C[1]).set(cx + 3, sy - 2, C[1])
        else:
            s.rect(cx - 3, sy - 1, 6, 2, P.slate[2]).set(cx - 2, sy - 1, P.glass[3]).set(cx + 1, sy - 1, P.glass[3]).vline(cx + 3, sy - 4, sy, P.mustard[3])
    rx = x1 + 6                                                     # gear rack
    s.vline(rx, base - 30, base, P.walnut[2]).vline(rx + 22, base - 30, base, P.walnut[2]).hline(rx, rx + 22, base - 29, P.walnut[3])
    for k, C in enumerate((P.slate, P.hydrangea, P.slate)):
        wx = rx + 3 + k * 7
        s.rect(wx, base - 28, 5, 9, C[1]).rect(wx + 1, base - 19, 1, 8, C[1]).rect(wx + 3, base - 19, 1, 8, C[1])
        s.vline(wx, base - 28, base - 20, C[2]).set(wx + 2, base - 27, P.mustard[3])
    for k, C in enumerate((P.mustard, P.coral)):                     # fins standing in the sand
        fx = rx + 3 + k * 9
        s.rect(fx, base - 9, 4, 9, C[2]).hline(fx, fx + 3, base - 9, C[3]).set(fx + 1, base - 5, C[1])
    shx = x0 - 22                                                   # outdoor shower
    s.vline(shx, base - 34, base, P.steel[2]).vline(shx + 1, base - 34, base, P.steel[3])
    s.hline(shx, shx + 7, base - 34, P.steel[2]).rect(shx + 6, base - 34, 4, 2, P.steel[3])
    for k in range(4):
        s.set(shx + 6 + k, base - 30 + k * 3, P.glass[3])
    s.rect(shx - 6, base - 2, 18, 2, WOOD[3])                       # slatted mat
    for x in range(x0 + 4, x1 - 4, 30):                             # towels on the line
        pass


def canoe(s, x, base):
    """An outrigger canoe pulled up on the sand."""
    L = 46
    for i in range(L):
        t = i / L
        d = int(3 * math.sin(math.pi * t) + 1)
        s.vline(x + i, base - d - 1, base - 1, P.walnut[2])
        s.set(x + i, base - d - 1, P.walnut[3])
    s.hline(x, x + L - 1, base - 1, P.walnut[1])
    s.set(x - 1, base - 3, P.walnut[3]).set(x + L, base - 3, P.walnut[3])
    for k in (12, 32):                                              # booms out to the float
        s.line(x + k, base - 4, x + k + 4, base - 9, WOOD[2])
    s.rect(x + 10, base - 10, 28, 2, WOOD[3]).hline(x + 10, x + 37, base - 10, WOOD[4])
    s.rect(x + 20, base - 3, 2, 2, P.coral[2])


def pier(s):
    """A plank pier running out over the water from the lane, with a ladder
    and a dive flag (red with a white diagonal) on the last post."""
    x0, x1 = PIER
    y = LANE[0] - 2
    for x in range(x0, x1):
        s.vline(x, y, y + 3, WOOD[3] if (x // 5) % 2 else WOOD[2])
        if x % 5 == 0:
            s.vline(x, y, y + 3, WOOD[1])
    s.hline(x0, x1 - 1, y, WOOD[4]).hline(x0, x1 - 1, y + 4, WOOD[0])
    for px in range(x0 + 4, x1, 20):
        s.rect(px, y + 4, 3, 16, WOOD[1]).vline(px, y + 4, y + 19, WOOD[2])
        s.rect(px, y - 8, 3, 8, WOOD[2]).vline(px, y - 8, y - 1, WOOD[3]).set(px + 1, y - 9, WOOD[4])
    s.hline(x0 + 4, x1 - 1, y - 7, WOOD[3]).hline(x0 + 4, x1 - 1, y - 6, WOOD[1])   # rope rail
    fx = x1 - 14
    s.vline(fx, y - 28, y - 1, P.steel[2])
    s.rect(fx + 1, y - 28, 12, 8, P.coral[2])
    s.line(fx + 1, y - 21, fx + 12, y - 28, P.porcelain[3]).line(fx + 2, y - 21, fx + 12, y - 27, P.porcelain[3])
    s.ellipse(fx - 8, y - 10, 3, 3, P.coral[2]).ellipse(fx - 8, y - 10, 1.5, 1.5, None) if False else None
    rx, ry = fx - 10, y - 12                                        # a life ring on the rail post
    for a in range(0, 360, 20):
        r = math.radians(a)
        s.set(int(rx + 3.5 * math.cos(r)), int(ry + 3.5 * math.sin(r)), P.coral[2] if (a // 45) % 2 else P.porcelain[3])


def shallows(s, x0):
    """Right part of the cabana screen: the beach curves down into clear
    water: a foam lace, pale turquoise over the sand, deeper blue further out,
    sun glints."""
    rnd = random.Random(31)
    for y in range(HORIZON, H):
        edge = x0 + int((y - HORIZON) * 0.75 + 6 * math.sin(y * 0.15))
        for x in range(edge, W):
            d = (x - edge) / max(1, W - edge) + (HORIZON + 40 - y) / 160
            c = P.teal[4] if d < 0.18 else P.sea[4] if d < 0.32 else P.sea[3] if d < 0.6 else P.sea[2]
            if 0.16 < d < 0.2 or 0.3 < d < 0.34:
                c = P.teal[4] if (x + y) % 2 else P.sea[4]
            s.set(x, y, c)
        for k in range(3):                                          # foam lace and wet sand
            xx = edge - 1 - k
            s.set(xx, y, P.porcelain[3] if k == 0 else (S[4] if (y + k) % 2 else S[2]))
        if (y // 3) % 4 == 0:
            s.hline(edge, edge + 2 + (y % 3), y, P.porcelain[3])
    for _ in range(90):
        y = rnd.randint(HORIZON + 2, H - 1)
        x = rnd.randint(x0 + int((y - HORIZON) * 0.75) + 8, W - 3)
        s.hline(x, x + rnd.randint(1, 3), y, P.porcelain[3] if rnd.random() < 0.3 else P.sea[4])


# ============================================================= round 2 (owner: lusher, loungers, swimmers)

import front_yard as FY                                     # noqa: E402

FY.LEAVES.setdefault(("monkeypod", "spring"), [P.green, P.grass, P.green])
FY.LEAVES.setdefault(("jungle", "spring"), [P.green, P.grass, P.leaf_spring, P.green])
FY.LEAVES.setdefault(("plumtree", "spring"), [P.green, P.grass])


def palm2(s, x, base, h, lean=1, frame=0, seed=0):
    """A refined coconut palm: a curved trunk with a diamond bark pattern and a
    swollen base, a shaggy collar, a coconut cluster and ten arching fronds,
    each a rib with leaflets on both sides, lit from the top left, darker
    underneath. Frame 1: frond tips sway."""
    rnd = random.Random(seed)
    pts = [(x + lean * (i / h) ** 1.8 * h * 0.32, base - i) for i in range(h)]
    for i, (px, py) in enumerate(pts):
        w = 5 if i < 4 else 4 if i < h * 0.6 else 3
        for k in range(w):
            c = WOOD[3] if k == 0 else WOOD[1] if k == w - 1 else WOOD[2]
            if (i + k * 2) % 4 == 0:
                c = WOOD[1] if k else WOOD[2]                       # diamond bark
            s.set(int(px) - w // 2 + k, int(py), c)
    tx, ty = int(pts[-1][0]), int(pts[-1][1])
    s.ellipse(tx, ty + 2, 3, 2, P.oak[1])                           # shaggy collar
    for k in range(4):
        cx, cy = tx - 3 + k * 2 + (k % 2), ty + 3 + (k % 2)
        s.ellipse(cx, cy, 1.8, 1.8, P.green[1] if k % 2 else P.walnut[2]).set(cx - 1, cy - 1, P.green[3] if k % 2 else P.walnut[3])
    # Silhouette first, then six distinct curling sunlit sprays. A sliver
    # of sky between pairs of leaflets makes the tips read at native scale.
    for i in range(4,h-8,6):
        px,py=map(round,pts[i])
        s.hline(px-2,px+1,py,P.walnut[2]).hline(px-1,px+1,py-1,P.oak[3])
        s.set(px-2,py-1,P.oak[4])
    F=(P.cedar_summer[1], P.green[2], P.cedar_summer[2], P.green[3], P.green[4])
    scale=min(1,.46+h/115)
    for j,(width,rise,drop) in enumerate(((-19,4,18),(20,3,20),(-26,13,15),
                                          (25,15,15),(-17,19,9),(14,21,9),
                                          (-28,10,20),(30,10,19),(-12,6,15),(12,5,17))):
        width=round(width*scale)+rnd.randint(-2,2)
        rise=rise*scale+rnd.randint(-2,2)
        side=1 if width>0 else -1
        n=abs(width)
        trail=[]
        for i in range(n+1):
            q=i/n
            u=tx+side*i+round(frame*2*q*q)
            v=ty+round(-rise*q*(2-q)+drop*scale*q*q)
            trail.append((u,v))
        for i,(u,v) in enumerate(trail):
            q=i/n
            length=round(math.sin(math.pi*q)**.68*(6 if j<8 else 4))
            if i<2 or not length:continue
            dv=length+(i%3==0)
            s.line(u,v,u+side*2,v+dv,F[0])
            if i%4!=0:
                s.line(u,v-1,u+side*2,v+dv-1,F[1 if j<2 or j>7 else 2])
                if i%3==1:s.line(u,v-1,u+side,v+dv-2,F[3])
        for i,((a,b),(u,v)) in enumerate(zip(trail,trail[1:])):
            s.line(a,b-1,u,v-1,F[0])
            s.line(a,b,u,v,F[4 if j in (2,4,5,6) and i%7<5 else 3])
            if j in (4,5) and 1<i<n-1:
                s.line(a-side,b+1,u+side,v+1,F[2])
    for k in range(3):
        cx,cy=tx-3+k*3,ty+3+k%2*2
        s.ellipse(cx,cy,2,2,P.walnut[0]).ellipse(cx,cy-1,1,1,P.oak[1])
        s.set(cx-1,cy-2,P.oak[3])


def banana(s, x, base, h=26, seed=0):
    """A banana plant: a green pseudostem and big paddle leaves, some torn,
    one with a hanging bunch."""
    rnd = random.Random(seed or x)
    s.rect(x - 1, base - h, 3, h, P.grass[2]).vline(x - 1, base - h, base - 1, P.grass[3]).vline(x + 1, base - h, base - 1, P.grass[1])
    for a, L in ((-2.6, 16), (-2.0, 18), (-1.3, 18), (-0.6, 16), (-1.65, 12)):
        a += rnd.uniform(-0.1, 0.1)
        for j in range(L):
            t = j / L
            fx = x + math.cos(a) * j
            fy = base - h + math.sin(a) * j + t * t * 6
            wdt = int(3 * math.sin(math.pi * t) + 1)
            for d in range(-wdt, wdt + 1):
                c = P.grass[3] if d < 0 else P.grass[2]
                if (j + d) % 5 == 0 and d > 0:
                    continue                                        # torn edges
                s.set(int(fx), int(fy + d * 0.8), c)
            s.set(int(fx), int(fy), P.grass[4] if j % 2 else P.grass[3])
    s.ellipse(x + 3, base - h + 7, 2, 3, P.mustard[2]).set(x + 3, base - h + 5, P.mustard[3])
    s.line(x + 3, base - h + 10, x + 4, base - h + 14, P.coral[1])


def heliconia(s, x, base, R=P.coral):
    """Lobster-claw heliconia / bird-of-paradise clump."""
    for k in range(4):
        lx = x + k * 3 - 4
        s.line(lx, base, lx + (k - 2), base - 12 - k * 2, P.green[2])
        s.ellipse(lx + (k - 2) * 2, base - 12 - k * 2, 2, 4, P.green[3])
    for k in range(3):
        fy = base - 10 - k * 3
        s.set(x + k, fy, R[3]).set(x + k + 1, fy + 1, R[2]).set(x + k + 2, fy + 2, P.mustard[3])


def monstera(s, x, base, size=1.0):
    for a, L in ((-2.5, 9), (-1.9, 12), (-1.2, 12), (-0.6, 9), (-1.55, 7)):
        L = int(L * size)
        ex, ey = int(x + math.cos(a) * L), int(base + math.sin(a) * L)
        s.line(x, base, ex, ey, P.green[2])
        s.ellipse(ex, ey, 3.5 * size, 2.5 * size, P.green[2]).set(ex - 1, ey - 1, P.green[3]).set(ex + 1, ey + 1, P.green[1])
        s.set(ex, ey, P.green[1])                                   # the split


def jungle(s, x0, x1, base, seed, n=None, rmin=7, rmax=13):
    """A dense backdrop of tropical crowns (monkeypod, kukui) with palm tops
    poking through: overlapping, outlined, lit top-left."""
    rnd = random.Random(seed)
    xs = sorted(rnd.uniform(x0, x1) for _ in range(n or int((x1 - x0) / 9)))
    for x in xs:
        rx = rnd.randint(rmin, rmax)
        cy = base - rnd.randint(rx, rx + 8)
        s.blit(FY.tree(rnd.choice(("jungle", "monkeypod")), "spring", 0, at=(int(x), cy, base, rx, int(rx * 0.75))), 0, 0)


def lounger(s, x, base, C=P.hydrangea, towel=True):
    """A wooden beach lounger (backrest up) with a striped cushion and a towel."""
    s.rect(x, base - 6, 26, 2, WOOD[3]).hline(x, x + 25, base - 6, WOOD[4]).hline(x, x + 25, base - 5, WOOD[1])
    for k in range(9):                                              # backrest
        s.set(x + 1 + k // 2, base - 7 - k, WOOD[2]).set(x + 2 + k // 2, base - 7 - k, WOOD[3])
    s.rect(x + 5, base - 8, 20, 2, C[2]).hline(x + 5, x + 24, base - 8, C[3])
    for xx in range(x + 6, x + 24, 4):
        s.set(xx, base - 7, P.porcelain[3])
    for k in range(7):
        s.set(x + 2 + k // 2, base - 9 - k, C[3])
    for lx in (x + 2, x + 23):
        s.vline(lx, base - 4, base - 1, WOOD[1])
    s.hline(x + 1, x + 25, base, P.sand[1])
    if towel:
        s.rect(x + 16, base - 9, 7, 2, P.coral[3]).set(x + 22, base - 7, P.coral[2]).set(x + 22, base - 6, P.coral[2])


def umbrella(s, x, base, R=P.coral, R2=None):
    R2 = R2 or [P.porcelain[0], P.porcelain[1], P.porcelain[2], P.porcelain[3], P.porcelain[3]]
    s.vline(x, base - 30, base, WOOD[2]).vline(x + 1, base - 30, base, WOOD[1])
    # Shaded panels curve over a scalloped valance. Leave both seat backs clear.
    crown=base-38
    s.vline(x,crown-2,crown+2,P.wood[1]).set(x,crown-2,P.mustard[4])
    for i in range(11):
        radius=round(21*math.sqrt(1-(1-i/11)**2))
        for j in range(-radius,radius+1):
            panel=int(7*(j+radius)/(2*radius+1))
            cloth=R if panel%2==0 else R2
            s.set(x+j,crown+i,cloth[3 if i<7 and j<6 else 2])
        s.set(x-radius,crown+i,R[1]).set(x+radius,crown+i,R[1])
    for i in range(7):
        u=x-21+6*i
        cloth=R if i%2==0 else R2
        s.rect(u,crown+11,6,2,cloth[1]).hline(u+1,u+4,crown+13,cloth[1])
        s.hline(u+1,u+4,crown+12,cloth[2])
    s.ellipse(x + 3, base + 1, 14, 1.5, P.sand[1])


def cooler(s, x, base):
    s.rect(x, base - 6, 10, 6, P.sea[3]).hline(x, x + 9, base - 6, P.porcelain[3]).hline(x, x + 9, base - 5, P.porcelain[2])
    s.hline(x + 3, x + 6, base - 7, P.porcelain[2])


def sandcastle(s, x, base):
    S2 = P.sand
    s.rect(x, base - 5, 14, 5, S2[2]).rect(x + 4, base - 9, 6, 4, S2[3])
    for xx in (x, x + 5, x + 10):
        s.rect(xx, base - 7, 3, 2, S2[3])
    s.vline(x + 7, base - 13, base - 9, P.walnut[1]).rect(x + 8, base - 13, 3, 2, P.coral[3])
    s.rect(x + 16, base - 4, 5, 4, P.mustard[3]).vline(x + 18, base - 7, base - 4, P.coral[2])   # a bucket


def lifeguard(s, x, base):
    """A lifeguard tower on stilts with a red cross flag and a rescue board."""
    for lx in (x, x + 18):
        s.line(lx, base, lx + (4 if lx == x else -4), base - 22, WOOD[1])
    s.rect(x + 2, base - 34, 16, 12, P.porcelain[3]).rect(x + 4, base - 32, 12, 6, P.sea[2])
    s.rect(x, base - 36, 20, 3, P.coral[2]).hline(x, x + 19, base - 36, P.coral[3])
    s.rect(x + 2, base - 22, 16, 2, WOOD[3])
    s.vline(x + 19, base - 46, base - 36, P.steel[2]).rect(x + 20, base - 46, 6, 4, P.coral[2])
    for y in range(base - 22, base):
        s.set(x + 9 + (y % 2), y, WOOD[2])
    s.rect(x - 8, base - 24, 3, 24, P.coral[2]).vline(x - 8, base - 24, base - 1, P.coral[3])


def swimmer(kind, frame, skin=P.skin, cap=P.coral):
    """People in the water, seen from the beach (sea band). Kinds: snorkel
    (face down, mask + tube), swim (head and a stroking arm), kid (with a
    float ring), sup (paddleboarder standing), duck (a diver's fins going
    down)."""
    if kind == "snorkel":
        s = Sprite(12, 6)
        s.ellipse(5, 3, 3, 2, skin[2]).hline(3, 7, 2, P.slate[1]).set(4, 2, P.glass[3]).set(6, 2, P.glass[3])
        s.vline(8, 0, 2, cap[2]).set(8, 0, cap[3])
        s.hline(0, 11, 4, P.porcelain[3] if frame else P.sea[4])
        return s
    if kind == "swim":
        s = Sprite(12, 8)
        s.ellipse(5, 5, 2.5, 2.5, skin[2]).hline(3, 7, 3, cap[2])
        if frame:
            s.line(7, 4, 11, 1, skin[2])
        else:
            s.line(2, 5, 0, 2, skin[2])
        s.hline(0, 11, 7, P.porcelain[3])
        return s
    if kind == "kid":
        s = Sprite(14, 10)
        for a in range(0, 360, 20):
            r = math.radians(a)
            s.set(int(7 + 6 * math.cos(r)), int(7 + 2 * math.sin(r)), P.mustard[3] if (a // 60) % 2 else P.coral[3])
        s.ellipse(7, 4, 2.5, 2.5, skin[2]).hline(5, 9, 2, P.walnut[1])
        s.set(4, 6 - frame, skin[2]).set(10, 6 - frame, skin[2])
        return s
    if kind == "sup":
        s = Sprite(20, 22)
        s.hline(1, 18, 21, P.porcelain[3]).hline(0, 19, 20, P.mustard[3])
        s.rect(9, 9, 3, 6, cap[2]).vline(9, 15, 19, skin[1]).vline(11, 15, 19, skin[1])
        s.ellipse(10, 6, 2, 2, skin[2]).hline(9, 11, 4, P.walnut[1])
        s.line(12, 10, 15 + frame, 20, P.walnut[1]).rect(14 + frame, 18, 2, 3, P.walnut[2])
        return s
    s = Sprite(10, 8)                                                   # duck dive: fins up
    s.rect(3, 2 + frame, 2, 4, P.slate[1]).rect(6, 2 + frame, 2, 4, P.slate[1]).hline(2, 8, 1 + frame, P.mustard[3])
    s.hline(0, 9, 7, P.porcelain[3])
    return s


SKINS = [P.skin, P.skin_tan, P.skin_deep]


def bathers(s, x0, x1, y0, y1, seed, n=8):
    rnd = random.Random(seed)
    kinds = ["snorkel", "snorkel", "swim", "kid", "duck", "snorkel", "swim", "sup"]
    for k in range(n):
        kind = kinds[k % len(kinds)]
        spr = swimmer(kind, k % 2, rnd.choice(SKINS), rnd.choice((P.coral, P.hydrangea, P.mustard, P.lilac)))
        s.blit(spr, rnd.randint(x0, x1 - spr.w), rnd.randint(y0, y1) - spr.h + (6 if kind != "sup" else 1))


def background2(zone):
    """Round 2 scenes: three shore screens, lush, with loungers and swimmers."""
    s = Sprite(W, H)
    sky(s)
    clouds(s, zone["id"])
    zid = zone["id"]
    sea(s, y1={"lodge": 80, "beach": 72, "cabana": 76}[zid])
    if zid == "lodge":
        ridge(s, -40, 260, 30, 1)
        jungle(s, -10, W + 10, HORIZON + 8, 11, n=44, rmin=8, rmax=13)
        beach(s, 80)
        lane(s)
        jungle(s, -20, 60, LANE[0] - 1, 12, n=4, rmin=14, rmax=20)
        banana(s, 248, LANE[0] - 1, 30, 1)
        banana(s, 300, LANE[0] - 1, 26, 2)
        for x, F in ((62, P.coral), (88, P.blossom), (252, P.mustard), (276, P.coral), (324, P.blossom)):
            hibiscus(s, x, LANE[0] - 1, 11, 11, F)
        plumeria(s, 74, LANE[0] - 1, 30)
        lodge(s)
        for x in (86, 244):
            tiki_torch(s, x, LANE[0] - 1)
            heliconia(s, x + 6, LANE[0] - 1, P.coral if x < 100 else P.mustard)
        monstera(s, 100, LANE[0] - 1, 1.2)
        monstera(s, 230, LANE[0] - 1, 1.1)
        mailbox_sign(s, 310, LANE[0] - 1)
    elif zid == "beach":
        ridge(s, 120, 400, 20, 3)
        bathers(s, 10, 330, HORIZON + 6, 70, 21, 10)
        beach(s, 72)
        lane(s)
        for i, x in enumerate((40, 104, 196, 260)):
            lounger(s, x, 92, (P.hydrangea, P.coral, P.mustard, P.mint)[i])
        umbrella(s, 72, 92, P.coral)
        umbrella(s, 226, 92, P.sea)
        cooler(s, 132, 92)
        sandcastle(s, 160, 86)
        for x, C in ((128, P.blossom), (284, P.hydrangea)):            # beach towels on the sand
            s.rect(x, 82, 16, 5, C[2]).hline(x, x + 15, 82, C[3])
            for xx in range(x + 1, x + 15, 4):
                s.vline(xx, 83, 86, P.porcelain[3])
        s.ellipse(186, 89, 2.5, 2.5, P.coral[3]).set(185, 88, P.porcelain[3]).set(187, 90, P.mustard[3])   # beach ball
        lifeguard(s, 300, 92)
        for x, F in ((6, P.coral), (330, P.blossom)):
            hibiscus(s, x, LANE[0] - 1, 10, 10, F)
    else:
        ridge(s, 160, 420, 22, 2)
        jungle(s, -10, 150, HORIZON + 8, 13, n=18, rmin=8, rmax=12)
        bathers(s, 230, 330, HORIZON + 6, 70, 22, 5)
        beach(s, 76)
        shallows(s, 236)
        bathers(s, 260, 336, 76, 92, 23, 4)
        lane(s)
        canoe(s, 8, 84)
        banana(s, 58, LANE[0] - 1, 24, 3)
        cabana(s)
        heliconia(s, 182, LANE[0] - 1, P.coral)
        monstera(s, 196, LANE[0] - 1)
        hibiscus(s, 212, LANE[0] - 1, 9, 9, P.mustard)
        pier(s)
    border = Sprite(W, H)
    tropical_border(border, zid)
    s.blit(border, 0, 0)
    return s


# ------------------------------------------------------------- scenes

ZONES = [
    {"id": "lodge", "name": "旅舍"},
    {"id": "beach", "name": "海滩"},
    {"id": "cabana", "name": "更衣室"},
]
PALMS = {"lodge": [(30, 96, 64, 1, 1), (46, 96, 54, -1, 6), (262, 95, 56, -1, 2), (318, 96, 70, -1, 3), (334, 96, 50, 1, 7)],
         "beach": [(18, 96, 66, 1, 8), (150, 96, 58, -1, 9), (166, 96, 46, 1, 10), (330, 96, 64, -1, 11)],
         "cabana": [(26, 95, 62, 1, 4), (40, 95, 48, -1, 12), (200, 95, 66, 1, 5), (218, 96, 50, -1, 13)]}


def background(zone):
    return background2(zone)


def background_v1(zone):
    s = Sprite(W, H)
    sky(s)
    clouds(s, zone["id"])
    if zone["id"] == "lodge":
        sea(s)
        ridge(s, -40, 230, 30, 1)
        beach(s)
        lane(s)
        for x in (60, 248):
            hibiscus(s, x, LANE[0] - 1, 11, 10, P.coral if x < 100 else P.blossom)
        plumeria(s, 76, LANE[0] - 1)
        lodge(s)
        for x in (88, 242):
            tiki_torch(s, x, LANE[0] - 1)
        mailbox_sign(s, 296, LANE[0] - 1)
    else:
        sea(s)
        ridge(s, 160, 420, 22, 2)
        beach(s)
        shallows(s, 236)
        lane(s)
        s.rect(PIER[0], LANE[0], W - PIER[0], LANE[1] - LANE[0], 0) if False else None
        canoe(s, 8, 80)
        cabana(s)
        hibiscus(s, 186, LANE[0] - 1, 9, 9, P.mustard)
        pier(s)
    border = Sprite(W, H)
    tropical_border(border, zone["id"])
    s.blit(border, 0, 0)
    return s


def trees(zone, frame):
    s = Sprite(W, H)
    for x, base, h, lean, seed in PALMS[zone["id"]]:
        palm2(s, x, base, h, lean, frame, seed)
    return s


# ------------------------------------------------------------- lodge inside

IN_W, IN_H = 278, 62   # owner 2026-11-06: kitchen 16px wider for a real dining table
INSIDE_DATA = {"rooms": {"living": (50, 92), "kitchen": (146, 66), "bath": (216, 26), "bedroom": (6, 40)}}


def lodge_inside(masks=None):
    """One storey, compact: bedroom | living room | kitchen | bath. The
    friend-house planner draws the shell; every room is furnished by hand
    (owner: refined): koa wood with grain, rattan weave, hibiscus prints, a
    Hawaiian quilt, louvred windows with a palm outside, plants in woven
    baskets, a ukulele and a surfboard on the walls."""
    plan = ("lodge", "海岛旅舍", IN_W, "", "garden", [[("laundry", 6, 72), ("laundry", 82, 82), ("laundry", 168, 66), ("laundry", 238, 34)]])
    data, bg, front = FH.draw_plan(plan)
    s = bg.copy()
    from _scene_masks import SceneMasks
    traced = SceneMasks(s, masks)
    top, fl = 5, 50
    K = P.walnut                    # koa
    R = P.oak                       # rattan
    import _furniture as F
    import _travel_furniture as trip
    import _residence_trim as trim

    def room(x, w, floor="wood", wall=P.plaster_kitchen):
        HS.back_wall(s, x, w, top, fl, wall)
        HS.floor_band(s, x, w, fl, floor)
        trim.island(s, x, w, top, fl, wall)

    def louvre(x, y, w=18, h=14):
        """Louvred window: white frame, sky and a palm frond outside, slats."""
        s.rect(x - 2, y - 2, w + 4, h + 4, P.porcelain[3]).hline(x - 2, x + w + 1, y + h + 1, P.porcelain[1])
        s.rect(x, y, w, h, P.sky_day[2]).rect(x, y + h - 4, w, 4, P.sea[3])
        for k in range(6):                                          # a frond outside
            s.set(x + w - 2 - k, y + 2 + k // 2, P.green[2]).set(x + w - 2 - k, y + 3 + k // 2, P.green[1])
        for yy in range(y + 1, y + h, 3):
            s.hline(x, x + w - 1, yy, P.porcelain[2])
        s.vline(x + w // 2, y, y + h - 1, P.porcelain[3])
        s.rect(x - 3, y + h + 2, w + 6, 2, K[3]).hline(x - 3, x + w + 2, y + h + 3, K[1])   # koa sill

    def grain(x, y, w, h):
        for yy in range(y, y + h):
            for xx in range(x + (yy * 3) % 5, x + w, 7):
                s.set(xx, yy, K[1])

    def weave(x, y, w, h):
        s.rect(x, y, w, h, R[2])
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                if (xx + yy) % 3 == 0:
                    s.set(xx, yy, R[3])
                elif (xx - yy) % 4 == 0:
                    s.set(xx, yy, R[1])

    room(6, 72, wall=P.plaster_bed)
    room(82, 82)
    room(168, 66, floor="tile")
    room(238, 34, floor="tile", wall=P.plaster_bath)
    # rush mats on the wooden floors
    for x0, x1 in ((12, 70), (88, 156)):
        for x in range(x0, x1):
            s.set(x, fl + 2, R[3] if (x // 2) % 2 else R[2])
        s.set(x0 - 1, fl + 2, R[1]).set(x1, fl + 2, R[1])

    # ---- bedroom: carved koa bed, Hawaiian quilt, two pillows, nightstand, lamp, art
    louvre(16, top + 8)
    traced.start("bed")
    bx, bw = 9, 44
    s.rect(bx, fl - 24, 4, 24, K[2]).vline(bx, fl - 24, fl - 1, K[3])         # headboard posts
    s.rect(bx + 1, fl - 26, 2, 2, K[3])
    s.rect(bx + 3, fl - 22, 2, 12, K[2])
    for yy in range(fl - 21, fl - 11, 3):
        s.set(bx + 4, yy, K[3])
    s.rect(bx, fl - 10, bw, 4, K[2]).hline(bx, bx + bw - 1, fl - 10, K[3]).hline(bx, bx + bw - 1, fl - 7, K[0])   # frame
    grain(bx + 1, fl - 9, bw - 2, 2)
    s.rect(bx + bw - 3, fl - 15, 3, 15, K[2]).vline(bx + bw - 3, fl - 15, fl - 1, K[3])   # footboard
    s.vline(bx + 1, fl - 6, fl, K[1]).vline(bx + bw - 2, fl - 6, fl, K[1])
    s.rect(bx + 5, fl - 14, bw - 9, 4, P.porcelain[3]).hline(bx + 5, bx + bw - 5, fl - 11, P.porcelain[1])   # sheet
    for k, px_ in enumerate((bx + 6, bx + 12)):                                  # pillows
        s.ellipse(px_ + 2, fl - 15 - k, 3.5, 2, P.porcelain[3 if k else 2]).set(px_, fl - 16 - k, P.porcelain[3])
    qx = bx + 17
    s.rect(qx, fl - 15, bx + bw - 4 - qx, 5, P.coral[2]).hline(qx, bx + bw - 5, fl - 15, P.coral[3]).hline(qx, bx + bw - 5, fl - 11, P.coral[1])
    for k in range(qx + 3, bx + bw - 5, 7):                                    # breadfruit appliqué
        s.set(k, fl - 13, P.porcelain[3]).set(k - 1, fl - 14, P.porcelain[3]).set(k + 1, fl - 14, P.porcelain[3]).set(k, fl - 12, P.porcelain[3])
    s.vline(bx + bw - 5, fl - 14, fl - 10, P.coral[1])                          # folded edge
    traced.start("lamp")
    ns = bx + bw + 2                                                           # koa nightstand
    s.rect(ns, fl - 10, 12, 10, K[2]).hline(ns, ns + 11, fl - 10, K[4]).vline(ns + 11, fl - 9, fl - 1, K[0])
    s.hline(ns + 1, ns + 10, fl - 6, K[1]).set(ns + 6, fl - 8, P.mustard[3]).set(ns + 6, fl - 4, P.mustard[3])
    s.vline(ns + 6, fl - 14, fl - 11, K[1])                                    # rattan lamp
    for k in range(5):
        s.hline(ns + 3 + abs(2 - k) // 2, ns + 9 - abs(2 - k) // 2, fl - 20 + k, R[3] if k % 2 else R[2])
    s.set(ns + 6, fl - 16, P.light[0])
    s.rect(ns + 1, fl - 12, 3, 2, P.porcelain[3]).set(ns + 2, fl - 13, P.blossom[3])   # a shell
    traced.start("print")
    s.blit(trip.wave(), 41, top + 6)
    traced.start()
    # ---- living room (owner 2026-11-06: 客厅改成沙发电视): a two-seat rattan sofa with hibiscus cushions and a koa
    #      coffee table on the left, the home's TV on a low koa cabinet on the right, surfboard and ukulele on the walls
    louvre(118, top + 7, 22, 13)
    traced.start("sofa")
    sx = 90
    s.blit(trip.rattan(), sx-3, fl-21)
    traced.start("table")
    tx = sx + 6                                                                # koa coffee table, glass bowl of limes
    s.rect(tx, fl - 5, 19, 2, K[3]).hline(tx, tx + 18, fl - 5, K[4]).hline(tx, tx + 18, fl - 4, K[1])
    s.vline(tx + 2, fl - 3, fl, K[1]).vline(tx + 16, fl - 3, fl, K[1]).hline(tx + 2, tx + 16, fl - 1, K[0])
    s.ellipse(tx + 6, fl - 7, 3, 1.5, P.glass[3]).set(tx + 5, fl - 8, P.green[3]).set(tx + 7, fl - 8, P.mustard[3])
    s.ellipse(tx + 14, fl - 8, 1.8, 2.5, P.mustard[3]).set(tx + 13, fl - 9, P.mustard[4])   # pineapple
    for k in range(3):
        s.set(tx + 13 + k, fl - 11 - (k % 2), P.green[3])
    traced.start("tv")
    cbx, cbw = 131, 30                                                          # low koa TV cabinet: two doors, rattan panels
    s.rect(cbx, fl - 9, cbw, 9, K[2]).hline(cbx, cbx + cbw - 1, fl - 9, K[4]).hline(cbx, cbx + cbw - 1, fl - 8, K[3])
    for d in range(2):
        dx = cbx + 2 + d * 14
        weave(dx, fl - 7, 12, 5)
        s.set(dx + (11 if d == 0 else 0), fl - 5, K[4])
    s.hline(cbx, cbx + cbw - 1, fl - 1, K[0]).vline(cbx + 1, fl - 1, fl, K[0]).vline(cbx + cbw - 2, fl - 1, fl, K[0])
    s.blit(F.tv(), cbx + 2, fl - 9 - 15)                                        # the home's TV (lit by the game when on)
    s.ellipse(cbx + cbw - 3, fl - 11, 1.5, 1.5, P.coral[3]).set(cbx + cbw - 3, fl - 13, P.green[3])   # a little potted hibiscus
    traced.start("board")
    s.blit(trip.board(), 83, top+4)
    traced.start("uke")
    s.blit(trip.uke(), 147, top+2)
    traced.start()
    # ---- kitchen (owner 2026-11-06): the home's dining table and a chair on the left; koa cabinets with a sink and a
    #      two-burner stove with a kettle on the right; louvred window over the table, open shelf with bananas
    louvre(186, top + 6, 14, 9)
    # Separate the fruit from the meal area and from the chair animation.
    s.rect(170, top+15, 14, 2, R[2]).hline(170, 183, top+15, R[4])
    s.hline(171, 182, top+17, R[1])
    traced.start("dine")
    HS.on_floor(s, F.chair("right"), 172, 1, 1)
    HS.on_floor(s, F.dining_table(), 181, 1, 1)
    traced.start()
    kx0, kx1 = 206, 232
    s.rect(kx0, fl - 15, kx1 - kx0, 15, K[2]).hline(kx0, kx1 - 1, fl - 1, K[0])
    for dx in range(kx0 + 1, kx1 - 1, 12):                                     # cabinet doors with brass knobs
        s.rect(dx, fl - 12, 11, 10, K[1]).rect(dx + 1, fl - 11, 9, 8, K[2]).hline(dx + 1, dx + 9, fl - 11, K[3])
        s.set(dx + 9, fl - 7, P.mustard[3])
    s.rect(kx0 - 1, fl - 16, kx1 - kx0 + 2, 2, P.porcelain[3]).hline(kx0 - 1, kx1, fl - 15, P.porcelain[1])   # counter top
    traced.start("sink")
    s.rect(208, fl - 16, 8, 1, P.steel[2])                                     # sink + tap
    s.vline(212, fl - 21, fl - 17, P.steel[3]).hline(212, 214, fl - 21, P.steel[3])
    traced.start("stove")
    s.rect(219, fl - 17, 11, 1, P.slate[1]).set(221, fl - 18, P.slate[2]).set(227, fl - 18, P.slate[2])   # burners
    s.ellipse(224, fl - 20, 3, 2.5, P.coral[2]).hline(222, 226, fl - 22, P.coral[3]).set(227, fl - 21, P.coral[1])   # kettle
    traced.start()
    s.rect(210, top + 6, 20, 2, K[3]).hline(210, 229, top + 7, K[1])        # open shelf
    for k, C in enumerate((P.porcelain, P.teal, P.porcelain, P.coral)):
        s.rect(211 + k * 5, top + 2, 4, 4, C[2]).hline(211 + k * 5, 214 + k * 5, top + 2, C[3])
    for k in range(4):                                                        # bananas hanging under the shelf
        s.ellipse(227 - k, top + 13 + k, 1.2, 2.6, P.mustard[3])
    s.vline(227, top + 8, top + 11, K[1])

    # ---- bath: tiled shower with a curtain, toilet, vanity with mirror, towel, orchid
    for yy in range(top + 2, fl, 4):                                           # wall tiles
        s.hline(238, 271, yy, P.porcelain[2])
        for xx in range(238 + (yy // 4) % 2 * 3, 272, 6):
            s.vline(xx, yy, yy + 3, P.porcelain[2])
    traced.start("shower")
    s.hline(239, 252, top + 4, P.steel[3])                                     # shower rail + curtain
    for x in range(239, 246):
        s.vline(x, top + 5, fl - 3, P.sea[3] if (x % 2) else P.sea[4])
    s.vline(250, top + 6, top + 9, P.steel[2]).rect(248, top + 9, 5, 2, P.steel[3])
    traced.start("toilet")
    HS.on_floor(s, F.toilet(), 254, 1, 1)
    traced.start("basin")
    s.rect(260, top + 12, 9, 10, K[2]).rect(261, top + 13, 7, 8, P.glass[2]).set(262, top + 14, P.glass[4])   # mirror
    s.rect(258, top + 26, 12, 3, P.porcelain[3]).hline(258, 269, top + 28, P.porcelain[1])   # basin shelf
    s.vline(264, top + 23, top + 25, P.steel[3])
    traced.start()
    s.rect(247, top + 18, 3, 9, P.coral[3]).vline(249, top + 18, top + 26, P.coral[1])   # towel
    s.rect(266, top + 23, 3, 3, P.porcelain[3]).set(267, top + 21, P.lilac[3]).set(268, top + 20, P.lilac[2])   # orchid
    traced.add(None, front, 0, 0)
    traced.finish()
    s.blit(front, 0, 0)
    return s, INSIDE_DATA


def preview(zone, frame=0):
    s = background(zone)
    s.blit(trees(zone, frame), 0, 0)
    return s


def build():
    out = {}
    pano = Sprite(W * len(ZONES), H)
    for i, z in enumerate(ZONES):
        out[f"summer_{z['id']}"] = background(z)
        for f in (0, 1):
            out[f"summer_{z['id']}_palms_{f}"] = trees(z, f)
        pv = preview(z)
        out[f"summer_{z['id']}_preview"] = pv
        pano.blit(pv, i * W, 0)
    out["summer_shore_panorama"] = pano
    out["summer_lodge_inside"], _ = lodge_inside()
    return out
