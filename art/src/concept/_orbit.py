"""Launch range by the bay. Pixel layers for the game and independent review."""
import math
import random
from PIL import Image, ImageDraw
from pixelkit import Sprite

ink, dark, mid, pale, white = '#313555', '#4d6080', '#859bb2', '#c6d5da', '#fff5db'
red, mango, lemon, cyan = '#a94441', '#f67a42', '#ffcd61', '#75efdb'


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


def backdrop(night):
    rnd = random.Random(47)
    g = Tile(342, 152)
    r, l, o, p = g.box, g.line, g.oval, g.poly
    if night:
        sky = ('#201e48','#32336a','#414980','#5c6192','#766d99','#a37e9e','#f3a57b')
    else:
        sky = ('#659ad1','#74aedd','#90c5e8','#a5d7ec','#bfe3f1','#ffefda','#ffddab')
    for i,c in enumerate(sky):
        r(0,i*12,342,14,c)
    if night:
        for _ in range(90):
            r(rnd.randrange(342),rnd.randrange(63),1,1,rnd.choice([white,pale,mid]))
    x,y = 152,22
    for a,c in [(12,'#666595' if night else '#bce4ee'), (10,'#9291ad' if night else '#fffadd'), (8,white if night else '#ffebae')]:
        o(x,y,a,a,c)
    if night:
        o(x-3,y-3,8,8,sky[2])
    for base,lo,hi,rim in [(67,'#565482' if night else '#8db2cf','#736791' if night else '#abcce1','#df99a0' if night else '#ffedd5'),
                           (78,'#3a4469' if night else '#607fa2','#495982' if night else '#789eb2','#996985' if night else '#b6ced7')]:
        for x in range(-15,380,33):
            y = base-rnd.randint(6,23)
            p([(x-41,base),(x-16,y+9),(x-12,y+9),(x,y),(x+38,base)],lo)
            p([(x-41,base),(x-16,y+9),(x-12,y+9),(x,y),(x-4,y+8),(x+2,y+8),(x-30,base)],hi)
            p([(x-12,y+9),(x,y),(x+7,y+4),(x,y+2),(x-6,y+7)],rim)
    r(0,78,342,28,'#495786' if night else '#72b6c7')
    for _ in range(200):
        x,y=rnd.randrange(342),rnd.randrange(78,104)
        r(x,y,rnd.randrange(1,12),1,('#fead94' if night else '#ffedb6') if abs(x-150)<rnd.randrange(34) else ('#797598' if night else '#c3dfdd'))
    for x in range(0,342,3):
        if 111<x<173: continue
        h=rnd.randrange(3,13)
        p([(x-4,91),(x,91-h),(x+4,91)],'#303957' if night else '#47797c')
        l([(x-3,90),(x,91-h)],'#676186' if night else '#81afa0')
    for y,c in [(91,'#566075'),(93,'#899495'),(96,dark),(98,'#b9bbc2'),(116,'#a0a6b1'),(117,'#d6d2c8'),(139,'#afb0b6'),(141,'#858c9c')]:
        r(0,y,342,152-y,c)
    for x in range(-30,400,43):
        l([(x,99),(x-102,151)],'#929aaa')
        l([(x,100),(x-102,152)],'#d3d4cd')
    for x in range(-32,390,28):
        r(x,144,19,2,white)
        r(x,146,19,1,dark)
        r(x,93,4,2,lemon)
    for _ in range(170):
        r(rnd.randrange(342),rnd.randrange(101,140),rnd.randrange(1,4),1,rnd.choice(['#c5c5c5','#a4a8b3']))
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
    # Guidance building, upper glazed control room and angled east wall
    p([(0,101),(39,81),(137,97),(89,120),(0,120)],'#727c91')
    for y,w,h in [(68,94,43),(49,98,23)]:
        p([(w,y),(w+20,y-10),(w+20,y+h-10),(w,y+h)],ink)
        p([(w,y+1),(w+19,y-8),(w+19,y+h-11),(w,y+h-2)],mid)
        for a in range(3,19,5):
            r(w+a,y+3-a//2,3,10,dark)
            r(w+a,y+4-a//2,2,6,cyan if night else ink)
        p([(0,y),(20,y-10),(w+20,y-10),(w,y)],white)
        p([(0,y-1),(19,y-9),(w+15,y-9),(w-2,y-1)],pale)
        r(0,y,w,h,ink)
        r(0,y+1,w-1,h-3,pale)
        r(0,y+1,w-5,h-6,white)
    for x in range(3,95,13):
        r(x,52,12,14,ink)
        r(x+1,53,10,11,'#386787')
        r(x+1,53,10,2,dark)
        p([(x+1,63),(x+1,59),(x+8,53),(x+10,53),(x+10,56),(x+4,63)],'#649daf')
        r(x+2,60,6,4,ink)
        r(x+3,61,4,2,lemon if night else cyan)
        r(x+8,63,3,1,mango)
    for y,c in [(47,ink),(48,white),(49,mid),(67,dark),(68,ink),(69,red),(70,mango),(71,white),(72,ink)]:
        r(0,y,100,1,c)
    for x in (8,87):
        r(x,26,1,20,ink)
        r(x-1,27,3,2,mango)
        g.casing(x-3,38,7,8,mid)
        r(x-2,39,2,5,white)
    g.casing(55,79,32,31,dark)
    r(57,80,28,2,mango)
    for x in (58,71):
        r(x,84,12,24,ink)
        r(x+1,85,10,22,'#397088' if not night else '#ce8055')
        r(x+1,85,10,4,'#85d7d3' if not night else lemon)
        l([(x+2,98),(x+9,91)],pale)
        r(x+5,99,5,1,white)
    for i in range(3):
        r(51-i*2,108+i*2,38,2,dark)
        r(51-i*2,108+i*2,38,1,white)
    g.casing(7,78,39,25,dark)
    r(9,80,35,21,'#234461')
    for x in range(12,43,5): r(x,81,1,18,'#365771')
    for y in range(82,100,4): r(11,y,31,1,'#365771')
    for i in range(28):
        r(13+i,int(97-12*math.sin(i*.084)),1,1,cyan)
    o(19,94,4,4,'#6b9acc')
    r(18,93,4,2,cyan)
    r(35,85,3,3,lemon)
    # Lattice gantry and elevator
    for x in [201,219]:
        for i in range(7):
            y=27+i*11
            r(x,y,3,11,ink)
            r(x+1,y,1,10,white if i%2 else mango)
            l([(201,y),(220,y+11)],red)
            l([(201,y+1),(220,y+12)],mango)
            l([(220,y),(201,y+11)],red)
            r(201,y,20,2,dark)
            r(201,y,20,1,pale)
    g.casing(206,25,10,77,dark)
    r(207,27,2,73,mid)
    for y in range(29,97,4): r(211,y,3,1,pale)
    for y in (22,43,66,83,98):
        g.casing(197,y,29,6,red)
        r(198,y+1,27,2,mango)
        r(200,y+1,8,2,white)
        r(215,y+1,8,2,white)
    for x,y in [(201,10),(218,14)]:
        r(x,y,1,12,ink)
        r(x-1,y,3,2,mango)
        r(x-1,18,3,4,dark)
    g.casing(191,99,37,7,mid)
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
        r(x-9,y+5,19,6,'#268591')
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
    # Low sun on the west siding, ceramic facing and maintenance panels.
    for y in (75,87,99):
        for x in (1,49,88):
            r(x,y,4,1,'#e2d9c7')
            r(x+1,y+1,1,1,'#e7dbc7')
    for x in (9,36,61,86):
        r(x,71,5,1,lemon)
        r(x+2,72,2,1,white)
    for x in (96,108):
        r(x,87,6,12,dark)
        for y in range(88,99,3):
            r(x,y,5,1,pale)
    for i in range(4):
        r(99+i*4,73-i*2,1,3,white)
        r(100+i*4,73-i*2,1,3,mid)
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
        g.im.alpha_composite(Image.new('RGBA',(342,152),(39,32,85,44)))
        for x in (8,87,201,218,331):
            r(x-1,27 if x<100 else 19,2,1,lemon)
        for x in range(3,95,13):
            r(x+3,61,4,2,lemon)
        for x in (58,71):
            r(x+1,85,10,4,lemon)
        for x in (7,90,171,314):
            r(x,118,4,1,'#ffe5a2')
        p([(54,113),(77,113),(57,124),(31,124)],'#e8b994')
    if night:
        g.im.alpha_composite(Image.new('RGBA',(342,61),(29,31,75,106)),(0,91))
    return g.sprite()


def ship(small):
    g = Tile(46,52) if small else Tile(46,98)
    r, o, p, l = g.box, g.oval, g.poly, g.line
    base=51 if small else 97
    for cx in (7,38):
        if small:
            s=1 if cx==7 else -1
            p([(cx+6*s,25),(cx-4*s,35),(cx-6*s,48),(cx+9*s,42)],ink)
            p([(cx+6*s,28),(cx-3*s,36),(cx-4*s,45),(cx+6*s,40)],red)
            l([(cx+6*s,28),(cx-2*s,36),(cx-4*s,44)],mango)
            r(cx-1,38,3,2,lemon)
        else:
            for a,b,c in [(6,45,ink),(5,48,mid),(4,49,pale)]:
                p([(cx-a,61),(cx,b),(cx+a,61),(cx+a,92),(cx-a,92)],c)
            r(cx-4,62,3,28,white)
            r(cx-5,63,11,5,red)
            r(cx-5,63,6,4,mango)
            r(cx-5,86,11,4,dark)
            r(cx-5,87,6,2,cyan)
        g.casing(cx-5 if not small else cx,base-5,11 if not small else 3,6,dark)
    g.casing(15,base-6,16,7,dark)
    r(18,base-5,3,5,mid)
    r(17,base-2,12,2,mango)
    for i,(c,a) in enumerate([(ink,0),(mid,2),(pale,3),(white,5)]):
        w=(16 if small else 11)-i
        y=19 if small else 25
        b=base-7-i
        p([(22,a),(23,a),(23+w//2,5+a),(23+w,16+a),(23+w,b-5),(20+w,b),(25-w,b),(22-w,b-5),(22-w,16+a),(22-w//2,5+a)],c)
    p([(22,1),(23,1),(29,7),(31,11),(14,11),(17,7)],red)
    p([(22,2),(23,2),(25,5),(25,10),(16,10),(18,7)],mango)
    r(20,6,2,3,lemon)
    if not small:
        for y in (16,35,44,69,75):
            for x in (15,29):
                r(x,y,1,1,mid)
                r(x,y+1,1,1,white)
        for x in (3,34):
            r(x,70,9,1,mid)
            r(x+1,74,1,8,white)
            r(x+3,77,3,3,'#607499')
            r(x+3,78,2,1,cyan)
            r(x,83,8,1,mid)
        r(13,42,20,21,'#e7e6db')
        r(14,42,4,21,white)
        for y in (39,60,77):
            r(12,y,22,4,dark)
            r(13,y,15,3,'#298997')
            r(14,y,6,3,cyan)
        o(22,51,5,5,mango)
        l([(15,56),(29,46)],ink)
        l([(15,55),(29,45)],white)
        r(22,47,2,3,lemon)
        for x in (14,28):
            for y in range(67,75,3): r(x,y,3,2,dark)
    for i,c in enumerate([ink,dark,'#29929d','#153454']):
        o(22,25 if small else 26,(14 if small else 8)-i,(14 if small else 8)-i,c)
    if small:
        for x in (10,33):
            r(x,17,2,2,cyan)
            r(x,30,2,2,white)
        for x in range(15,30,3): r(x,41,2,1,mango if x%2 else dark)
    else:
        o(21,25,4,4,'#469aba')
        r(19,23,3,2,white)
        r(18,25,2,2,cyan)
    return g.sprite()


def build():
    a = {'day':backdrop(False),'night':backdrop(True),'rocket':ship(False),'pod':ship(True)}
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
    a['sign']=g.sprite()
    g=Tile(57,15)
    for x,y,w,h in [(15,9,9,4),(25,7,8,7),(34,10,9,4),(40,11,8,2)]:
        g.oval(x,y,w,h,'#fffaf0')
    g.box(0,12,57,1,'#fffaf0')
    g.box(8,13,30,2,'#d3e6ed')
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
        s.blit(a['cloud'],80,16).blit(a['dish'],21,14).blit(a['rocket'],223,7)
        out.blit(s,0,i*154)
    out.save(sys.argv[1],4)
