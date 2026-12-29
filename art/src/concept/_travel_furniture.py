"""Travel souvenirs at 1:1. The rooms and the editor use these same stamps.

Farmhouse: red silk, turned elm, celadon. Island: koa, turquoise and shell.
Chestnut: smoked oak, mossy greens, brass. All light comes from upper left.
"""
from pixelkit import P, Sprite

W, B, G, R, T, S, L = P.walnut, P.birch, P.mustard, P.coral, P.teal, P.sage, P.glasshouse


def lantern():
    s = Sprite(11, 21)
    s.vline(5, 0, 4, W[1]).hline(3, 7, 0, W[2])
    s.rect(2, 4, 7, 12, W[1]).rect(2, 5, 7, 10, G[3])
    for i, a in enumerate([3, 4, 5, 5, 5, 5, 4, 3]):
        s.hline(5-a, 5+a, 6+i, R[1]).hline(6-a, 4+a, 6+i, R[3] if i<5 else R[2])
    for x in [2, 5, 8]:
        s.vline(x, 7, 12, R[2] if x<8 else R[1])
    s.vline(3, 7, 10, R[4]).vline(5, 16, 20, R[2]).set(5, 17, G[3])
    return s


def plum():
    s = Sprite(15, 19)
    s.line(7, 12, 8, 7, W[1]).line(8, 7, 13, 1, W[2]).line(8, 8, 2, 3, W[2])
    s.line(10, 4, 8, 1, W[1]).hline(9, 13, 7, W[2])
    for x,y in [(2,3),(5,6),(8,1),(12,3),(13,7)]:
        s.hline(x-1, x+1, y, P.blossom[1]).vline(x,y-1,y+1,P.blossom[2])
        s.set(x-1,y-1,P.blossom[3]).set(x,y,G[4])
    s.rect(5,10,5,8,T[0]).rect(3,13,9,4,T[0]).rect(4,12,7,6,T[1])
    s.rect(5,12,5,5,T[3]).rect(6,11,2,3,T[4]).hline(5,9,10,T[2])
    s.hline(4,10,15,T[2]).set(5,14,P.light[1]).hline(5,9,18,T[0])
    return s


def tea_shelf():
    s=Sprite(24,13)
    for x, r in [(2,T),(9,P.ash),(16,P.clay)]:
        s.rect(x,4,6,6,r[0]).rect(x+1,4,4,5,r[2]).hline(x,x+5,4,r[3])
        s.hline(x+1,x+4,3,r[0]).hline(x+2,x+3,2,G[2]).rect(x+2,5,2,3,P.sand[4])
    s.rect(0,9,24,3,W[1]).hline(0,23,9,W[4]).hline(1,22,10,W[3])
    s.set(2,12,W[2]).set(21,12,W[2])
    return s


def wave():
    s=Sprite(19,15)
    s.rect(0,0,19,15,W[1]).rect(1,1,17,13,B[3]).rect(2,2,15,11,P.sand[4])
    s.rect(3,3,13,7,P.sky_soft[2]).rect(12,4,3,3,P.clay[3])
    for i,a in enumerate((2,3,4,5,5,5,4,3,2,2,2,3,3)):
        s.vline(3+i,12-a,11,T[2]).set(3+i,11-a,P.linen[3]).set(3+i,12-a,T[4])
    s.hline(3,6,10,T[3]).hline(10,14,11,P.sea[2]).hline(1,17,1,B[4])
    return s


def board():
    s=Sprite(9,30)
    for y, w in enumerate([0,1,2,2,3,3,3,3]+[4]*13+[3]*5+[2,2,2,2]):
        s.hline(4-w,4+w,y,P.sea[0])
        if w>1:s.hline(5-w,3+w,y,P.sea[3]).set(5-w,y,P.sea[4])
    s.vline(4,2,28,P.sand[4])
    for y in (9,12):
        s.line(1,y+2,7,y,P.sand[4]).line(1,y+3,7,y+1,R[3])
    s.hline(3,5,28,P.sea[1])
    return s


def uke():
    s=Sprite(9,18)
    s.rect(3,0,3,9,W[0]).vline(4,1,9,W[3])
    for y in (1,3):s.set(2,y,G[2]).set(6,y,G[2])
    for j,w in enumerate((2,3,3,2,3,4,4,4,3,2)):
        s.hline(4-w,4+w,j+8,W[0]).hline(5-w,3+w,j+8,B[2])
    s.hline(3,5,11,W[1]).vline(4,10,12,W[1]).hline(2,6,14,W[2])
    s.vline(3,4,10,B[4]).set(1,13,B[3]).hline(3,5,17,W[1])
    return s


def palm():
    s=Sprite(20,29)
    for x,y in [(1,3),(6,0),(12,2),(18,5),(19,12),(0,11)]:
        s.line(10,22,x,y,L[1])
        for j in range(8):
            u=round(x+(10-x)*j/12)
            s.hline(max(0,u-1),min(19,u+1),y+j,L[2])
            if j<6 and j%2==0:s.set(max(0,u-1),y+j,L[4]).set(u,y+j+1,L[3])
    for j in range(9):
        pad=j//3
        s.hline(3+pad,16-pad,20+j,B[0]).hline(4+pad,15-pad,20+j,B[2])
        for x in range(5+pad+j%2,15-pad,3):s.set(x,j+20,B[3] if j%2 else B[1])
    s.hline(4,15,20,B[4]).hline(5,14,28,B[0])
    return s


def rattan():
    s=Sprite(38,22)
    s.rect(3,1,32,15,B[0]).rect(4,2,30,11,B[2]).hline(4,33,2,B[4])
    for j in range(3,11):
        for x in range(4+j%2,34,3):s.set(x,j,B[3])
    for x in (3,32):s.rect(x,15,3,7,W[1]).vline(x,17,20,W[3])
    for x in (1,32):
        s.rect(x,7,5,11,B[0]).rect(x+1,8,3,9,B[2]).hline(x+1,x+3,8,B[4])
    s.rect(5,11,28,7,T[1]).rect(6,12,26,4,T[3]).hline(6,12,12,T[4]).vline(18,12,16,T[2])
    for x in (6,21):
        s.rect(x,4,11,8,P.oat[1]).rect(x+1,4,9,7,P.sand[4])
        s.hline(x+3,x+7,7,R[3]).vline(x+5,5,9,R[2]).set(x+5,7,G[4]).set(x+7,9,L[3])
    return s


def pineapple():
    s=Sprite(9,13)
    for x,y in [(1,1),(3,0),(5,1),(7,0),(8,3)]:s.line(4,6,x,y,L[2 if x<5 else 1])
    s.vline(4,2,4,L[3])
    for j,w in enumerate((2,3,4,4,4,4,3,2)):
        s.hline(4-w,4+w,5+j,G[0]).hline(5-w,3+w,5+j,G[2])
        if 0<j<7:
            for x in range(2+j%2,7,2):s.set(x,5+j,G[4] if x<5 else G[1])
    s.hline(2,6,12,G[0])
    return s


def cases():
    s=Sprite(31,15)
    for x,y,w,r in [(0,7,31,T),(4,1,12,P.clay),(20,3,9,P.slate)]:
        s.rect(x,y,w,8 if not x else 7 if x==4 else 5,r[0])
        s.rect(x+1,y+1,w-2,6 if not x else 5 if x==4 else 3,r[2])
        s.hline(x+1,x+w-2,y+1,r[3]).hline(x+w//2-1,x+w//2+1,y-1,W[1])
        for u in (x+2,x+w-3):s.vline(u,y+1,y+(6 if x==0 else 3),W[1]).set(u,y+2,G[3])
    s.rect(13,9,6,3,P.sand[3]).hline(14,17,10,P.clay[2]).hline(1,29,14,T[0])
    return s


def key_box():
    s=Sprite(21,16)
    s.rect(0,0,21,16,T[0]).rect(1,1,19,14,T[2]).rect(2,3,17,11,W[2])
    s.hline(1,19,1,T[4]).hline(3,17,3,W[1])
    for x,y in ((5,5),(10,6),(15,5)):
        s.rect(x-1,y,3,3,G[3]).set(x,y+1,W[2]).vline(x,y+3,y+6,G[2]).set(x+1,y+5,G[3])
    return s


def bell():
    s=Sprite(11,9)
    s.rect(0,6,11,3,W[1]).hline(1,9,6,W[3]).hline(2,8,0,G[1]).vline(5,1,3,G[1])
    for y,pad in ((2,3),(3,2),(4,1),(5,1)):
        s.hline(pad,10-pad,y,G[1]).hline(pad+1,9-pad,y,G[3])
    s.hline(3,5,3,G[4]).set(2,4,P.light[1])
    return s


def case_board():
    s=Sprite(34,18)
    s.rect(0,0,34,18,W[1]).rect(1,1,32,16,B[2]).hline(1,32,1,B[4])
    for x,y,w,h in ((3,3,7,10),(13,6,8,9),(24,3,6,7)):
        s.rect(x+1,y+1,w,h,W[3]).rect(x,y,w,h,P.sand[4])
        s.hline(x+1,x+w-2,y+2,P.slate[2]).hline(x+1,x+w-3,y+4,P.oat[2])
    s.line(6,4,15,6,R[2]).line(15,6,27,3,R[2])
    for x,y in ((6,4),(15,6),(27,3)):s.set(x,y,R[1]).set(x,y-1,R[4])
    s.rect(23,12,4,3,P.clay[1]).set(25,12,G[3])
    return s


def cabinet():
    s=Sprite(20,30)
    r=P.sea_grey
    s.rect(0,0,20,30,r[0]).rect(1,1,18,28,r[1]).hline(1,18,1,r[4])
    for y in (3,11,19):
        s.rect(2,y,16,7,r[2]).hline(2,17,y,r[3]).rect(7,y+1,6,2,P.oat[4])
        s.hline(7,12,y+4,r[0]).hline(8,11,y+4,G[2])
    return s


def collection():
    import _farmstead as farm
    # key, label, editor tab, interaction role, layer, sprite, dye, extras
    return [
        ('red_lantern','绛纱小灯笼','灯具','pendant','wall',lantern(),R,dict(glints=[[3,8]])),
        ('plum','青瓷梅枝','盆栽','plant_study','floor',plum(),T,dict(tabletop=True)),
        ('tea','茶罐小架','橱柜','cupboard','wall',tea_shelf(),W,{}),
        ('scroll','远山挂轴','挂画','art','wall',farm.scroll(),S,{}),
        ('elm','铜环顶箱柜','橱柜','wardrobe','floor',farm.wardrobe_cn(),farm.DARK,{}),
        ('farm_stool','榆木小板凳','椅子','guest_chair','chair',farm.stool(),W,dict(seats=1)),
        ('wave','浪尖小画','挂画','art','wall',wave(),B,{}),
        ('board','条纹冲浪板','挂画','art','wall',board(),P.sea,{}),
        ('uke','海岛尤克里里','杂项','music','wall',uke(),B,{}),
        ('palm','藤篮袖珍椰','盆栽','plant_living','floor',palm(),B,{}),
        ('rattan','扶桑花藤椅','沙发','sofa','floor',rattan(),T,dict(seats=2)),
        ('pineapple','熟透的菠萝','杂项','art','floor',pineapple(),G,dict(tabletop=True)),
        ('cases','旧城旅行箱','杂项','art','floor',cases(),T,{}),
        ('keys','旅馆钥匙匣','挂画','art','wall',key_box(),T,{}),
        ('bell','黄铜前台铃','杂项','art','floor',bell(),G,dict(tabletop=True)),
        ('board_map','侦探线索板','挂画','art','wall',case_board(),B,{}),
        ('files','铁皮档案柜','橱柜','stand','floor',cabinet(),P.sea_grey,{}),
    ]
