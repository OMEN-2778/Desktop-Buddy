"""茵菲谷 • 342×118 per screen, orchard/pasture share 684 pixels.

Paint from the high blue pass down to the village (y=36–55), then the
terraces, the lane (94–106), and the very near hedgerow. The sun hits
the left flank of each hill. Use shorter, cooler ramps in the distance.
"""
import math
import random
from functools import lru_cache

from pixelkit import P, Sprite
import front_yard as FY



def sky(s):
    # Match the three park sky colors, but span both halves of the long farm.
    for a, b, ink in ((0, 14, 1), (14, 30, 2), (30, 58, 3)):
        s.rect(0, a, s.w, b - a, P.sky_day[ink])


def clouds(s, zone):
    """Anvil bases and sun rims. Keep these on the moving cloud plane."""
    rng = random.Random(zone["id"] + "vapor")
    for i in range(s.w // 114):
        x, y = 53 + 114 * i + rng.randint(-18, 15), rng.randint(10, 25)
        r = rng.randint(4, 8)
        for ox, oy, w in ((-1.8, -.05, .56), (1.45, -.1, .62), (.73, -.33, .74),
                          (-.55, -.48, 1), (.12, -.12, .86), (-1.34, -.15, .7)):
            u, v, m = x + round(ox*r), y + round(oy*r), round(w*r)
            s.ellipse(u, v, m + 1, m * .7, P.cedar_frost[4])
            s.ellipse(u + 2, v + 2, m, m * .68, P.sky_soft[3])
        s.rect(x - r*3, y + 2, r*6, r, None)
        s.hline(x - r*3, x + 2*r, y + 1, P.sky_soft[2])
        s.hline(x - 2*r, x + r, y, P.linen[3])
        s.hline(x + 2*r + 1, x + 3*r + 1, y - 1, P.cedar_frost[4])
        s.hline(x - 2*r - 4, x - 2*r + 3, y + 4, P.sky_soft[3])


# Two plays of blue, one for high stone, one for the broad foothills.
DISTANT = {
    "spring": (P.mint[2], P.mint[3], P.mint[4]),
    "summer": (P.cedar_larch[2], P.mint[2], P.mint[3]),
    "autumn": (P.sage[2], P.sage[3], P.oat[3]),
    "winter": (P.sky_soft[0], P.cedar_frost[2], P.cedar_frost[3]),
}
COPSE = {
    "spring": tuple(P.valley_thicket[1:]),
    "summer": (P.cedar_larch[1], P.cedar_larch[2], P.cedar_larch[3], P.wall_sage[2]),
    "autumn": (P.cedar_timber[1], P.clay[2], P.cedar_honey[3], P.mustard[4]),
    "winter": (P.cedar_slate[2], P.cedar_frost[1], P.cedar_frost[3], P.snow[3]),
}
# The middle of the pass and the roof silhouettes mark each distinct turn.
SCENERY = {
    "brook": (196, (86, 272)),
    "rape": (182, (119, 248)),
    "tulip": (161, (76, 161, 300)),
    "home": (157, (66, 257)),
    "farm": (185, (55, 97, 198, 220, 304)),
    "ranch": (323, (120, 232, 309, 375, 431, 615)),
}


def hamlet(s, x, y, rng, winter):
    """White courtyard walls and staggered slate eaves across the fields."""
    for j in range(rng.randint(2, 4)):
        x0, base = x + 11*j, y + rng.randrange(-2, 3)
        w, h = rng.randrange(10, 16), rng.randrange(5, 10)
        t = base - h
        s.rect(x0, t, w, h, P.oat[4]).rect(x0+w-3, t, 3, h, P.pave[3])
        for wx in range(x0 + 2, x0 + w-3, 4):
            s.rect(wx, t+2, 2, 2, P.sea_grey[2])
        s.rect(x0+3, base-3, 2, 3, P.oak[1])
        for n in range(3):
            s.hline(x0-2+n, x0+w+1-n, t-n, P.snow[3] if winter and n else P.slate[2+n//2])
        s.set(x0-2,t-1,P.slate[3]).set(x0+w+1,t-1,P.slate[3])
        s.hline(x0+1,x0+w-2,t-3,P.snow[3] if winter else P.sea_grey[3])


def ridges(s, zone, season, grove=None):
    offset, village = SCENERY[zone]
    rng = random.Random(zone + " mountain")
    snow = season == "winter"
    for layer in range(2):
        shade, earth, edge = (P.sky_soft[1], P.sky_soft[2], P.sky_soft[3]) if not layer else DISTANT[season]
        height = 15 if not layer else 9
        top = []
        for x in range(s.w):
            u = x - offset + 117*layer
            y = 54 - height * (.88 + .39*math.cos(.029*u+2) + .3*math.sin(.064*u+.45))
            y += 1.8*math.sin(.121*u) + 1.1*math.cos(.22*u)
            top.append(round(y))
        for x,y in enumerate(top):
            # The long lit faces point toward the same sun. Each spur has
            # a slightly displaced toe instead of a vertical strip of shade.
            lit = top[max(0,x-8)] > top[min(s.w-1,x+8)]
            s.vline(x, y, 57, earth if lit else shade)
            if lit or snow:
                s.set(x,y,edge)
                if snow:
                    s.vline(x,y,y+round(1.2 + math.sin(.42*x)),P.snow[2])
            if x%17 == 0 and not lit:
                s.line(x,y+2,x+6,y+8,earth)
                s.line(x+1,y+4,x+5,y+8,earth)
        if not layer:
            for u in range(rng.randint(2, 36), s.w, 97):
                s.hline(u,u+35,40,P.sky_soft[3]).hline(u+14,u+50,42,P.sky_soft[3])
    if grove is not None:
        s = grove
    # Ragged woodland edge. Long gaps frame the village, with denser growth
    # to the sides of the valley. Use short broken marks on the sunward slope.
    C = COPSE[season]
    for row in (0, 1):
        if row:
            for x in village:
                hamlet(s,x-12,54,rng,snow)
        u = -10
        while u < s.w+10:
            span = rng.randint(13,35)
            h = rng.randint(3,8) if row else rng.randint(8,16)
            if abs(u-offset)<26:
                h = max(2, h-6)
            if not row and rng.random()<.23:
                # A few narrow poplars rising above the distant wood.
                for i in range(rng.randint(2,4)):
                    v = 56 - rng.randrange(12,21)
                    cx = u + 4*i
                    for y in range(v,56):
                        w = min(2,(y-v)//3)
                        s.hline(cx-w,cx+w,y,C[0])
                        if w and rng.random()<.74:s.hline(cx-w,cx,y,C[1])
            j = 0
            while j < span:
                x = u+j
                w = rng.randrange(3,7)
                y = 58 - max(2,h-round(abs(j-span*.43)*.25)+rng.randint(-2,2))
                tone = C[1] if row else C[2]
                top = C[2] if row else C[3]
                for k in range(-w,w+1):
                    v = min(57, y + round(abs(k)**1.4*.36) + rng.choice([0,0,0,1,-1]))
                    s.vline(x+k,v,58,C[0] if row else C[1])
                    s.vline(x+k,v,min(58,v+max(0,round((w-k)*.5)+rng.randint(-1,1))),tone)
                    if -3<=k<1 and rng.random()<.51:s.set(x+k,v,top)
                j += w + rng.randint(0,2)
            u += span + rng.randrange(-3,6)


def grass(season):
    return {"spring":P.valley_meadow,"summer":P.valley_summer,
            "autumn":P.valley_hay,"winter":P.cedar_frost}[season]


def lawn(s, zone, season):
    """Grass in dappled light. Shorter blades, closer values near the village."""
    rng = random.Random(zone+" meadow")
    G = grass(season)
    snow = season=="winter"
    # Stagger the deep edge and let the first blades overlap the woodland.
    for x in range(s.w):
        edge = 58 + rng.choice((-1,0,0,0,1))
        s.vline(x,edge,93,G[2])
        s.vline(x,edge,edge+rng.randint(0,2),G[3])
    # Separate drifts of grass, tapering off with the local slope.
    for i in range(s.w//10):
        x, y = rng.randrange(s.w), rng.randrange(60,95)
        n = rng.randrange(4,13) + (y-60)//5
        tone = rng.choice((1,2,3,3))
        width = rng.randint(6,20)
        incline = rng.uniform(-.15,.15)
        for j in range(n):
            dx = round(rng.triangular(-width,width,0))
            yy = y+round(incline*dx+rng.triangular(-4,4,0))
            if yy>93 or yy<59:continue
            x0 = x+dx
            s.hline(x0, x0+rng.randint(2,6), yy, G[tone])
            if not rng.randrange(3):
                s.hline(x0-2,x0+2,yy-1,G[min(4,tone+1)])
    # A tuft is two or three folded blades. Leave breathing room between groups.
    for _ in range(s.w//6):
        px,py = rng.randrange(s.w),rng.randrange(61,95)
        for _ in range(rng.randint(1,5)):
            x,y = px+rng.randint(-9,9),min(93,py+rng.randrange(-2,3))
            h = 1+(y>74)+(y>86 and rng.random()<.45)
            if snow:
                s.hline(x,x+h,y,G[3])
            else:
                s.line(x-1,y,x-2,y-h+1,G[1]).line(x,y,x+1,y-h,G[3])
                s.set(x+1,y-h,G[4])
                if h>1 and rng.random()<.25:
                    s.set(x-1,y-h,P.linen[3]).set(x,y-h,P.mustard[4])


def tree_shadow(s, x, base, size, season):
    # Overlapping leaf shadows, feathered towards the stream.
    rng=random.Random(219+x)
    r=grass(season)
    for k in range(size):
        u=x+round(rng.triangular(-size*.56,size*1.1,4))
        v=base+rng.randrange(-2,2)
        s.hline(u,u+rng.randrange(2,9),v,r[1])
    s.hline(x-4,x+7,base,r[0]).hline(x-1,x+11,base-1,r[1])


@lru_cache(maxsize=28)
def distance(zone,season,with_clouds):
    """Wind frames share all the brushwork above and behind the flowers."""
    s=Sprite(684 if zone=="ranch" else 342,118)
    sky(s)
    if with_clouds:
        vapor=Sprite(s.w,s.h)
        clouds(vapor,{"id":zone})
        s.blit(vapor,0,0)
    ridges(s,zone,season)
    lawn(s,zone,season)
    return s


def lane(s,season,zid):
    """Worn limestone edging, wheel tracks and patches of compacted gravel."""
    rng = random.Random(zid+" gravel")
    g = P.oat if season!='winter' else [P.slate[3],P.snow[0],P.snow[1],P.snow[2],P.snow[3]]
    s.rect(0,94,s.w,13,g[2]).hline(0,s.w-1,106,g[1])
    x=0
    while x<s.w:
        n=rng.randrange(8,17)
        s.hline(x,x+n-1,94,P.pave[1]).hline(x,x+n-1,95,P.pave[0])
        s.hline(x,x+n-2,94,g[4]).hline(x,x+n-3,95,P.pave[2])
        x+=n
    for _ in range(125):
        x,y=rng.randrange(s.w),rng.choice((96,97,98,100,101,103,104,105))
        n=rng.randrange(2,9) if y in (97,103) else rng.randrange(1,4)
        s.hline(x,x+n,y,g[3 if rng.random()<.76 else 1])
        if y in (96,105):s.set(x,y-1,g[4])


def bouquet(s,x,y,R,large=False):
    """A bloom assembled from overlapping petals with a folded bottom lip."""
    if large:
        s.hline(x-2,x+2,y,R[1]).vline(x,y-2,y+2,R[2])
        s.rect(x-1,y-1,3,3,R[3])
        s.set(x-1,y-2,R[4]).set(x+2,y-1,R[2])
    else:
        s.hline(x-1,x+1,y,R[3]).set(x,y-1,R[4])
    s.set(x,y,P.mustard[4]).set(x+1,y+1,R[2])


@lru_cache(maxsize=28)
def hedgerow(zid,season):
    """Plants overlap the very front edge of the path but never the feet."""
    s=Sprite(342,118)
    rng=random.Random(zid+' hedgerow')
    R={'spring':P.valley_thicket,'summer':P.valley_summer,'autumn':P.valley_hay,'winter':P.cedar_frost}[season]
    F={'brook':P.blossom,'rape':P.mustard,'tulip':P.coral,'home':P.hydrangea,
       'farm':P.lilac,'orchard':P.blossom,'pasture':P.mustard}[zid]
    # An uneven verge, opening here and there onto clover and low grass.
    s.rect(0,107,342,11,R[2])
    x=-6
    while x<347:
        y=rng.randint(107,112)
        w=rng.randint(7,21)
        for j in range(w):
            h = y+int(abs(j-w*.4)*.32)+rng.choice((-1,0,0,1))
            u=x+j
            s.vline(u,h,117,R[1])
            s.vline(u,h,min(117,h+rng.randint(1,3)),R[3] if j<w*.62 else R[2])
            if j<w*.5:s.set(u,h,R[4])
        for j in range(w//2):
            a=x+rng.randrange(w)
            b=rng.randrange(110,119)
            if season=='winter':
                s.hline(a-1,a+1,b,R[3])
            else:
                s.line(a,b,a+2,b-2,R[2]).line(a-1,b-1,a-2,b-3,R[3])
        if season!='winter' and rng.random()<.55:
            for j in range(rng.randint(2,5)):
                u=x+rng.randrange(2,w-1)
                bouquet(s,u,rng.randrange(max(107,y),117),F if j else P.blossom,j==1)
        x+=w+rng.randint(-3,6)
    s.px[:105]=0
    return s


# Non-harvestable trees only. The orchard keeps its own annual growth sprites.
def meadow_tree(s, kind, season, frame, at):
    """Use the park crown and upright trunk. Bark and roots never sway."""
    x,y,base,rx,ry=at
    # Park feet include a 2px root flare. Seat that flare above the curb.
    tree=FY.tree(kind,season,frame,at=(x,y,base-2,rx,ry))
    wood=P.walnut
    if rx>=19:
        # Bark ridges and small pruning scars interrupt the straight silhouette.
        end=y+ry+3
        for side,dy,n in [(-1,6,4),(1,14,3),(-1,21,2)]:
            v=base-dy
            if v-n<end:continue
            tree.vline(x+side*3,v-n,v,wood[1 if side>0 else 2])
            tree.vline(x+side*2,v-n+1,v-1,wood[2 if side>0 else 3])
            tree.set(x+side*2,v-n,wood[1])
        tree.line(x-2,base-4,x-5,base,wood[2]).line(x+1,base-3,x+5,base,wood[1])
        tree.hline(x-3,x+1,base-1,wood[2]).set(x-3,base-1,wood[3])
    s.blit(tree,0,0)


def street_tree(s,kind,season,frame,at):
    """Fan boughs around a bent trunk. Petals and shoots move, roots stay put."""
    x, y, base, rx, ry = at
    rng = random.Random(str(x)+kind)
    T = P.walnut
    snow = season == "winter"
    cherry = season=="spring" and kind=="cherry"
    R = P.blossom if cherry else P.leaf_spring if season=="spring" else P.green
    if season=="autumn":
        R = P.autumn if kind!="linden" else P.mustard
    if kind in ("apple","pear","peach","orange"):
        if season=="spring" and kind!="orange":
            R = P.blossom if kind=="peach" else (P.cedar_violet[1],P.cedar_violet[3],P.blossom[3],P.blossom[4],P.linen[3])
            cherry=True
        elif season=="summer" or kind=="orange":
            R=P.green
        elif season=="autumn":
            R=P.autumn if kind=="apple" else P.mustard
    # The same fork is visible on the snowy and the flowering tree.
    bend = -1 if x%3 else 1
    w = max(1,rx//8)
    fork = min(y+round(.72*ry),base-4)
    for yy in range(y,base+1):
        t = (base-yy)/(base-y)
        u = x+round(bend*rx*.13*math.sin(t*4))
        width = max(1,round(w*(1-.56*t))) + max(0,yy-base+(3 if rx>15 else 1))
        s.hline(u-width,u+width,yy,T[0]).hline(u-width+1,u,yy,T[3])
        s.hline(u,u+width-1,yy,T[1]).set(u-width+1,yy,T[2])
    for dx,dy in [(-.74,.09),(.74,.14),(.34,-.34),(-.21,-.33),(-.09,.27)]:
        end=x+int(dx*rx),y+int(dy*ry)
        mid=x+int(dx*.52*rx),fork-(fork-end[1])//3
        for j in range(1+w//2):
            col=T[0] if not j else T[2]
            s.line(x,fork-j,*mid,col).line(mid[0],mid[1]-j,*end,col)
        for side in (-1,1):
            a,b=end
            s.line(a,b,a+side*rx//5,b-ry//4,T[1])
            if snow:
                s.line(a+side*rx//5,b-ry//4,a+side*rx//6,b-ry//2,T[2])
                s.line(a+side*rx//5,b-ry//4,a+side*(rx//4+2),b-ry//2,T[2])
                s.line(a+side*rx//6,b-ry//2,a+side*rx//4,b-ry//2-3,T[2])
    if snow:
        return
    # Each cluster has a large shadow scallop, an interrupted lit edge,
    # a few deeper notches and smaller double leaves, all in its own ramp.
    clumps=[(-.6,.19,.44),(.49,.28,.54),(0,-.07,.78),(-.58,-.33,.43),
            (.58,-.34,.43),(-.06,-.63,.46),(-.25,-.21,.44),(.20,.04,.42),
            (.05,.38,.34),(-.47,.32,.34),(.72,.16,.32)]
    blobs=[]
    for dx,dy,size in clumps:
        u,v=x+round(dx*rx)+frame*(dy<.21), y+round(dy*ry)
        r=max(2,round(rx*size*.71))
        blobs.append((u,v,r))
        for j in range(6):
            a=j*math.pi/3+rng.uniform(-.22,.22)
            m,n=u+int(math.cos(a)*.84*r),v+int(math.sin(a)*.74*r)
            blobs.append((m,n,max(1,round(r*.49))))
    for u,v,r in blobs:
        s.ellipse(u,v+1,r+1,r*.78+1,R[1] if R in (P.green,P.leaf_spring) else R[0])
    for u,v,r in blobs:
        light = (v-y)*1.25 + (u-x)*.5 + rng.randint(-3,3)
        lo = 2 if light<-ry*.4 else 1
        hi = 4 if light<ry*.1 else 3
        s.ellipse(u,v+1,r,r*.78,R[lo])
        s.ellipse(u-1,v,r,r*.63,R[hi-1])
        if light<ry*.55:
            s.ellipse(u-1,v-1,max(1,r*.77),max(1,r*.45),R[hi])
        if r>=3:
            s.hline(u-r+1,u-r+2,v-1,R[hi])
            s.hline(u+1,u+2,v+2,R[lo])
    for _ in range(rx+4):
        u=x+rng.randrange(-rx*4//5,rx*4//5)
        v=y+rng.randrange(-ry*3//5,ry*3//5)+frame
        if cherry:
            s.hline(u,u+1,v,P.blossom[2]).set(u,v-1,P.porcelain[3])
            if rng.random()<.26:
                s.line(u,v+1,u+2,v,P.cedar_summer[2]).set(u+1,v,P.cedar_summer[4])
        else:
            s.line(u,v,u+2,v-1,R[4]).set(u-1,v-1,R[3])


def bloom_rows(s,vx,top,end,choose,frame,season,tulip):
    """Connected tulip cups, rapeseed crosses, lavender spires or cut stalks."""
    rng=random.Random(193 if tulip else 487)
    for y in range(top+10,end+1,3):
        d=(y-top)/(end-top)
        step=max(4,round(6*d))
        for x in range(rng.randrange(step),s.w,step):
            u=(x-vx)/(d*60+.01)
            i=math.floor(u)
            if u-i < .13 or rng.random()<.08:
                continue
            R=choose(i,y)
            base=y-rng.randrange(0,2)
            if season=="winter":
                # Raised snow over the furrows, with just the tips showing.
                if rng.random()<.18:
                    s.line(x,base,x+1,base-2,P.oak[2]).hline(x-1,x+1,base,P.snow[3])
                continue
            height=max(2,round(d*rng.randint(3,7)))
            dx=0 if frame is None else round(math.sin(math.tau*frame/72-x/48-y/13)*d*1.6)
            u,v=x+dx,base-height
            if season=="autumn" and not tulip:
                s.line(x,base,x-1,v+1,P.oak[2]).line(x,base,x+2,v,P.mustard[3])
                continue
            if R in (P.green,P.leaf_spring) or R[2] in (P.leaf_spring[2], P.cedar_summer[2]):
                s.line(x,base,u-2,v+1,P.cedar_summer[2]).line(x,base,u+1,v,P.cedar_summer[4])
                continue
            if d>.7:
                s.line(x,base,u,v+1,P.green[2])
                s.line(x,base,x+(2 if x%2 else -2),base-2,P.leaf_spring[3])
            if season=="summer":
                s.vline(u,v-1,v+2,R[2]).set(u,v-1,R[4]).set(u-1,v+1,R[3])
            elif tulip:
                s.hline(u-1,u+1,v,R[2]).set(u,v+1,R[1])
                s.set(u-1,v-1,R[4]).set(u,v,R[3]).set(u+1,v-1,R[3])
            else:
                s.hline(u-1,u+1,v,R[2]).set(u,v-1,R[4]).set(u,v,R[4])
                if d>.6:
                    s.set(u-1,v+1,R[3]).set(u+1,v-1,R[3])
