"""Christmas collection for the workshop and the inn. Same native pixel sizes,
hit masks, seating and textile ramp as workshop objects, with stable reward IDs."""
import base64, io, math
import numpy as np
from PIL import Image
from pixelkit import Sprite
from _cedar import (TIMBER as W, BERRY as R, HONEY as Y, LARCH as G, FROST as F,
                    BIRCH as B, TEAL as T, WHITE, LIGHT, INK, GOLD, frame, star,
                    garland, bow, poly)


def diamond(s,x,y,c):
    s.hline(x-2,x+2,y,c).vline(x,y-2,y+2,c)
    for dx in [-1,1]:
        for dy in [-1,1]:s.set(x+dx,y+dy,c)


def catalogue(uri, base):
    out={}
    def add(id,name,role,layer,w,h,ramp=R,seats=0,**extra):
        s=Sprite(w,h)
        a=dict(name=name,role=role,group='圣诞',layer=layer,seats=seats,w=w,h=h,
               ramp=['#'+c for c in ramp],**extra)
        out['yule_'+id]=(a,s)
        return s

    s=add('fir','星顶圣诞树','plant_living','floor',29,44,G)
    frame(s,10,36,10,8,W)
    s.rect(12,21,5,17,W[1]).vline(13,23,36,W[3])
    for level,(y,w) in enumerate([(36,13),(30,11),(24,9),(18,7),(12,4)]):
        for k in range(-w,w+1):
            u=14+k
            tip=y-abs(k)//4+(k+level)%3
            top=y-10+round(abs(k)*7/w)
            s.vline(u,top,tip,G[0]).vline(u,top+1,tip-1,G[1])
            if k%3:s.vline(u,top+2,tip-2,G[2])
            if (k+level)%4==0:s.set(u,tip-2,G[3])
        for k in range(-w+2,w,5):
            x=14+k;u=y-3-abs(k)//3
            s.ellipse(x,u,1,1,R[3] if (k+level)%2 else Y[3]).set(x,u-1,LIGHT)
    star(s,14,4)
    for x,y,c in [(0,35,R),(20,37,T),(6,38,B)]:
        frame(s,x,y,8,44-y,c);s.vline(x+4,y,42,GOLD).hline(x,x+7,y+2,GOLD)

    s=add('bed','雪花绗缝床','bed','floor',42,20,quilt=[13,8,29,9])
    def cloth(key,ramp):
        src=base['catalog'][key]
        a=Image.open(io.BytesIO(base64.b64decode(src['src'].split(',')[-1]))).convert('RGBA')
        px=np.array(a);raw=px.copy()
        for k,c in enumerate(src['ramp']):
            px[(raw[:,:,:3]==list(bytes.fromhex(c[1:]))).all(2),:3]=list(bytes.fromhex(ramp[round(k*4/(len(src['ramp'])-1))]))
        return Sprite(a.width,a.height,px=px)
    s.blit(cloth('bed',R),0,0)
    s.rect(14,9,27,7,R[2]).hline(14,40,9,R[3]).hline(14,40,15,R[1])
    for x in (17,26,35):
        diamond(s,x,12,B[4]);s.set(x,12,R[3])
    s.rect(12,8,3,9,B[4]).vline(12,8,16,B[2])
    s.hline(14,40,16,R[0]).hline(14,40,17,W[2])
    s=add('sofa','红莓双人沙发','sofa','floor',40,17,R,2)
    s.blit(cloth('sofa',R),0,0)
    for x in (7,26):
        frame(s,x,4,7,7,G);diamond(s,x+3,7,LIGHT)
    s=add('chair','冬青扶手椅','sofa','floor',22,24,G,1)
    s.blit(cloth('reading_chair',G),0,0)
    frame(s,7,8,8,7,R);diamond(s,11,11,B[4])

    s=add('table','平安夜餐桌','table','floor',28,15)
    for x in (3,22):
        frame(s,x,4,4,11,W);s.hline(x,x+3,12,Y[4])
    frame(s,0,0,28,6,W)
    s.rect(1,1,26,3,B[3]).hline(1,26,1,B[4])
    frame(s,8,0,12,11,R);s.rect(9,1,10,3,R[3]).hline(9,18,8,B[3])
    for x in range(9,20,2):s.set(x,11,B[2])
    for x in [11,15]:s.hline(x,x+2,6,B[4]).set(x+1,5,B[4])
    s=add('rug','松林提花地毯','rug','rug',48,8)
    s.rect(2,0,44,8,R[0]).rect(3,1,42,6,R[2])
    for y in range(1,8,2):s.hline(0,2,y,B[3]).hline(45,47,y,B[3])
    for x in range(6,45,6):diamond(s,x,3,B[4]);s.set(x,3,G[2])
    s.hline(3,44,6,R[3])
    s=add('door','冬青花环门','front_door','door',20,42,G)
    frame(s,0,0,20,42,W);frame(s,2,2,16,39,G)
    for x in [4,10]:frame(s,x,22,6,15,G)
    frame(s,4,4,12,10,B)
    for x in [5,10]:s.rect(x,5,4,7,Y[4]).hline(x,x+3,5,LIGHT)
    s.ellipse(9,16,6,6,G[0]).ellipse(9,16,5,5,G[3]).ellipse(9,16,3,3,G[1])
    for x,y in [(5,14),(12,18),(7,20)]:s.rect(x,y,2,2,R[3])
    bow(s,9,11);s.rect(15,20,2,3,Y[4])
    s=add('hearth','挂袜壁炉','floor_lamp','floor',36,31,W)
    frame(s,2,10,32,21,W)
    for j in range(5):
        for x in range(4+j%2*3,32,7):s.rect(x,12+j*3,5,2,W[2+j%2])
    frame(s,0,8,36,5,B)
    s.rect(9,15,18,15,INK).rect(8,18,20,11,W[0]).rect(7,28,22,3,B[1])
    for x,h in [(12,5),(17,9),(22,6)]:
        poly(s,Y[2],(x-3,27),(x,27-h),(x+4,27));s.rect(x,24,2,4,GOLD)
    garland(s,1,34,10,2)
    for x in (4,28):
        s.rect(x,13,4,8,R[2]).rect(x-2,19,5,3,R[3]).hline(x,x+3,14,WHITE)
    for x in [4,8,30]:s.rect(x,4,2,4,B[4]).set(x,2,GOLD)
    s=add('star','圣诞星吊灯','pendant','wall',16,19,Y)
    s.vline(7,0,10,W[0]).vline(8,0,10,B[2])
    for w,y in [(1,5),(3,8),(7,10),(4,13),(1,16)]:s.rect(7-w,y,2*w+1,3,Y[1]).rect(8-w,y,2*w,2,Y[3])
    star(s,7,11)
    s=add('lights','松枝小彩灯','sconce','wall',36,9,G)
    garland(s,0,35,0,4)
    for x in (2,18,33):s.rect(x-1,2,3,4,Y[3]).set(x,3,WHITE)
    s=add('wreath','红缎带花环','art','wall',18,19,G)
    for i in range(16):
        x=round(8+6*math.cos(i*.393));y=round(9+6*math.sin(i*.393))
        s.ellipse(x,y,2,2,G[0]).ellipse(x,y-1,2,1,G[2]).set(x-1,y,G[3])
        if i%3==0:s.rect(x,y,2,2,R[3]).set(x,y,LIGHT)
    bow(s,8,3)
    s=add('stocking','壁挂毛袜','art','wall',18,15)
    for x,y,c in [(3,0,R),(11,2,G)]:
        s.rect(x,y,6,11,c[0]).rect(x-3,y+7,8,5,c[0]).rect(x+1,y+1,4,10,c[2])
        s.rect(x-2,y+8,5,3,c[3]).rect(x-1,y,8,3,B[4]).hline(x-1,x+6,y,B[2])
        s.hline(x+1,x+4,y+5,WHITE).set(x+2,y+4,WHITE)
    s=add('print','冬夜的西岬','art','wall',26,19,B)
    frame(s,0,0,26,19,B);s.rect(2,2,22,15,B[4]).rect(3,3,20,13,T[0]).rect(3,12,20,4,T[2])
    s.ellipse(8,6,2,2,LIGHT).hline(4,13,13,T[3]).hline(6,9,14,GOLD)
    s.rect(15,7,4,7,F[3]).rect(15,10,4,2,R[2]).rect(14,6,6,2,W[2]).rect(16,6,2,2,LIGHT)
    s=add('clock','小木屋挂钟','art','wall',16,21,W)
    frame(s,3,6,10,10,W);poly(s,W[0],(0,8),(8,0),(15,8));poly(s,W[3],(2,7),(8,2),(13,7))
    s.ellipse(8,10,3,3,B[4]).vline(8,8,10,INK).hline(8,10,10,INK)
    s.vline(8,16,19,W[0]).ellipse(8,19,1,1,GOLD)
    s=add('bouquet','圣诞红','plant_study','floor',16,17,G,tabletop=True)
    frame(s,4,10,9,7,Y)
    for x in (3,8,12):
        s.line(8,11,x,6,G[1]).ellipse(x,8,3,2,G[2]).set(x,7,G[4])
        diamond(s,x,3+(x%3),R[2]);s.set(x,3+x%3,GOLD)
    s=add('globe','初雪水晶球','art','floor',14,16,T,tabletop=True)
    frame(s,1,11,12,5,W);s.ellipse(7,6,6,6,T[0]).ellipse(7,6,5,5,T[3]).ellipse(7,9,4,1,F[4])
    s.rect(5,6,5,4,R[2]).rect(6,7,2,3,Y[4])
    poly(s,WHITE,(3,6),(7,3),(11,6));s.vline(3,4,6,LIGHT).set(9,3,WHITE)
    s=add('boxes','树下的礼物','art','front',23,18)
    for x,y,c in [(1,4,R),(10,8,T),(6,11,Y)]:
        frame(s,x,y,12,18-y,c);s.hline(x,x+11,y+2,B[3]).vline(x+5,y,16,B[4])
        bow(s,x+6,y)
    s=add('shelf','姜饼展示柜','cupboard','floor',25,32,W)
    frame(s,1,1,23,31,W);frame(s,0,0,25,5,B)
    for y in [5,15]:
        s.rect(3,y,19,8,W[0])
        for x in [6,12,18]:
            s.ellipse(x,y+2,1,1,Y[3]).hline(x-2,x+2,y+4,Y[3]).rect(x-1,y+4,3,4,Y[2]).set(x,y+5,WHITE)
        s.hline(2,22,y+8,W[4])
    for x in [3,13]:frame(s,x,24,9,7,W);s.set(x+4,27,LIGHT)
    garland(s,1,23,0,1)
    for k,lights in {
        'fir':[(14,4),(10,14),(17,20),(8,26),(20,30),(13,24)],
        'lights':[(2,4),(18,4),(33,4)], 'hearth':[(12,25),(17,21),(22,24)],
        'globe':[(4,5),(8,3)],'star':[(7,11)]}.items():
        out['yule_'+k][0]['glints']=lights
    return {key:{**a,'src':uri(s)} for key,(a,s) in out.items()}


def extend(assets,uri):
    assets['catalog'].update(catalogue(uri,assets))
    # Motifs share the workshop's full palette, spacing and clipping rules.
    assets['seasonPatterns']={
        'yule_flake':['挪威雪花',['#..#..#','.#####.','..###..','#######','..###..','.#####.','#..#..#']],
        'yule_pine':['冷杉林',['...#...','..###..','...#...','.#####.','..###..','#######','...#...']],
        'yule_hearts':['针织爱心',['.##.##.','#######','#######','.#####.','..###..','...#...']],
        'yule_bells':['小金铃',['...#...','..###..','.#...#.','.#...#.','.#...#.','#######','...#...']]}
