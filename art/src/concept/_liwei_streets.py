"""Street-facing pixel art for the 994×2176 Liwei plan.

Sky light from the upper left. Fixed thresholds, 27px doors, orthogonal
flat roof terraces. Dark iron is cool against walnut, brass and cream.
Everything above a doorstep goes on its existing, independently sorted sprite.
"""
import random

from PIL import Image, ImageChops, ImageDraw
from pixelkit import P

from _liwei_details import painted_sign, public_toilet

IRON = (P.slate[2], P.cedar_slate[2], P.slate[3], P.cedar_slate[3], P.cedar_slate[4])
COPPER = P.cedar_timber
GOLD = P.cedar_honey
CREAM = (P.ash[0], P.ash[1], P.cedar_birch[2], P.cedar_birch[3], P.ash[4])
GLASS = (P.sea_grey[1], P.sea_grey[2], P.cedar_teal[2], P.cedar_teal[3], P.cedar_teal[4])
JADE = P.cedar_larch


def frame(c, x, y, w, h, ramp):
    """Painted wood or pressed metal, with a narrow lit lip."""
    c.box(x, y, w, h, ramp[0])
    c.box(x+1, y+1, w-2, h-2, ramp[1])
    c.box(x+1, y+1, w-3, h-3, ramp[2])
    c.box(x+1, y+1, w-3, 1, ramp[4])
    c.box(x+1, y+2, 1, h-4, ramp[3])


def lamp(c, x, y):
    c.box(x-3, y-5, 7, 9, P.ash[0])
    c.box(x-2, y-4, 5, 7, GOLD[2])
    c.box(x-1, y-4, 3, 5, P.mustard[4])
    c.box(x-1, y-3, 2, 3, CREAM[4])
    c.box(x-4, y-6, 9, 2, IRON[0])
    c.box(x-3, y-7, 7, 1, IRON[3])
    c.box(x, y+4, 1, 2, GOLD[3])


def planter(c, x, y, w):
    """A horizontal bed, with room below the glass for all four seasons."""
    frame(c, x, y-4, w, 6, P.wood)
    c.box(x-1, y-5, w+2, 2, CREAM[2])
    for xx in range(x+2, x+w-2, 4):
        top = y-8-(xx*3+y)%3
        if c.snowy:
            c.box(xx-2, top+1, 5, y-4-top, P.snow[2])
            c.box(xx-1, top, 3, 2, P.snow[3])
        elif c.clean:
            c.box(xx-2, top+1, 5, y-5-top, P.leaf[1])
            c.box(xx+1, top-1, 2, 4, P.leaf[3])
            c.box(xx-2, top, 3, 2, P.leaf[2])
            tones = {'spring': P.blossom, 'summer': P.coral}.get(c.theme, P.mustard)
            c.box(xx-1, top-1, 2, 2, tones[3])
            c.box(xx, top-1, 1, 1, tones[4])
        else:
            c.line([(xx,y-6),(xx-1,top),(xx+1,top-2)], P.oak[0])


def terrace(c, x, y, w, key, depth, tint):
    """Flat mineral roof. Roof furniture has its own footing and cast shadow."""
    front = y+5
    back = front-depth
    left = x-2
    width = w+4
    right = left+width-1
    rim = P.snow[3] if c.snowy else tint[4]
    deck = P.snow[2] if c.snowy else tint[2]
    seam = P.snow[1] if c.snowy else tint[1]
    c.box(left, back-5, width, depth+10, tint[0])
    c.box(left+2, back-4, width-4, depth+5, deck)
    for xx in range(left+9, right-5, 14):
        c.box(xx, back+2, 1, depth-6, seam)
        c.box(xx+1, back+3, 1, depth-7, tint[3] if not c.snowy else rim)
    for yy in range(back+10, front-5, 12):
        c.box(left+3, yy, width-6, 1, seam)
    c.box(left, back-4, width, 7, tint[1])
    c.box(left, back-4, width, 2, rim)
    c.box(left, back-2, width, 2, tint[3])
    c.box(left+4, back+3, width-7, 3, seam)
    for edge in (left+1,right-3):
        c.box(edge, back-4, 3, depth, tint[3])
        c.box(edge, back-4, 1, depth, rim)
    c.box(left+4, back+5, 3, depth-10, seam)
    c.box(left+1, front-5, width-2, 9, tint[1])
    c.box(left, front-5, width, 3, tint[3])
    c.box(left, front-5, width, 1, rim)
    c.box(left+1, front-2, width-2, 3, tint[2])
    c.box(left+1, front+2, width-3, 1, tint[3])
    for xx in range(left+12,right-5,15):
        c.box(xx, front-3, 1, 4, tint[1])
        c.box(xx, back-2, 1, 3, tint[2])
    if c.snowy:
        for xx in range(left+3, right-7, 9):
            c.box(xx, front-4, 7, 1+xx%3, P.snow[2])
            c.box(xx, front-5, 8, 2, P.snow[3])
            c.box(xx+2, front-3, 1, 2+xx%5, P.snow[3])

    # A few localized reflections break up the regular seams.
    if c.clean and not c.snowy:
        for xx,yy,size in [(left+8,front-10,5),(left+17,front-13,3),
                           (right-12,back+8,5),(right-19,back+9,6)]:
            c.box(xx,yy,size,1,tint[3])
    # Glazed roof lights, ductwork or a timber tank. Keep the top outline
    # inside the roof's original interaction rectangle wherever possible.
    cx = x+w//2
    sy = front-depth//2-6
    if key in ('townhall','clinic','store','laundry','homes2','dorm4','canteen'):
        sx = cx-19
        c.box(sx+3, sy+2, 40, 14, seam)
        frame(c,sx,sy,38,14,IRON)
        for xx in range(sx+3,sx+35,7):
            c.box(xx,sy+2,6,9,GLASS[1])
            c.box(xx,sy+2,6,6,GLASS[2])
            c.line([(xx,sy+7),(xx+4,sy+3)],GLASS[3],2)
            c.box(xx-1,sy+3,1,8,IRON[4])
        c.box(sx,sy+1,38,1,rim)
    elif key in ('mine_office','bath','dorm3','workshop','homes1'):
        sx = left+20
        sy += 7
        c.oval(sx+6,sy+2,15,4,seam)
        for xx in (sx-8,sx+5):
            c.box(xx,sy-7,3,8,IRON[0])
        c.box(sx-11,sy-17,23,14,P.ash[0])
        for i in range(7):
            c.box(sx-10+3*i,sy-17,2,14,COPPER[3 if i<3 else 2 if i<5 else 1])
        for yy in (sy-15,sy-7):
            c.box(sx-11,yy,23,2,IRON[0])
            c.box(sx-10,yy,13,1,IRON[3])
        c.oval(sx,sy-18,12,4,IRON[0])
        c.oval(sx,sy-19,11,3,IRON[3] if not c.snowy else rim)
        c.box(sx-6,sy-20,8,1,IRON[4])
        c.line([(sx+11,sy-9),(sx+15,sy-9),(sx+15,sy),(cx,sy)],IRON[0],3)
        c.box(sx+15,sy-1,cx-sx-14,1,IRON[3])
        # Service hatch on the opposite end of the roof.
        if key in ('mine_office','workshop'):
            frame(c,right-30,sy-12,20,12,IRON)
            for xx in range(right-27,right-12,3):
                c.box(xx,sy-9,1,6,IRON[0])
    elif key in ('syrup','hotel','detective_home','homes4'):
        planter(c,x+11,sy+9,22)
        planter(c,x+37,sy+9,18)
        # Small two-prong TV antenna above the old agency and inn.
        if key in ('hotel','detective_home'):
            ax = x+w-18
            c.box(ax-4,sy+5,9,3,IRON[1])
            c.box(ax,sy-14,2,20,IRON[0])
            for yy in (sy-12,sy-7):
                c.box(ax-9,yy,19,1,IRON[0])
                c.box(ax-8,yy-1,10,1,IRON[4])
    else:
        sx = x+w//3-5
        c.box(sx+5,sy+5,19,11,seam)
        frame(c,sx,sy,18,13,IRON)
        c.box(sx,sy,18,4,rim)
        for yy in (sy+5,sy+7,sy+9):
            c.box(sx+3,yy,12,1,IRON[0])


def glazed(c,x,y,w,h,lit=False,display=None):
    """Recessed glazing with reflected sky, or goods on a warm shelf."""
    trim = CREAM
    frame(c,x-2,y-2,w+4,h+4,trim)
    c.box(x-1,y-1,w+2,h+2,P.ash[0])
    hue = GOLD if lit else GLASS
    c.box(x,y,w,h,hue[1])
    c.box(x,y+2,w,h-3,hue[2])
    c.box(x,y+3,w,h//2,hue[3] if lit else GLASS[1])
    if display:
        for yy in (y+5,y+h-4):
            c.box(x,yy+2,w,2,P.oak[0])
            c.box(x,yy+2,w,1,CREAM[2])
            for i,xx in enumerate(range(x+1,x+w-3,5)):
                ink = [P.mustard, P.cedar_berry, P.wood, P.sage][(i+yy)%4]
                if display == 'syrup':
                    c.box(xx+1,yy-3,2,2,CREAM[4])
                    c.box(xx,yy-2,4,4,P.wood[1])
                    c.box(xx+1,yy-1,2,2,GOLD[3])
                elif display == 'laundry':
                    c.box(xx,yy-1,4,3,ink[3])
                    c.box(xx+1,yy-2,3,2,CREAM[4])
                else:
                    c.box(xx,yy-1,4,3,ink[1])
                    c.box(xx+1,yy-2,3,3,ink[3])
                    c.box(xx+1,yy-2,2,1,ink[4])
    else:
        c.line([(x+1,y+h-4),(x+w-4,y+2)],hue[3],2)
        c.line([(x+w//2,y+h-4),(x+w-2,y+h//2)],hue[3])
        c.box(x+1,y+2,1,h-4,hue[4])
        c.box(x,y+h//2,w,1,P.ash[0])
        c.box(x,y+h//2+1,w,1,CREAM[2])
    c.box(x+w//2-1,y,2,h,P.ash[0])
    c.box(x+w//2-1,y,1,h,CREAM[3])
    c.box(x-3,y+h+2,w+6,3,P.oak[0])
    c.box(x-3,y+h+2,w+5,1,CREAM[4])


def entrance(c, x, y, ramp):
    frame(c, x-12,y-30,25,31,CREAM)
    c.box(x-9,y-27,19,27,P.ash[0])
    frame(c,x-8,y-26,17,26,ramp)
    glazed(c,x-5,y-22,11,8)
    for dx in (-5,1):
        c.box(x+dx,y-9,5,7,ramp[1])
        c.box(x+dx+1,y-8,4,6,ramp[2])
        c.box(x+dx+1,y-8,3,1,ramp[3])
    c.box(x+4,y-11,2,2,P.mustard[4])
    for dy,w in ((0,27),(3,31)):
        c.box(x-w//2,y+dy,w,3,P.pave[1])
        c.box(x-w//2,y+dy,w,1,P.oat[4])
        c.box(x-w//2,y+dy+1,w,1,P.oat[2])


def awning(c, x, y, w, accent):
    n = (w-9)//7
    left = x+(w-7*n)//2
    c.box(left,y+1,n*7,11,P.oak[0])
    for i in range(n):
        xx = left+i*7
        ramp = CREAM if i%2 else accent
        c.box(xx,y,7,7,ramp[3])
        c.box(xx,y+2,7,2,ramp[2])
        c.box(xx,y+5,7,1,ramp[4])
        c.box(xx,y+7,7,2,ramp[1])
        c.box(xx+1,y+9,5,2,ramp[0])
        c.box(xx+1,y+7,5,3,ramp[2])
        if c.snowy:
            c.box(xx,y-2,7,3,P.snow[3])
            c.box(xx,y+1,2,1+i%3,P.snow[2])


def roundel(c, x, y, detail):
    c.oval(x,y+1,13,13,IRON[0])
    c.oval(x,y,12,12,GOLD[2])
    c.oval(x,y-1,11,11,CREAM[4])
    c.oval(x,y,10,10,IRON[0])
    c.oval(x,y,9,9,CREAM[4] if detail=='clock' else GLASS[1])
    if detail == 'clock':
        for dx,dy in ((0,8),(8,0),(-8,0),(0,-8),(5,5),(-5,-5),(5,-5),(-5,5)):
            c.box(x+dx,y+dy,1,1,GOLD[0])
        c.line([(x-4,y-3),(x,y),(x+3,y-6)],IRON[0],2)
        c.box(x-1,y-1,3,3,GOLD[2])
    elif detail == 'lens':
        c.line([(x+7,y+7),(x+14,y+14)],P.ash[0],6)
        c.line([(x+7,y+7),(x+13,y+13)],GOLD[3],3)
        c.oval(x-1,y-1,7,7,GLASS[2])
        c.line([(x-6,y),(x-2,y-5),(x+2,y-5)],GLASS[4],2)
        c.box(x+2,y+2,2,2,GLASS[3])
    else:
        for dx,dy in ((8,0),(0,8),(6,6),(6,-6)):
            c.line([(x-dx,y-dy),(x+dx,y+dy)],GOLD[3],2)
        c.oval(x,y,4,4,GOLD[0])
        c.oval(x,y,2,2,CREAM[3])


def shop_wall(c, x, base, w, floors, kind, key):
    """The coal company's brick, lime stucco and pale blue clinic tiles."""
    top = base-(85 if floors==2 else 61)
    brick=(P.wood[1],P.clay[1],P.cedar_timber[2],P.brick[3],P.brick[4])
    field = {'brick':brick, 'old':P.wall_cream, 'civic':P.wall_sky}[kind]
    if key=='syrup':
        field=P.wall_butter
    c.box(x,top,w,base-top,field[2])
    rng=random.Random(x+base)
    if kind=='brick':
        for i,yy in enumerate(range(top+5,base-4,5)):
            c.box(x,yy,w,1,field[1])
            for xx in range(x+5*(i%2),x+w-1,10):
                c.box(xx,yy-4,1,4,field[1])
                if rng.randrange(6)==0:
                    c.box(xx+1,yy-4,min(9,x+w-xx-1),2,field[3])
    else:
        for yy in range(top+7,base-4,8):
            c.box(x,yy,w,1,field[1])
            c.box(x,yy+1,w,1,field[3])
    for xx in (x,x+w-7):
        c.box(xx,top,7,base-top,field[0])
        for yy in range(top+2,base-5,7):
            c.box(xx+1,yy,5,6,field[1])
            c.box(xx+1,yy,4,4,field[3] if xx==x else field[2])
    c.box(x,top,w,8,field[1])
    if not c.clean:
        for xx in range(x+4,x+w-6,7):
            c.box(xx,top+5,3,3+rng.randrange(8),field[1])
            c.box(xx+2,top+4,1,5+rng.randrange(9),field[0])
    frame(c,x,base-6,w,6,P.oat)
    for xx in range(x+8,x+w-3,12):
        c.box(xx,base-4,1,3,P.oat[1])
    if floors==2:
        c.box(x-1,base-48,w+2,5,field[0])
        c.box(x-1,base-48,w+2,1,CREAM[4])
        c.box(x-1,base-47,w+2,2,CREAM[2])
    c.roof(x-2,top-5,w+4)


def storefront(c, index, entry):
    key,name,x,base,w,floors,kind,detail = entry
    x,base,w=x*2,base*2,w*2
    c.roof_key=key
    if key=='clinic':
        base-=9
        frame(c,x+4,base,w-8,9,P.oat)
        for y in (base+1,base+4,base+7):
            c.box(x+6,y,w-12,1,P.oat[4])
    slate=(P.slate[2],P.cedar_slate[2],P.slate[3],P.slate[4],P.cedar_slate[4])
    pewter=(P.pave[0],P.steel[2],P.pave[1],P.pave[2],P.pave[3])
    c.roof_colors=[slate,pewter,P.oat,P.sea_grey][index%4]
    c.roof_depth={967:32,976:40,1132:44 if floors==2 else 68,1274:28,1770:32,376:28}.get(base,36)
    if key=='toilet':
        public_toilet(c,x,base,w)
        return
    if key=='hotel':
        c.roof_colors=P.teal
    dx=x+w//2
    if not name:
        # Keep the apartments' laundry, balconies and original panel doors.
        c.building(x,base,w,floors,kind,None,19+index)
        if key=='hut':
            for xx in (x+5,x+w-32):
                planter(c,xx,base-1,27)
            awning(c,dx-21,base-36,42,P.cedar_berry)
        if key=='homes5':
            # The repair stall is superimposed by the neighborhood controller.
            lamp(c,dx-16,base-24)
        return

    shop_wall(c,x,base,w,floors,kind,key)
    trim={'detective_home':JADE,'townhall':GLASS,'canteen':COPPER,
          'clinic':JADE,'laundry':GLASS,'bath':IRON,'hotel':JADE,
          'syrup':P.cedar_berry,'store':P.wood,'workshop':IRON}.get(key,P.wood)
    if floors==2:
        if key=='mine_office':
            windows = (x+12,x+38,x+w-56,x+w-30)
        elif key in ('store','hotel'):
            windows = (x+12,dx-9,x+w-30)
        else:
            windows = (x+13,x+w-31)
        for n,xx in enumerate(windows):
            glazed(c,xx,base-72,18,16,(index+n)%3==1)
        if key in ('hotel','detective_home','clinic'):
            for xx in (windows[0],windows[-1]):
                planter(c,xx-1,base-49,20)
        if key=='townhall':
            for xx in (x+7,x+w-12):
                c.box(xx,base-74,6,71,P.oat[1])
                c.box(xx,base-74,4,71,P.oat[3])
                c.box(xx,base-74,2,71,CREAM[4])
                for yy in (base-76,base-10):
                    frame(c,xx-3,yy,12,6,P.oat)
        if key in ('hotel','store'):
            c.box(x+5,base-59,w-10,2,IRON[0])
            for xx in range(x+6,x+w-5,5):
                c.box(xx,base-57,1,9,IRON[1])
        if key=='clinic':
            frame(c,dx-10,base-76,21,21,P.oat)
            c.box(dx-8,base-74,17,17,P.porcelain[3])
            c.box(dx-2,base-72,5,13,P.cedar_berry[2])
            c.box(dx-6,base-68,13,5,P.cedar_berry[2])
    if detail in ('clock','gear','lens'):
        roundel(c,dx,base-(66 if floors==2 else 62),detail)
    entrance(c,dx,base,trim)
    if detail=='awning':
        for xx in (x+8,x+w-30):
            glazed(c,xx,base-21,22,12,True,key)
        awning(c,x,base-31,w,trim)
    elif key=='laundry':
        for xx in (x+8,x+w-28):
            frame(c,xx,base-24,20,21,P.oat)
            c.box(xx+2,base-22,13,2,IRON[3])
            c.box(xx+14,base-22,3,2,P.cedar_berry[3])
            c.oval(xx+10,base-12,7,7,IRON[0])
            c.oval(xx+10,base-12,6,6,GLASS[2])
            c.oval(xx+9,base-13,5,4,GLASS[1])
            c.box(xx+6,base-13,4,1,GLASS[4])
        for start in (x+3,dx+11):
            c.line([(start,base-34),(start+15,base-31),(start+31,base-34)],P.oak[0])
            for i,color in enumerate((CREAM,GLASS,P.cedar_berry)):
                xx=start+3+i*9
                c.box(xx,base-33+i%2,7,8,color[3])
                c.box(xx+1,base-34+i%2,1,3,P.oak[0])
                c.box(xx+1,base-27+i%2,6,1,color[1])
    elif key=='bath':
        c.pipe([(x+7,base-5),(x+7,base-32),(x+19,base-32)])
        c.chimney(680,base-73,27,smoke=False)
        for xx in (x+14,x+w-26):
            glazed(c,xx,base-23,12,12,True)
        c.box(dx-14,base-30,29,2,P.ash[0])
        for xx in (dx-12,dx-3,dx+6):
            c.box(xx,base-28,8,12,GLASS[1])
            c.box(xx,base-28,7,11,GLASS[2])
            c.box(xx+3,base-25,2,5,GLASS[4])
    else:
        ww = 28 if w>=128 else 18
        for i,xx in enumerate((x+(w//2-ww)//2-2, x+w-(w//2-ww)//2-ww+2)):
            glazed(c,xx,base-29,ww,17,i==index%2)
        if key=='mine_office':
            c.pipe([(x+6,base-4),(x+6,base-36),(x+20,base-36)])
            c.crate(x+w-20,base,15,12)
        elif key=='workshop':
            for xx in (x+5,x+w-15):
                c.oval(xx+5,base-7,7,7,IRON[0])
                c.oval(xx+5,base-7,4,4,IRON[3])
                c.oval(xx+5,base-7,2,2,IRON[1])
        else:
            for xx in (x+8,x+w-33):
                planter(c,xx,base-1,25)
        if key=='detective_home':
            c.poly([(dx-23,base-28),(dx-17,base-36),(dx+16,base-36),(dx+23,base-28)],JADE[1])
            c.box(dx-23,base-30,47,2,JADE[3])
            c.box(dx-24,base-28,49,2,GOLD[3])
        for xx in (dx-16,dx+16):
            lamp(c,xx,base-21)
    c.sign_art(painted_sign,key,x,base-50,w,name)


def utility(c,x,base,w):
    """Corrugated haul-road workshops and winch house."""
    c.roof_key='utility'
    c.roof_depth=36
    shop_wall(c,x,base,w,1,'brick','utility')
    dx=x+w//2
    frame(c,dx-17,base-34,35,34,IRON)
    for row in range(7):
        yy=base-31+row*4
        c.box(dx-15,yy,31,3,IRON[3])
        c.box(dx-15,yy,31,1,IRON[4])
    c.box(dx-4,base-6,8,2,IRON[1])
    for xx in range(dx-16,dx+15,7):
        c.box(xx,base-43,6,4,GLASS[1])
        c.box(xx,base-42,6,1,GLASS[3])
    if w>80:
        for xx in (x+12,x+w-30):
            glazed(c,xx,base-38,18,20,True)
        for xx in (dx-19,dx+19):
            lamp(c,xx,base-24)


def garden_floor(c, soil):
    """Clumps, broken edges, small cast shadows and groups of fallen leaves."""
    rng=random.Random(7382)
    width,_=c.im.size
    earth,lo,_,hi,accent=soil
    rim = P.snow[3] if c.snowy else P.sage[3] if c.clean else P.oat[2]
    leaf = {'spring':P.blossom,'summer':P.mustard,'autumn':P.autumn,
            'winter':P.snow}.get(c.theme,P.oak)
    for _ in range(4200):
        x,y=rng.randrange(width),rng.randrange(249,1930)
        w=rng.randrange(4,14)
        c.box(x,y,w,2,lo if c.snowy else P.oat[1] if not c.clean else P.sage[1] if c.theme!='summer' else P.oak[1])
        c.box(x+3,y-1,w-2,2,earth)
        if rng.random()<.44:
            c.box(x,y-1,3,1,rim)
            c.box(x-4,y+2,4,1,rim)
        if rng.random()<.6 and not c.snowy:
            c.line([(x,y-3),(x+2,y),(x+3,y-4)],lo)
            c.line([(x+4,y-1),(x+7,y-3)],hi)
        else:
            c.box(x+1,y-1,3,1,hi)
            c.box(x+4,y-2,2,1,accent)
    if c.snowy:
        return
    for _ in range(640):
        x,y=rng.randrange(width),rng.randrange(259,1912)
        for j in range(3):
            xx=x+rng.randrange(-7,7)
            yy=y+rng.randrange(-4,5)
            c.box(xx+1,yy+1,3,1,lo)
            c.box(xx,yy,3,1,leaf[2])
            c.box(xx+1,yy-1,2,1,leaf[3])


def paving(c, roads, margin, blocks):
    """Limestone slabs and curb lips following the exact walkable union."""
    width,height=roads.size
    rng=random.Random(5124)
    paving=Image.new('RGB',roads.size,P.liwei_stone[1] if c.clean else P.oat[0])
    draw=ImageDraw.Draw(paving)
    colors = ([P.wall_cream[1],P.liwei_stone[2],P.liwei_stone[2],P.tile[1],P.wall_cream[1]]
              if c.clean else [P.oat[1],P.pave[2],P.tile[0]])
    for yy in range(0,height,8):
        x=-rng.randrange(17)
        while x<width:
            length=rng.randrange(15,31)
            draw.rectangle((x,yy,x+length-2,yy+6),fill=rng.choice(colors))
            if rng.random()<.4:
                draw.line((x+1,yy,x+rng.randrange(6,length-2),yy),fill=P.oat[3] if c.clean else P.oat[2])
            if rng.random()<.17:
                draw.line((x+6,yy+5,x+9,yy+5),fill=P.liwei_stone[1] if c.clean else P.oat[0])
            x+=length
    c.im.paste(P.pave[1],(0,0,width,height),margin)
    c.im.paste(paving,(0,0),roads)
    for offset,shade in ((1,P.oat[4]),(-1,P.pave[1])):
        shifted=Image.new('L',roads.size)
        shifted.paste(roads,(0,offset))
        c.im.paste(shade,(0,0,width,height),ImageChops.subtract(roads,shifted))
    for _,_,bx,by,bw,floors,*_ in blocks:
        x,y,w=2*bx,2*by,2*bw
        c.poly([(x-3,y-8),(x+w-2,y-76),(x+w+8,y-65),(x+w+8,y+5),
                (x+w,y+9),(x+4,y+9)],P.snow[1] if c.snowy else P.oat[0])
        c.box(x-3,y-5,w+8,11,P.pave[1])
        c.box(x-1,y+1,w+3,3,P.oat[1])


def steps(c, x, top, width, bottom):
    """Inset stone stairs, from one street edge to the next.

    x and width describe the *walkable* path. The masonry cheeks sit
    outside it, ending flush with the curb rather than blocking the landings.
    """
    span=bottom-top
    edge=P.snow[2] if c.snowy else P.oat[3]
    lip=P.oat[3] if c.clean else P.oat[2]
    stone=P.oat[2] if c.clean else P.tile[0]
    riser=P.oat[1] if c.clean else P.pave[1]
    # Each flight lands on a full-width slab of the same stone as the road.
    # A pair of shallow flights gives longer passages a flat half-landing.
    stops=[(top,bottom)]
    if span>98:
        mid=(top+bottom)//2
        stops=[(top,mid-9),(mid+9,bottom)]
    c.box(x-2,top-1,width+4,span+2,stone)
    c.box(x,top-1,width,1,riser)
    c.box(x,bottom,width,1,riser)
    for start,end in stops:
        y0=start+4
        y1=end-5
        count=max(3,round((y1-y0)/9))
        for i in range(count):
            y=y0+i*(y1-y0)//count
            nxt=y0+(i+1)*(y1-y0)//count
            c.box(x,y,width,1,lip)
            c.box(x,nxt-3,width,3,riser)
            c.box(x,nxt-1,width,1,P.porcelain[0] if c.clean else P.steel[2])
            # Stagger the joints of the cut stone, with occasional wear.
            joint=x+width//2+(4 if i%2 else -4)
            c.box(joint,y+1,1,nxt-y-4,P.tile[0] if c.clean else P.pave[1])
            c.box(x+4+i*11%(width-12),y+1,4,1,lip)
            c.box(x,y,2,nxt-y,riser)
            c.box(x+width-1,y,1,nxt-y,riser)
        c.box(x,y1,width,1,lip)
        c.box(x+width//2-5,y1+1,1,4,riser)
        c.box(x+width//2+3,start,1,4,riser)
    if len(stops)>1:
        # Limestone blocks on the half-landing continue the paving bond.
        for i,yy in enumerate((mid-9,mid,mid+9)):
            c.box(x,yy,width,1,riser)
            if i<2:
                c.box(x+width//2+8*i-4,yy+1,1,8,riser)
                c.box(x+4+11*i,yy+1,9,1,lip)
    # Return walls on each side continue around the intermediate landing.
    for xx in (x-5,x+width):
        c.box(xx,top,5,span,P.oat[0])
        c.box(xx+1,top,3,span,P.oat[1])
        c.box(xx+1,top,2,span,edge)
        for yy in range(top+10,bottom-4,13):
            c.box(xx+1,yy,3,1,riser)
        for yy in [top,bottom]+([(top+bottom)//2] if len(stops)>1 else []):
            c.box(xx-1,yy-4,7,7,P.oat[0])
            c.box(xx,yy-2,5,4,P.oat[1])
            c.box(xx-1,yy-4,7,4,stone)
            c.box(xx-1,yy-4,7,1,edge)
            c.box(xx,yy-3,1,2,edge)


def high_street(c):
    """The stairheads and feet follow the exact street intersections."""
    # Narrow, non-walkable joints between adjacent buildings are shaded
    # foundation channels, not open grass or extra stairways.
    for x,y,w,h in ((292,854,14,124),(408,854,14,124),(524,854,12,124),
                    (569,854,11,124),(240,1007,16,127),(350,1007,10,127),
                    (393,1007,9,127),(692,1007,10,127),(240,1167,16,111)):
        c.box(x,y,w,h,P.snow[1] if c.snowy else P.oat[0])
        c.box(x+w-4,y,3,h,P.tile[0])
    for route in ((380,298,91,378),(98,416,35,620),(98,784,35,820),
                  (536,854,33,978),(360,1006,33,1134),(702,1006,37,1134),
                  (360,1166,33,1204),(360,1220,33,1278),
                  (98,1304,35,1434),(360,1304,33,1434),
                  (98,1464,35,1596),(360,1464,33,1640),(98,1664,35,1804)):
        steps(c,*route)
    # Inlaid compass set into the paving under the lookout. The central
    # passage between the existing bench footprints stays clear.
    x,y=419,269
    for a,b,tone in ((31,16,P.oat[0]),(30,15,CREAM[3]),(28,14,P.oat[1]),(26,13,P.oat[2])):
        c.oval(x,y,a,b,tone)
    for dx,dy in ((0,-13),(0,13),(-26,0),(26,0)):
        end=(x+dx,y+dy)
        c.poly([(x,y),end,(x+dy//3,y+dx//8)],CREAM[4])
        c.poly([(x,y),end,(x-dy//3,y-dx//8)],P.oat[0])
    c.oval(x,y,4,2,GOLD[1])
    c.box(x-1,y-1,3,1,GOLD[4])


def vista_seat(c,x,y):
    for xx in (x+2,x+29):
        c.box(xx,y-9,3,10,IRON[0])
        c.box(xx,y-9,1,9,IRON[3])
    for dy in (-13,-10,-6,-3):
        frame(c,x,y+dy,35,4,P.wood)
    for xx in (x+1,x+31):
        c.box(xx,y-7,3,4,IRON[0])
    if c.snowy:
        c.box(x,y-14,34,2,P.snow[3])


def telescope(c,x,y):
    c.oval(x,y,11,3,IRON[0])
    c.oval(x,y-1,9,2,IRON[3])
    frame(c,x-3,y-19,7,19,IRON)
    c.box(x-4,y-8,9,2,GOLD[3])
    c.oval(x,y-18,6,5,IRON[0])
    c.oval(x,y-18,4,3,GOLD[2])
    c.line([(x-9,y-18),(x+10,y-26)],IRON[0],8)
    c.line([(x-8,y-19),(x+9,y-26)],GLASS[3],5)
    c.line([(x-8,y-21),(x+9,y-28)],CREAM[4])
    c.box(x-12,y-20,5,5,IRON[0])
    c.oval(x+10,y-26,4,6,IRON[0])
    c.oval(x+11,y-26,2,4,GLASS[2])
    c.box(x+10,y-29,2,3,GLASS[4])


def headframe(c,x,y):
    """A steel mine winding tower, cable to the nearby hoist house."""
    for yy in (y-71,y-64):
        c.line([(x,yy),(x+82,y-38)],IRON[0])
    for side in (-1,1):
        a=x+side*27
        b=x+side*11
        c.line([(a,y),(b,y-67)],IRON[0],7)
        c.line([(a-1,y),(b-1,y-67)],IRON[3],3)
        c.box(a-6,y-5,13,6,P.pave[0])
        c.box(a-5,y-5,11,2,P.tile[2])
        for off in (5,24,44):
            c.line([(x-side*(25-off//5),y-off),(x+side*(22-off//5),y-off-18)],IRON[1],3)
            c.line([(x-side*(25-off//5),y-off-1),(x+side*(22-off//5),y-off-19)],IRON[3])
    for dy,w in ((63,43),(44,39),(23,50)):
        frame(c,x-w//2,y-dy,w,5,IRON)
    for xx in (x-17,x+17):
        c.box(xx,y-70,1,9,IRON[0])
    c.box(x-17,y-70,35,1,IRON[0])
    roundel(c,x,y-73,'gear')
    c.box(x-8,y-20,17,14,IRON[0])
    c.box(x-7,y-19,15,12,IRON[2])
    for xx in range(x-6,x+7,4):
        c.box(xx,y-17,2,6,GOLD[3])
    if c.snowy:
        c.box(x-24,y-24,50,2,P.snow[3])


def service_yards(c):
    # A low plinth and a covered stack of supplies below the three bays.
    tone = P.snow[2] if c.snowy else P.oat[1]
    c.box(400,1545,188,61,tone)
    for y in (1576,1589,1602):
        c.box(401,y,186,1,P.pave[1])
        c.box(401,y-1,186,1,P.tile[2])
    for xx in (432,494,556):
        for off in (-10,10):
            c.box(xx+off,1574,2,27,P.oat[0])
    for xx in (420,437,454,471):
        c.crate(xx,1642,16,12)
    for xx in (429,446):
        c.crate(xx,1630,16,12)
    for xx in (481,496):
        c.barrel(xx,1640)
    if c.snowy:
        c.box(429,1617,32,2,P.snow[3])
    c.box(404,1643,84,3,P.oak[0])


def shadow(c,x,y,wide):
    """A few connected shade clusters on the ground, never on the building layer."""
    if y<250 or y>1920:
        return
    w=min(23,wide//3)
    shade=P.snow[1] if c.snowy else P.sage[1] if c.clean else P.oat[0]
    c.oval(x+6,y+2,w,3,shade)
    c.oval(x+12,y+1,max(4,w//2),4,shade)
    c.oval(x,y,6,2,P.snow[0] if c.snowy else P.sage[0] if c.clean else P.oak[0])


def avenue(c):
    """Light curbstones, asphalt insets and rumble strips by the adit."""
    for side in (-1,1):
        x = 644 if side<0 else 707
        c.box(x,1451,3,387,P.slate[0])
        c.box(x+1,1451,1,387,P.pave[2])
        for y in range(1453,1835,11):
            c.box(x+side*2,y,3,9,P.snow[2] if c.snowy else P.pave[2])
        c.box(x-5*side,1460,1,361,P.pave[2])
        for yy in range(1460,1820,67):
            c.box(x-9*side,yy,1,12,P.slate[2])
            c.box(x-10*side,yy+6,1,12,P.slate[2])
        y = 1838 if side<0 else 1882
        for l,r in ((0,644),(711,994)) if side<0 else ((0,994),):
            c.box(l,y,r-l,2,P.slate[0])
            c.box(l,y-3*side,r-l,1,P.pave[2])
            for xx in range(l,r-8,13):
                c.box(xx,y+side*2,10,2,P.snow[2] if c.snowy else P.pave[2])
    for x in (650,688):
        for y in (1478,1483,1488):
            c.box(x,y,17,2,P.oat[3])
    # Inset grates, kept away from the pedestrian crossings.
    for x in (64,179,278,445,536,783,917):
        frame(c,x,1880,15,5,IRON)
        for dx in range(3,13,3):
            c.box(x+dx,1882,1,2,P.slate[0])
    for x in (170,324,495,920):
        c.oval(x,1852,7,4,P.slate[0])
        c.oval(x,1852,6,3,P.slate[2])
        c.box(x-3,1850,7,1,P.slate[3])
        c.box(x-3,1853,7,1,P.slate[1])


def pocket_beds(c,x,y,w):
    """The planted strip between the pavement and the runway fence."""
    colors = (P.leaf,P.sage,P.cedar_larch) if c.clean else (P.sage,P.oak,P.oat)
    c.box(x+2,y-8,w,12,P.snow[1] if c.snowy else P.sage[1])
    for i,xx in enumerate(range(x+4,x+w-6,9)):
        high = 8+(i*7+x)%5
        if c.snowy:
            c.oval(xx,y-high,7,5,P.snow[2])
            c.oval(xx-1,y-high-2,6,3,P.snow[3])
            continue
        ramp=colors[(i//3+x)%len(colors)]
        c.oval(xx,y-high+2,8,6,ramp[1])
        c.oval(xx-1,y-high,7,5,ramp[2])
        c.oval(xx-3,y-high-2,4,2,ramp[3])
        if c.clean:
            flower={'spring':P.blossom,'summer':P.mustard}.get(c.theme,P.autumn)
            for dx in (-2,3):
                c.box(xx+dx,y-high-2+dx%3,3,3,flower[2])
                c.box(xx+dx,y-high-2+dx%3,2,2,flower[4])
    frame(c,x,y-6,w,8,P.oat)
    for xx in range(x+10,x+w-6,12):
        c.box(xx,y-4,1,5,P.oat[1])
    if c.snowy:
        c.box(x,y-7,w,2,P.snow[3])


def runway_props(c):
    # Pairs of waiting benches flank the opening in the fence.
    for xx,ww in ((160,92),(326,76),(512,65),(630,58)):
        c.facade(808,pocket_beds,xx,808,ww)
    for xx in (272,590):
        c.facade(809,vista_seat,xx,809)
    # Arrivals sign with a tiny cut-out plane. The gate is centered at 470.
    def marker(c):
        for xx in (441,492):
            c.box(xx,785,3,27,IRON[0])
            c.box(xx,786,1,25,IRON[3])
            c.box(xx-2,809,7,3,P.pave[0])
        frame(c,435,788,65,18,GLASS)
        c.box(437,790,61,14,GLASS[0])
        c.poly([(440,797),(447,796),(445,792),(447,792),(451,796),(456,796),
                (458,797),(456,798),(451,798),(447,802),(445,802),(447,798),
                (440,798)],CREAM[4])
        for xx in (464,469):
            c.box(xx,794,3,5,GOLD[4])
        c.box(483,793,2,10,CREAM[4])
        c.line([(479,797),(484,792),(488,797)],CREAM[4],2)
        if c.snowy:
            c.box(435,787,65,2,P.snow[3])
    c.facade(812,marker)


def garden(c):
    """A picket fence, beds and a miniature propagation house by the nursery."""
    for xx in range(477,581,8):
        c.box(xx,1182,6,18,P.wood[1])
        c.box(xx,1182,4,15,P.wood[3])
        c.box(xx+1,1180,3,3,CREAM[2])
    for yy in (1186,1195):
        c.box(478,yy,104,2,P.ash[0])
        c.box(478,yy-1,104,1,CREAM[2])
    for xx in (480,518,552):
        planter(c,xx,1202,30)
    # Roof lights under glass, with leaves behind the actual panes.
    frame(c,501,1172,46,24,JADE)
    for xx in range(504,545,10):
        c.box(xx,1175,8,17,GLASS[1])
        c.box(xx,1176,8,5,GLASS[2])
        c.line([(xx+1,1180),(xx+4,1177)],GLASS[4])
        c.box(xx+2,1188,5,4,COPPER[2])
        c.box(xx+3,1184,2,5,P.leaf[3])
        c.box(xx+1,1183,4,2,P.leaf[4])
        c.box(xx+5,1185,3,2,JADE[3])
    c.poly([(497,1174),(505,1164),(544,1164),(551,1174)],JADE[0])
    c.poly([(500,1172),(506,1165),(543,1165),(549,1172)],GLASS[3])
    for xx in range(507,546,9):
        c.line([(xx,1165),(xx-3,1172)],GLASS[0])
    c.box(497,1173,55,2,P.snow[3] if c.snowy else JADE[4])


def bazaar(c):
    """Summer fabric, russet lamps and chestnut crates behind the original stalls."""
    for x in (404,579):
        c.box(x,1340,3,60,P.ash[0])
        c.box(x,1341,1,55,P.wood[3])
        c.box(x-2,1338,7,4,P.wood[1])
        c.box(x-2,1338,7,1,CREAM[3])
    for t in range(176):
        xx=404+t
        yy=1343+round(t*(175-t)/590)
        c.box(xx,yy,1,1,P.ash[0])
        if t%13==10:
            c.box(xx,yy+1,1,3,P.oak[0])
            if t%26==10:
                c.oval(xx,yy+6,3,4,GOLD[0])
                c.oval(xx,yy+6,2,3,GOLD[3])
                c.box(xx-1,yy+5,2,2,CREAM[4])
            else:
                c.poly([(xx-3,yy+1),(xx+3,yy+1),(xx,yy+6)],P.cedar_berry[2])
    for xx in (410,427,462,480):
        c.crate(xx,1390,16,12)
    for xx in (435,486):
        c.barrel(xx,1382)
    frame(c,382,1360,45,17,P.wood)
    c.box(384,1362,41,13,P.oak[0])
    c.text(389,1361,'街角集市',8,CREAM[4])
    if c.snowy:
        c.box(382,1359,45,2,P.snow[3])


def notice(c):
    for x in (583,614):
        c.box(x,1138,3,9,P.ash[0])
        c.box(x,1138,1,8,P.wood[3])
    frame(c,580,1120,40,20,P.wood)
    for j in range(3):
        x,y=584+11*j,1123+j%2
        c.box(x+1,y+1,9,12,P.oak[0])
        c.box(x,y,9,12,(P.oat[4],CREAM[3],P.linen[3])[j])
        c.box(x+3,y,2,2,P.cedar_berry[2])
        for k in (4,6,8):
            c.box(x+1,y+k,6-j%2-k//8,1,P.oat[1])
    frame(c,577,1117,46,6,JADE)
    if c.snowy:
        c.box(578,1116,44,2,P.snow[3])


def portal_trim(c,x,y):
    """Bolted timber, deep gallery lamps, warning stripes and a winter lintel."""
    for side in (-1,1):
        for dx,dy in ((21,31),(13,27),(8,24)):
            xx=x+dx*side
            c.box(xx-2,y-dy-2,4,5,P.oak[0])
            c.box(xx-1,y-dy-1,2,2,GOLD[3])
        xx=x+side*32
        for dy in (17,35,46):
            frame(c,xx-5,y-dy,11,5,IRON)
            c.box(xx-3,y-dy+2,1,1,IRON[4])
            c.box(xx+3,y-dy+2,1,1,IRON[4])
        for dy in range(6,15,4):
            c.line([(xx-3,y-dy),(xx+2,y-dy-2)],GOLD[3],2)
        lamp(c,x+side*27,y-35)
    for xx in (x-66,x+49):
        c.box(xx,y-9,16,7,P.ash[0])
        for offset in range(0,14,5):
            c.line([(xx+offset,y-4),(xx+offset+3,y-8)],GOLD[3],2)
    if c.snowy:
        c.box(x-33,y-74,67,3,P.snow[3])


def quay_post(c,x,y,life_ring):
    c.oval(x+2,y+1,7,2,P.ash[0])
    c.box(x-3,y-19,7,20,P.ash[0])
    c.box(x-2,y-19,3,19,P.wood[3])
    c.box(x-2,y-7,5,3,CREAM[2])
    c.box(x-3,y-6,6,1,P.oak[4])
    if life_ring:
        c.oval(x,y-13,9,9,P.ash[0])
        c.oval(x,y-13,8,8,P.cedar_berry[3])
        for xx,yy in ((-2,-8),(-2,4),(-8,-2),(4,-2)):
            c.box(x+xx,y-13+yy,5,5,CREAM[4])
        c.oval(x,y-13,4,4,P.oak[0])
        c.box(x-2,y-16,3,7,P.wood[2])
    else:
        lamp(c,x,y-21)
    if c.snowy:
        c.box(x-4,y-25,8,2,P.snow[3])


def quayside(c):
    for x in (195,265,453,603):
        c.facade(1960,quay_post,x,1960,x in (265,603))
    for x,x1 in ((195,265),(453,603)):
        for xx in range(x,x1):
            y=1951+round((xx-x)*(x1-xx)/310)
            c.box(xx,y,1,1,P.ash[0])
            c.box(xx,y-1,1,1,CREAM[2])
    # Distinct broken wake lines along the piles and by the moored hull.
    bright = P.snow[3] if c.snowy else P.teal[4] if c.stage>=2 else P.oat[2]
    for x,y in ((172,2011),(302,2009),(537,2012),(508,2062),(617,2097),
                (662,2122),(704,2128),(766,2124),(809,2110),(840,2085)):
        c.box(x-11,y,21,1,bright)
        c.box(x+7,y-2,13,1,bright)
        c.box(x-17,y+3,8,1,bright)
