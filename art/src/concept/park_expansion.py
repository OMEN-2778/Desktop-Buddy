"""Five connected 342x118 park screens, shared seasons and walking lane.

Left to right: lakeside pavilion, lake/WC, original park, picnic
meadow, cherry grove with an oden stall. Skyline/shore behind, seats at y=92,
clear gravel path y=94..106, low flowers in front. Light from top left.
Sage foliage, slate roofs, oak wood, muted clay picnic cloths, teal lake.
"""
from __future__ import annotations

import math
import random
import numpy as np
from pixelkit import P, Sprite
import park as PK
import front_yard as FY
from _park_facilities import poly, restroom, oden, oden_front

W, H = PK.W, PK.H
PREVIEW_SCALE = 4
ZONES = [
    {"id": "gazebo", "name": "湖边凉亭", "bench": 101, "lamp": 197,
     "pond": (238, 72, 106, 16),
     "trees": [("linden", 28, 33, 91, 25, 24), ("cherry", 310, 35, 92, 25, 23), ("maple", 259, 43, 64, 12, 10)]},
    {"id": "lakeside", "name": "湖畔公厕", "bench": 90, "lamp": 192,
     "pond": (91, 71, 100, 12),
     "trees": [("linden", 22, 32, 93, 25, 27), ("cherry", 332, 30, 93, 15, 21), ("maple", 211, 38, 62, 12, 15)]},
    {"id": "central", "name": "公园中央", "bench": PK.BENCH, "lamp": PK.LAMP,
     "pond": PK.POND, "trees": PK.TREES},
    {"id": "meadow", "name": "野餐草坪", "bench": 270, "lamp": 228, "pond": None,
     "trees": [("cherry", 37, 35, 91, 30, 25), ("linden", 313, 35, 94, 29, 27), ("maple", 184, 43, 67, 16, 13)]},
    {"id": "grove", "name": "樱花林·关东煮", "bench": 285, "lamp": 254, "pond": None,
     "trees": [("cherry", 18, 24, 98, 29, 30), ("cherry", 65, 30, 66, 23, 21),
               ("cherry", 111, 27, 57, 19, 20), ("cherry", 238, 25, 62, 19, 21),
               ("cherry", 292, 31, 69, 21, 24), ("cherry", 333, 19, 98, 29, 31)]},
]


def distant_grove(s, zone, season):
    """Staggered tree groups, peeks of mountains & small breaks in the skyline."""
    phase = ZONES.index(zone) * 11
    rng = random.Random(581 + phase)
    # 30..58. A pale ridge with occasional roofs below the treetops.
    for x in range(W):
        d = x + phase
        y = round(41 + 5*math.sin(d/43) + 2*math.sin(d/13) + math.sin(d/5))
        s.vline(x,y,57,P.facade_blue[2])
        s.vline(x,y+5,57,P.sky_soft[1])
    if zone["id"] == 'central':
        PK.skyline(s)
    else:
        for x, y in [(53+phase,39),(70+phase,42),(247-phase,43)]:
            s.rect(x, y, 13, 8, P.oat[3]).rect(x+10, y-6, 2, 6, P.ash[2])
            for i in range(5):
                s.hline(x-1+i, x+13-i, y-i, P.ash[2])
            for u in (x+2, x+6, x+9):
                s.rect(u,y+2,2,3,P.sky_soft[0])
    # Lighter back row silhouettes, shadowed base under the nearer canopy.
    a = {'spring':P.mint, 'summer':P.sage, 'autumn':P.ash, 'winter':P.snow}[season]
    b = P.blossom if season == 'spring' and zone['id']=='grove' else a
    for x in range(0,W+20,9):
        y = rng.randint(41,50)
        s.ellipse(x, y+7, 10, 9, a[2])
        s.ellipse(x-2, y+3, 6, 5, a[3])
    for x in range(0,W+20,17):
        cy = rng.randint(41,50)
        h = rng.randint(5,8)
        c = b if rng.randrange(4) else a
        if season == 'winter' or rng.randrange(6)==0:
            # Tapered fir with a scalloped silhouette.
            for dx in (-3,3):
                for j in range(17):
                    w=1+j//4+j%5//2
                    s.hline(x+dx-w,x+dx+w,cy+j-5,P.sage[2])
                    s.hline(x+dx-w,x+dx-1,cy+j-5,P.sage[3])
            continue
        s.vline(x,cy,57,P.sage[1])
        for dx,dy in ((0,4),(5,2),(-5,1),(0,-2)):
            s.ellipse(x+dx,cy+dy,h,h-1,c[2])
            s.ellipse(x+dx-2,cy+dy-2,h-2,h-3,c[3])
            s.hline(x+dx-3,x+dx-1,cy+dy-3,c[4])
    PK.treeline(s,season)
    for x in range(0,W,12):
        y = rng.randint(51,54)
        s.ellipse(x+3,55,8,3,a[1])
        s.ellipse(x,y,6,3,a[2])
        s.hline(x-3,x,y-2,a[3])
    s.hline(0,W-1,57,a[1])


def access_path(s, zone):
    # An access spur narrows into the scene; the actual movement remains on
    # the clear public path and the short facility/bench approach.
    target = {"gazebo":101,"lakeside":270,"central":171,"meadow":125,"grove":177}[zone["id"]]
    far = target + (16 if target < 170 else -13)
    poly(s,[(far-5,65),(far+5,65),(target+17,96),(target-17,96)],P.pave[0])
    poly(s,[(far-4,65),(far+4,65),(target+14,96),(target-14,96)],P.pave[3])
    for y in (72,80,90):
        t=(y-65)/31; cx=round(far+(target-far)*t); half=round(4+10*t)
        s.hline(cx-half,cx+half,y,P.pave[2])


def cast_shadows(s, zone, season):
    for _,x,_,base,rx,_ in zone["trees"]:
        if base < PK.HORIZON:
            continue
        # Short broken shadows under the trees, fading at the tips.
        edge = P.sage[1] if season == "winter" else P.leaf[2]
        core = P.sage[0] if season == "winter" else P.leaf[1]
        for row, (a,b) in enumerate(((0,.65),(-.23,.89),(-.4,1),(-.25,.8),(.12,.58))):
            y = base-1+row
            s.hline(x+round(rx*a),x+round(rx*b),y,edge)
            s.hline(x+round(rx*b)+3,x+round(rx*b)+6,y,edge)
        s.hline(x-3,x+rx//2,base+1,core).hline(x-1,x+rx//4,base+2,core)
    s.ellipse(zone["bench"]+6,93,27,3,P.pave[1])


def foreground(zone, season):
    """A few close plants and cut-edge stones frame a clear center lane."""
    s = Sprite(W,H)
    r = P.blossom if zone["id"] == "grove" and season == "spring" else PK.G[season]
    for x in (-3,W+2):
        s.ellipse(x+3,114,21,7,P.leaf[2])
        s.ellipse(x,112,18,6,r[1])
        s.ellipse(x-3,110,13,4,r[2])
        s.ellipse(x-5,109,8,3,r[3])
    for x in (24,305):
        poly(s,[(x,115),(x+10,112),(x+19,114),(x+17,118),(x,118)],P.pave[0])
        poly(s,[(x,114),(x+9,111),(x+18,113),(x+9,116)],P.pave[3])
        s.hline(x+3,x+9,114,P.pave[4])
    return s


def facility_front(zone):
    s=Sprite(W,H)
    if zone["id"] == "grove": oden_front(s)
    return s


def lake(s, season, geometry):
    cx, cy, rx, ry = geometry
    water = P.snow if season == "winter" else P.sea
    s.ellipse(cx + 2, cy + 3, rx + 4, ry + 2, P.pave[0])
    s.ellipse(cx, cy + 1, rx + 3, ry + 3, P.pave[1])
    s.ellipse(cx, cy - 1, rx + 2, ry + 1, P.pave[3])
    s.ellipse(cx, cy, rx, ry, water[2])
    s.ellipse(cx, cy - 4, rx - 3, ry - 4, water[1])
    rnd = random.Random(71)
    for _ in range(68):
        x = rnd.randint(max(1, cx - rx + 5), min(W - 8, cx + rx - 6))
        y = rnd.randint(cy - ry + 4, cy + ry - 3)
        if ((x - cx) / (rx - 6)) ** 2 + ((y - cy) / (ry - 2)) ** 2 < .86:
            s.hline(x, x + rnd.randint(2, 7), y, water[min(len(water) - 1, rnd.choice((2, 3, 3, 4)))])
    if season == "winter":
        for x in range(max(0, cx - rx + 20), min(W - 8, cx + rx), 39):
            s.line(x, cy - 5, x + 4, cy, P.snow[0]).line(x + 4, cy, x + 13, cy + 2, P.snow[1])
    else:
        for x, y in ((cx - 41, cy + 7), (cx + 39, cy + 8), (cx + 58, cy + 2)):
            s.ellipse(x, y, 4, 1, P.green[2]).hline(x - 2, x, y - 1, P.green[3])
            if season in ("spring", "summer"):
                s.set(x + 1, y - 2, P.blossom[3]).hline(x, x + 2, y - 1, P.blossom[4])
    for x in range(max(0, cx - rx + 5), min(W, cx + rx), 23):
        if abs(x - cx) < rx - 12:
            continue
        for k in range(4):
            y = cy + ry - 2
            s.vline(x + k * 2, y - 6 - k % 3, y, P.sage[1] if season == "winter" else P.green[2])
            s.set(x + k * 2 - 1, y - 3, P.mustard[2])


def natural_lake_mask(geometry):
    """An asymmetric bay, with small inlets and a shore continuing off screen."""
    cx, cy, rx, ry = geometry
    points = [(-1,-.1),(-.92,-.56),(-.64,-.61),(-.43,-.95),(-.06,-.8),
              (.19,-1),(.49,-.92),(.7,-.6),(1.14,-.72),(1.18,.52),
              (.73,.61),(.51,.97),(.14,.78),(-.12,1.04),(-.51,.9),(-.77,.56),(-.96,.4)]
    s = Sprite(W,H)
    poly(s,[(round(cx+x*rx),round(cy+y*ry)) for x,y in points],P.sea[2])
    mask = s.px[...,3] > 0
    if geometry == ZONES[0]["pond"]:
        # Leave the original maple on a low promontory of the far bank.
        for y,(a,b) in enumerate(((223,294),(226,293),(230,292),(231,287),
                                   (237,284),(239,283),(242,280),(244,278),
                                   (245,279),(248,280),(251,276),(254,270)),56):
            mask[y,a:b] = False
    return mask


def natural_lake(s, season, geometry):
    # 342x118; far shore is narrow/cool, near bank deep and grassy.
    # Use real shoreline masks for water, reflected trees and snow protection.
    cx, cy, rx, ry = geometry
    mask = natural_lake_mask(geometry)
    grown = mask.copy()
    for width in range(3):
        next_mask = grown.copy()
        next_mask[1:] |= grown[:-1]; next_mask[:-1] |= grown[1:]
        next_mask[:,1:] |= grown[:,:-1]; next_mask[:,:-1] |= grown[:,1:]
        grown = next_mask
    soil = grown & ~mask
    water = P.snow if season == "winter" else P.sea
    for y in range(H):
        for x in range(W):
            if mask[y,x]:
                shade = 1 if y < cy-3 else 2
                s.set(x,y,water[shade])
            elif soil[y,x]:
                # Moss and exposed earth break up the bank, with a lit near lip.
                s.set(x,y,PK.G[season][2 if (x+y)%5 else 1])
                if y+1<H and mask[y+1,x]: s.set(x,y,P.walnut[1])
                if y>0 and mask[y-1,x]: s.set(x,y,PK.G[season][3])
    rnd=random.Random(107)
    if season != "winter":
        # Reflections break up in the ripples below clusters of shoreline trees.
        for x in range(max(0,cx-rx+6),W,20):
            ys=np.flatnonzero(mask[:,x])
            if not len(ys): continue
            top=int(ys[0])
            for d in (1,2,4,6):
                width=8-d+rnd.randrange(2)
                mid=x+rnd.randrange(-3,3)
                for u in range(max(0,mid-width),min(W,mid+width)):
                    if mask[top+d,u]:
                        s.set(u,top+d,P.sea[1] if d<5 else P.sea[2])
    if season != "winter":
        # Bands of reflected sky taper into the center. Slightly offset
        # breaks follow the direction of the ripples instead of stippling.
        for x in range(max(4,cx-rx+10),min(W-19,cx+rx-12),17):
            y=cy+rnd.randrange(-1,4)
            for j in range(3):
                dx=rnd.randrange(8)
                for u in range(x+dx,x+dx+rnd.randrange(4,11)):
                    if mask[y+j*2,u]:
                        s.set(u,y+j*2,P.sea[3] if j<2 else P.sea[4])
    for _ in range(38):
        x=rnd.randrange(max(0,cx-rx+4),W-9);y=rnd.randint(cy-ry+3,cy+ry-2)
        for dx in range(rnd.randint(2,9)):
            if mask[y,x+dx]: s.set(x+dx,y,water[rnd.choice((2,3,3))])
    # Far shore tufts; irregular near-bank reeds and rounded stones.
    for x in range(max(0,cx-rx+3),W-5,17):
        ys=np.flatnonzero(mask[:,x])
        if not len(ys): continue
        top,bottom=int(ys[0]),int(ys[-1])
        for dx in (-3,0,3):
            s.line(x+dx,top-2,x+dx-1,top-5-rnd.randrange(3),P.sage[1])
        if x%3==0:
            for dx in (-3,0,2):
                s.line(x+dx,bottom+2,x+dx-2,bottom-4-rnd.randrange(4),P.sage[1] if season=="winter" else P.green[2])
                s.set(x+dx-2,bottom-5,P.mustard[2])
        else:
            s.ellipse(x,bottom+2,4,2,P.pave[1]).hline(x-2,x+1,bottom+1,P.pave[3])
    if season == "winter":
        for x in range(max(0,cx-rx+16),W-18,42):
            for d in range(15):
                xx=x+d;yy=cy-5+d//3
                if mask[yy,xx]: s.set(xx,yy,P.snow[0])
    else:
        for x,y in [(cx-42,cy+8),(cx+24,cy+5),(cx+61,cy+9)]:
            if 0<=x<W-5 and mask[y,x]:
                s.ellipse(x,y,4,1,P.green[1]).hline(x-2,x,y-1,P.green[3])
                if season in ("spring","summer"):
                    s.set(x+1,y-2,P.blossom[3]).hline(x,x+2,y-1,P.blossom[4])


def pavilion(s):
    # Broad octagonal slate roof, layered eaves and curved upward corners.
    x, y = 101, 19
    s.ellipse(x + 3, 88, 62, 5, P.sage[1])
    for k in range(4):
        s.rect(x - 57 - k * 2, 86 + k * 2, 115 + k * 4, 2, P.pave[3 - k % 2])
        s.hline(x - 57 - k * 2, x + 57 + k * 2, 87 + k * 2, P.pave[1])
    # Back rail, open central bay and wood columns with stone feet.
    for a, b in ((x - 43, x - 23), (x + 24, x + 45)):
        s.rect(a, 71, b - a, 3, P.walnut[2]).hline(a, b, 71, P.oak[3])
        s.hline(a, b, 83, P.oak[0])
        for xx in range(a + 3, b, 6):
            s.rect(xx, 74, 2, 9, P.walnut[1])
    for xx in (x - 47, x - 24, x + 24, x + 47):
        s.rect(xx - 2, 46, 5, 39, P.walnut[1]).vline(xx - 2, 46, 84, P.oak[3])
        s.rect(xx - 4, 84, 9, 3, P.pave[2]).hline(xx - 4, xx + 4, 84, P.pave[4])
        s.rect(xx - 3, 48, 7, 3, P.oak[1])
    # Octagonal roof in three values. Clay tiles sit under raised seams,
    # then a double cornice and dovetail brackets below the eaves.
    for yy in range(y,46):
        half = round(3 + (yy-y)*1.6 + max(0,yy-33)**2*.055)
        edge = round(half*.56)
        for a,b,v in [(-half,-edge,3),(-edge,edge,2),(edge,half,1)]:
            s.hline(x+a,x+b,yy,P.slate[v])
            if yy%4==0:
                for u in range(x+a+2,x+b-1,5):
                    s.hline(u,u+2,yy,P.slate[v+1]).set(u+3,yy,P.slate[v-1])
    for dx in (-57,-32,32,57):
        for yy in range(y,46):
            d=yy-y
            off=round((3 + d*1.6 + max(0,d-14)**2*.055)*dx/57)
            s.hline(x+off-1,x+off+1,yy,P.slate[0]).set(x+off-1,yy,P.slate[4])
    for side in (-1,1):
        for j in range(13):
            u=x+side*(48+j)
            v=45-(j*j)//23
            s.vline(u,v,46,P.slate[2])
            s.set(u,v,P.slate[4]).set(u,v+1,P.slate[1])
    s.rect(x-56,46,113,4,P.oak[0]).hline(x-60,x+60,46,P.slate[0])
    s.hline(x-58,x+58,47,P.oak[3]).hline(x-57,x+57,48,P.walnut[2])
    for xx in range(x-54,x+55,6):
        s.hline(xx-1,xx+1,45,P.slate[3]).set(xx-1,45,P.slate[4])
    for xx in (x-47,x-24,x+24,x+47):
        for k in range(5):
            s.hline(xx-6+k,xx+6-k,50+k,P.walnut[1]).set(xx-6+k,50+k,P.oak[2])
        s.hline(xx-5,xx+5,52,P.oak[2]).vline(xx-1,54,82,P.walnut[3])
        s.vline(xx+2,54,83,P.oak[0])
        s.hline(xx-3,xx+3,81,P.oak[2]).hline(xx-3,xx+3,83,P.oak[0])
    s.vline(x, y-7, y, P.slate[0]).ellipse(x,y-3,2,2,P.slate[1]).set(x-1,y-4,P.slate[4])
    s.hline(x-5,x+5,y,P.slate[1]).hline(x-4,x+4,y-1,P.slate[3])
    s.rect(x-10,49,21,8,P.oak[0]).frame(x-9,50,19,6,P.birch[2])
    s.hline(x-6,x+6,53,P.ash[2]).ellipse(x,53,2,2,P.mustard[2])
    s.hline(x-1,x+1,52,P.mustard[4]).set(x,54,P.mustard[1])
    poly(s,[(144,86),(163,79),(163,87),(144,94)],P.pave[0])
    for xx in range(52,149,11): s.line(xx,85,xx+11,80,P.oak[1])
    # Two little lanterns tucked under the eaves.
    for xx in (x - 35, x + 35):
        s.vline(xx, 48, 53, P.oak[0])
        s.rect(xx - 3, 54, 7, 8, P.clay[1]).rect(xx - 2, 55, 5, 5, P.mustard[2])
        s.hline(xx - 2, xx + 2, 54, P.oak[0]).hline(xx - 2, xx + 2, 61, P.oak[0])
        s.vline(xx, 62, 66, P.clay[2])
        s.vline(xx-1,55,59,P.mustard[4]).vline(xx+2,55,59,P.coral[2])
        s.hline(xx-2,xx+2,60,P.coral[1]).hline(xx-1,xx+1,65,P.coral[2])


def bridge(s):
    # A little arched bridge on the far lake bank, outside the walk lane.
    for xx in range(190, 287):
        yy = 79 - round(10 * (1 - ((xx - 238) / 49) ** 2))
        s.vline(xx, yy, yy + 4, P.oak[2]).set(xx, yy, P.oak[4]).set(xx, yy + 4, P.walnut[1])
        s.set(xx, yy - 12, P.walnut[1])
        if xx % 9 == 1:
            s.vline(xx, yy - 12, yy - 1, P.oak[1]).set(xx + 1, yy - 11, P.oak[3])
    s.hline(191, 285, 85, P.pave[1])


def cloth(s, x, y, w=57, h=13, color=None):
    c = color or P.clay
    s.ellipse(x + w // 2 + 2, y + h - 1, w // 2 + 3, 3, P.sage[1])
    poly(s,[(x+5,y),(x+w-6,y),(x+w-1,y+h),(x,y+h)],P.linen[2])
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            inset=round(5*(1-(yy-y)/h))
            if x+inset <= xx < x+w-inset and ((xx - x) // 5 + (yy - y) // 3) % 2 == 0:
                s.set(xx, yy, c[2])
    s.hline(x, x + w - 1, y, P.linen[3]).hline(x, x + w - 1, y + h - 1, c[0])
    for xx in range(x + 1, x + w, 3):
        s.set(xx, y + h, P.linen[2])


def basket(s, x, y):
    s.ellipse(x + 6, y - 3, 5, 5, P.oak[1], fill=False)
    s.rect(x, y, 13, 8, P.oak[1]).rect(x + 1, y, 11, 7, P.oak[3])
    for yy in (y + 2, y + 5):
        s.hline(x + 1, x + 11, yy, P.oak[2])
    for xx in (x + 3, x + 7, x + 10):
        s.vline(xx, y + 1, y + 6, P.oak[1])
    s.hline(x, x + 12, y, P.oak[4])
    s.rect(x + 1, y - 2, 8, 2, P.linen[2]).set(x + 2, y - 3, P.linen[3])


def picnic(s, woodland=False):
    if woodland:
        # An oak picnic table, A-frame legs, two separate long seats.
        for xx in (191, 239):
            s.line(xx, 72, xx - 8, 88, P.walnut[1]).line(xx + 1, 72, xx + 9, 88, P.oak[1])
            s.hline(xx - 8, xx + 9, 85, P.oak[2])
        s.rect(180, 66, 72, 5, P.oak[2]).hline(180, 251, 66, P.oak[4]).hline(180, 251, 70, P.oak[0])
        for xx in range(183, 249, 9):
            s.vline(xx, 67, 69, P.oak[1])
        s.rect(176, 79, 80, 3, P.oak[3]).hline(176, 255, 82, P.oak[0])
        for xx in (182, 247):
            s.vline(xx, 82, 89, P.walnut[1])
        s.rect(200, 66, 24, 4, P.clay[2]).hline(200, 223, 66, P.linen[3])
        basket(s, 226, 58)
        s.rect(192, 60, 4, 6, P.teal[2]).hline(192, 195, 59, P.metal[3])
        # Hammock between two trunks, behind the walking path.
        s.line(18, 62, 40, 74, P.oak[1]).line(40, 74, 64, 62, P.oak[1])
        for xx in range(23, 60):
            yy = 66 + round(7 * (1 - ((xx - 41) / 19) ** 2))
            s.vline(xx, yy, yy + 3, P.linen[2]).set(xx, yy, P.sage[3])
    else:
        cloth(s, 91, 76, 69, 14)
        basket(s, 103, 69)
        s.ellipse(137, 80, 8, 2, P.porcelain[3]).ellipse(137, 80, 5, 1, P.mustard[3])
        s.rect(146, 69, 4, 8, P.teal[1]).hline(146, 149, 68, P.metal[4])
        s.rect(124, 76, 3, 4, P.linen[3]).set(127, 77, P.linen[1])
        cloth(s, 195, 78, 45, 10, P.sage)
        basket(s, 215, 72)
        # A folded sun umbrella, generously shaded canvas above the blanket.
        s.vline(211, 47, 77, P.oak[2])
        for yy in range(35, 48):
            half = round((yy - 34) * 1.8)
            s.hline(211 - half, 211 + half, yy, P.linen[3])
            s.hline(211, 211 + half // 2, yy, P.sage[2])
            s.hline(211 - half, 211 - half // 2, yy, P.sage[3])
        s.hline(187, 235, 48, P.sage[0]).set(211, 33, P.oak[1])
        s.vline(212,49,71,P.walnut[1])
        for j in range(4):
            xx=187+j*12
            s.hline(xx,xx+11,48,P.sage[1]).hline(xx+2,xx+9,49,P.sage[2])
            s.hline(xx+3,xx+8,50,P.sage[3] if j%2 else P.linen[2])
        s.line(210,35,190,47,P.sage[1]).line(212,35,234,47,P.sage[1])
        s.hline(209,213,34,P.walnut[1]).set(211,32,P.oak[4])
        # A thermos, fruit, jam and two cups on the woven blanket.
        s.rect(145,68,6,10,P.teal[0]).rect(146,69,4,8,P.teal[2])
        s.vline(146,71,75,P.teal[4]).hline(146,149,68,P.metal[4])
        for xx in (119,151,208):
            s.rect(xx,81,4,4,P.ash[1]).rect(xx,80,3,4,P.porcelain[3])
            s.hline(xx,xx+2,80,P.oak[0]).set(xx+4,82,P.porcelain[1])
        for xx,yy,col in [(112,69,P.coral),(109,68,P.mustard),(131,83,P.coral),(134,85,P.mustard),(218,71,P.coral)]:
            s.ellipse(xx,yy,2,2,col[1]).ellipse(xx-1,yy-1,1,1,col[3])
            s.set(xx-1,yy-2,col[4]).hline(xx,xx+1,yy-3,P.leaf[1])
        s.rect(126,70,6,7,P.coral[1]).rect(127,71,4,5,P.coral[3]).hline(126,131,70,P.oak[0])
        s.rect(127,73,4,2,P.linen[3]).set(128,73,P.coral[2])


def props(zone, season):
    s = Sprite(W, H)
    if zone["id"] == "gazebo":
        pavilion(s)
    elif zone["id"] == "lakeside":
        restroom(s)
    elif zone["id"] == "meadow":
        picnic(s)
    elif zone["id"] == "grove":
        oden(s)
    PK.bench(s, zone["bench"], 92)
    # Move the existing cast-iron lantern without changing its pixel style.
    lantern = Sprite(W, H)
    PK.lamp(lantern)
    s.blit(lantern.crop(PK.LAMP - 5, 38, 12, 60), zone["lamp"] - 5, 38)
    return s


def background(zone, season):
    s = Sprite(W, H)
    PK.sky(s)
    distant_grove(s, zone, season)
    PK.lawn(s, season, variant=ZONES.index(zone)-2)
    if zone["pond"]:
        (lake if zone["id"] == "central" else natural_lake)(s, season, zone["pond"])
    access_path(s, zone)
    PK.path(s, season)
    cast_shadows(s, zone, season)
    for kind, x, hw, ht, base in (("hydrangea", 15, 13, 8, 92), ("box", 328, 12, 7, 92)):
        s.blit(FY.bush(kind, x, hw, ht, season, base=base), 0, 0)
    if zone["id"] == "central":
        s.blit(PK.shrubs(season),0,0)
        s.blit(PK.hedge(season), 0, 0)
        PK.bin_(s)
    s.blit(props(zone, season), 0, 0)
    PK.border(s, season)
    return s


def trees(zone, season, frame):
    if zone["id"] == "central":
        return PK.trees(season, frame)
    s = Sprite(W, H)
    for kind, x, cy, base, rx, ry in sorted(zone["trees"], key=lambda t: t[3]):
        s.blit(FY.tree(kind, season, frame, at=(x, cy, base, rx, ry)), 0, 0)
    return s


def snow(zone):
    s = Sprite(W, H)
    # Snow masks protect water, furniture, pavilion and trees.
    solid = props(zone, "winter")
    if zone["id"] == "central":
        PK.bin_(solid)
        solid.blit(PK.hedge("winter"), 0, 0)
    solid.blit(trees(zone, "winter", 0), 0, 0)
    mask = solid.px[..., 3] > 0
    water = natural_lake_mask(zone["pond"]) if zone["pond"] and zone["id"] != "central" else None
    for y in range(PK.HORIZON, H):
        for x in range(W):
            if mask[y, x]:
                continue
            if zone["pond"]:
                cx, cy, rx, ry = zone["pond"]
                if (water is not None and water[y,x]) or (water is None and ((x - cx) / (rx + 4)) ** 2 + ((y - cy) / (ry + 2)) ** 2 < 1):
                    continue
            s.set(x, y, P.snow[1] if 100 <= y <= 104 else P.snow[3])
    ys, xs = np.nonzero(PK.tops(mask))
    for y, x in zip(ys, xs):
        if y > 5:
            s.set(x, y - 1, P.snow[3])
    return s


def lit(zone):
    s = Sprite(W, H)
    x = zone["lamp"]
    s.rect(x - 2, 46, 6, 5, P.light[0]).rect(x - 1, 47, 4, 3, P.light[1])
    if zone["id"] == "gazebo":
        for xx in (66, 136):
            s.rect(xx - 2, 55, 5, 5, P.light[0]).rect(xx - 1, 56, 3, 3, P.light[1])
    if zone["id"] == "lakeside":
        s.rect(299,53,2,4,P.light[0])
    if zone["id"] == "grove":
        for xx in (117,213):
            s.ellipse(xx,58,3,6,P.light[0]).vline(xx,53,62,P.light[1])
        s.hline(133,197,64,P.light[0])
    return s


def bench_layer(zone):
    s = Sprite(W, H)
    PK.bench(s, zone["bench"], 92)
    return s


def interaction_sprites(zone):
    bench = bench_layer(zone)
    bench.px[92:, :, 3] = 0  # Cast shadows are not part of the furniture silhouette.
    out = {"park_bench": bench}
    for zid, key, draw in [("lakeside", "park_wc", restroom), ("grove", "park_food", oden)]:
        if zone["id"] == zid:
            s = Sprite(W, H)
            draw(s, shadow=False)
            out[key] = s
    return out


def build():
    out = {}
    for zone in ZONES:
        for season in PK.SEASONS:
            bg = background(zone, season)
            out[f'park_{zone["id"]}_{season}'] = bg
            preview = bg.copy()
            preview.blit(trees(zone, season, 0), 0, 0)
            preview.blit(foreground(zone, season), 0, 0)
            out[f'park_{zone["id"]}_preview_{season}'] = preview
    return out
