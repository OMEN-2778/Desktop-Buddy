"""Print the listening room atlas. Run from the project root after the concept art build."""
from pathlib import Path
import sys
import random
from math import sin, cos, pi, sqrt
import numpy as np
from PIL import Image
from pixelkit import Sprite

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'art/src/concept'))
import _cedar, _orbit


def sprite(key):
    if key in scenery:
        return scenery[key]
    key = key.replace('@', 'quest_icon_').replace('+', 'farm_icon_')
    return Sprite(0, 0, px=np.asarray(Image.open(ROOT/f'art/out/concept/{key}.png').convert('RGBA')).copy())


def sky(top, bottom):
    layer = Sprite(96, 96)
    for y, rgb in enumerate(np.linspace(list(bytes.fromhex(top)), list(bytes.fromhex(bottom)), 96)):
        layer.rect(0, y, 96, 1, (*map(int, rgb), 255))
    return layer


def scene(key, x, y=10, tint=None):
    layer = sky('8ab7ed', 'ffe8ae')
    layer.blit(sprite(key), -x, -y, blend=True)
    if tint:
        layer.blit(Sprite(96, 96, tint), 0, 0, blend=True)
    return layer


def snowy(key, x):
    layer = sky('90aecc', 'fff0ba')
    for part in ['Sky', 'Peaks', 'Foothills', 'Woods', 'Pines']:
        layer.blit(sprite(key+part), -x, -25, blend=True)
    return layer


def sticker(layer, key, x=48, y=49, size=42):
    item = sprite(key) if isinstance(key, str) else key
    l, t, r, b = item.bbox()
    item = item.crop(l, t, r-l, b-t)
    scale = size / max(item.w, item.h)
    pixels = item.px[(np.arange(round(item.h*scale))/scale).astype(int)[:, None],
                     (np.arange(round(item.w*scale))/scale).astype(int)]
    stamp = Sprite(0, 0, px=pixels).outline('#ffffff', True).outline('#ffffff')
    x -= stamp.w//2
    y -= stamp.h//2
    shadow = stamp.copy()
    shadow.px[shadow.px[:, :, 3] > 0] = (60, 49, 95, 85)
    layer.blit(shadow, x+1, y+3, blend=True)
    layer.blit(stamp, x, y, blend=True)


# Hand-lettered 3x5 display type, especially for the tiny 25% player.
FONT = dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789- .',
    '25755 65656 34443 65556 74647 74644 34553 55755 72227 11152 55655 44447 '
    '57755 57775 25552 65644 25573 65655 34216 72222 55557 55552 55775 55255 '
    '55222 71247 75557 26227 71247 71217 55711 74617 34757 71122 75757 75716 00700 00000 00002'.split()))
cream, gold, navy = 'fff4d7', 'ffd071', '222345'
poly = _cedar.poly


def typeface(s, words, y, ink, k=1, x=None):
    if x is None:
        x = (96 - (4*len(words)-1)*k)//2
    for ch in words:
        for j, bits in enumerate(FONT[ch]):
            for i in range(3):
                if int(bits) & (4>>i):
                    s.rect(x+i*k, y+j*k, k, k, ink)
        x += 4*k


def place(s, key, x, y, w):
    item = sprite(key) if isinstance(key, str) else key
    a, b, c, d = item.bbox()
    scale = w/(c-a)
    h = round(scale*(d-b))
    pixels = item.px[b+(np.arange(h)/scale).astype(int)[:, None], a+(np.arange(w)/scale).astype(int)]
    s.blit(Sprite(0, 0, px=pixels), x-w//2, y-h//2, blend=True)


def solid(c):
    return Sprite(96, 96, c)


def sparkle(s, x, y, c=cream, d=3):
    s.hline(x-d, x+d, y, c).vline(x, y-d-1, y+d+1, c)
    if d>2:
        s.rect(x-1,y-1,3,3,c).set(x,y,'ffffff')


def stars(s, n=60, limit=96, color=cream):
    for i in range(n):
        x, y = rng.randrange(96), rng.randrange(limit)
        if i%14 == 0:
            sparkle(s,x,y,color,rng.choice([1,2,3]))
        else:
            s.set(x,y,color)


def cloud(s,x,y,n,c='fff9e9',shade='f6e1dc'):
    for i in range(n):
        dx=rng.randint(-n,n)
        r=max(2,int((n-abs(dx))*.39)+rng.randint(-1,2))
        s.ellipse(x+dx,y-r//2,r+2,max(1,r//2),shade)
        s.ellipse(x+dx,y-2-r//2,r+1,max(1,r//2),c)
    s.hline(x-n-6,x+n+4,y,shade)


def waves(s, y, sea, cx=50, shine=cream, shadow='6178ba'):
    s.rect(0,y,96,96-y,sea)
    for j in range(y,96):
        for i in range(5):
            s.rect(rng.randrange(96),j,rng.randrange(1,9),1,shadow)
        width=3+(j-y)//3
        s.rect(cx+rng.randint(-width,width)-4,j,rng.randint(2,12),1,shine)
    s.hline(0,95,y,shine)


def ridge(s,base,amp,color,phase=0,pines=False):
    for x in range(96):
        y=int(base+amp*(sin(x/13+phase)+.35*sin(x/7)+.19*sin(x/3))+rng.random()*2)
        s.vline(x,y,95,color)
        if pines and rng.random()<.34:
            h=rng.randint(4,14)
            for k in range(h):
                s.hline(x-k//5,x+k//5,y-h+k,color)


def check(s,size,c):
    for x in range(0,96,size):
        for y in range(x//size%2*size,96,2*size):
            s.rect(x,y,size,size,c)


def flower(s,x,y,r,petals,edge,middle):
    for k in range(8):
        a=k*pi/4
        i,j=round(x+r*cos(a)),round(y+r*sin(a))
        s.ellipse(i,j+1,r//2+1,r//2+1,edge)
        s.ellipse(i,j,r//2+1,r//2+1,petals)
    s.ellipse(x,y,r*2//3+1,r*2//3+1,edge).ellipse(x,y,r*2//3,r*2//3,middle)
    s.rect(x-r//3,y-r//3,2,2,cream)


def firework(s,x,y,r,c):
    for i in range(22):
        a=i*pi/11
        for d in range(r//3,r):
            if rng.random()>.25:
                s.set(round(x+d*cos(a)),round(y+d*sin(a)+d*d/r*.22),c if d>r/2 else cream)
        s.rect(int(x+r*cos(a)),int(y+r*sin(a)+r*.22),2,2,c)
    sparkle(s,x,y)


def cat(s,x,y,c):
    s.ellipse(x,y-9,10,13,c).ellipse(x,y-23,9,8,c)
    poly(s,c,(x-8,y-22),(x-8,y-35),(x+2,y-25),(x+9,y-35),(x+9,y-21))
    for i in range(22):
        s.ellipse(x+i,y+int(3*sin(i/5)),2,2,c)


def city(s,base,colors,lights):
    for i,c in enumerate(colors):
        x=-1
        while x<96:
            w=rng.randint(6,15)
            y=base+rng.randrange(18)+i*11
            s.rect(x,y,w,96-y,c).rect(x+2,y-2,w//2,3,c)
            if w>10:
                s.vline(x+4,y-9,y,c).set(x+4,y-9,'ff8871')
            for a in range(x+2,x+w-1,3):
                for b in range(y+3,96,4):
                    if rng.random()<.35:
                        s.rect(a,b,2,2,rng.choice(lights))
            x+=w


def daisies(s, colors):
    for i in range(40):
        x,y=rng.randint(-3,98),rng.randint(67,100)
        s.vline(x,y,95,'508345')
        if i%3==0:
            flower(s,x,y,rng.choice((2,3,4)),*colors)
        else:
            s.rect(x,y,2,2,cream)


def draw_home():
    # Spring: rotating clusters of blossom viewed against a clear sky.
    s=sky('74bddd','fff0d7')
    cloud(s,67,30,18)
    cloud(s,34,52,14)
    for x,y,d in [(0,0,1),(95,96,-1)]:
        for i in range(4):
            s.line(x,y,x+d*(46+i),y+d*25,'80505b').line(x,y,x+d*23,y+d*(62+i),'694151')
        for i in range(115):
            a,b=rng.randrange(63),rng.randrange(58)
            if a+b>70:
                continue
            j,k=x+d*a,y+d*b
            s.ellipse(j,k,7,5,'cc617d').ellipse(j,k-3,6,5,'f5839e').ellipse(j-1,k-5,4,3,'ffc3ca')
        for i in range(28):
            a,b=rng.randrange(57),rng.randrange(48)
            if a+b<65:
                flower(s,x+d*a,y+d*b,rng.randint(2,4),'ffe2df','f99caa','ef7788')
    for i in range(27):
        s.rect(rng.randrange(96),rng.randrange(96),2,1,'ffe1e2')
    tiles.append(s)
    s=sky('212450','db8ec4')
    stars(s,57,57)
    s.ellipse(66,23,12,12,cream).ellipse(61,19,12,12,'484078')
    city(s,41,['77629c','44386d'],['ffb599','ede5fa'])
    s.rect(0,80,96,16,navy).rect(0,77,96,3,'bc7f93').rect(48,0,3,78,navy)
    cat(s,29,75,navy)
    tiles.append(s)
    s=solid('fff2bd')
    check(s,10,'ffde99')
    s.ellipse(49,50,37,37,'fff6dd')
    typeface(s,'ICE',14,'f36454',3)
    sticker(s,'+shave_ice',47,55,42)
    typeface(s,'SUMMER CLUB',83,'bc7360')
    tiles.append(s)
    s=sky('0b1b40','4eb49c')
    stars(s,39,50)
    ridge(s,54,6,'305770',2,True)
    ridge(s,73,10,'162e4b',4,True)
    for i in range(44):
        x,y=rng.randrange(96),rng.randrange(35,96)
        s.ellipse(x,y,2,2,'739e71').rect(x-1,y-1,2,2,'fffa84')
    place(s,'sky_lantern',51,31,16)
    tiles.append(s)
    s=solid('b33832')
    for i,c in enumerate(['f1ac4e','ffe4af','de6433','ed8646']):
        s.rect(i%2*46+3,i//2*46+3,44,44,c)
    for x,y,k in [(25,25,'+apple'),(71,25,'+pear'),(25,71,'+mushroom'),(71,71,'+pumpkin')]:
        place(s,k,x,y,27)
    tiles.append(s)
    s=scene('house_night',83,6)
    s.rect(0,68,96,28,'402743')
    typeface(s,'22.30',75,'ffd18a',2)
    for i in range(18):
        s.rect(8+i*5,65-rng.randrange(6),2,8,'402743')
    tiles.append(s)
    s=snowy('winter',315)
    s.rect(0,65,96,31,'e3efff')
    place(s,'snowhouse0',45,50,65)
    place(s,'snowfir1',82,54,30)
    place(s,'snowman_0',20,71,23)
    stars(s,100)
    tiles.append(s)
    s=solid('a73245')
    for y in [3,14,80,91]:
        for x in range(-3,99,8):
            s.line(x,y,x+4,y+3,cream).line(x+4,y+3,x+8,y,cream)
    for x in range(8,96,16):
        sparkle(s,x,11,cream)
        sparkle(s,x,87,cream)
    s.ellipse(67,53,14,14,cream).ellipse(67,53,10,10,'a73245')
    s.rect(23,40,45,28,'edbfa2').ellipse(45,67,22,7,'edbfa2').rect(23,40,41,28,cream)
    s.ellipse(45,39,22,7,cream).ellipse(45,39,19,5,'623d43')
    for i in range(3):
        for j in range(14):
            s.rect(34+i*10+int(sin(i+j*.43)*2),33-j,2,1,'ffdec3')
    place(s,'@heart',44,57,14)
    tiles.append(s)


def draw_town():
    s=scene('park_gazebo_preview_spring',119,18)
    s.frame(3,3,90,90,cream).rect(14,8,68,13,cream)
    typeface(s,'PICNIC IN BLOOM',12,'577051')
    tiles.append(s)
    s=solid('61c7c6')
    for j in range(4):
        for i in range(6):
            x,y=19*i-4+j%2*9,12+24*j
            s.ellipse(x,y,10,10,'265e51').ellipse(x,y,8,8,'e4f4a4').ellipse(x,y,7,7,'ff685a')
            s.rect(x-11,y-11,22,11,'61c7c6')
            for k in [-4,0,4]:
                s.rect(x+k,y+4-abs(k)//2,1,2,'70383e')
    tiles.append(s)
    s=sky('fcbd70','ffedd0')
    s.ellipse(27,28,19,19,'fff8c1')
    ridge(s,57,6,'e67637',4,True)
    ridge(s,72,12,'a63b2c',2,True)
    ridge(s,87,8,'532837',4,True)
    place(s,'bloomdeer1',57,64,30)
    tiles.append(s)
    s=sky('8dc5ed','ffd4ce')
    stars(s,64,70)
    s.ellipse(30,94,95,34,'fffaff')
    place(s,'snowman_3',36,53,38)
    place(s,'hare10',68,72,21)
    tiles.append(s)
    s=sky('1b1742','a95368')
    firework(s,33,31,27,'ff8776')
    firework(s,75,21,14,gold)
    place(s,'fest_stall_book',21,79,48)
    place(s,'fest_stall_dessert',75,80,50)
    _cedar.garland(s,0,95,49,7)
    tiles.append(s)
    s=solid('f97897')
    typeface(s,'MALL',7,'ffe5b5',5)
    s.blit(scene('mall_preview',237).crop(0,31,96,50),0,36)
    typeface(s,'OPEN 10-22',88,'fff7eb')
    tiles.append(s)
    s=sky('ffe9a4','ff9e73')
    for i in range(-45,96,16):
        poly(s,'ffecc8',(i,0),(i+8,0),(i+54,96),(i+46,96))
    s.ellipse(48,78,33,6,'da755c')
    s.line(45,62,45,76,cream).ellipse(45,76,13,2,cream)
    poly(s,'fff9de',(14,29),(78,29),(45,64))
    poly(s,'fe6750',(20,34),(71,34),(45,60))
    s.ellipse(69,28,14,14,'fff6ca').ellipse(69,28,12,12,'ffaf33')
    for i in range(8):
        s.line(69,28,int(69+11*sin(pi*i/4)),int(28+11*cos(pi*i/4)),cream)
    s.line(23,11,43,50,'88515b').ellipse(40,44,5,5,'c92f53')
    tiles.append(s)
    s=solid('db5941')
    for r in range(47,0,-1):
        s.ellipse(63,51,r,r,['241e3e','38304c','302547'][r%3])
    for i in range(40):
        s.line(64,51,95,27+i,'433457' if i%3 else '564263')
    s.ellipse(63,51,16,16,gold).ellipse(63,51,3,3,navy)
    for j in range(3):
        typeface(s,'BASS',9+29*j,cream,3,8)
    tiles.append(s)
    s=sky('191644','b53ca4')
    stars(s)
    s.vline(48,0,20,'cdeeff')
    for x in range(-30,31):
        for y in range(-30,31):
            if x*x+y*y<900:
                light=max(0, min(6,int(5-(abs(x+11)+abs(y+11))/11)+rng.choice([0,0,1,2])))
                c=['392277','6635ae','a365db','f090f4','56ceff','a1ebff','fffaff'][light]
                s.set(48+x,43+y, c if x%5 and y%5 else '6b408f')
    for x,y in [(18,29),(64,15),(47,62),(75,56)]:
        sparkle(s,x,y,cream,5)
    typeface(s,'DISCO',81,'fff3ff',2)
    tiles.append(s)


def draw_travel():
    s=sky('8aa5bb','fff7df')
    cloud(s,25,29,27,'eef1ee','e4e7e8')
    ridge(s,52,4,'afc1c6')
    waves(s,57,'7694a8',58,'f4ebd1','89a8b3')
    place(s,'autumn_river_boat',48,58,57)
    for x,y in [(48,21),(64,26),(74,17)]:
        s.line(x-4,y,x,y+2,'344961').line(x,y+2,x+3,y,'344961')
    tiles.append(s)
    s=solid('fff1ca')
    s.ellipse(49,42,32,32,'e24939')
    for y in range(56,96,8):
        for x in range(-6,110,14):
            for r,c in enumerate(['19586e',cream,'19586e',cream,'19586e','19586e']):
                s.ellipse(x+(y%16)//2,y+8,8-r,8-r,c)
    place(s,'dragon_boat_0',46,55,92)
    tiles.append(s)
    s=sky('151842','9e4474')
    s.ellipse(62,20,11,11,'ffe083')
    waves(s,46,'32244d',62,'e99568','65315a')
    for x,y,w in [(4,30,23),(30,11,13),(53,76,19),(90,50,10),(32,57,7),(82,26,8)]:
        place(s,'sky_lantern',x,y,w)
    tiles.append(s)
    s=sky('5187ce','e6f5fc')
    for i in range(6):
        cloud(s,rng.randrange(96),rng.randrange(30,88),rng.randrange(9,34))
    s.rect(0,0,96,23,'fbf2df').rect(0,76,96,20,'fbf2df')
    typeface(s,'DB 0721',7,'275986',2,6)
    typeface(s,'GATE 3',10,'d45148',1,65)
    for x in range(8,61,2):
        s.rect(x,80,rng.choice([1,1,2]),11,navy)
    typeface(s,'BOARD',83,navy,1,69)
    place(s,'airport_plane',48,48,83)
    tiles.append(s)
    s=scene('spring_tulip_preview',130,12)
    place(s,'spring_lamb_0',24,69,32)
    place(s,'spring_hen_0',64,77,18)
    tiles.append(s)
    s=sky('539bcb','d1f0de')
    cloud(s,68,25,29)
    ridge(s,63,6,'789e42')
    for x,y,r in [(8,56,13),(60,60,11),(79,37,18),(33,38,17),(14,89,18),(57,94,24),(96,75,12)]:
        s.rect(x-2,y,5,97-y,'507c39')
        flower(s,x,y,r,'ffce21','dc8013','783e31')
    tiles.append(s)
    s=solid('642c29')
    s.frame(4,4,88,88,gold).frame(6,6,84,84,'ae5741')
    for j in range(5):
        x,y=20+j*14,34+int(abs(2-j)*7)
        s.line(49,75,x,y,gold)
        for i in range(5):
            for side in (-1,1):
                poly(s,gold,(x,y-i*4+4),(x+6*side,y-i*4-2),(x+5*side,y-i*4+3),(x,y-i*4+6))
    typeface(s,'HARVEST',78,cream)
    tiles.append(s)
    s=scene('infei_winter_panorama',128,7)
    s.blit(Sprite(96,96,(190,207,247,44)),0,0,blend=True)
    stars(s,145)
    place(s,'finch0',70,64,28)
    tiles.append(s)
    s=sky('111639','986993')
    stars(s,88,66)
    s.line(75,6,41,34,'f1bcf6')
    sparkle(s,41,34,cream,3)
    ridge(s,59,6,'5b538a')
    ridge(s,71,10,'373664',2,True)
    ridge(s,91,14,'1d2147',4)
    place(s,'bloomhouse1',29,76,32)
    tiles.append(s)
    s=scene('bay_view_shore',92)
    s.frame(0,0,96,96,cream).frame(1,1,94,94,cream)
    for i in range(0,96,10):
        s.rect(i,0,5,3,'e97466').rect(i,93,5,3,'4a99b1')
        s.rect(0,i,3,5,'4a99b1').rect(93,i,3,5,'e97466')
    sticker(s,'@letter',33,52,42)
    sticker(s,'+shell',64,71,28)
    tiles.append(s)
    s=sky('a97bbe','ffce8b')
    s.ellipse(36,49,26,26,'ffec9e')
    for i in range(5):
        s.rect(8,43+4*i,60,1+i//2,'f89d90')
    waves(s,58,'515083',36,'ffba8a','9172a3')
    typeface(s,'SEPTEMBER',9,cream)
    tiles.append(s)
    s=scene('summer_lodge_preview',124)
    s.rect(0,0,96,17,'fff2d7').rect(0,78,96,18,'fff2d7')
    typeface(s,'STRAW HAT BAY',6,'3c868d')
    typeface(s,'LODGE',84,'bb7151')
    tiles.append(s)
    s=sky('24334d','ae506e')
    city(s,22,['657182','34344d'],['ec896f','84cab0'])
    waves(s,63,'28344f',67,'c5e177','666a6e')
    for _ in range(40):
        y=rng.randint(2,94)
        s.px[y:y+2]=np.roll(s.px[y:y+2],rng.randint(-6,8),axis=1)
        s.rect(rng.randrange(96),y,11,1,'87ebba')
    s.rect(20,39,58,18,navy)
    typeface(s,'NOISE',43,'8df4dd',2)
    tiles.append(s)
    s=sky('81ccb8','fff5b8')
    s.ellipse(47,46,32,32,'fff6dd')
    waves(s,64,'228488',33,cream,'52b5ab')
    place(s,'liwei_egret_wing_up',50,44,61)
    tiles.append(s)
    s=sky('272847','574365')
    for y in range(1,96,8):
        s.hline(0,95,y,'262644')
    for x in (7,89):
        s.vline(x,0,95,'ce7b62')
    place(s,'liwei_repair_stall',48,46,72)
    s.rect(23,75,50,15,'21203e').frame(23,75,50,15,'ed7e62')
    typeface(s,'CLOSED',80,'ffad77')
    tiles.append(s)
    s=snowy('winter',16)
    place(s,'snowhouse3',35,67,71)
    place(s,'snowfir1',81,58,28)
    tiles.append(s)
    s=solid('dfefd3')
    s.ellipse(48,48,30,40,'fffee3',False)
    for i in range(8):
        x,y=rng.randint(15,80),rng.randint(9,47)
        s.line(x,y,48,96,'427a5e')
        for j in range(8):
            s.ellipse(x+(-1)**j*2,y+j*2,2,2,['7663aa','ba94ce','8e78b5'][j%3])
        poly(s,'55855b',(48,89),(x-9,y+12),(x+2,y+41))
    s.rect(23,66,50,14,'625488')
    typeface(s,'SAGE',70,cream)
    tiles.append(s)
    s=snowy('summer',840)
    place(s,'bloomfir2',19,45,42)
    place(s,'bloomfir1',79,51,36)
    place(s,'bloomdeer1',46,68,45)
    tiles.append(s)
    s=sky('233453','7094b6')
    poly(s,'f9df9e',(32,35),(95,12),(95,43))
    waves(s,65,'283955',31,'dfa055','354d73')
    place(s,'snowbeacon',23,43,35)
    place(s,'boat',64,73,49)
    stars(s,44)
    tiles.append(s)
    s=scene('daySky',7)
    s.blit(sprite('day'),-7,-10,blend=True)
    s.rect(0,76,96,20,navy)
    place(s,'pod海蓝',48,35,28)
    typeface(s,'LAUNCH',81,cream,2)
    tiles.append(s)
    s=sky('151942','8660ad')
    stars(s,102)
    s.ellipse(47,47,25,25,'c990ef').ellipse(51,49,22,22,'865ecd')
    for t in range(35,325):
        a=pi*t/180
        x,y=round(43*sin(a)),round(9*cos(a))
        if y>0 or abs(x)>23:
            s.rect(x+47,47+y-x//3,2,3,'ffe3b1')
    place(s,'ufo樱粉',72,16,24)
    tiles.append(s)


def rarities():
    # Reading by the coast. Three panes reflect the sunset on the desk.
    s=sky('5985c3','ffba9e')
    cloud(s,30,31,22,'ffdad7','eda4b0')
    s.ellipse(66,39,14,14,'ffe9ad')
    waves(s,48,'686bb0',65,gold,'9d84be')
    s.rect(0,68,96,28,'b76966')
    for x in [6,31,76,89]:
        s.rect(x,0,3,68,'673753')
        poly(s,'ffb97d',(x,68),(x+10,68),(x-11,96),(x-21,96))
    s.rect(0,65,96,4,'4e3757').rect(0,65,96,1,gold)
    place(s,'book_stack',24,61,33)
    cat(s,73,75,navy)
    place(s,'@stew',45,78,22)
    tiles.append(s)
    # A little botanical field guide.
    s=solid('154647')
    s.frame(4,4,88,88,'dfa456').frame(6,6,84,84,'eca258')
    s.ellipse(48,47,30,38,'f9d388',False)
    for i in range(34):
        a=i*pi/17
        x,y=round(48+35*cos(a)),round(47+36*sin(a))
        if i%3:
            s.ellipse(x,y,3,2,'629952')
        else:
            flower(s,x,y,3,'fa8a7e','c84c64',gold)
    place(s,'finch0',49,42,44)
    typeface(s,'BOTANICA',62,'ffe59d')
    for x in (13,83):
        for y in (13,82):
            sparkle(s,x,y,gold)
    tiles.append(s)
    # A candy striped confectioner's box.
    s=solid('ffabbc')
    for x in range(0,96,12):
        s.rect(x,0,6,96,'ffdfcf')
    s.ellipse(48,47,39,38,'be4760').ellipse(48,47,37,36,cream)
    typeface(s,'SWEET',18,'be4760',2)
    place(s,'fest_stall_dessert',49,52,45)
    for x in [16,80]:
        place(s,'+strawberry',x,47,15)
    typeface(s,'NO. 03',75,'be4760')
    tiles.append(s)
    # After-hours jazz on an upright piano.
    s=sky('341939','c64945')
    s.ellipse(51,40,30,30,'ff914b')
    s.ellipse(51,40,26,26,'ffae50')
    typeface(s,'JAZZ',22,navy,4,24)
    for x in range(1,96,8):
        s.rect(x,66,7,27,cream)
    for i in [1,2,4,5,6,8,9,11]:
        s.rect(i*8-2,66,6,17,navy)
    cat(s,12,63,navy)
    sparkle(s,76,16)
    tiles.append(s)
    # Chrome cassette against a vanishing-point synthwave grid.
    s=sky('251244','ee54c9')
    stars(s,49,49)
    s.ellipse(49,42,30,30,'ff8372')
    for i in range(6):
        s.rect(19,24+i*5,60,1+i//2,'e246a5')
    s.rect(0,65,96,31,'1f174c')
    for i in range(9):
        s.line(48,54,(i-2)*25,96,'8049ce')
    for y in [65,68,72,77,84,94]:
        s.hline(0,95,y,'7c57d1')
    s.rect(12,31,72,45,navy).frame(13,32,70,43,'70c8eb').rect(16,35,64,32,'e4ecfa')
    for y,c in enumerate(['f95292','ff9e73','fae9a4','24bbde']):
        s.rect(16,48+y*4,64,4,c)
    s.rect(23,45,50,16,navy)
    for x in [31,65]:
        s.ellipse(x,53,6,6,'afb3df').ellipse(x,53,4,4,navy)
    typeface(s,'SIDE B',38,navy)
    typeface(s,'MIXTAPE',83,'70e4ff')
    tiles.append(s)
    # Porthole into a whole little reef.
    s=sky('48dee5','133059')
    for i in range(6):
        poly(s,'55cfdf',(i*14,0),(i*14+7,0),(i*14-20,43))
    place(s,'summer_humpback',45,40,78)
    for i in range(9):
        x,y=rng.randrange(20,76),rng.randrange(46,73)
        s.ellipse(x,y,2,1,gold)
    for x in [12,81,28,68]:
        place(s,'life_sea_fan',x,74,29)
    for x in range(96):
        for y in range(96):
            r=sqrt((x-48)**2+(y-48)**2)
            if r>42:
                s.set(x,y,'174261' if r>47 else ('ffca73' if r>44 else 'be7845'))
    for i in range(12):
        s.ellipse(round(48+45*sin(i*pi/6)),round(48+45*cos(i*pi/6)),1,1,navy)
    tiles.append(s)
    # A window-seat view, including the plane's wingtip.
    s=sky('3e5bab','ffd187')
    s.ellipse(38,41,14,14,cream)
    for y in [42,54,76]:
        for x in range(0,116,23):
            cloud(s,x,y+rng.randint(-5,4),17,'ffdee0','e3a7c2')
    poly(s,'465586',(91,43),(26,55),(26,58),(88,73))
    poly(s,'e6e7fc',(91,40),(26,55),(88,67))
    poly(s,'fa5966',(26,55),(21,38),(32,54))
    for x in range(96):
        for y in range(96):
            v=(x-48)**2+max(0,abs(y-47)-10)**2
            if v>31**2:
                s.set(x,y,'cfd7ee' if v>37**2 else '7585a9' if v>33**2 else '454972')
    s.hline(39,57,5,'818aac')
    tiles.append(s)
    # Farm illustration with a wildflower foreground.
    s=sky('4fadd9','fff2b2')
    cloud(s,35,29,30)
    cloud(s,83,41,32)
    ridge(s,54,8,'91ad68')
    ridge(s,68,4,'8dc954',1)
    place(s,'bloomhouse2',61,50,47)
    place(s,'spring_lamb_0',22,62,26)
    daisies(s,('fff8d7','edce6d','ff8b22'))
    tiles.append(s)
    # Travel poster, giant moon over a tidal pool.
    s=sky('25478d','fa9d90')
    stars(s,46,52)
    s.ellipse(51,36,25,25,'fff5b8')
    waves(s,57,'30407d',53,'ffd483','5264aa')
    place(s,'summer_humpback',54,53,77)
    for x in [-4,95]:
        s.ellipse(x,89,23,12,navy)
        place(s,'life_sea_fan',x,76,36)
    tiles.append(s)
    # A last train of city lights. Raindrops run down the glass.
    s=sky('251d51','fb6593')
    s.ellipse(33,31,14,14,'ff9587')
    city(s,22,['6c488b','342460','191f47'],['f764aa','8bd6ff','ffc883'])
    waves(s,73,'211e42',31,'d05aae','692e74')
    for x,y,w,c in [(7,50,32,'fb6b9d'),(53,36,30,'69f1f6')]:
        s.rect(x,y,w,13,navy).frame(x,y,w,13,c)
        typeface(s,'FM 96' if x==7 else 'LIVE',y+4,c,1,x+5)
    for i in range(45):
        x,y=rng.randrange(96),rng.randrange(96)
        s.line(x,y,x-1,y+4,'817aaf')
    tiles.append(s)
    # A hand-painted aurora and Christmas night.
    s=sky('0e254c','ac6db4')
    for x in range(96):
        y=round(25+10*sin(x/13)+5*sin(x/6))
        for k in range(28):
            a=(k/28)**2*(.75+sin(x*2.8)*.16)
            if y+k>=28:
                rgb=s.get(x,y+k-28)[:3]
                s.set(x,y+k-28,tuple(round((1-a)*v+a*w) for v,w in zip(rgb,[75,255,206])))
    stars(s,74,54)
    ridge(s,61,7,'3b436b',2,True)
    ridge(s,78,7,'b8c7ee',1)
    place(s,'noelhouse3',49,59,58)
    for x in (6,85):
        place(s,'noelfir1',x,62,29)
    place(s,'sleigh0',32,18,48)
    tiles.append(s)
    # Beyond the atmosphere, a curved sunlit horizon under a nebula.
    s=sky('101433','563e91')
    for i in range(1900):
        x=rng.randrange(96)
        y=int(56-x*.7+rng.gauss(0,9))
        if 0<=y<96:
            s.set(x,y,rng.choice(['503f91','7258bc','413573','905fbc']))
    stars(s,130,79)
    s.ellipse(63,166,113,108,'88defe').ellipse(63,166,113,106,'fffadd')
    s.ellipse(63,166,113,104,'529bd6').ellipse(63,170,113,104,'2a4e9b')
    for i in range(52):
        x=rng.randrange(96)
        y=int(68+rng.randrange(15)+(x-63)**2/190)
        s.rect(x,y,rng.randrange(1,9),1,'76c4de')
    place(s,'pod柑橘',49,41,29)
    sparkle(s,79,21,cream,5)
    tiles.append(s)


if __name__ == '__main__':
    scenery = {**_cedar.build(), **_orbit.build()}
    rng = random.Random(71)
    tiles = []
    draw_home()
    draw_town()
    draw_travel()
    rarities()
    assert len(tiles) == 50
    atlas = Sprite(960, 480)
    for i, tile in enumerate(tiles):
        atlas.blit(tile, i%10*96, i//10*96)
    atlas.save(ROOT/'prototype/map-test/idle/sleeves.png', 1)
