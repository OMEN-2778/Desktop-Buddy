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
    for x,y in [(0,43),(103,54),(162,52),(269,33),(319,43)]:
        for offset,h,col in [(2,3,'#465875' if night else '#d4e6ed'),(0,0,'#627598' if night else white)]:
            for i in range(6):
                w=(5,9,12,8,6,3)[i]
                o(x+offset+8*i,y+h-w//2,w,w,col)
            r(x-16,y+h,75,2,col)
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
        g.im.alpha_composite(Image.new('RGBA',(342,152),(28,37,64,55)))
        for x in (8,87,201,218):
            r(x-1,27 if x<100 else 19,2,1,lemon)
        for x in range(1,103,15):
            r(x+2,61,5,2,lemon)
        for x in (58,71):
            r(x+1,85,10,4,lemon)
        for x in (7,90,171,314):
            r(x,118,4,1,'#ffe5a2')
        p([(54,113),(77,113),(57,124),(31,124)],'#e8b994')
    return g.sprite()


# Shadow, base, sunlit edge. Names are stable save keys.
PAINTS = {
    '海蓝':('#2545ae','#167dff','#66ceff'), '薄荷':('#026584','#00bfa7','#67ffdc'),
    '樱粉':('#b32e73','#ff678e','#ffb8cf'), '柑橘':('#cf4725','#ff8635','#ffda6b'),
    '香芋':('#6234b8','#9665ff','#d3b6ff'), '石墨':('#152345','#395278','#82ace1'),
}


def ship(small, paint):
    shadow, color, light = PAINTS[paint]
    g = Tile(46,52 if small else 98)
    r, o, p, l = g.box, g.oval, g.poly, g.line
    if small:
        # Swept fins with rounded tips, ceramic fairing and recessed engines.
        for x,d in ((2,1),(43,-1)):
            def wing(points, fill):
                p([(x+d*a,y) for a,y in points],fill)
            wing([(9,23),(1,32),(-1,42),(-1,47),(3,47),(13,41),(15,30)],ink)
            wing([(9,25),(2,33),(0,42),(0,46),(3,46),(13,40)],shadow)
            wing([(9,27),(2,33),(0,43),(8,38)],color)
            wing([(9,27),(2,33),(1,38),(4,33)],light)
            wing([(2,39),(2,41),(6,38),(6,36)],white)
        g.casing(13,40,20,10,ink)
        r(16,46,14,3,dark)
        r(18,46,3,3,mid)
        g.casing(13,48,20,4,dark)
        r(15,49,16,1,cyan)
        r(19,49,7,1,white)
        # Curved hull contours, one logical pixel per step.
        for y,w in enumerate([2,4,5,6,7,8,9,10,11,12,13,13,14,14,15,15,16,16,17,17]+[18]*13+[17,17,17,16,16,15,15,14,13,12,11,10,9,8]):
            r(23-w,y,2*w,1,ink)
            if y==0 or y==46:continue
            rim, face, glint = (shadow,color,light) if y<10 or y>=41 else (mid,white,pale)
            r(24-w,y,2*w-2,1,rim)
            r(24-w,y,max(1,2*w-5),1,glint)
            if w>5:r(26-w,y,2*w-9,1,face)
        r(19,4,2,4,white)
        r(21,3,2,2,white)
        for x in (8,34):
            r(x,22,4,10,dark)
            r(x+1,23,2,7,cyan)
        r(19,42,8,2,shadow)
        for x in (20,23,26):r(x,42,1,1,cyan)
    else:
        for cx in (6,39):
            for w,y,c in [(6,43,ink),(5,46,mid),(4,49,white)]:
                p([(cx-w,59),(cx,y),(cx+w,59),(cx+w,91),(cx-w,91)],c)
            for y in (59,84):
                r(cx-5,y,11,5,shadow)
                r(cx-5,y,8,4,color)
                r(cx-4,y,2,4,light)
            for y in range(67,74,3):r(cx-2,y,5,2,mid)
            g.casing(cx-5,90,11,8,dark)
            r(cx-3,92,6,2,cyan)
        g.casing(15,89,16,9,dark)
        r(17,94,12,2,cyan)
        for y in range(92):
            w=min(12,2+round(y**.8)) if y<84 else 12-(y-84)//2
            r(23-w,y,2*w,1,ink)
            if y==0 or y==91:continue
            rim, face, glint = (shadow,color,light) if y<13 or y in range(38,42) or y>=79 else (mid,white,pale)
            r(24-w,y,2*w-2,1,rim)
            r(24-w,y,max(1,2*w-4),1,glint)
            if w>4:r(26-w,y,2*w-8,1,face)
        r(19,5,2,5,white)
        for y in (16,36,62,77):r(13,y,19,1,mid)
        o(22,52,6,6,color)
        o(21,51,4,4,light)
        l([(14,57),(30,47)],shadow)
        l([(14,56),(30,46)],white)
        for x in (15,28):
            for y in range(67,75,3):r(x,y,3,2,dark)
        r(14,83,17,2,shadow)
        r(15,84,13,1,cyan)
    for i,c in enumerate([ink,shadow,color,light,'#11336b']):
        w=(15 if small else 9)-i
        for x in (22,23):o(x,25 if small else 26,w,w,c)
    if small:
        for x in (10,34):
            r(x,18,2,2,white)
            r(x,31,2,2,white)
    else:
        o(22,26,4,4,'#419afa')
        r(20,23,3,2,white)
        r(19,25,2,2,cyan)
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
    a = {'day':backdrop(False),'night':backdrop(True)}
    for key in PAINTS:
        a['rocket'+key]=ship(False,key)
        a['pod'+key]=ship(True,key)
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
    # Six-wheel supply cart drives along the apron behind the launch crew.
    g=Tile(30,18)
    g.casing(0,7,29,8,mid)
    g.casing(16,1,10,11,white)
    g.box(18,3,7,5,dark)
    g.box(21,4,4,3,'#74bcc6')
    g.box(2,9,13,3,mango)
    g.casing(2,3,6,5,pale)
    g.casing(8,2,6,6,red)
    g.box(9,3,4,1,lemon)
    g.box(27,9,2,2,lemon)
    for x in (5,12,23):
        g.oval(x,14,3,3,ink)
        g.oval(x,14,1,1,pale)
    a['cart']=g.sprite()
    return a


if __name__=='__main__':
    import sys
    a=build()
    out=Sprite(342,306,ink)
    for i,k in enumerate(('day','night')):
        s=a[k].copy()
        s.blit(a['cloud'],80,16).blit(a['dish'],21,14).blit(a['rocket海蓝'],223,7)
        out.blit(s,0,i*154)
    out.save(sys.argv[1],4)
