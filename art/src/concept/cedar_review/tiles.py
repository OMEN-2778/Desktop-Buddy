"""Snow Cedar. 342 x 196 camera. Draw in world pixels; left-lit timber,
sloped roofs, blue shadows falling NE on a 2:1 ground plane. Feet at bottom centre."""
import math, random
import numpy as np
from PIL import Image, ImageDraw
from pixelkit import Sprite

# Shadow, body, reflected light, sun, rim.
TIMBER=['473246','72454a','aa6351','d98b5a','f5be77']
LARCH=['253e50','2f5962','3e7974','6ba489','b0c877']
FROST=['435572','718bad','a1bfde','d2e7f6','fffdf6']
SLATE=['393552','494966','5b6484','7a89a1','a8b1c5']
BERRY=['592e45','8e3846','be4751','ee6e5d','ffab79']
HONEY=['654145','98513d','ce793b','efa449','ffda83']
VIOLET=['423552','5e4a74','80658e','af8ba6','e9bab0']
TEAL=['233e54','345973','43818c','66acaa','ace0c9']
BIRCH=['624554','93645b','c09471','efd29f','fff2cb']
DARK,ICE,WHITE=FROST[0],FROST[2],FROST[4]
LIGHT,GOLD,INNER='fff7bd','ffce61','f69549'
INK=TIMBER[0]
def poly(s,c,*points):
    # Scan a small pixel polygon in its own bounds.
    x,y=map(min,zip(*points));u,v=map(max,zip(*points))
    a=Image.new('RGBA',(u-x+1,v-y+1))
    ImageDraw.Draw(a).polygon([(i-x,j-y) for i,j in points],fill='#'+c)
    s.blit(Sprite(0,0,px=np.array(a)),x,y)
def frame(s,x,y,w,h,r):
    s.rect(x,y,w,h,r[0]).rect(x+1,y+1,w-2,h-2,r[1]).rect(x+1,y+1,w-3,h-3,r[2])
    s.hline(x+1,x+w-3,y+1,r[4]).vline(x+1,y+2,y+h-3,r[3])
def star(s,x,y):
    for dx,dy in [(3,0),(1,2),(0,4)]:
        s.rect(x-dx,y-dy,dx*2+1,dy*2+1,GOLD)
    s.hline(x-1,x+1,y,LIGHT).vline(x,y-2,y+1,LIGHT)
def garland(s,l,r,y,drop=3):
    n=max(1,round((r-l)/20))
    for x in range(l,r+1):
        h=y+round(drop*abs(math.sin((x-l)*math.pi*n/(r-l))))
        s.vline(x,h,h+2,LARCH[0]).set(x,h,LARCH[2+x%2])
        if (x-l)%5==2:s.rect(x-1,h+1,2,2,[BERRY[3],GOLD,TEAL[4]][x//5%3]).set(x-1,h+1,LIGHT)
def bow(s,x,y):
    for u in [-4,1]:
        s.rect(x+u,y-2,4,5,BERRY[0]).rect(x+u,y-1,4,3,BERRY[2]).hline(x+u,x+u+2,y-1,BERRY[4])
    for d in [-1,1]:s.line(x,y+1,x+d*2,y+4,BERRY[2])
    s.rect(x-1,y-1,3,3,BERRY[1]).rect(x-1,y-1,2,2,BERRY[3])
def spruce(snow,noel,k):
    # Layer irregular boughs from back to front. Dark silhouette surrounds
    # the entire crown, even where the sky meets a white snow cap.
    w,h=[(29,48),(43,65),(55,82),(65,94)][k]
    s=Sprite(w,h);x=w//2;rng=random.Random(300+k)
    frame(s,x-3,h-24,7,23,TIMBER);s.rect(x-5,h-3,11,2,TIMBER[1])
    leaf=LARCH if snow else ['294b4a','396756','578652','88a958','bed36e']
    for row in range(5+k//2):
        size=5+k//2
        base=h-9-round(row*(h-29)/(size-1))
        rad=round((x-2)*(1-.75*row/(size-1)))
        top=base-round((h-7)/size*1.97)
        if row==size-1:top=5 if noel else 2
        for side in (1,-1):
            for branch in range(4):
                length=round(rad*(1-branch*.21))
                a=x+side*length
                b=base-5+branch*2+rng.randrange(-2,1)
                # The draping tip hooks upwards and the lower foliage splits in fingers.
                start=max(top,top+branch*2)
                for u in range(length+1):
                    v=u/max(1,length);cx=x+side*u
                    t=round(start+(b-start)*v*.82+math.sin(v*3.1)*1.3)
                    y=round(b+(1-v)*3+math.sin(v*3.3)*2)
                    y-=rng.choice((0,0,0,1,2))
                    z=0 if side>0 else 1
                    s.vline(cx,t,y,leaf[0]).vline(cx,t+1,y-2,leaf[1+z])
                    if u%4<2:s.vline(cx,t+2,y-4,leaf[2+z])
                    if u%3==1:s.set(cx,y-1,leaf[2])
                    if y-t>4:
                        d=min(y-t-3,round((1-v)*1.5)+2+rng.choice((0,1)))
                        if snow:
                            s.vline(cx,t,t+d,FROST[1+z])
                            s.vline(cx,t,t+d-2,FROST[3+z])
                        else:s.vline(cx,t,t+d-2,leaf[2+z+(u%4==1)])
    if noel:
        for j in range(3):
            z=round((x-3)*(.41+j*.255));yy=round(h*(.32+.2*j))
            for u in range(-z,z+1):
                v=yy+round(math.sin((u/z+1)*2.7+j)*3)
                s.set(x+u,v,HONEY[2])
                if (u+z)%6==0:
                    c=(BERRY[3],GOLD,'7eedde','ffdd94')[(u//6+j)%4]
                    s.rect(x+u-1,v,3,3,leaf[0]).rect(x+u-1,v,2,2,c).set(x+u-1,v,LIGHT)
            if k>0:bow(s,x+(-1)**j*z//2,yy-1)
        star(s,x,5)
    return s.outline(leaf[0]).crop(1,1,s.w,s.h)

def window(s,x,y,w,h,trim=BIRCH):
    frame(s,x-1,y-1,w+2,h+2,trim)
    s.rect(x+1,y+1,w-2,h-2,INK).rect(x+2,y+2,w-4,h-4,INNER)
    s.rect(x+2,y+2,w-4,h//2,GOLD).rect(x+2,y+2,w-4,2,LIGHT)
    s.rect(x+2,y+h//2,1,h//2-2,GOLD).rect(x+w-4,y+h-5,2,2,GOLD)
    s.vline(x+w//2,y+1,y+h-2,TIMBER[1]).hline(x+1,x+w-2,y+h//2,TIMBER[1])
    s.rect(x-2,y+h,w+4,2,TIMBER[1]).rect(x-2,y+h,w+3,1,trim[3])

def roof(s,x,y,w,h,depth,snow,rng,tint=SLATE):
    # Roof ridge recedes at 2:1. Use a gable fascia and a separate tiled side plane.
    d=depth//2;peak=x+w//2
    for u in range(depth+1):
        a=peak+u;b=y-h-u//2
        s.line(a,b,x+w+u,y-u//2,tint[0])
        s.line(a,b+1,x+w+u,y+1-u//2,tint[2])
        if u%5==0:s.line(a,b,x+w+u,y-u//2,tint[1])
    for row in range(0,h,4):
        z=x+w-(row*(w//2))//h
        s.line(z,y-row,z+depth,y-row-d,tint[1])
    if snow:
        poly(s,ICE,(peak,y-h-1),(peak+depth,y-h-d-1),(x+w+depth,y-d),(x+w,y))
        poly(s,FROST[3],(peak,y-h-1),(peak+depth,y-h-d-1),(x+w+depth-2,y-d-3),(x+w,y-2))
        for i in range(16):
            a=rng.randrange(1,depth);u=rng.randrange(1,h-2)
            s.hline(peak+a+u*(w//2)//h,peak+a+u*(w//2)//h+1,y-h+u-a//2,WHITE if i%3 else ICE)
    s.line(x+w,y+1,x+w+depth,y+1-d,tint[0])
    s.line(x+w,y+2,x+w+depth,y+2-d,tint[0])
    s.line(peak,y-h,peak+depth,y-h-d,WHITE if snow else tint[4])
    for u in range(w+1):
        a=x+u;b=y-h+round(abs(u-w/2)*h/(w/2))
        s.vline(a,b-2,b+4,TIMBER[0]).vline(a,b-1,b+2,TIMBER[2]).set(a,b+2,TIMBER[4])
        s.vline(a,b-2,b+(1 if snow else 0),FROST[2] if snow else tint[1])
        s.vline(a,b-2,b-1,WHITE if snow else tint[3])
        if snow and u%13==2:s.vline(a,b,b+rng.randrange(2,6),FROST[3])

def sign(s,x,y,k):
    s.hline(x-3,x+10,y-4,INK).vline(x+8,y-4,y,INK).vline(x,y-4,y,INK)
    frame(s,x-2,y,13,11,TIMBER)
    s.rect(x-1,y+1,11,9,[BERRY,TEAL,HONEY,VIOLET,BERRY,LARCH,TEAL][k][1])
    if k==0:s.rect(x,y+3,1,5,LIGHT).rect(x,y+5,9,2,LIGHT).rect(x+1,y+3,2,1,LIGHT).set(x+8,y+7,LIGHT)
    if k==1:s.line(x+1,y+8,x+6,y+3,LIGHT).line(x+3,y+2,x+7,y+6,LIGHT)
    if k==2:star(s,x+4,y+5)
    if k==3:s.rect(x,y+3,9,5,LIGHT).line(x,y+3,x+4,y+6,BERRY[1]).line(x+4,y+6,x+8,y+3,BERRY[1])
    if k==4:
        s.ellipse(x+4,y+5,4,2,GOLD)
        for i in (1,4,7):s.line(x+i,y+4,x+i-1,y+5,LIGHT)
    if k==5:
        for i in range(3):s.hline(x+4-i*2,x+4+i*2,y+2+i*2,LIGHT)
        s.vline(x+4,y+2,y+8,LIGHT)
    if k==6:s.ellipse(x+3,y+5,3,2,LIGHT).line(x+5,y+5,x+8,y+3,LIGHT).line(x+5,y+5,x+8,y+7,LIGHT).set(x+2,y+4,TEAL[0])

def building(snow,noel,k):
    w,h=[(82,77),(67,67),(75,92),(64,64),(78,69),(68,78),(67,67)][k]
    rng=random.Random(400+k)
    s=Sprite(w,h)
    c=[BERRY,TEAL,HONEY,VIOLET,BERRY,LARCH,TEAL][k]
    trim=BIRCH;side=[22,20,20,18,22,16,20][k]
    l=5;right=w-side-5;center=(l+right)//2
    foot=h-5;top=foot-[33,29,32,28,30,33,26][k]
    rise=[23,17,18,17,18,27,18][k]
    # Recessed plank side wall and staggered foundation.
    for j in range(side+1):
        x=right+j;y=foot-j//2
        s.vline(x,top-j//2,y,c[1 if j%4 else 0])
        s.vline(x,top+6-j//2,y-3,c[1 if j%4 else 0])
        s.vline(x,y-3,y,SLATE[1]).set(x,y-2,SLATE[2])
        if j%6==0:s.vline(x,y-3,y,SLATE[0])
    s.rect(l,top,right-l,foot-top,c[2])
    for i in range(l,right,4):
        s.vline(i,top,foot,c[1]).vline(i+1,top,foot,c[3])
    s.rect(l,foot-4,right-l,5,SLATE[1])
    for dx in range(l+1,right-3,6):s.rect(dx,foot-3,5,3,SLATE[3]).hline(dx,dx+3,foot-3,SLATE[4])
    for x in (l,right-2,right+side-2):
        off=0 if x<right else side//2
        s.rect(x,top-off,3,foot-top-3,BIRCH[1]).rect(x,top-off,2,foot-top-4,trim[3])
    # Gable and braces.
    poly(s,c[2],(l,top),(center,top-rise),(right,top))
    for i in range(1,rise,3):
        n=round((right-l)/2*(1-i/rise));s.hline(center-n,center+n,top-i,c[1])
    for d in [-1,1]:
        s.line(center,top,center+d*(center-l-2),top-1,BIRCH[4])
        s.line(center+7*d,top,center+14*d,top-8,trim[3])
    if k!=2:
        x=right+side//2-3;y=max(1,top-rise-side//2-3)
        frame(s,x,y,8,19,TIMBER)
        for j in (4,8,12):s.hline(x+1,x+6,y+j,TIMBER[1])
        s.rect(x-1,y,10,4,SLATE[0]).rect(x-1,y,10,2,WHITE if snow else TIMBER[3])
    roof(s,l-3,top,right-l+6,rise,side,snow,rng,TEAL if k in (0,4,6) else SLATE)
    if k==2:
        frame(s,center-11,14,23,36,HONEY)
        for x in [center-9,center+6]:
            s.rect(x,31,4,16,BIRCH[4]).rect(x+1,34,2,10,HONEY[1])
        for j in (14,32,45):s.rect(center-12,j,25,3,INK).hline(center-12,center+12,j,BIRCH[3])
        for r,col in [(9,INK),(8,GOLD),(7,SLATE[1]),(6,LIGHT)]:s.ellipse(center,23,r,r,col)
        for i in range(12):
            a=i*math.pi/6;s.set(center+round(5.5*math.cos(a)),23+round(5.5*math.sin(a)),INK)
        for i in range(13):
            s.rect(center-i,3+i,2*i+1,1,SLATE[0])
            s.hline(center-i+2,center,3+i,TEAL[2]) if i>3 else None
        star(s,center,5)
    else:
        window(s,center-5,top-11,11,10)
        if k in (0,5,6):
            s.rect(center-9,top+1,19,3,INK)
            for i in range(center-8,center+9,3):s.rect(i,top-3,2,5,TIMBER[3])
            s.hline(center-9,center+9,top-3,WHITE if snow else trim[4])
    # Side window, recessed light.
    for j in range(5,side-4):
        x=right+j;y=foot-j//2-9
        s.vline(x,y-13,y,BIRCH[1]).vline(x,y-12,y-1,GOLD if j%5 else TIMBER[0])
        s.vline(x,y-7,y-6,TIMBER[0])
    # Ground floor.
    door=center if k not in [1,3,4,6] else l+9
    for a,b in [(l+4,door-8),(door+8,right-4)]:
        if b-a<6:continue
        window(s,a,foot-21,b-a+1,14)
        s.rect(a-1,foot-7,b-a+3,3,TIMBER[1]).hline(a-1,b+1,foot-7,WHITE if snow else LARCH[3])
        if k==4:
            for x in range(a+3,b-1,6):s.ellipse(x,foot-10,2,1,HONEY[1]).set(x,foot-11,LIGHT)
        if k==3:
            frame(s,b-5,foot-13,8,13,BERRY);s.hline(b-4,b+1,foot-10,INK)
        if k==6:
            for i in range(3):s.ellipse(b-3-i*5,foot-3,3,3,TEAL[0]).ellipse(b-3-i*5,foot-3,2,2,TEAL[2])
    frame(s,door-7,foot-24,15,24,trim);frame(s,door-5,foot-22,11,22,TIMBER)
    window(s,door-3,foot-20,7,8)
    s.rect(door-3,foot-9,6,6,TIMBER[1]).rect(door-3,foot-9,5,5,TIMBER[2]).rect(door+3,foot-11,2,2,GOLD)
    frame(s,door-10,foot-1,21,5,SLATE);s.rect(door-9,foot,19,2,BIRCH[2])
    if k in (3,4,1):
        for x in range(l-2,right+1):
            s.vline(x,top+1,top+7-(x//2)%2,INK)
            s.vline(x,top+1,top+5-(x//2)%2,(BIRCH if (x//4)%2 else (TEAL if k==1 else BERRY))[3])
    else:
        s.rect(door-10,foot-26,21,4,INK).rect(door-10,foot-27,21,3,SLATE[2]).rect(door-10,foot-27,21,2,WHITE if snow else trim[3])
    sign(s,right+side-9,foot-30,k)
    if k==4:
        # Split pastry shop frontage: mansard over the counter and copper vent.
        aw=right-3
        for u in range(l+16,aw):
            s.rect(u,foot-23,1,6,BERRY[0]).vline(u,foot-23,foot-20+(u%4 in (1,2)),BIRCH[4] if u//4%2 else BERRY[3])
        for u in range(l+18,aw-2,6):s.ellipse(u,foot-5,2,1,HONEY[3]).set(u-1,foot-6,BIRCH[4])
        s.rect(l+16,foot-4,aw-l-16,2,TIMBER[1])
    if k==1:
        for u in (l+19,l+24,l+29):
            for v in (foot-6,foot-2):
                s.ellipse(u,v,3,2,TIMBER[0]).ellipse(u,v,2,1,TIMBER[3]).set(u,v,TIMBER[1])
    if k==6:
        for u in (right-6,right-4):
            s.line(u,foot-1,u-6,top-6,SLATE[0]).line(u-6,top-6,u-9,top-3,SLATE[1])
        s.ellipse(right-7,foot-12,5,5,BERRY[3],False)
        s.ellipse(right-7,foot-12,4,4,WHITE,False)
    if k==0:
        for dx in [l+2,right-9]:
            s.rect(dx,top-3,7,4,TEAL[1]).hline(dx,dx+6,top-3,WHITE if snow else LARCH[3])
        for u in [door-8,door+8]:
            frame(s,u-1,foot-21,4,7,TIMBER);s.rect(u,foot-19,2,3,LIGHT)
    if k==5:
        for u,c0 in [(0,BERRY),(4,HONEY)]:
            s.line(right+3+u,foot-3,right-2+u,foot-24,c0[0]).line(right+4+u,foot-3,right-1+u,foot-24,c0[3])
    if k==2:
        s.rect(center-6,34,13,10,HONEY[1])
        for u in [center-4,center+1]:s.rect(u,35,4,8,SLATE[1]).hline(u,u+3,41,GOLD)
    if noel:
        garland(s,l,right-1,top+2)
        s.ellipse(door,foot-15,4,4,LARCH[0]).ellipse(door,foot-15,3,3,LARCH[2]).ellipse(door,foot-15,2,2,TIMBER[1])
        bow(s,door,foot-12)
    if snow:
        for x in (l,right-4,right+side-6):
            y=foot-(x-right)//2 if x>right else foot
            s.ellipse(x,y,4,2,ICE).ellipse(x-1,y-1,3,1,WHITE)
    return s.outline(SLATE[0]).crop(1,1,s.w,s.h)

def stall(snow,noel,k):
    s=Sprite(48,43);c=[LARCH,BERRY,VIOLET][k]
    frame(s,7,11,37,25,TIMBER)
    s.rect(8,15,33,17,TIMBER[0])
    for i in [5,36]:frame(s,i,12,4,28,TIMBER)
    frame(s,3,29,37,13,TIMBER)
    for i in range(5,38,4):s.vline(i,32,39,TIMBER[1]).vline(i+1,32,39,TIMBER[3])
    poly(s,TIMBER[1],(39,30),(45,27),(45,37),(39,41))
    for u in range(11):
        s.hline(7-u//2,45-u//2,5+u,c[0])
        for j in range(7):
            x=8-u//2+j*5
            s.hline(x,x+4,5+u,(BIRCH if j%2 else c)[3 if u<7 else 2])
    s.rect(2,15,39,3,INK)
    for j in range(7):
        x=3+j*5
        s.rect(x,15,5,3,(BIRCH if j%2 else c)[2]).rect(x+1,18,3,1,c[1])
    s.rect(7,3,39,3,WHITE if snow else BIRCH[3]).rect(8,5,37,1,ICE if snow else BIRCH[2])
    for u in range(9,36,6):
        if k==0:
            s.rect(u,26,5,4,HONEY[2]).hline(u,u+4,27,BIRCH[3])
            for j in (0,1,3):s.ellipse(u+j,24+j%2,1,1,(BERRY,LARCH,HONEY)[u//6%3][3]).set(u+j,23,GOLD)
        elif k==1:
            s.rect(u,24,4,5,BIRCH[3]).rect(u,24,3,4,WHITE).hline(u,u+2,24,TIMBER[2]).rect(u+3,25,2,2,BIRCH[3])
            if u%4==1:s.vline(u,21,22,ICE)
        else:
            a=21+u%4;s.rect(u,a,5,29-a,(BERRY,TEAL,VIOLET)[u//6%3][3]).vline(u+2,a-1,28,GOLD).hline(u,u+4,a+2,GOLD)
    s.rect(2,29,39,3,TIMBER[1]).hline(2,40,29,BIRCH[4])
    for x in (5,37):s.rect(x,19,3,5,GOLD).vline(x+1,19,22,LIGHT)
    frame(s,16,31,11,9,c);star(s,21,35)
    if noel:garland(s,2,40,14,1);bow(s,24,5)
    return s.outline(TIMBER[0]).crop(1,1,s.w,s.h)

def flowers(s,x,y,rng,n):
    for i in range(n):
        a=x+rng.randint(-7,7);b=y-rng.randint(4,12)
        s.vline(a,b,y,LARCH[2]).line(a,y-1,a+rng.choice([-3,3]),y-4,LARCH[3])
        c=rng.choice([VIOLET,BERRY,HONEY,TEAL])
        s.rect(a-1,b,3,2,c[2]).rect(a,b-1,1,4,c[3]).set(a,b,c[4])
def prop(pic,w,h,snow,noel):
    s=Sprite(w,h);r=s.rect;x=w//2
    if pic=='lamp':
        frame(s,5,7,3,25,TEAL);r(3,30,7,3,TEAL[0]).rect(4,28,5,4,TEAL[1]).rect(4,28,5,1,GOLD)
        r(2,6,8,9,TEAL[0]).rect(3,7,6,6,GOLD).rect(4,7,3,5,LIGHT).rect(5,7,1,6,TIMBER[1])
        poly(s,TEAL[1],(1,6),(5,1),(10,6));r(1,6,10,1,INK).rect(3,4,5,1,WHITE if snow else TEAL[3]).rect(4,2,3,2,GOLD)
        if noel:bow(s,6,17)
    elif pic in ('wild','meadow'):
        rng=random.Random(w)
        for i in range(14 if w>30 else 3):
            a=rng.randint(5,w-6);b=rng.randint(9,h-3)
            for dx in (-3,2,0):
                s.ellipse(a+dx,b,3,2,LARCH[1]).ellipse(a+dx,b-1,2,1,LARCH[3])
                if snow:s.ellipse(a+dx,b-2,2,1,FROST[3]).hline(a+dx-1,a+dx,b-3,WHITE)
                r(a+dx,b,2,2,BERRY[2]).set(a+dx,b,BERRY[4])
            if not snow:flowers(s,a,b+2,rng,4)
        if not snow:return s
    elif pic=='rock':
        for x,y,w in [(11,14,9),(34,15,8),(21,18,11)]:
            s.ellipse(x,y,w,5,SLATE[0]).ellipse(x-1,y-1,w-1,4,SLATE[2])
            s.ellipse(x-2,y-3,w-3,3,WHITE if snow else SLATE[4])
        for a,b in [(13,8),(26,4),(19,2)]:
            poly(s,TEAL[0],(a,17),(a-4,b+3),(a,b),(a+4,b+3),(a+2,17))
            poly(s,'5ca2cb',(a,16),(a-3,b+4),(a,b+1),(a+3,b+4),(a+1,15))
            s.vline(a-1,b+3,12,'a1eced').vline(a,b+2,b+4,WHITE)
    elif pic=='scope':
        for u in [-11,0,11]:
            s.line(17,17,17+u,33,TIMBER[0]).line(18,17,18+u,33,HONEY[2])
            r(16+u,32,4,2,SLATE[1])
        s.ellipse(17,17,3,3,SLATE[1])
        for u in range(26):
            y=18-u//2;t=2+u//8
            c=SLATE if u in [0,2,8,9,18,19,24,25] else HONEY
            s.vline(4+u,y-t,y+t,c[1]).vline(4+u,y-t,y+1,c[3]).set(4+u,y-t+1,c[4])
        s.ellipse(30,6,2,5,TEAL[1]).ellipse(30,5,1,3,TEAL[3]).set(30,3,WHITE)
    elif pic=='deer':
        for a in [7,12,21,25]:
            r(a,24,3,11,TIMBER[1]).rect(a,34,3,2,SLATE[0]).rect(a,25,1,7,TIMBER[3])
        s.ellipse(16,22,13,7,TIMBER[1]).ellipse(15,21,12,6,TIMBER[3]).ellipse(15,25,8,3,BIRCH[3])
        r(2,16,4,5,BIRCH[4]).rect(3,17,5,3,TIMBER[3])
        for a in [8,12,15,18]:s.set(a,18+a%3,BIRCH[4])
        s.ellipse(26,18,5,9,TIMBER[2]).ellipse(28,18,3,6,BIRCH[3])
        for a in (24,31):
            s.line(a,12,a-3,4,BIRCH[1]).vline(a,2,9,BIRCH[2]).hline(a-4,a,6,BIRCH[2]).vline(a-4,3,6,BIRCH[2])
        s.ellipse(28,13,7,6,TIMBER[3]).ellipse(21,10,4,2,TIMBER[2]).hline(18,21,10,BIRCH[3])
        r(31,14,7,4,BIRCH[4]).rect(30,11,2,3,INK).set(30,11,WHITE).rect(36,13,4,3,RED if noel else INK)
        r(21,18,11,3,BERRY[2]).rect(28,21,3,3,GOLD).rect(22,18,7,1,BERRY[4])
    elif pic=='fire':
        for i in range(12):
            a=round(22+math.cos(i*.524)*16);b=round(30+math.sin(i*.524)*4)
            s.ellipse(a,b,4,2,SLATE[1]).ellipse(a-1,b-1,3,1,SLATE[3])
        for a in [13,22]:
            r(a,26,11,5,TIMBER[1]).rect(a,26,10,2,TIMBER[3]);s.ellipse(a,28,2,2,BIRCH[2])
        for u in range(-10,11):
            y=26-int((11-abs(u))*(1.6+.6*math.sin(u*1.21)))
            s.vline(22+u,y,27,BERRY[3]).vline(22+u,y+4,28,HONEY[3])
            if abs(u)<7:s.vline(22+u,18+abs(u),28,LIGHT)
    elif pic=='gate':
        for a in (5,55):
            frame(s,a,7,5,34,TIMBER)
            for j in range(4):r(a,11+j*7,5,4,BERRY[2]).rect(a+1,11+j*7,2,4,BERRY[4])
            r(a-2,37,9,4,FROST[2]).rect(a-2,37,8,2,WHITE)
        frame(s,2,5,61,13,BERRY);r(1,4,63,3,WHITE).rect(4,3,29,2,WHITE)
        for u in range(5,60,4):
            r(u,9,2,2,WHITE).rect(u+2,11,2,2,WHITE)
        s.ellipse(32,11,9,9,TEAL[0]).ellipse(32,10,8,8,TEAL[2])
        for u in range(6):s.hline(32-u,32+u,6+u,LIGHT)
        r(30,12,5,2,WHITE)
    else:raise ValueError(pic)
    return s.outline(LARCH[0] if pic in ('wild','meadow') else SLATE[0]).crop(1,1,s.w,s.h)
RED=BERRY[3]

# World-space textures. No screen-space brush strokes or upscaled antialiasing.
def terrain(green):
    from math import sin,cos
    W,H=1284,374
    img=Image.new('RGB',(W,H));d=ImageDraw.Draw(img)
    def col(c):return '#'+c
    def box(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),fill=col(c))
    def line(a,b,c):d.line([a,b],fill=col(c))
    def shape(c,*p):d.polygon(p,fill=col(c))
    def oval(x,y,a,b,c):d.ellipse([x-a,y-b,x+a,y+b],fill=col(c))
    def mix(a,b,t):return ''.join('%02x'%round(int(a[j:j+2],16)*(1-t)+int(b[j:j+2],16)*t) for j in [0,2,4])
    rng=random.Random(1128);R=rng.randint;pick=rng.choice
    for y in range(130):box(0,y,W,1,mix('83cae4' if green else '739ccf','fff1c7' if green else 'ffe0cd',min(1,(y/95)**.82)))
    oval(924,33,15,15,'fff3cc')
    for x in range(-12,W,51):
        y=R(12,55)
        for i in range(7):
            a=x+R(-14,21);w=R(5,14);h=R(2,5)
            for j in range(h):
                box(a-w+j*2,y-j,w*2+1-4*j if w>2*j else 2,1,'ffecd9' if j>0 else 'ebd9d2')
        box(x-21,y+2,18,1,'ffead9')
    # Two ridges. Use fractured rock planes and snow chutes cut to the ridgeline.
    for depth in range(2):
        for x in range(-65,W+56,94 if depth else 76):
            y=R(43,68) if depth else R(12,39)
            if x>1000:y-=9
            c=['a1b6d0','c0d0e0','dce5ec','fdf2e1'] if not depth else ['6b86ab','849cbe','c2d4e5','fff7ea']
            for u in range(-92,96):
                z=abs(u);a=x+u
                b=y+int(z*.62+sin(u*.32)*2+sin(u*.89)*.9+max(0,10-z)*-.23)
                side=0 if u>0 else 1
                if b<127:box(a,b,1,128-b,c[side])
                talus=int(6+11*abs(sin(u*.16))+.6*sin(u*.63)*7)
                tip=max(1,round(14-z*.38+3*sin(u*.4)+sin(u*1.6)))
                box(a,b,1,tip,c[2+side])
                if z<55:
                    for j in range(0,talus+tip,2):
                        if j<tip:continue
                        dx=(j-tip)//2
                        box(a+(dx if u>=0 else -dx),b+j,1,2,c[side+1] if u%9<3 else c[side])
            for i in [-1,1]:
                for n in range(4):
                    a=x+i*R(1,16);b=y+round(abs(a-x)*.8)+6
                    shape(c[2] if i>0 else c[3],(a,b),(a+R(2,6)*i,b+3),(a+i*R(3,14),b+R(12,23)))
    for row in range(3):
        tone=(['84b7af','608e8b','416a6b'] if green else ['96afc7','6c89a6','496781'])[row]
        for x in range(-6,W+7,3+row):
            b=round(92+row*11+sin(x*.034)*6+cos(x*.014)*5)
            h=R(7,19+row*5)
            box(x,b,8,34,tone)
            for j in range(0,h,4):
                m=1+j//5
                shape(tone,(x,b-h+j-6),(x-m,b-h+j+4),(x+m,b-h+j+4))
                if row==2:line((x,b-h+j-4),(x-m,b-h+j+3),'72a099' if green else '85a0b9')
    # Glades are broad irregular patches containing short hand-designed tufts.
    field='9bc578' if green else 'e3effa'
    for x in range(W):
        y=round(100+4*sin(x*.04)+5*cos(x*.012))
        box(x,y,1,H-y,field);box(x,y,1,4,'638e6c' if green else 'b6cfe7')
        box(x,y,1,1,'c7df91' if green else WHITE)
    for j in range(520):
        a,b=R(0,W),R(115,H);w=R(5,35)
        color=pick(['8fba70','a8ca76','b1d17d','91bf7a'] if green else ['dbeaf9','eaf4fa','d1e4f6','f3f8fb'])
        for dx in range(-w,w):
            h=int((w-abs(dx))*.23+sin(dx*.33)*1.8+1.3)
            if h>0:box(a+dx,b-h,1,h*2,color)
    # Map each pixel to a distance from a road centreline. Fade the
    # cobbles into gravel and then a cut grass/snow verge, including bends.
    yy,xx=np.mgrid[:H,:W];dist=np.full((H,W),1000.0);town=np.zeros_like(dist)
    def way(points,w,stone):
        for (x,y),(a,b) in zip(points,points[1:]):
            l=max(0,min(x,a)-w-12);r=min(W,max(x,a)+w+12);t=min(y,b)-w-8;z=max(y,b)+w+8
            X=xx[t:z,l:r]-x;Y=yy[t:z,l:r]-y
            i=a-x;j=b-y
            f=np.clip((X*i+Y*j*4)/(i*i+j*j*4),0,1)
            v=np.hypot(X-i*f,2*(Y-j*f))-w
            dist[t:z,l:r]=np.minimum(dist[t:z,l:r],v)
            if stone:town[t:z,l:r]=np.maximum(town[t:z,l:r],np.clip((8-v)*.08,0,1))
    way([(22,184),(114,184),(165,211),(192,211),(268,173),(321,173),(373,196)],16,False)
    way([(306,176),(352,154),(421,154),(488,187),(646,187),(714,153),(825,153),(887,184)],24,True)
    way([(427,154),(482,127),(539,155),(574,135),(607,144),(645,128),(710,159)],14,True)
    way([(568,126),(566,149),(596,165),(596,202),(655,231),(706,231),(755,206),(826,172)],15,True)
    way([(434,162),(467,179),(467,217),(511,239),(615,239),(662,215)],16,True)
    way([(919,186),(976,158),(1055,194),(1157,194),(1201,172)],15,False)
    way([(848,164),(912,190),(997,190),(1050,219)],13,False)
    way([(315,182),(271,204),(207,226),(168,273),(98,305)],12,False)
    way([(329,302),(424,302),(497,266),(560,265),(618,237),(704,277),(768,301)],14,False)
    way([(468,212),(429,249),(420,305)],13,False)
    way([(870,184),(820,209),(820,247)],15,True)
    way([(1157,194),(1135,232),(1157,258),(1157,316),(1220,332)],13,False)
    way([(245,165),(282,148),(342,154)],12,False)
    noise=np.random.default_rng(12).normal(0,.84,(H,W))
    dist+=noise+np.sin(xx*.38+yy*.34)+.65*np.sin(xx*.14-yy*.5)
    px=img.load()
    def rgb(c):return tuple(bytes.fromhex(c))
    curb=[rgb(c) for c in (['739660','c4d07a','e6bf82','a78362','ddad70','efd08c'] if green else ['c8dcee','f9fbff','d8e6f5','a9bed7','bacee0','ccdbef'])]
    bricks=['c39775','dfb98f','e4c098','d7ae88','edd0aa'] if green else ['a7a5b4','bab6bf','cec6c4','c3bfc4','d8cfcc']
    tile=[[rgb(mix(c,h,a)) for c in bricks] for h,a in [('ffffff',0),('fff8eb',.42),('716c7c',.43)]]
    for y,x in zip(*np.where(dist<5)):
        y,x=int(y),int(x);e=dist[y,x];k=town[y,x]
        if e>0:
            px[x,y]=curb[0 if e>3 else 1 if e>1 else 3];continue
        if k>.35 and 330+sin(y*.32)*9+e<x<870+sin(y*.24)*10-e:
            # Hand-laid herringbone. Soft snow fills a few low joints.
            u=x+2*y;v=x-2*y;row=v//10;u+=((row%2)*8)
            n=(row*977+u//16*71)%89
            joint=u%16<2 or v%10<2
            band=2 if joint else 1 if v%10>=8 or u%16<4 else 0
            px[x,y]=tile[band][1+n%4] if e<-2 else curb[2]
            if not green and (k<.88 or e>-6 or n%12==4):px[x,y]=curb[5 if not joint else 4]
        else:px[x,y]=curb[5 if e<-3 else 4]
    # Slab edges and tufts follow topography. No grass in the path centres.
    for j in range(4600 if green else 2700):
        a,b=R(4,W-5),R(114,H-2)
        if dist[b,a]<0:
            if town[b,a]<.45 and j%3==0:box(a,b,R(2,4),1,'c7a372' if green else 'e5eff9')
            continue
        if green:
            for k in range(2,5):
                u=a+R(-3,3);h=R(1,3)
                line((u,b),(u+k-3,b-h),pick(['547e5a','7da654','70a160']))
                box(u+k-3,b-h,1,1,pick(['d6dc76','bcdb86']))
            if j%10==1 and sin(a*.048+b*.032)>-.4:
                c=pick(['bd6880','845ab2','e5a343','7388c7'])
                for u in (-3,0,3):
                    v=b+R(-2,1);box(a+u,v-2,2,3,c);box(a+u,v-3,2,1,'fff3cb')
        elif j%18==0:
            w=R(3,9)
            oval(a,b,w+1,2,'b7cde7');oval(a-1,b-1,w,2,'d3e5f6');oval(a-2,b-2,w-2,1,WHITE)
        else:
            box(a,b,R(1,4),1,pick([WHITE,WHITE,'c1d9ee']));box(a+4,b+1,1,1,WHITE)
    # Broken verge stones, half-buried pavers and clumps of tall grass.
    for j in range(3600):
        a,b=R(7,W-8),R(114,H-4)
        e=dist[b,a]
        if abs(e-7)<5 and j%2==0:
            for u in [a-3,a+2]:
                v=b+R(-1,1)
                box(u,v,5,2,'897a62' if green else '9db7d1')
                box(u+1,v-1,3,2,'e7c797' if green else WHITE)
        elif e<-4 and (town[b,a]<.3 or a<321 or a>876):
            if j%2==0:
                box(a,b,3,1,'dfaf70' if green else 'b5c9dd')
                box(a+4,b-1,2,1,'fff1c4' if green else 'ecf4ff')
        elif e>7 and green and math.sin(a*.064+b*.085)>.60:
            for u in range(4):
                x=a+u*2;y=b+R(-1,1)
                line((x,y),(x+u-2,y-u-1),LARCH[2])
                box(x+u-2,y-u-1,2,1,'d2dd7a')
    # Lake: a frozen inlet with shelves, snow banks and a worn timber pier.
    shore=np.zeros((H,W),dtype=bool)
    for y in range(236,344):
        for x in range(776,1000):
            a=(x-887)/98;b=(y-291)/42;q=math.atan2(b,a)
            e=(1-math.hypot(a,b)+.04*sin(q*6)+.018*cos(q*15)+.018*sin(x*.3)-.18*math.exp(-((x-953)/31)**2-((y-262)/18)**2))*50
            if e<-5:continue
            c=['537e76','81a78d','c6d07b','4c9aaa','61b5bf','70c8ca'] if green else ['a1bbd7','c6d9ef','fffdf6','719bbf','91bcd8','b7dfea']
            level=2 if e<-2 else 1 if e<0 else 0 if e<1 else 3 if e<3 else 4 if e<7 else 5
            px[x,y]=rgb(c[level]);shore[y,x]=e>3
    for i in range(230):
        a,b=R(792,972),R(252,329)
        if not shore[b,a] or not shore[b,a+9]:continue
        if not green and i%7==0:
            for k in range(6):line((a,b+k),(a+10,b-5+k),'ccebf4')
        line((a,b),(a+R(2,8),b),pick(['e1f6f4','8ec8d8'] if not green else ['9edade','4fa4ad']))
    for a,b in [(806,267),(828,327),(963,268),(947,329),(981,294),(863,251),(810,316)]:
        for j in range(6):
            u=a+R(-9,9);v=b+R(-2,2)
            oval(u,v,4,3,DARK);oval(u,v-1,4,2,SLATE[3]);oval(u-1,v-2,3,2,WHITE if not green else LARCH[3])
    # Project the pier planks and posts on the same plane as the stone road.
    for i in range(56):
        x=765+i;y=294-i//2
        box(x,y,1,18,TIMBER[0]);box(x,y+1,1,13,TIMBER[2])
        if i%6:box(x,y+1,1,13,TIMBER[3] if i%6==1 else BIRCH[2])
        if i%6==0:box(x,y,1,16,TIMBER[1])
        if i%6==3:box(x,y+3,1,1,TIMBER[0]);box(x,y+11,1,1,TIMBER[0])
        box(x,y,1,2 if not green else 1,WHITE if not green else BIRCH[3])
    for i in [0,24,53]:
        for j in [0,14]:
            x=765+i;y=294-i//2+j
            box(x-2,y-7,5,11,TIMBER[0]);box(x-1,y-6,2,9,TIMBER[2])
            oval(x,y-7,2,1,WHITE if not green else BIRCH[3])
    # Ski run opens up toward the viewer; tracks fade under wind-blown snow.
    for j in range(H-98):
        x=round(1136+sin(j*.043)*16);w=round(30+min(30,j*.24)+3*sin(j*.14));y=98+j
        box(x-w,y,w*2,1,'a4bfd9');box(x-w+4,y,w*2-8,1,'d3e4f2');box(x-w+8,y,w*2-16,1,'f8f9ff')
        for u in [-22,-19,13,16]:box(x+u+round(sin(j*.075)*10),y,1,1,'c6def4')
        # Carved banks and hard-packed grooves, with an occasional drift.
        for sign in (-1,1):
            k=x+sign*w
            for u in range(1,6):
                box(k+sign*u,y,1,1,['a1bdd7','bdd4ea','dae9f9','ffffff','c2d7e8'][u-1])
            if j%7==1:
                box(k+sign*R(3,8)-3,y,7,2,'bed7e8')
                box(k+sign*5-2,y-1,4,2,'fffcf9')
        if j%4==1:box(x+R(-w+8,w-8),y,R(2,7),1,'dfedf9')
    for a in (1060,1166,1264):
        b=54-(a-1016)//6
        box(a,b,6,117-b,SLATE[0]);box(a+1,b,3,116-b,SLATE[3]);box(a-7,b-1,20,4,SLATE[0]);box(a-7,b-2,20,2,WHITE)
        for i in range(2):
            oval(a-4+i*12,b+2,3,3,SLATE[1]);oval(a-4+i*12,b+2,1,1,ICE)
    line((1016,54),(1284,9),SLATE[0])
    for i in range(11):
        for a in (-1,1):
            x=round(1136+sin(i*26*.043)*16+a*(31+min(30,i*6)));y=101+i*26
            box(x,y-15,2,16,SLATE[1]);box(x+1,y-15,1,15,SLATE[3])
            shape(BERRY[2] if i%2 else TEAL[2],(x+2,y-15),(x+13,y-13),(x+2,y-7))
            box(x+3,y-13,3,2,LIGHT)
    return Sprite(W,H,px=np.array(img.convert('RGBA')))

def lodge(noel):
    import _furniture as f
    from _farmstead import sofa_cn
    s=Sprite(342,118,INK)
    for y in range(4,85,5):
        s.rect(4,y,334,4,TIMBER[2]).hline(5,336,y,TIMBER[3])
        for x in range(12+y*7%41,337,41):s.vline(x,y,y+3,TIMBER[1]).set(x-3,y+1,TIMBER[4])
    s.rect(7,9,76,74,TEAL[1])
    for x in range(8,78,7):
        for y in range(10,82,6):s.rect(x,y,6,5,TEAL[3]).hline(x,x+5,y,TEAL[4])
    for x in (4,84,257,331):frame(s,x,4,7,83,TIMBER)
    for y in (3,80):frame(s,4,y,334,6,TIMBER)
    for y in range(86,115,5):
        s.rect(4,y,334,4,BIRCH[2]).hline(5,336,y,BIRCH[3])
        for x in range(14+17*(y%2),331,34):s.vline(x,y,y+3,TIMBER[1]).hline(x+4,x+17,y+2,TIMBER[3])
    for x in (26,111,201,282):
        frame(s,x-4,20,42,38,TIMBER)
        s.rect(x,24,34,28,ICE).rect(x,41,34,11,FROST[3])
        for a in [x+3,x+11,x+27]:
            for k in range(9):
                u=(k%5)//2+k//6;s.rect(a-u,33+k,2*u+1,1,LARCH[1]).set(a-u,33+k,WHITE)
        for a in (x,x+18):
            for b in (24,39):s.frame(a,b,16,13,BIRCH[4]).line(a+1,b+7,a+6,b+2,WHITE)
        for a in (x-5,x+33):
            s.rect(a,19,6,37,BERRY[0]).rect(a+1,20,4,35,BERRY[2]).vline(a+3,21,55,BERRY[3]).rect(a,42,6,3,BIRCH[3])
        frame(s,x-6,54,46,4,BIRCH)
    for x in [20,61,148,234,301]:
        s.vline(x,8,17,INK);frame(s,x-4,15,9,9,HONEY);s.rect(x-2,17,5,5,LIGHT)
    if noel:garland(s,7,333,10,4)
    for x,w in [(122,49),(212,42),(267,57)]:
        frame(s,x,94,w,14,BERRY)
        for a in range(x+4,x+w-3,4):s.rect(a,97,2,8,BERRY[3]).set(a,104,LIGHT)
    for obj,x,b in [(f.bathtub(),14,100),(f.toilet(),63,100),(f.towel(),60,74),
                    (f.kitchen_base().crop(21,0,31,22),92,100),(f.chair(),128,100),
                    (f.dining_table(),139,100),(f.chair('left'),163,100),(sofa_cn(39),216,100),
                    (f.bed(),270,100),(f.bookshelf(),311,100)]:
        s.blit(obj,x,b-obj.h)
    frame(s,175,52,24,50,TIMBER);s.blit(f.door_leaf(18,44),178,55)
    frame(s,203,66,9,12,SLATE);s.rect(205,68,5,3,TEAL[4]).rect(204,73,7,3,SLATE[0])
    if noel:bow(s,186,61)
    return s

def build():
    out={'summerGround':terrain(True),'winterGround':terrain(False)}
    for mode in ('snow','bloom','noel'):
        snow=mode!='bloom';noel=mode=='noel'
        for pic,func,n in [('house',building,7),('fir',spruce,4),('stall',stall,3)]:
            for i in range(n):out[mode+pic+str(i)]=func(snow,noel,i)
        for pic,w,h in [('wild',24,17),('meadow',68,35),('lamp',12,34),('rock',45,23),('deer',42,38),('scope',35,36),('fire',45,38),('gate',65,42)]:
            out[mode+pic]=prop(pic,w,h,snow,noel)
        out[mode+'room']=lodge(noel)
    return out
