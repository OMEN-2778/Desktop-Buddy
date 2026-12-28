"""Launch range by the bay. Pixel layers for the game and independent review."""
import math
import random
from PIL import Image, ImageDraw
from pixelkit import Sprite

ink, dark, mid, pale, white = '#203f72', '#3765a1', '#79a8dd', '#c4e5ff', '#fbffff'
red, mango, lemon, cyan = '#fc4967', '#ff8746', '#ffe371', '#57f9f0'


class Tile:
    def __init__(self, w, h):
        self.im = Image.new('RGBA', (w, h))
        d = ImageDraw.Draw(self.im)
        self.box = lambda x, y, w, h, c: d.rectangle((x,y,x+w-1,y+h-1), c)
        self.line = lambda p, c: d.line(p, fill=c)
        self.oval = lambda x,y,w,h,c: d.ellipse((x-w,y-h,x+w,y+h), c)
        self.poly = lambda p, c: d.polygon(p, fill=c)

    def sprite(self):
        import numpy as np
        return Sprite(*self.im.size, px=np.array(self.im))

    def casing(self, x, y, w, h, fill, edge=ink):
        r = self.box
        r(x+1,y,w-2,h,edge)
        r(x,y+1,w,h-2,edge)
        r(x+1,y+1,w-2,h-2,fill)


# Keep the coast quieter than the chosen rocket livery.
COAST = ('#394b62', '#5a738c', '#96afc3', '#d2e1e9', '#f8f8f5',
         '#d9736e', '#eba374', '#ffe09b', '#91d9d5')


def backdrop(night):
    ink, dark, mid, pale, white, red, mango, lemon, cyan = COAST
    rnd = random.Random(47)
    g = Tile(342, 152)
    r, l, o, p = g.box, g.line, g.oval, g.poly
    # Misty bay. Leave a clean band of sky around the gantry.
    a,b = ((24,34,58),(99,117,159)) if night else ((125,181,218),(232,242,243))
    for y in range(81):
        r(0,y,342,1,tuple(round(u+(v-u)*y/80) for u,v in zip(a,b)))
    if night:
        for _ in range(108):
            x,y=rnd.randrange(342),rnd.randrange(65)
            r(x,y,1,1,rnd.choice([white,pale,mid]))
            if x%11==0:
                r(x-1,y,3,1,pale)
                r(x,y-1,1,3,white)
        for w,c in [(13,'#697b9d'),(10,'#c8d9e7'),(9,white)]:o(150,24,w,w,c)
        o(146,20,8,8,'#2e3d5d')
    else:
        for w,c in [(16,'#bfdeed'),(13,'#dae9ec'),(11,white),(9,'#fff1c5')]:o(150,24,w,w,c)
    # Separate sky for moving park clouds behind the gantry and aerials.
    sky=g.sprite()
    g=Tile(342,152)
    r,l,o,p=g.box,g.line,g.oval,g.poly
    for base,lo,hi in [(76,'#455978' if night else '#accad9','#6e7e9d' if night else '#d2e4ec'),
                        (81,'#344961' if night else '#83abb7','#546885' if night else '#aaccc9')]:
        for x in range(-15,380,33):
            y=base-rnd.randint(5,16)
            p([(x-41,base),(x-16,y+9),(x-12,y+9),(x,y),(x+38,base)],lo)
            p([(x-16,y+10),(x,y),(x+7,y+4),(x,y+3),(x-6,y+8)],hi)
    r(0,78,342,28,'#304961' if night else '#77afbe')
    for _ in range(160):
        x,y=rnd.randrange(342),rnd.randrange(78,95)
        r(x,y,rnd.randrange(1,10),1,white if abs(x-150)<rnd.randrange(22) else ('#55738f' if night else '#b3d7da'))
    for x in range(0,342,4):
        if 109<x<175: continue
        h=rnd.randrange(2,9)
        o(x,91,5,h,'#2d4259' if night else '#56948c')
        o(x-1,91-h,2,1,'#496680' if night else '#99c8ac')
    for y,c in [(91,dark),(93,white),(96,mid),(98,pale),(116,mid),(117,'#e6ebee'),(139,white),(141,'#aabecf')]:
        r(0,y,342,152-y,c)
    for x in range(-30,400,43):
        l([(x,99),(x-102,151)],'#baccd7')
        l([(x,100),(x-102,152)],white)
    for x in range(-32,390,28):
        r(x,144,19,2,white)
        r(x,146,19,1,mid)
        r(x,93,4,2,cyan)
    if night:
        g.im.alpha_composite(Image.new('RGBA',(342,61),(27,40,64,114)),(0,91))
    # Apron, pad, blast shield and twin rails
    for x,y,w,h,c in [(238,112,86,12,dark),(238,111,86,11,white),(238,111,82,10,mid),
                       (244,108,61,10,ink),(244,105,61,10,dark),(244,104,60,9,pale),
                       (244,104,52,8,red),(244,104,46,7,white),(244,104,42,6,dark)]:
        o(x,y,w,h,c)
    for x in (239,249):
        p([(x,114),(x+4,114),(x-42,137),(x-46,137)],dark)
        l([(x,114),(x-46,137)],white)
    for x in range(198,291,8):
        r(x,114,4,2,lemon)
    for x in (2,110,316):
        for xx in range(x,x+24,6):
            r(xx,88,1,10,ink)
            r(xx,89,1,4,pale)
        r(x,89,20,1,white)
        r(x,91,20,1,dark)
    # Face-on control room. All floor edges are horizontal.
    r(0,109,112,7,mid)
    r(0,110,110,4,'#b7cada')
    for x in (8,87):
        r(x,26,1,20,dark)
        r(x-1,27,3,2,red)
        g.casing(x-3,37,7,10,mid,ink)
        r(x-2,38,3,7,white)
    g.casing(-4,46,111,65,pale,dark)
    r(0,47,105,60,white)
    for y in (45,67):
        g.casing(-3,y,113,7,pale,dark)
        r(0,y+1,108,3,white)
        r(0,y+4,108,2,'#6b98b6')
        for x in (4,95):r(x,y+1,8,2,cyan if night else pale)
    r(0,52,105,15,ink)
    for x in range(1,103,15):
        r(x,53,13,13,'#30465f' if night else '#5685a6')
        r(x,53,13,3,'#283b55' if night else '#496889')
        p([(x,65),(x,62),(x+10,53),(x+12,53),(x+12,56),(x+3,65)],'#516c8a' if night else '#93bdd1')
        r(x+1,60,7,5,ink)
        r(x+2,61,5,2,lemon if night else cyan)
        r(x+9,64,3,1,mango)
    r(0,74,105,2,pale)
    r(0,104,105,4,'#82a2bc')
    for x in (1,48,92,102):
        r(x,76,2,28,pale)
        for y in (77,101):r(x,y,1,1,mid)
    for y in range(82,99,3): r(95,y,5,1,mid)
    g.casing(55,79,32,31,dark,ink)
    r(57,80,28,2,cyan)
    for x in (58,71):
        r(x,84,12,24,ink)
        r(x+1,85,10,22,'#6395af' if not night else '#d99972')
        r(x+1,85,10,4,'#aad6df' if not night else lemon)
        l([(x+2,98),(x+9,91)],pale)
        r(x+5,99,5,1,white)
    for i in range(3):
        r(52-i*2,108+i*2,38+i*4,2,dark)
        r(52-i*2,108+i*2,38+i*4,1,white)
    g.casing(7,78,39,25,dark,ink)
    r(9,80,35,21,'#263e56')
    for x in range(12,43,5): r(x,81,1,18,'#395674')
    for y in range(82,100,4): r(11,y,31,1,'#395674')
    for i in range(28):r(13+i,int(97-12*math.sin(i*.084)),1,1,cyan)
    o(19,94,4,4,'#749fcc')
    r(18,93,4,2,cyan)
    r(35,85,3,3,lemon)
    # Low garden boxes below the sign.
    for x in (0,91):
        for u in range(x+2,x+22,4):
            o(u,108,4,4,'#54877b')
            o(u,106,3,2,'#8abd98')
            r(u,105,2,1,lemon)
        g.casing(x,109,24,6,pale,dark)
        r(x+1,110,22,2,white)
    # Lattice gantry and elevator
    for i in range(7):
        y=27+i*11
        for x in (201,219):
            r(x,y,3,11,ink)
            r(x+1,y,1,10,white if i%2 else mango)
        l([(201,y),(220,y+11)],dark)
        l([(201,y+1),(220,y+12)],white)
        l([(220,y),(201,y+11)],mid)
        r(201,y,20,2,dark)
        r(201,y,20,1,pale)
    g.casing(206,25,10,77,dark,ink)
    r(207,27,2,73,mid)
    for y in range(29,97,4): r(211,y,3,1,pale)
    for y in (22,43,66,83,98):
        g.casing(197,y,29,6,red,ink)
        r(198,y+1,27,2,mango)
        r(200,y+1,8,2,white)
        r(215,y+1,8,2,white)
    for x,y in [(201,10),(218,14)]:
        r(x,y,1,12,ink)
        r(x-1,y,3,2,mango)
        r(x-1,18,3,4,dark)
    g.casing(191,99,37,7,mid,ink)
    r(192,100,35,2,white)
    for x in range(193,225,5): l([(x,104),(x+2,102)],ink)
    # Fuel tanks
    for x,y in [(294,67),(319,58)]:
        o(x+10,101,15,3,dark)
        for i,c in enumerate([ink,mid,pale,white]):
            w=10-i
            o(x,y,w,w,c)
            r(x-w,y,2*w+1,99-y-i,c)
        r(x-6,y+4,7,29,pale)
        r(x-9,y+5,19,6,'#688eae')
        r(x-8,y+5,8,5,cyan)
        r(x-7,y-4,2,5,white)
        r(x-3,y-7,4,2,white)
        for yy in (y+17,94):
            r(x-10,yy,21,2,dark)
            r(x-9,yy,15,1,pale)
        l([(x,y-10),(x,y-15),(x+13,y-15),(x+13,98)],ink)
        l([(x+1,y-11),(x+1,y-14),(x+12,y-14),(x+12,94)],pale)
    for x in (26,122,168,313):
        o(x,117,6,1,mid)
        p([(x-4,117),(x,105),(x+4,117)],red)
        r(x-1,109,3,5,mango)
        r(x-2,112,5,2,white)
        r(x-4,116,9,2,ink)
    # Reflectors on the two pad rails and runway threshold.
    for i in range(5):
        r(242-i*8,116+i*4,4,1,lemon)
        r(241-i*8,117+i*4,4,1,ink)
    for x in (0,133,278,287):
        for i in range(4):
            r(x+i*4,137-i*2,3,1,white)
    for x in range(293,338,6):
        r(x,98,3,5,dark)
        r(x,98,2,1,lemon)
    if night:
        # Small warm pools, no black wash on the tower, lights or the spacecraft.
        tint=Image.new('RGBA',g.im.size,(28,37,64,55))
        alpha=g.im.getchannel('A')
        g.im.alpha_composite(tint)
        g.im.putalpha(alpha)
        for x in (8,87,201,218):
            r(x-1,27 if x<100 else 19,2,1,lemon)
        for x in range(1,103,15):
            r(x+2,61,5,2,lemon)
        for x in (58,71):
            r(x+1,85,10,4,lemon)
        for x in (7,90,171,314):
            r(x,118,4,1,'#ffe5a2')
        p([(54,113),(77,113),(57,124),(31,124)],'#e8b994')
    return sky,g.sprite()


# Shadow, base, sunlit edge. Names are stable save keys.
PAINTS = {
    '海蓝':('#2545ae','#167dff','#66ceff'), '薄荷':('#026584','#00bfa7','#67ffdc'),
    '樱粉':('#b32e73','#ff678e','#ffb8cf'), '柑橘':('#cf4725','#ff8635','#ffda6b'),
    '香芋':('#6234b8','#9665ff','#d3b6ff'), '石墨':('#152345','#395278','#82ace1'),
}


def ship(paint, saucer=False):
    # All craft share a 64px box and a centred pilot. Light from upper left.
    shadow, color, light = PAINTS[paint]
    g=Tile(64,64)
    r,o=g.box,g.oval
    edge='#263656'
    steel='#819cbe'
    if saucer:
        # Hemispherical dome with a thin elliptical skirt, three pendant lamps.
        for x,y in [(12,41),(32,45),(52,41)]:
            o(x,y,5,5,edge);o(x,y,3,3,shadow)
        for w,h,c in [(30,9,edge),(28,7,shadow),(28,5,color),(27,4,light)]:
            o(32,36,w,h,c)
        for w,c in [(18,edge),(16,color),(15,light),(14,'#305688'),(13,'#529dc9')]:
            o(32,30,w,w,c)
        for x in range(3,62):
            d=(x-32)/29
            y=round(37-4*d*d)
            bottom=round(36+7*math.sqrt(max(0,1-d*d)))
            r(x,y,1,1,edge)
            if bottom>y+1:
                r(x,y+1,1,bottom-y-1,white if x<47 else pale)
                r(x,bottom,1,1,color)
        r(21,23,2,5,white);r(23,21,3,2,white)
    else:
        # Rounded side pods. The hull masks their inner halves.
        for d in (-1,1):
            for y,outer,inner in [
                (31,16,10),(32,18,10),(33,19,10),(34,20,10),(35,21,10),
                (36,22,10),(37,22,10),(38,23,10),(39,23,10),(40,24,10),
                (41,24,10),(42,24,10),(43,25,10),(44,25,10),(45,25,10),
                (46,25,10),(47,25,10),(48,25,11),(49,25,12),(50,25,13),
                (51,24,14),(52,24,15),(53,23,16),(54,22,17),(55,21,18)
            ]:
                def band(a,b,c):
                    if a<=b:r(32+(a if d>0 else -b),y,b-a+1,1,c)
                band(inner,outer,edge)
                if 33<=y<=53:band(inner+2,outer-2,shadow)
                if 34<=y<=51:band(inner+4,outer-3,color)
                if 34<=y<=42:band(outer-4,outer-3,light)
        g.casing(21,49,23,10,steel,edge)
        g.casing(20,55,25,6,shadow,edge)
        r(22,58,21,1,cyan);r(26,58,8,1,white)
        for y in range(3,55):
            w=min(17,round(math.sqrt(12+(y-3)*15)),12+(54-y)//2)
            r(32-w,y,2*w+1,1,edge)
            if y in (3,54):continue
            a,b,c=(shadow,color,light) if y<16 or y>=49 else (steel,white,pale)
            r(33-w,y,2*w-1,1,a)
            if w>3:r(33-w,y,2*w-4,1,c)
            if w>6:r(36-w,y,2*w-10,1,b)
        r(28,10,2,4,white);r(30,8,2,2,white)
        for w,c in [(15,edge),(13,color),(12,light),(11,'#305688')]:
            o(32,32,w,w,c)
        r(23,25,2,4,white);r(25,23,4,2,white)
    return g.sprite()


def terminal_sign():
    g=Tile(66,26)
    g.casing(0,0,66,26,'#153952')
    g.box(3,2,60,1,'#39868a')
    g.box(3,23,60,1,'#32787e')
    for x in (3,61):
        for y in (5,18):g.box(x,y,2,2,lemon)
    for x in (25,33,41,49):
        g.poly([(x,9),(x+4,12),(x,15),(x,13),(x+2,12),(x,11)],cyan)
    g.poly([(10,17),(10,10),(15,4),(20,10),(20,17),(15,15)],white)
    g.oval(15,11,2,2,'#3985ae')
    g.box(13,17,5,2,mango)
    g.box(14,19,3,2,lemon)
    return g.sprite()


def build():
    a={}
    for kind in ('day','night'):
        a[kind+'Sky'],a[kind]=backdrop(kind=='night')
    for key in PAINTS:
        a['pod'+key]=ship(key)
        a['ufo'+key]=ship(key,True)
    ink, dark, mid, pale, white, red, mango, lemon, cyan = COAST
    g=Tile(46,33)
    g.poly([(13,31),(21,15),(32,31)],ink)
    g.poly([(16,30),(21,20),(28,30)],mid)
    for x,c in [(0,ink),(1,dark),(3,pale)]:
        g.poly([(4+x,23),(10+x,26),(22,27-x),(33-x,22-x),(38-x,10),(37-x,2+x)],c)
    g.line([(5,22),(36,2)],white)
    g.line([(20,17),(13,6),(29,9)],ink)
    g.line([(13,7),(20,11)],white)
    g.oval(13,6,2,2,red)
    g.box(12,5,2,2,lemon)
    g.casing(9,29,26,4,mid)
    a['dish']=g.sprite()
    a['sign']=terminal_sign()
    g=Tile(57,15)
    for x,y,w,h in [(15,9,9,4),(25,7,8,7),(34,10,9,4),(40,11,8,2)]:
        g.oval(x,y,w,h,white)
    g.box(0,12,57,1,white)
    g.box(8,13,30,2,'#d6e5eb')
    a['cloud']=g.sprite()
    return a


if __name__=='__main__':
    import sys
    a=build()
    out=Sprite(342,306,ink)
    for i,k in enumerate(('day','night')):
        s=a[k+'Sky'].copy()
        s.blit(a['cloud'],80,16).blit(a[k],0,0).blit(a['dish'],21,14).blit(a['pod海蓝'],213,42)
        out.blit(s,0,i*154)
    out.save(sys.argv[1],4)
