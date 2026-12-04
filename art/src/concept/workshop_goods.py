"""Kitchen enamel, joinery and pet upholstery at the original house scale."""
from pixelkit import P, Sprite
from _furniture import box, soft, grain, leg

STEEL, CREAM, WOOD, GLASS = P.steel, P.porcelain, P.walnut, P.glass


def pull(s,x,y,w):
    s.hline(x,x+w-1,y+1,STEEL[0]).hline(x+1,x+w-2,y,STEEL[4])
    s.set(x,y,STEEL[2]).set(x+w-1,y,STEEL[2])


def fridge(kind):
    sizes={'retro':(19,34),'french':(32,38),'chest':(36,19),'drinks':(22,32),'bar':(20,21),'icebox':(23,31)}
    w,h=sizes[kind];s=Sprite(w,h)
    r={'retro':P.sage,'icebox':P.ash,'chest':P.oat,'drinks':STEEL}.get(kind,CREAM)
    for x in (2,w-5):s.rect(x,h-3,3,3,STEEL[0]).hline(x,x+1,h-2,STEEL[2])
    box(s,0,1,w,h-3,r)
    if kind=='retro':
        soft(s,0,0,w,11,r);soft(s,0,11,w,19,r)
        s.hline(3,w-5,2,r[4]).hline(6,11,5,CREAM[2])
        for y in (8,14):pull(s,2,y,6)
    elif kind=='french':
        for x in (1,16):
            box(s,x,2,15,22,CREAM,1);s.vline(14 if x==1 else 17,9,17,STEEL[2])
        box(s,1,24,30,10,CREAM,1);pull(s,8,26,15)
        box(s,4,9,7,10,STEEL,1);s.rect(6,12,3,4,GLASS[0]).hline(5,9,18,GLASS[3])
    elif kind=='chest':
        box(s,0,0,w,5,CREAM);pull(s,13,5,10);s.rect(27,9,5,5,STEEL[2]).set(28,10,P.sage[4])
        for x in range(4,14,2):s.vline(x,11,14,r[1])
    elif kind=='drinks':
        box(s,1,2,20,4,CREAM,1);s.rect(3,7,15,19,GLASS[0])
        for y in (15,23):
            for n,ramp in enumerate((P.clay,P.sage,P.oat)):
                x=4+4*n;s.rect(x,y-5,3,5,ramp[2]).set(x+1,y-6,ramp[4]).hline(x,x+2,y-2,CREAM[2])
            s.hline(3,17,y,STEEL[3])
        s.line(5,11,8,8,GLASS[3]).vline(18,12,19,STEEL[4])
    elif kind=='bar':
        soft(s,1,1,18,16,P.slate);pull(s,3,4,7);s.rect(14,11,2,3,P.mustard[3])
        s.hline(2,16,18,STEEL[1])
    else:
        for y,height in ((3,9),(13,14)):
            box(s,2,y,19,height,P.oak,1);grain(s,3,y+1,16,height-2,P.oak[1])
            s.rect(3,y+3,4,2,STEEL[2]);pull(s,15,y+3,4)
    return s


def doorway(kind):
    s=Sprite(20,42);r=P.walnut
    box(s,0,1,20,40,r,1);box(s,2,3,16,36,P.oak,1)
    if kind=='paper':
        s.rect(4,5,12,29,P.oat[4])
        for x in (7,12):s.vline(x,5,33,P.ash[1])
        for y in (11,18,25,32):s.hline(4,15,y,P.ash[1])
    elif kind=='stable':
        for x in (5,9,13):s.vline(x,6,36,P.oak[1])
        for y in (6,20,34):box(s,3,y,14,3,WOOD,1)
        s.line(5,32,14,23,P.ash[3]);s.line(5,31,14,22,P.ash[1])
    elif kind=='porthole':
        box(s,2,3,16,35,P.teal,1)
        s.ellipse(10,13,6,6,STEEL[1]).ellipse(10,13,5,5,STEEL[4]).ellipse(10,13,4,4,GLASS[1])
        s.line(8,13,11,10,GLASS[4])
        for x in (6,13):s.rect(x,26,2,8,P.teal[1])
    elif kind=='reed':
        s.rect(4,5,12,19,P.sky_soft[1])
        for x in range(5,16,3):s.vline(x,5,23,P.sky_soft[3])
        box(s,4,27,12,8,P.walnut,1);s.hline(5,14,28,P.oak[3])
    elif kind=='panel':
        box(s,2,3,16,36,P.slate,1)
        for y,h in ((6,13),(23,11)):
            for x in (4,10):box(s,x,y,5,h,P.slate,1)
        pull(s,7,20,6)
    else:
        for y in (6,10,14,18,22):s.hline(4,15,y,P.walnut[1]).hline(5,15,y+1,P.ash[4])
        box(s,4,27,12,9,P.ash,1)
    s.rect(14,22,2,4,STEEL[1]).set(14,23,P.mustard[3]).hline(0,19,40,P.ash[3])
    return s


def pet_bed(kind):
    w,h={'basket':(27,15),'donut':(27,11),'cot':(32,15),'quilt':(31,9),
         'cave':(25,22),'fish':(32,13),'bolster':(30,13)}[kind]
    s=Sprite(w,h);cx=w//2
    if kind=='basket':
        s.ellipse(cx,7,13,7,P.oak[0]).ellipse(cx,7,12,6,P.oak[2])
        for y in (4,7,10):
            for x in range(5+y%3,23,4):s.hline(x,x+1,y,P.oak[4])
        s.ellipse(cx,8,10,4,P.walnut[0]).ellipse(cx,8,9,3,P.sage[2]).hline(6,20,12,P.oak[1])
    elif kind=='cave':
        s.ellipse(12,12,12,10,P.oat[0]).ellipse(11,11,10,9,P.oat[2])
        for x in (4,17):s.line(x,7,x+1,1,P.oat[0]).line(x+1,1,x+5,6,P.oat[0]).line(x+2,3,x+3,6,P.clay[2])
        s.ellipse(12,14,8,6,P.walnut[0]).ellipse(12,17,6,2,P.sage[2]).hline(9,15,16,P.sage[3])
    elif kind=='cot':
        for x in (1,27):box(s,x,4,4,11,P.oak,1)
        soft(s,3,6,25,6,P.slate);s.hline(4,26,10,P.oak[3]);soft(s,4,3,7,5,P.oat)
    elif kind=='quilt':
        soft(s,0,1,w,8,P.sage);s.hline(3,w-5,3,P.sage[1])
        for x in range(4,26,6):s.set(x,5,P.sage[4]).set(x+1,6,P.sage[3])
    elif kind=='donut':
        for rx,ry,y,c in ((13,5,5,P.clay[0]),(12,4,5,P.clay[2]),(9,3,4,P.clay[3]),(7,2,5,P.clay[1]),(6,1,5,P.oat[2])):
            s.ellipse(cx,y,rx,ry,c)
        s.hline(6,11,2,P.clay[4]).hline(18,22,8,P.clay[1])
    elif kind=='fish':
        for x in range(7):s.vline(x,1+x//2,11-x//2,P.slate[1] if x in (0,6) else P.slate[2])
        s.ellipse(18,6,12,6,P.slate[0]).ellipse(18,6,11,5,P.slate[2]).ellipse(16,6,7,3,P.oat[2])
        s.set(26,4,P.walnut[0]).hline(12,17,4,P.oat[4])
    else:
        soft(s,0,3,w,10,P.oat);soft(s,4,5,23,6,P.sage)
        for x in (0,24):soft(s,x,1,6,11,P.sage);s.vline(x+2,3,8,P.sage[4])
    return s


def feeder(kind):
    s=Sprite(29,20)
    if kind=='rack':
        for x in (2,24):leg(s,x,12,8,P.oak)
        box(s,0,9,29,6,P.oak)
        for x in (8,21):
            s.ellipse(x,10,6,3,STEEL[1]).ellipse(x,9,5,2,CREAM[3]).hline(x-3,x+3,9,P.oat[1])
    elif kind=='jar':
        box(s,3,1,14,13,GLASS);box(s,2,0,16,3,P.ash,1)
        for x,y in ((5,9),(8,10),(12,8),(6,12),(11,11)):s.rect(x,y,2,2,P.oak[3])
        box(s,2,14,17,4,P.sage);s.ellipse(21,16,7,3,P.sage[0]).ellipse(21,15,6,2,CREAM[2])
    else:
        s.ellipse(14,14,13,5,P.clay[0]).ellipse(14,12,12,5,P.clay[2]).ellipse(14,11,10,3,P.oat[3])
        for x,y in ((8,11),(12,10),(16,12),(20,10)):s.rect(x,y,2,2,P.oak[1])
        s.hline(5,11,14,P.clay[3])
    return s


def side_table(kind):
    s=Sprite(29,20)
    if kind=='cart':
        for x in (3,23):s.ellipse(x,17,2,2,STEEL[0]).set(x,17,STEEL[3]);s.vline(x,3,15,STEEL[2])
        for y in (4,12):box(s,1,y,26,4,P.oak,1)
        s.hline(2,8,1,STEEL[3]).vline(2,1,4,STEEL[2])
    elif kind=='pedestal':
        box(s,12,6,5,10,P.walnut);s.ellipse(14,16,9,2,P.walnut[1])
        s.ellipse(14,5,13,4,P.walnut[0]).ellipse(14,4,12,3,P.oak[2]).hline(7,16,2,P.oak[4])
    else:
        for x in (3,23):leg(s,x,6,13,P.walnut)
        box(s,1,1,27,6,P.ash);box(s,4,7,20,5,P.oak,1);pull(s,12,8,6)
        s.hline(5,23,16,P.ash[2])
    return s


def collection():
    groups = [
      ('冰箱','电器','fridge','floor',fridge,{'retro':'圆肩搪瓷冰箱','french':'法式三门冰箱','chest':'上掀冷柜','drinks':'玻璃饮料柜','bar':'迷你冷藏箱','icebox':'木壳冰柜'}),
      ('门','门','front_door','door',doorway,{'paper':'障子格栅门','stable':'分扇木门','porthole':'舷窗铁门','reed':'长虹玻璃门','panel':'邮槽嵌板门','louver':'百叶木门'}),
      ('窝','宠物用品','mat','rug',pet_bed,{'basket':'柳条篮窝','donut':'甜圈软窝','cot':'架高帆布床','quilt':'压线方垫','cave':'猫耳毡窝','fish':'小鱼软垫','bolster':'双枕窝垫'}),
      ('食盆','宠物用品','feeder','floor',feeder,{'rack':'高脚双食盆','jar':'储粮罐食盆','bowl':'陶釉浅食碗'}),
      ('桌','桌子','table','floor',side_table,{'cart':'双层推车','pedestal':'独脚圆桌','drawer':'黄铜抽屉边桌'})]
    for _,group,role,layer,draw,names in groups:
        for kind,name in names.items():
            yield draw.__name__+'_'+kind,name,group,role,draw(kind),layer


def wall_collection():
    # A change of medium also changes the frame, proportions and subject.
    for key,name,w,h in [('ferry','末班渡轮海报',17,24),('jazz','周五爵士海报',15,21),
                         ('herb','蕨叶标本框',15,21),('ridge','雪岭横幅',30,16),
                         ('cat','窗边猫咪照',17,17),('family','三联小相框',30,12),
                         ('moon','月相挂布',14,24),('fish','鲭鱼拓印',25,14)]:
        s=Sprite(w,h)
        box(s,0,0,w,h,P.oak if key in ('herb','family','cat') else P.walnut,1)
        s.rect(2,2,w-4,h-4,P.oat[3])
        if key=='ferry':
            s.rect(3,3,11,12,P.sky_soft[2]).ellipse(10,6,2,2,P.mustard[3])
            s.rect(3,12,11,5,P.teal[2]).rect(5,11,8,2,P.walnut[1]).rect(6,9,5,2,P.porcelain[3])
            s.hline(4,12,19,P.clay[1])
        elif key=='jazz':
            s.rect(2,2,11,17,P.slate[0]).vline(8,6,13,P.mustard[3]).hline(8,10,6,P.mustard[3])
            s.ellipse(6,14,2,2,P.mustard[2]).hline(4,10,4,P.clay[3])
        elif key=='herb':
            s.line(4,17,10,5,P.sage[0])
            for x,y in ((5,15),(6,12),(8,9),(9,7)):
                s.line(x,y,x-2,y-3,P.leaf[2]).line(x,y,x+3,y-2,P.sage[1])
        elif key=='ridge':
            for x in range(2,w-2):
                y=min(12,4+abs(x-9),5+abs(x-20))
                s.vline(x,y,13,P.slate[2]).set(x,y,P.porcelain[-1])
            s.hline(4,24,12,P.sky_soft[2])
        elif key=='cat':
            s.rect(3,3,11,11,P.sky_soft[2]).vline(8,3,13,P.oak[1])
            s.ellipse(8,11,3,3,P.walnut[0]).rect(6,7,5,4,P.walnut[0]).set(6,6,P.walnut[0]).set(10,6,P.walnut[0])
        elif key=='family':
            for n,r in enumerate((P.clay,P.sage,P.slate)):
                x=3+8*n;s.rect(x,2,7,8,P.linen[3]).ellipse(x+3,5,2,2,P.oak[2]).rect(x+1,8,5,2,r[2])
        elif key=='moon':
            s.rect(2,2,10,20,P.slate[1])
            for n in range(3):
                s.ellipse(7,5+6*n,2,2,P.oat[4])
                if n!=1:s.ellipse(7+(-1 if n==0 else 1),5+6*n,1,2,P.slate[1])
        else:
            s.ellipse(12,7,6,3,P.teal[1]).line(6,7,3,4,P.teal[1]).line(6,7,3,9,P.teal[1]).set(16,6,P.oat[4])
            for x in (9,12):s.line(x,6,x+1,8,P.sky_soft[3])
        yield key,name,'挂画','art',s,'wall'
    s=Sprite(18,36)
    s.vline(3,4,29,P.steel[0]).vline(4,4,28,P.steel[3]).hline(4,12,3,P.steel[2])
    s.rect(10,4,5,2,P.steel[1]).hline(9,15,6,P.steel[3])
    s.rect(2,22,5,3,P.porcelain[2]).set(5,23,P.clay[2]).hline(2,15,34,P.steel[2])
    yield 'wall_shower','壁挂简式花洒','厨卫','shower',s,'floor'


def room_decor():
    """Small native-pixel decorations with a separate recolorable material."""
    from friend_furniture import pot

    def flower(s, x, y, petals, center):
        s.ellipse(x, y, 3, 2.5, petals[0]).ellipse(x, y-1, 2, 1.5, petals[3])
        s.set(x-1, y-2, petals[-1]).set(x, y, center)

    cherry = Sprite(21, 25)
    cherry.rect(9, 12, 3, 8, P.walnut[1]).line(10, 17, 4, 9, P.walnut[2])
    cherry.line(10, 15, 16, 7, P.walnut[3])
    for x, y in ((5, 8), (8, 4), (12, 3), (16, 6), (11, 8), (3, 11), (15, 10), (18, 8)):
        flower(cherry, x, y, P.wall_blush, P.wall_blush[2])
    pot(cherry, 5, 18, 12, 7)
    yield ('potted_cherry', '樱花盆栽', '盆栽', 'plant_living', cherry, 'floor', P.clay, False, True)

    sunflower = Sprite(12, 16)
    sunflower.vline(6, 4, 12, P.leaf[1]).line(6, 10, 3, 7, P.leaf[3])
    sunflower.line(6, 9, 9, 7, P.leaf[2])
    flower(sunflower, 6, 4, P.mustard, P.walnut[1])
    pot(sunflower, 2, 11, 8, 5)
    yield ('potted_sunflower', '向日葵盆栽', '盆栽', 'plant_living', sunflower, 'floor', P.clay, True, False)

    tulips = Sprite(13, 16)
    for x, y, lean in ((3, 5, 5), (6, 2, 6), (10, 5, 7)):
        tulips.line(x, y+2, lean, 12, P.leaf[1]).line(lean, 11, x+1, 8, P.leaf[3])
        tulips.rect(x-1, y, 3, 3, P.wall_blush[0]).set(x, y+1, P.wall_blush[-1])
        tulips.set(x, y+3, P.wall_blush[1])
    pot(tulips, 2, 11, 9, 5)
    yield ('potted_tulips', '郁金香盆栽', '盆栽', 'plant_living', tulips, 'floor', P.clay, True, False)

    lavender = Sprite(15, 18)
    for x, y, base in ((3, 6, 6), (7, 2, 7), (11, 4, 8)):
        lavender.line(x, y+3, base, 13, P.leaf[2])
        lavender.vline(x, y, y+4, P.linen[0]).set(x-1, y+2, P.linen[3]).set(x+1, y+1, P.linen[-1])
    pot(lavender, 2, 12, 11, 6)
    yield ('potted_lavender', '薰衣草盆栽', '盆栽', 'plant_living', lavender, 'floor', P.clay, True, True)

    rug = Sprite(30, 8)
    rug.ellipse(14.5, 3.5, 14.5, 3.5, P.teal[0]).ellipse(14.5, 3.5, 12.5, 2.5, P.teal[2])
    rug.hline(6, 23, 2, P.teal[3]).hline(7, 22, 5, P.teal[1])
    for x in range(8, 23, 5):
        rug.set(x, 3, P.teal[-1]).set(x+1, 4, P.teal[-1])
    yield ('oval_woven_rug', '椭圆刺绣地毯', '杂项', 'rug', rug, 'rug', P.teal, False, False)

    pen = Sprite(8, 10)
    for x, y, color in ((2, 0, P.slate[3]), (4, 2, P.mustard[3]), (6, 1, P.teal[3])):
        pen.vline(x, y, 5, color).set(x, y, P.walnut[1])
    pen.rect(1, 4, 6, 5, P.clay[0]).rect(2, 5, 4, 4, P.clay[2])
    pen.vline(2, 5, 8, P.clay[3]).hline(2, 5, 9, P.clay[1])
    yield ('pencil_cup', '手作陶瓷笔筒', '杂项', 'decor', pen, 'top', P.clay, False, False)

    ball = Sprite(10, 10)
    ball.ellipse(4.5, 4.5, 4.5, 4.5, P.clay[0]).ellipse(4, 4, 3.5, 3.5, P.clay[2])
    ball.line(2, 2, 4, 1, P.clay[4]).line(3, 1, 7, 8, P.clay[0])
    ball.line(1, 5, 7, 3, P.clay[1]).set(8, 3, P.clay[1]).set(3, 7, P.clay[1])
    yield ('basketball', '篮球', '杂项', 'decor', ball, 'floor', P.clay, True, False)

    books = Sprite(14, 8)
    books.rect(0, 4, 14, 4, P.slate[0]).hline(3, 12, 5, P.oat[4]).hline(3, 12, 6, P.oat[2])
    books.rect(2, 0, 10, 4, P.teal[0]).hline(3, 10, 0, P.teal[3]).hline(5, 11, 2, P.oat[4])
    yield ('book_stack', '桌面叠书', '杂项', 'decor', books, 'top', P.teal, False, False)
