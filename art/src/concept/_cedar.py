"""Snow Cedar. 342 x 196 camera. Draw in world pixels; left-lit timber,
sloped roofs, blue shadows falling NE on a 2:1 ground plane. Feet at bottom centre."""
import math, random
import numpy as np
from PIL import Image, ImageDraw
from pixelkit import P, Sprite

# Shadow, body, reflected light, sun, rim.
TIMBER=[c[1:] for c in P.cedar_timber]
LARCH=[c[1:] for c in P.cedar_larch]
FROST=[c[1:] for c in P.cedar_frost]
SLATE=[c[1:] for c in P.cedar_slate]
BERRY=[c[1:] for c in P.cedar_berry]
HONEY=[c[1:] for c in P.cedar_honey]
VIOLET=[c[1:] for c in P.cedar_violet]
TEAL=[c[1:] for c in P.cedar_teal]
BIRCH=[c[1:] for c in P.cedar_birch]
SUMMER=[c[1:] for c in P.cedar_summer]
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
def spruce(snow,noel,k,wind=0):
    # A rooted spine at the bottom centre. Each fan has a different length,
    # pitch and overhang. The tip and the branch ends yield to the wind.
    w,h=[(29,48),(43,65),(55,82),(65,94)][k]
    s=Sprite(w,h);x=w//2;rng=random.Random(911+k)
    leaf=LARCH if snow else SUMMER
    frame(s,x-2,h-24,5,23,TIMBER)
    s.rect(x-4,h-4,9,3,TIMBER[1]).hline(x-3,x-1,h-4,TIMBER[3])
    def stem(y):
        return x+round((wind*(k+2)*.58+(-1 if k%2 else 1))*(1-y/h)**1.55)
    for y in range(5,h-10):
        s.rect(stem(y)-1,y,3,1,leaf[0]).set(stem(y),y,TIMBER[1])
    def fan(y,dx,drop,weight):
        # Clumps overlap along an arched limb. Leave air between the boughs.
        a=stem(y);side=1 if dx>0 else -1
        end=y+drop+wind*side*round(abs(dx)/24)
        n=max(3,abs(dx)//3)
        for j in range(n,-1,-1):
            q=j/n
            u=round(a+dx*q)
            b=round(y+(end-y)*q+math.sin(q*3.15)*2)+rng.choice((0,0,1,-1))
            r=max(2,round(weight*(1-.52*q)))
            v=rng.randrange(1,4)
            s.ellipse(u,b,r,r,leaf[0])
            for m in range(-r+1,r):
                z=abs(m)/r
                t=b-round((1-z*z)**.5*(r-1));base=b+round((1-z)*r)+rng.randrange(1,4)
                c=u+m
                s.vline(c,t,base,leaf[1])
                s.vline(c,t+1,base-rng.randrange(1,4),leaf[2+(side<0 and m%3>0)])
                s.set(c,base,leaf[0])
                if m==0:s.vline(c,base-2,base+v//2,leaf[1])
            # Plump caps, with a blue overhang and a broken rim of reflected light.
            rr=max(1,r-1)
            if snow:
                s.ellipse(u,b-2,rr+1,rr,FROST[1])
                s.ellipse(u,b-3,rr+1,rr,FROST[2 if side>0 else 3])
                s.ellipse(u-1,b-4,rr,max(1,rr-1),FROST[3 if side>0 else 4])
                if j%2==0:s.hline(u-rr,u,b-4,WHITE)
            else:
                s.ellipse(u,b-2,rr,rr,leaf[2+(side<0)])
                s.hline(u-rr,u,b-3,leaf[4 if j%3 else 3])
    rings=[4,5,6,7][k]
    for i in range(rings):
        fraction=i/(rings-1)
        y=round(h-20-k*3-fraction*(h-30-k*3))
        for side in (1,-1):
            p=(.85+.21*math.sin(.25+fraction*4.2)-.29*fraction)
            length=max(3,round((x-4)*p*rng.uniform(.84,1.08)))
            if i==rings-1:length=round(x*.27)
            fan(y+rng.randrange(-2,3),side*length,round(length*.37)+rng.randrange(0,4),3+k//2)
        if i<rings-1:
            fan(y+3,(-1 if i%2 else 1)*max(3,length//3),round(length*.33)+3,3+k//2)
    fan(7,2,5,3)
    fan(5,-2,5,2)
    if k>0:fan(h-17,-5,7,3)
    if noel:
        for j in range(3):
            z=round((x-3)*(.29+j*.22));yy=round(h*(.32+.2*j))
            for u in range(-z,z+1):
                v=yy+round(math.sin((u/z+1)*2.7+j)*3)
                a=stem(yy)+u
                s.set(a,v,HONEY[2])
                if (u+z)%6==0:
                    c=(BERRY[3],GOLD,TEAL[4],BIRCH[4])[(u//6+j)%4]
                    s.rect(a-1,v,3,3,leaf[0]).rect(a-1,v,2,2,c).set(a-1,v,LIGHT)
            if k>0:bow(s,stem(yy)+(-1)**j*z//2,yy-1)
        star(s,stem(5),5)
    return s.outline(leaf[0]).crop(1,1,w,h)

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
def reindeer(pose,fest=False):
    # 48x42, ground y=40. The muzzle reaches the grass at pose 4.
    s=Sprite(48,42)
    walk=pose in (5,6,7,8)
    gait=(0,1,0,-1)[(pose-5)%4] if walk else 0
    bob=1 if pose in (2,3,4,6,8) else 0
    for j,x in enumerate([12,24,8,21]):
        move=(1 if j in (0,3) else -1)*gait
        knee=x+move*2-(2 if j%2==0 else 0)
        hoof=x+move*4
        y=40-(2 if walk and move==1 else 0)
        for dx in range(3):
            shade=TIMBER[1 if j<2 or dx==2 else 2]
            s.line(x+dx,25,knee+dx,33,shade).line(knee+dx,33,hoof+dx,y-2,shade)
        s.rect(hoof,y-2,4,2,SLATE[0]).hline(hoof,hoof+2,y-3,BIRCH[3])
    s.ellipse(16,24+bob,12,7,TIMBER[1]).ellipse(15,23+bob,11,6,TIMBER[2])
    s.ellipse(14,22+bob,9,4,TIMBER[3]).ellipse(17,27+bob,7,2,BIRCH[3])
    for u in (9,12,15,19):s.set(u,20+bob+u%3,BIRCH[4])
    s.ellipse(5,20+bob-(pose==1)*2,3,2,BIRCH[4]).hline(3,6,21+bob-(pose==1)*2,TIMBER[3])
    x,y=[(29,14),(29,13),(31,17),(34,25),(35,32)][0 if walk else pose]
    y+=bob
    for j in range(10):
        u=round(23+(x-23)*j/10);v=round(24+(y-24)*j/10)
        s.ellipse(u,v,5,5,TIMBER[2]).ellipse(u+2,v+2,3,4,BIRCH[3])
    for a in (x-4,x+2):
        s.line(a,y-3,a-4,y-10,BIRCH[1]).vline(a-4,y-12,y-9,BIRCH[2])
        s.line(a-2,y-6,a-7,y-8,BIRCH[2]).vline(a-7,y-10,y-8,BIRCH[2]).vline(a-1,y-10,y-6,BIRCH[2])
    s.ellipse(x,y,7,6,TIMBER[3]).ellipse(x-6,y-3-(pose==1),4,2,TIMBER[2])
    s.hline(x-9,x-6,y-3-(pose==1),BIRCH[3])
    s.rect(x+3,y+1,7,4,BIRCH[4]).rect(x+8,y,3,3,BERRY[3] if fest else INK)
    if pose==1:s.hline(x+1,x+3,y-1,INK)
    else:s.rect(x+1,y-2,2,3,INK).set(x+1,y-2,WHITE)
    a,b=(23+x)//2,(25+y)//2
    for j in range(-5,6):
        s.rect(a+j,b+round(j*(24-y)*.05),1,3,BERRY[2]).set(a+j,b+round(j*(24-y)*.05),BERRY[4])
    s.rect(a+3,b+3,3,3,GOLD).set(a+3,b+3,LIGHT)
    return s.outline(INK).crop(1,1,s.w,s.h)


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
# The new shore is west of x=0. Keep the previous town's world coordinates.
WEST = 516

def beacon(snow,noel):
    # 66 by 102 beacon. Narrow gallery; lantern centre (31, 20).
    s=Sprite(66,102)
    for j in range(3):
        s.ellipse(31,94-j*3,28,6,[SLATE[0],SLATE[2],SLATE[3]][j])
    for y in range(27,92):
        w=10+(y-27)//7
        ramp=BERRY if 41<=y<54 or 69<=y<82 else FROST
        for x in range(-w,w+1):
            u=31+x;v=y+round(2-2*(x/w)**2)
            shade=0 if abs(x)==w else 1 if x>w*.7 else 2 if x>w*.35 else 4 if x<0 else 3
            s.set(u,v,ramp[shade])
            if x==-w+2:s.set(u,v,ramp[2])
    for y in (33,56,73):
        frame(s,26,y,7,11,SLATE);s.rect(28,y+2,3,6,GOLD).vline(28,y+2,y+6,LIGHT)
        s.hline(26,32,y+5,TIMBER[0]).hline(25,33,y+10,WHITE)
    frame(s,34,77,11,17,TIMBER)
    s.rect(36,80,7,5,SLATE[1]).rect(37,81,5,3,GOLD).set(37,88,LIGHT)
    s.rect(31,93,16,3,SLATE[1]).hline(31,46,93,FROST[3])
    s.rect(15,25,33,6,SLATE[0]).rect(17,26,29,3,SLATE[2])
    s.rect(21,12,21,13,SLATE[1])
    for x in (22,28,35):
        s.rect(x,14,5,10,INNER).rect(x,15,4,6,GOLD).vline(x,15,19,LIGHT)
    s.ellipse(30,19,3,3,LIGHT).set(29,18,WHITE)
    for x in range(15,48,4):s.vline(x,22,27,SLATE[0])
    s.hline(15,47,22,SLATE[0]).hline(15,47,21,WHITE if snow else TIMBER[3])
    poly(s,SLATE[0],(17,13),(31,3),(45,13))
    poly(s,BERRY[2],(19,12),(31,4),(43,12))
    poly(s,BERRY[3],(20,11),(31,4),(31,11))
    s.line(18,11,30,3,WHITE if snow else BERRY[4]).vline(31,1,5,SLATE[0]).set(31,1,GOLD)
    for j in range(8):
        x=5+j*7;y=93+j%2*3
        if 30<x<48:continue
        s.ellipse(x,y,5,3,SLATE[1]).ellipse(x,y-1,4,2,SLATE[3]).ellipse(x-1,y-2,3,1,WHITE if snow else LARCH[3])
    if noel:garland(s,16,46,29,2)
    return s.outline(SLATE[0]).crop(1,1,s.w,s.h)


def skiff():
    s=Sprite(53,28)
    poly(s,SLATE[0],(2,15),(36,4),(51,10),(47,19),(15,26),(6,23))
    poly(s,TEAL[3],(2,15),(36,4),(51,10),(16,21))
    poly(s,TIMBER[1],(6,15),(36,6),(46,10),(17,19))
    for i in range(6):
        s.line(11+5*i,14-i,18+5*i,18-i,TIMBER[3] if i%2 else TIMBER[2])
    s.line(4,14,35,4,BIRCH[3]).line(16,21,50,10,BIRCH[4])
    for i in range(3):s.line(16,22+i,49,11+i,BERRY[3-i])
    s.line(18,25,47,16,BIRCH[3]).line(2,16,15,21,BIRCH[3])
    s.ellipse(24,11,5,4,BERRY[2]).ellipse(24,11,3,2,TIMBER[1]).vline(24,7,9,WHITE).vline(24,13,15,WHITE)
    s.line(33,10,44,21,BIRCH[3]).rect(43,20,3,3,TIMBER[3])
    return s.outline(SLATE[0]).crop(1,1,s.w,s.h)


def hare(k,snow):
    s=Sprite(19,19);c=FROST if snow else BIRCH
    j=2 if k==2 else 0
    s.ellipse(7,12-j,5,4,c[2]).ellipse(6,11-j,4,3,c[4]).rect(1,11-j,3,3,WHITE)
    for x in (9,13):
        s.line(x,8-j,x-(4 if k else 1),2,c[3]).line(x+1,8-j,x-(3 if k else 0),2,c[4])
    s.ellipse(12,9-j,4,4,c[3]).ellipse(11,8-j,3,3,c[4])
    s.rect(13,8-j,2,2,INK).set(13,8-j,WHITE).set(16,10-j,BERRY[3])
    s.hline(4-j,9-j,16,c[4]).hline(11,14+j,15-j,c[4])
    return s.outline(SLATE[1]).crop(1,1,s.w,s.h)


def finch(k):
    s=Sprite(15,13)
    s.line(1,9,7,7,SLATE[1]).ellipse(7,8,4,3,BERRY[2]).ellipse(9,9,2,2,BERRY[4])
    s.ellipse(10,5,3,2,SLATE[1]).set(11,5,WHITE).hline(13,14,6,HONEY[3])
    s.ellipse(5,7-k,3,1+k,SLATE[2]).hline(4,6,7-k*2,FROST[3])
    return s.outline(SLATE[0]).crop(1,1,s.w,s.h)


def sleigh(phase):
    # 83x30. A pair of small galloping reindeer pulling a runner of brass.
    s=Sprite(83,30)
    s.line(18,21,70,14,HONEY[4]).hline(3,25,25,HONEY[4]).line(25,25,29,21,HONEY[4])
    for x in (7,21):s.vline(x,20,24,TIMBER[1])
    s.ellipse(9,14,7,7,HONEY[1]).ellipse(8,13,6,5,HONEY[2]).rect(3,6,7,3,HONEY[2])
    s.rect(14,11,8,9,BERRY[2]).rect(14,8,8,6,BIRCH[3]).rect(19,10,4,5,WHITE)
    s.rect(13,6,10,3,WHITE).rect(15,3,6,3,BERRY[2]).hline(12,15,4,BERRY[3])
    s.rect(10,4,3,3,WHITE).set(19,9,INK)
    s.line(21,14,27,10+phase,BERRY[3]).rect(26,9+phase,3,3,WHITE)
    s.rect(2,16,26,6,BERRY[1]).rect(4,17,21,4,BERRY[2]).hline(2,16,16,BERRY[4])
    s.hline(4,25,21,GOLD).rect(25,14,4,6,BERRY[3]);star(s,14,18)
    for j,x in enumerate([39,64]):
        y=17-j*5+phase
        s.ellipse(x,y,7,3,TIMBER[2]).ellipse(x+6,y-3,2,4,TIMBER[3])
        s.rect(x+5,y-7,7,4,TIMBER[3]).set(x+9,y-6,INK).set(x+12,y-5,BERRY[3])
        for a in (x+3,x+6):s.vline(a,y-10,y-6,BIRCH[2]).hline(a-2,a,y-8,BIRCH[3])
        for d in (-1,1):
            s.line(x+d*4,y+2,x+d*(5+phase*3),y+5-phase,TIMBER[1])
            s.line(x+d*3,y+2,x+d*(8-phase*3),y+5,TIMBER[2])
        s.hline(x+4,x+7,y-2,BERRY[2]).set(x+6,y-1,GOLD)
    return s.outline(SLATE[0]).crop(1,1,s.w,s.h)


def terrain(green,layers=None):
    from math import sin,cos
    W,H=1284+WEST,374
    # Keep the unoccluded sky, two ridgelines and two forest belts. Drawing them
    # separately also gives the scrolling camera real pixels behind each silhouette.
    img=Image.new('RGBA',(W,H));d=ImageDraw.Draw(img)
    horizon=Image.new('RGBA',(W,128))
    def lift(name):
        nonlocal img,d
        band=img.crop((0,0,W,128))
        if layers is not None:layers[name]=band
        horizon.alpha_composite(band)
        img=Image.new('RGBA',(W,H));d=ImageDraw.Draw(img)
    def col(c):return '#'+c
    def box(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),fill=col(c))
    def line(a,b,c):d.line([a,b],fill=col(c))
    def shape(c,*p):d.polygon(p,fill=col(c))
    def oval(x,y,a,b,c):d.ellipse([x-a,y-b,x+a,y+b],fill=col(c))
    def mix(a,b,t):return ''.join('%02x'%round(int(a[j:j+2],16)*(1-t)+int(b[j:j+2],16)*t) for j in [0,2,4])
    rng=random.Random(1128);R=rng.randint;pick=rng.choice
    for y in range(130):box(0,y,W,1,mix('83cae4' if green else '739ccf','fff1c7' if green else 'ffe0cd',min(1,(y/95)**.82)))
    oval(924+WEST,33,15,15,'fff3cc')
    for x in range(-12,W,51):
        y=R(12,55)
        for i in range(7):
            a=x+R(-14,21);w=R(5,14);h=R(2,5)
            for j in range(h):
                box(a-w+j*2,y-j,w*2+1-4*j if w>2*j else 2,1,'ffecd9' if j>0 else 'ebd9d2')
        box(x-21,y+2,18,1,'ffead9')
    lift('Sky')
    # Two ridges. Use fractured rock planes and snow chutes cut to the ridgeline.
    for depth in range(2):
        for x in range(-65,W+56,94 if depth else 76):
            y=R(43,68) if depth else R(12,39)
            if x>1000+WEST:y-=9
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
        lift('Foothills' if depth else 'Peaks')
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
        if row==0:lift('Woods')
    lift('Pines')
    # Glades are broad irregular patches containing short hand-designed tufts.
    field='9bc578' if green else 'e3effa'
    for x in range(W):
        y=round(100+4*sin(x*.04)+5*cos(x*.012))
        box(x,y,1,H-y,field);box(x,y,1,4,'638e6c' if green else 'b6cfe7')
        box(x,y,1,1,'c7df91' if green else WHITE)
    for j in range(750):
        a,b=R(0,W),R(115,H);w=R(5,35)
        color=pick(['8fba70','a8ca76','b1d17d','91bf7a'] if green else ['dbeaf9','eaf4fa','d1e4f6','f3f8fb'])
        for dx in range(-w,w):
            h=int((w-abs(dx))*.23+sin(dx*.33)*1.8+1.3)
            if h>0:box(a+dx,b-h,1,h*2,color)
    # Map each pixel to a distance from a road centreline. Fade the
    # cobbles into gravel and then a cut grass/snow verge, including bends.
    yy,xx=np.mgrid[:H,:W];dist=np.full((H,W),1000.0);town=np.zeros_like(dist)
    def way(points,w,stone):
        points=[(x+WEST,y) for x,y in points]
        for (x,y),(a,b) in zip(points,points[1:]):
            l=max(0,min(x,a)-w-12);r=min(W,max(x,a)+w+12);t=min(y,b)-w-8;z=max(y,b)+w+8
            X=xx[t:z,l:r]-x;Y=yy[t:z,l:r]-y
            i=a-x;j=b-y
            f=np.clip((X*i+Y*j*4)/(i*i+j*j*4),0,1)
            v=np.hypot(X-i*f,2*(Y-j*f))-w
            dist[t:z,l:r]=np.minimum(dist[t:z,l:r],v)
            if stone:town[t:z,l:r]=np.maximum(town[t:z,l:r],np.clip((8-v)*.08,0,1))
    way([(-469,182),(-414,171),(-351,202),(-312,182),(-249,182),(-194,154),(-138,154),(-79,184),(22,184)],15,False)
    way([(-348,202),(-330,225)],13,False)
    way([(-306,182),(-266,222),(-194,258),(-129,258),(-75,231),(-76,184)],13,False)
    way([(-171,258),(-92,298),(-34,298),(22,327),(68,304),(98,305)],12,False)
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
        if k>.35 and WEST+330+sin(y*.32)*9+e<x<WEST+870+sin(y*.24)*10-e:
            # Hand-laid herringbone. Soft snow fills a few low joints.
            u=x+2*y;v=x-2*y;row=v//10;u+=((row%2)*8)
            n=(row*977+u//16*71)%89
            joint=u%16<2 or v%10<2
            band=2 if joint else 1 if v%10>=8 or u%16<4 else 0
            px[x,y]=tile[band][1+n%4] if e<-2 else curb[2]
            if not green and (k<.88 or e>-6 or n%12==4):px[x,y]=curb[5 if not joint else 4]
        else:px[x,y]=curb[5 if e<-3 else 4]
    # Slab edges and tufts follow topography. No grass in the path centres.
    for j in range(6630 if green else 3790):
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
    for j in range(5100):
        a,b=R(7,W-8),R(114,H-4)
        e=dist[b,a]
        if abs(e-7)<5 and j%2==0:
            for u in [a-3,a+2]:
                v=b+R(-1,1)
                box(u,v,5,2,'897a62' if green else '9db7d1')
                box(u+1,v-1,3,2,'e7c797' if green else WHITE)
        elif e<-4 and (town[b,a]<.3 or a<WEST+321 or a>WEST+876):
            if j%2==0:
                box(a,b,3,1,'dfaf70' if green else 'b5c9dd')
                box(a+4,b-1,2,1,'fff1c4' if green else 'ecf4ff')
        elif e>7 and green and math.sin(a*.064+b*.085)>.60:
            for u in range(4):
                x=a+u*2;y=b+R(-1,1)
                line((x,y),(x+u-2,y-u-1),LARCH[2])
                box(x+u-2,y-u-1,2,1,'d2dd7a')
    # A sloping rocky coast with a timber pier. The same analytic shore
    # and pier bounds drive navigation, waves and mouse hits in landscape.js.
    for x in range(WEST):
        y=round(180+x*.38+9*sin(x*.037)+5*cos(x*.10))
        if y>=H:continue
        box(x,y,1,H-y,'5da6b8' if green else '6499b5')
        for j,color in enumerate(['578b9f','73adbd','92c1cb','628ca6','59758e','857e85']):
            box(x,y+26-j*5,1,6,color)
        box(x,y-2,1,5,'66748a')
        box(x,y-4,1,5,'9bba81' if green else 'cfdfef')
        box(x,y-6,1,4,'bad478' if green else WHITE)
    for j in range(700):
        x=R(0,417);y=R(200,373)
        if y>220+x*.38:box(x,y,R(2,14),1,pick(['89bbc8','b4dbe2','588eac']))
    # Break the tide line into low slabs, split granite, glacial erratics and
    # small wet pebbles. A separate seed keeps paths and the village unchanged.
    coast_rng=random.Random(217)
    def boulder(x,y,r):
        rand=coast_rng.randint
        kind=rand(0,5)
        h=max(2,round(r*[.55,.9,1.17,.68,.78,.44][kind]))
        a=rand(-r//2,r//3)
        tint=coast_rng.choice([['414459','59657d','828e9f','adbaca'],
                 ['514955','736777','968780','c8afa0'],['343e57','435b73','618095','99b9c4']])
        if r<4:
            oval(x,y,r,2,tint[0]);oval(x-1,y-1,r-1,1,tint[2]);box(x-1,y-2,r,1,tint[3] if green else FROST[3]);return
        oval(x+1,y+1,r+1,2,'557e8e')
        shape(tint[0],(x-r,y),(x-r+1,y-h//2),(x+a-2,y-h),(x+r//2,y-h+1),
              (x+r,y-h//2),(x+r,y),(x+r//2,y+2),(x-r//2,y+2))
        shape(tint[1],(x-r+1,y),(x-r+2,y-h//2),(x+a,y-h+1),(x+r//2,y-h+2),(x+r-1,y),(x+a,y+1))
        shape(tint[2],(x-r+1,y-1),(x-r+2,y-h//2),(x+a,y-h+1),(x+a+1,y-2),(x-1,y))
        if kind%2:line((x+a-2,y-h+1),(x+a,y-1),tint[0])
        shape(tint[3] if green else FROST[2],(x-r+1,y-h//2),(x+a-2,y-h),(x+r//2,y-h+1),(x+r-1,y-h//2),(x+a,y-h//2+1))
        shape(LARCH[3] if green else FROST[4],(x-r+1,y-h//2-1),(x+a-2,y-h-1),(x+r//2,y-h),(x+r//2+1,y-h+rand(0,h//3)),(x+a,y-h//2))
        if kind in (2,3):box(x+r//2,y+2,r,1,'b9d9df')
    for j in range(101):
        x=R(4,444);y=round(180+x*.38+9*sin(x*.037)+5*cos(x*.10))+R(-2,10)
        boulder(x,y,coast_rng.choice([2,3,4,5,7,9,11]))
    for i in range(17):
        x=78+i*6;y=274-3*i
        for h in range(7,0,-1):
            shape(TIMBER[0 if h==7 else 1],(x,y+h),(x+20,y+h+10),(x+26,y+h+7),(x+6,y+h-3))
        shape(BIRCH[1],(x,y),(x+20,y+10),(x+26,y+7),(x+6,y-3))
        shape(BIRCH[2] if i%3 else TIMBER[3],(x+1,y),(x+20,y+9),(x+25,y+7),(x+6,y-2))
        line((x+1,y),(x+20,y+9),BIRCH[3])
        if i%2==0:line((x+4,y-1),(x+14,y+4),TIMBER[2])
        box(x+5,y+1,1,1,INK);box(x+19,y+7,1,1,INK)
    for i in range(0,17,4):
        for side in (-1,1):
            x=88+6*i+side*10;y=279-3*i+side*5
            box(x-2,y-7,5,15,TIMBER[0]);box(x-1,y-7,3,14,TIMBER[2]);box(x-1,y-4,1,8,TIMBER[3])
            oval(x,y-7,2,1,WHITE if not green else BIRCH[3])
            if side==1:
                box(x-2,y+8,5,3,TEAL[1]);box(x-6,y+10,11,1,FROST[3])
    west=img.crop((0,0,WEST,H))
    img=img.crop((WEST,0,W,H));d=ImageDraw.Draw(img);px=img.load()
    W-=WEST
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
            boulder(u,v,coast_rng.randint(2,7))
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
    for a in (1016,1060,1166,1264):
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
    westFull=Image.new('RGBA',(W+WEST,H));westFull.paste(west);westFull.paste(img,(WEST,0))
    # Terrain, lift towers, cable and flags stay at 1:1 with the playable world.
    # The overview, inn and static activity backdrops still use the composed atlas.
    if layers is not None:layers['Foreground']=westFull.crop((0,0,W+WEST,112))
    horizon.alpha_composite(westFull.crop((0,0,W+WEST,128)))
    westFull.paste(horizon)
    return Sprite(W+WEST,H,px=np.array(westFull))

def lodge_roof(snow):
    # Orthographic elevation, matching the workshop cutaway. A continuous
    # gable roof with three inset dormers, never the street's 2:1 side plane.
    s=Sprite(342,65)
    rng=random.Random(512)
    frame(s,216,5,16,24,TIMBER)
    for y in range(9,26,4):
        s.hline(217,230,y,TIMBER[1]).vline(221+y%8,y,y+3,TIMBER[1])
    frame(s,213,3,22,6,SLATE)
    if snow:s.rect(214,2,20,3,WHITE).hline(215,232,1,FROST[2])
    # Tile courses are staggered horizontally. No taper toward the ridge.
    s.rect(1,17,340,43,SLATE[0])
    for j in range(7):
        y=18+j*6
        for x in range(2-6*(j%2),340,12):
            a,b=max(2,x),min(339,x+10)
            s.rect(a,y,b-a+1,5,rng.choice(SLATE[1:3])).hline(a,b,y,SLATE[3])
    s.rect(1,15,340,4,SLATE[0]).rect(2,16,338,2,SLATE[3])
    if snow:
        for x in range(2,340):
            edge=int(1.6*math.sin(x*.127)+1.8*math.sin(x*.066)+.8*math.cos(x*.44))
            s.vline(x,15,53+edge,FROST[2]).vline(x,15,51+edge,FROST[3])
            s.vline(x,15,39+edge,WHITE).set(x,15,FROST[2])
        for j in range(87):
            x=rng.randrange(5,327);y=rng.randrange(21,50)
            s.hline(x,x+rng.randrange(1,10),y,FROST[3] if y<38 else WHITE)
    for cx in (65,171,277):
        # Cast shadow on the pitch. Keep a strip of roof below every sill.
        poly(s,FROST[2] if snow else SLATE[0],(cx-23,34),(cx+21,24),(cx+36,37),(cx+25,51),(cx-20,51))
        s.rect(cx-21,30,43,20,INK)
        for dx in range(-19,20):
            y=15+abs(dx)*3//4
            s.vline(cx+dx,y,47,TIMBER[1])
            s.vline(cx+dx,y+2,46,TIMBER[2 if dx%5 else 1])
            if dx%5==1:s.vline(cx+dx,y+3,46,TIMBER[3])
        for dx in range(-26,27):
            y=7+abs(dx)*3//4
            s.vline(cx+dx,y,y+8,SLATE[0]).vline(cx+dx,y+4,y+6,TIMBER[3])
            s.set(cx+dx,y+6,TIMBER[1])
            s.vline(cx+dx,y+1,y+3,WHITE if snow else SLATE[2])
            s.set(cx+dx,y+3,FROST[2] if snow else SLATE[1])
        window(s,cx-11,28,23,17)
        for side in [-1,1]:
            x=cx-18 if side<0 else cx+14
            s.rect(x,28,5,18,LARCH[0]).rect(x+1,29,3,16,LARCH[2])
            for y in range(31,44,3):s.hline(x+1,x+3,y,LARCH[1])
        bow(s,cx,24)
        s.rect(cx-22,47,45,3,TIMBER[0]).hline(cx-21,cx+21,48,TIMBER[3])
        if snow:s.rect(cx-22,46,45,2,WHITE).hline(cx-21,cx+21,48,FROST[2])
    frame(s,0,57,342,8,TIMBER)
    if snow:
        for x in range(2,339,3):s.vline(x,57,58+rng.randint(0,3),FROST[3])
        s.rect(1,56,340,3,WHITE)
    garland(s,4,337,58,3)
    return s


def build():
    out={}
    for season,green in [('summer',True),('winter',False)]:
        layers={}
        out[season+'Ground']=terrain(green,layers)
        out.update({season+name:Sprite(im.width,im.height,px=np.array(im)) for name,im in layers.items()})
    for mode in ('snow','bloom','noel'):
        snow=mode!='bloom';noel=mode=='noel'
        for pic,func,n in [('house',building,7),('fir',spruce,4),('stall',stall,3)]:
            for i in range(n):out[mode+pic+str(i)]=func(snow,noel,i)
        for pic,w,h in [('wild',24,17),('meadow',68,35),('lamp',12,34),('rock',45,23),('scope',35,36),('fire',45,38),('gate',65,42)]:
            out[mode+pic]=prop(pic,w,h,snow,noel)
        out[mode+'beacon']=beacon(snow,noel)
        for j in range(9):out[mode+'deer'+str(j)]=reindeer(j,noel)
        for j in range(4):
            for wind in [-1,1]:
                out[mode+'fir'+str(j)+'_'+str(wind)]=spruce(snow,noel,j,wind)
        out[mode+'roof']=lodge_roof(snow)
    out['boat']=skiff()
    for i in range(3):
        out['sleigh'+str(i)]=sleigh(i-1)
        out['finch'+str(i)]=finch(i)
        for j in (0,1):out['hare'+str(j)+str(i)]=hare(i,j)
    return out
