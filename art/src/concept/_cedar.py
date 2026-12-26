"""雪松镇. Ground anchors at bottom centre. Light from upper left.
The atlas is built in memory for the seasonal preview only."""
import math
import random
from pixelkit import Sprite

INK='473b50'
WOOD='885045'
HONEY='db9458'
GOLD='ffcc61'
LIGHT='fff5be'
CREAM='ffe5b1'
SLATE='484661'
ICE='a2bada'
WHITE='fffcf9'
RED='cf4252'
PINE='255364'
LAMPS=[RED,GOLD,'6dcfb3','ffeed1']

def stars(s,x,y):
    s.rect(x-3,y-1,7,2,GOLD).rect(x-1,y-4,3,8,GOLD)
    s.line(x-2,y+3,x+2,y-2,CREAM).line(x-2,y-2,x+2,y+3,CREAM)
    s.rect(x,y-1,1,3,WHITE)

def festoon(s,x,y,n):
    for i in range(n):
        h=y+int(3*math.sin((i%16)*math.pi/16))
        s.rect(x+i,h,1,3,PINE).rect(x+i,h,1,1,'629366')
        if i%4==1:s.rect(x+i,h+2,2,2,LAMPS[(i//4)%4])

def spruce(snow,noel,k):
    rng=random.Random(k)
    w,h=[(29,48),(43,65),(55,82),(65,94)][k]
    x=w//2
    s=Sprite(w,h)
    s.rect(x-3,h-20,7,20,INK).rect(x-2,h-20,3,19,WOOD).rect(x-2,h-10,1,7,HONEY)
    for j in range(5):
        y=4+j*(h-23)//6
        radius=int(x*(.37+.15*j))
        for u in range(-radius,radius+1):
            t=abs(u)/radius
            top=y+int(t**.79*(h*.234))+rng.randrange(2)
            drop=(2,3,3,2,1)[u%5]
            foot=int(y+h*.231+drop-t*2)
            col=('29606a','397973','215064') if snow else ('367164','60915e','27565c')
            s.vline(x+u,top,foot+1,PINE)
            s.vline(x+u,top,foot-1,col[0 if u<2 else 2])
            if foot-top>3:
                s.vline(x+u,top,top+min(foot-top-1,drop+1),col[1 if u<=0 else 0])
                if snow:
                    s.vline(x+u,top,top+drop,ICE)
                    s.vline(x+u,top,top+drop-2,WHITE if u<3 else 'd5ebff')
        if noel:
            for u in range(-radius+2,radius-1,5):
                a=int(y+h*.215-3*math.cos((u/radius+1)*3))
                s.rect(x+u-1,a,3,3,INK).rect(x+u,a,2,2,rng.choice(LAMPS)).rect(x+u,a,1,1,LIGHT)
    # The upper tiers are painted over by the next row of branches. Hang the
    # lights on the finished silhouette, with a red bauble below each swag.
    if noel:
        for row in range(1,5):
            radius=int(x*(.26+.125*row))
            for u in range(-radius,radius+1):
                y=int(5+(h-23)*row/5+3*math.cos(u/radius*3))
                s.rect(x+u,y,1,1,'cf8839')
                if (u+radius)%6==0:
                    s.rect(x+u-1,y,3,3,rng.choice(LAMPS)).rect(x+u,y,1,1,LIGHT)
            s.rect(x+row%2*8-5,y+4,4,4,RED).rect(x+row%2*8-4,y+4,1,2,WHITE)
        stars(s,x,4)
    return s

def pane(s,x,y,w=12,h=14):
    s.rect(x-1,y-1,w+2,h+4,INK).rect(x,y,w,h+1,CREAM)
    s.rect(x+1,y+1,w-2,h-1,WOOD).rect(x+2,y+2,w-4,h-3,'ffb85c')
    s.rect(x+2,y+2,w-4,h//2,'ffe599').rect(x+2,y+2,2,h//2,LIGHT)
    s.rect(x+w//2,y+1,1,h,WOOD).rect(x+1,y+h//2,w-2,1,WOOD)
    s.rect(x-2,y+h+1,w+4,2,CREAM)

def building(snow,noel,k):
    w,h,c,shade=[(82,77,'bf5350','913e47'),(67,67,'579094','376171'),
                 (75,92,'e29846','ac5740'),(64,64,'7383aa','4c587b'),
                 (78,69,'994d57','6d3749'),(68,78,'588076','385761')][k]
    s=Sprite(w,h)
    a=5
    b=w-10
    top=h-42
    g=w//2 if k%2==0 else w//2-7
    ridge=top-24
    def roof(left,y,width,drop):
        for i in range(width):
            t=y+i*drop//width
            s.vline(left+i,t,top+3,SLATE)
            if i%5!=0:s.vline(left+i,t+1,top+1,'666783')
            if snow:s.vline(left+i,t,t+3+(i//2)%3,WHITE)
    s.rect(a,top,b,42,INK).rect(a+1,top,b-2,38,c)
    for i in range(a+2,w-6,4):s.rect(i,top,1,38,shade)
    s.rect(w-18,top,12,38,shade).rect(a,top,b,6,shade)
    for i in [a+1,w-19,w-8]:s.rect(i,top,2,38,CREAM)
    s.rect(a+1,h-5,b-2,3,'a78f87')
    for i in range(a+1,w-5,7):s.rect(i,h-4,1,3,SLATE)
    # chimney, large folded roof and a projecting gable
    s.rect(w-22,ridge-1,9,22,INK).rect(w-21,ridge,6,19,WOOD)
    s.rect(w-24,ridge-2,13,4,INK).rect(w-24,ridge-2,13,2,WHITE if snow else HONEY)
    roof(2,ridge+4,w-4,4)
    for i in range(3,w-2):
        if snow:
            s.rect(i,ridge+9,1,top-ridge-8,ICE)
            s.rect(i,ridge+7+(i//6)%3,1,top-ridge-8,'deeaff')
            s.rect(i,top-2,1,3+i%3,WHITE)
        elif i%5==0:s.rect(i,ridge+10,1,top-ridge-10,SLATE)
    s.rect(1,top+2,w-2,2,INK)
    for i in range(-21,22):
        t=ridge+abs(i)*26//21
        s.vline(g+i,t,top+4 if t<=top+4 else t,shade if i%4==0 else c)
        s.vline(g+i,t-1,t+4,INK).vline(g+i,t,t+2,CREAM)
        s.vline(g+i,t-2,t,WHITE if snow else HONEY)
    pane(s,g-5,ridge+12,11,10)
    if k==2:
        s.rect(g-10,9,21,30,INK).rect(g-9,10,19,27,c)
        s.rect(g-8,11,17,25,CREAM).ellipse(g,23,7,7,SLATE).ellipse(g,23,6,6,LIGHT)
        s.line(g,23,g,18,SLATE).line(g,23,g+3,25,SLATE)
        for i in range(13):s.rect(g-i,3+i,2*i+1,1,SLATE if i%4 else ICE)
        stars(s,g,4)
    pane(s,a+5,h-30,14,16)
    pane(s,w-35,h-30,14,16)
    pane(s,w-16,h-29,7,13)
    s.rect(g-9,h-27,18,27,INK).rect(g-8,h-26,16,24,CREAM).rect(g-7,h-25,14,23,WOOD)
    s.rect(g-5,h-23,10,9,INK).rect(g-4,h-22,8,7,GOLD)
    s.rect(g-5,h-11,10,7,INK).rect(g-4,h-10,8,5,WOOD).rect(g+4,h-13,2,2,GOLD)
    s.rect(g-11,h-3,22,3,'86768a').rect(g-11,h-3,22,1,WHITE if snow else CREAM)
    s.rect(g-12,h-31,24,5,INK).rect(g-12,h-31,24,2,WHITE if snow else HONEY)
    for u in [a+5,w-35]:
        s.rect(u-1,h-12,16,4,WOOD)
        if snow:s.rect(u-1,h-12,16,2,WHITE)
        else:flowers(s,u+6,h-11,random.Random(u),5)
    # Timber braces, short eaves and a different hanging trade sign per building.
    for left in [a+2,w-18]:
        s.line(left,h-37,left+4,h-32,CREAM).line(left+7,h-37,left+3,h-32,CREAM)
    for dx in [-1,1]:
        for z in range(4,21,5):s.rect(g+dx*z-1,ridge+int(z*1.23)+4,2,2,HONEY)
    if snow:
        for left in [4,10,w-10,w-6]:s.rect(left,top,2,3+(left+k)%5,WHITE)
    u=w-15
    s.rect(u-1,h-36,15,2,INK).rect(u+2,h-36,1,6,INK).rect(u+9,h-36,1,6,INK)
    s.rect(u-1,h-32,14,12,INK).rect(u,h-31,12,10,shade)
    if k==0:
        s.rect(u+2,h-29,1,7,LIGHT).rect(u+3,h-26,7,2,LIGHT).rect(u+4,h-28,2,2,LIGHT)
    elif k==1:
        s.line(u+3,h-23,u+8,h-29,LIGHT).line(u+6,h-29,u+9,h-26,LIGHT)
    elif k==3:
        s.rect(u+2,h-29,8,6,CREAM).line(u+2,h-29,u+6,h-26,WOOD).line(u+6,h-26,u+9,h-29,WOOD)
    elif k==4:
        s.ellipse(u+5,h-26,4,2,HONEY)
        for dx in [3,6]:s.line(u+dx,h-28,u+dx+1,h-26,LIGHT)
    else:stars(s,u+5,h-26)
    if noel:
        festoon(s,3,top+1,w-6)
        for z in range(-21,22):
            y=ridge+int(abs(z)*1.22)
            s.rect(g+z,y,1,2,PINE)
            if z%5==0:s.rect(g+z,y+1,2,2,RED)
        s.ellipse(g,h-18,5,5,PINE).ellipse(g,h-18,2,2,GOLD).rect(g-3,h-15,7,2,RED)
        for i in [a+2,w-19]:
            for j in range(7):s.rect(i,h-36+j*5,2,2,RED)
    return s

def flowers(s,x,y,rng,n):
    for i in range(n):
        u=x+rng.randint(-7,7)
        h=rng.randint(5,12)
        s.rect(u,y-h,1,h,'478064')
        s.line(u,y-1,u-3,y-5,'79a55e').line(u,y-2,u+3,y-6,'3e7665')
        tint=rng.choice(['8651b4','eb719c','724dba','f7ad48','6961c2'])
        for j in range(4):s.rect(u+(j%2)-1,y-h+j,2,1,tint)
        s.rect(u,y-h,1,1,'ffdce9')

def stall(snow,noel,k):
    s=Sprite(48,43)
    s.rect(4,12,40,30,INK).rect(6,14,36,26,'744251').rect(7,18,34,17,'4e3543')
    s.rect(2,29,44,14,INK).rect(3,31,42,10,'b86544')
    for i in range(4,45,4):s.rect(i,31,1,10,WOOD)
    s.rect(2,29,44,2,CREAM)
    for i in range(6,42,6):
        s.rect(i,24-i%4,5,5+i%4,(['be6441',GOLD,'ffd982'],['83dbce','b188c1','e84f60'],['ac6349','6eab7f','d8bd84'])[k][i//6%3])
        s.rect(i+1,25-i%4,2,1,WHITE)
    for i in range(11):
        s.rect(6-i//2,4+i,36+i,1,INK)
        for j in range(9):
            s.rect(7-i//2+j*(34+i)//9,4+i,1+(34+i)//9,1,[RED,PINE,'bc704b'][k] if j%2==0 else CREAM)
    s.rect(0,15,48,3,INK).rect(5,2,38,3,WHITE if snow else GOLD)
    for x in (4,40):s.rect(x,18,4,6,GOLD).rect(x+1,18,2,5,LIGHT)
    if noel:festoon(s,2,14,44);stars(s,23,4)
    return s

def lodge(noel):
    # One level, common floor at y=105. Sauna, dining room, reading corner and sleeping alcove.
    s=Sprite(342,118,INK)
    r=s.rect
    r(3,4,336,104,'784650')
    for x in range(5,338,8):r(x,7,7,83,'ac6660').rect(x,7,1,83,'c37b65')
    for y in range(81,114,6):r(5,y,332,5,'b4775d').rect(5,y,332,1,'d89065')
    for x in [2,84,258,334]:r(x,5,6,82,INK).rect(x+1,7,3,79,HONEY)
    for x in [26,111,201,282]:
        r(x-3,21,40,36,INK).rect(x-2,22,38,34,CREAM).rect(x,24,34,30,'83b4d9')
        for a in [6,18,26]:
            for i in range(12):r(x+a-i//2,42+i,i+1,1,PINE)
        r(x,51,34,3,WHITE).rect(x+16,24,2,30,CREAM).rect(x,37,34,2,CREAM)
        r(x-4,55,42,2,HONEY)
    for x in [20,61,138,234,301]:r(x,5,1,10,INK).rect(x-4,13,9,4,HONEY).rect(x-2,17,5,3,LIGHT)
    r(4,5,334,5,WOOD).rect(4,5,334,2,HONEY)
    for x in [12,59,132,217,274]:
        r(x,89,44,3,'89544c')
    # bathtub, toilet
    r(10,78,39,22,SLATE).rect(11,78,37,19,'b8d9e6').rect(9,76,42,5,WHITE).rect(12,77,35,3,'69b4d6')
    r(16,69,3,9,ICE).rect(16,68,7,3,ICE)
    r(61,79,19,16,SLATE).rect(62,80,17,12,WHITE).rect(74,69,6,16,ICE).rect(65,92,11,8,CREAM)
    # stove and oven
    r(94,80,31,21,INK).rect(95,81,29,18,'79979e').rect(99,88,21,9,SLATE).rect(93,78,33,3,WHITE)
    for x in range(99,123,5):r(x,83,2,2,CREAM)
    r(97,76,12,2,SLATE).rect(112,76,9,2,SLATE)
    # dining table
    r(166,79,4,21,WOOD).rect(149,90,20,5,WOOD).rect(149,94,4,7,INK)
    r(132,85,25,5,INK).rect(131,84,26,3,HONEY).rect(134,89,4,11,WOOD).rect(152,89,4,11,WOOD)
    # exit
    r(177,60,20,41,INK).rect(179,62,16,38,'557f78').rect(181,65,12,14,GOLD).rect(190,85,3,2,LIGHT)
    r(171,101,32,7,RED).rect(172,104,30,1,CREAM)
    # Red handset for the front desk.
    r(201,61,13,13,INK).rect(202,62,11,11,CREAM).rect(204,66,7,6,RED)
    r(203,63,9,3,RED).rect(206,67,3,3,LIGHT)
    # couch and bookshelf
    r(217,77,32,21,INK).rect(219,78,28,16,'54847a').rect(218,89,30,6,'79ac8f')
    r(216,86,5,11,CREAM).rect(245,86,5,11,CREAM)
    r(233,54,19,21,INK)
    for x in range(234,251,3):r(x,56+x%3,2,15,LAMPS[x%4])
    # Patchwork rug, book spines, kettle, towel hooks and a woven runner.
    for x in range(213,250,6):
        r(x,101,5,8,'994453').rect(x+2,103,2,4,CREAM)
    for x in [21,67,108,193,272]:
        r(x,28,2,16,WOOD).rect(x-1,41,4,4,CREAM)
    r(40,62,14,2,INK).rect(42,63,10,9,WHITE).rect(42,69,10,2,ICE)
    r(115,69,8,7,SLATE).rect(117,68,4,1,INK).rect(115,70,5,4,RED)
    r(138,68,19,2,INK)
    for x in [139,145,151]:
        r(x,62,5,6,CREAM).rect(x,61,5,2,SLATE).rect(x+1,65,3,2,RED)
    r(237,63,14,1,WOOD).rect(237,72,14,1,WOOD)
    # guest bed
    r(267,79,5,23,INK).rect(311,85,5,17,INK).rect(270,87,44,12,WOOD).rect(271,86,41,10,CREAM)
    r(273,84,13,5,WHITE).rect(286,84,25,12,RED)
    for x in range(288,311,5):r(x,85,1,11,'f99078')
    for x in (8,90,205,263):r(x,11,3,66,WOOD)
    if noel:festoon(s,5,9,332);s.blit(spruce(True,True,0),305,48)
    return s

def build():
    out={}
    for mode in ['snow','bloom','noel']:
        snow,fest=mode!='bloom',mode=='noel'
        for j in range(4):out[mode+'fir'+str(j)]=spruce(snow,fest,j)
        for j in range(6):out[mode+'house'+str(j)]=building(snow,fest,j)
        for j in range(3):out[mode+'stall'+str(j)]=stall(snow,fest,j)
        out[mode+'room']=lodge(fest)
    for i in range(5):
        s=Sprite(20,15)
        flowers(s,10,14,random.Random(i),10)
        out['flowers'+str(i)]=s
    return out
