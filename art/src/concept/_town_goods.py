"""Small gifts, usable furniture and seamless motifs for the town's retail counters.
Native resolution. Keys below double as persistent inventory / workshop IDs."""
from pixelkit import Sprite
from _cedar import (TIMBER as W, BERRY as R, LARCH as G, HONEY as Y, FROST as F,
                    BIRCH as B, VIOLET as V, TEAL as T, SUMMER as L, WHITE, LIGHT,
                    GOLD, frame, bow)


def bead(s,x,y,r,p):
    s.ellipse(x,y,r,r,p[0]).ellipse(x,y,r-1,r-1,p[1])
    if r>1:
        s.ellipse(x,y-1,r-1,r-2,p[3]).set(x-1,y-1,p[4])
    else:
        s.set(x,y,p[3])


def flower(s,x,y,p):
    for dx,dy in [(-1,0),(1,0),(0,-1),(0,1)]:
        s.set(x+dx,y+dy,p[4] if dy<0 else p[3])
    s.set(x,y,p[0])


def book(s,x,y,w,p):
    s.rect(x,y,w,5,p[0]).rect(x+1,y+1,w-2,3,B[3]).hline(x+2,x+w-2,y+1,WHITE)
    s.rect(x,y+1,2,3,p[2]).hline(x+1,x+w-2,y,p[3])


def extend(assets,uri):
    stock={}
    def item(key,shops,name,price,line,kind='gift',**props):
        key='town_'+key
        assert key not in stock
        stock[key]=dict(kind=kind,shops=shops.split(),name=name,cost=price,line=line,**props)
        return key

    gifts={}
    def gift(*args):
        s=Sprite(16,16)
        gifts[item(*args)]=s
        return s

    s=gift('milk','tea market','黑糖珍奶',2,'吸管另外装，别忘了拿。')
    s.rect(9,0,3,5,R[0]).vline(10,0,4,R[3])
    frame(s,3,5,10,9,B);s.rect(4,13,8,2,W[0]).hline(5,10,13,W[2])
    for x,y in [(5,11),(8,12),(10,10),(7,9)]:s.rect(x,y,2,2,W[0])
    frame(s,2,3,12,4,T)
    s=gift('lemon','tea ice','青柠汽水',2,'拧开前先别晃。我是说真的。')
    frame(s,3,5,10,11,T);frame(s,5,1,6,6,T);s.rect(4,0,8,2,L[0]).hline(5,10,0,L[4])
    s.rect(4,8,8,5,L[3]);bead(s,8,10,2,Y);s.vline(5,5,11,WHITE)
    s=gift('hair','boutique craft','丝绒发夹',3,'背面缝了一排小珍珠。')
    s.line(2,13,12,3,V[0]).line(3,13,13,3,Y[3]).line(4,13,13,4,V[0]);bow(s,7,6)
    for x in (3,6,9):bead(s,x,14-x,1,B)
    s=gift('bag','boutique sneakers','帆布挎包',5,'侧袋够深，放把伞刚好。')
    frame(s,5,0,7,8,W);s.rect(7,2,3,4,'00000000')
    frame(s,1,5,14,10,T);frame(s,3,7,7,7,B);s.rect(11,5,2,6,W[1]).set(12,10,GOLD)
    s.rect(6,9,2,2,W[2]).set(6,9,Y[4]).hline(5,7,12,W[2])
    s=gift('pin','craft sneakers','小行星别针',3,'把它别在鞋带上试试。')
    bead(s,7,8,5,V)
    for k,c in enumerate([Y[0],Y[4],Y[1]]):s.line(0,10+k,15,5+k,c)
    s.set(13,2,LIGHT).set(3,3,GOLD)
    s=gift('jam','market bakery','野莓果酱',3,'一小罐，里面还吃得到整颗果子。')
    frame(s,2,4,12,11,R);s.rect(3,7,10,5,B[4]);flower(s,8,9,R)
    frame(s,1,1,14,5,B)
    for x in range(3,14,3):s.vline(x,2,4,R[2])
    s.set(7,9,R[2]).set(9,9,R[2]).set(9,7,G[1]).set(10,7,G[2])
    s=gift('cone','ice candy','双球甜筒',2,'上面是蜜桃，下面是海盐。')
    for i in range(8):
        w=4-i//2;s.hline(8-w,8+w,8+i,W[0]).hline(9-w,7+w,8+i,Y[3 if i%2 else 2])
    bead(s,10,5,4,F);bead(s,5,6,4,R);bead(s,6,2,2,R)
    s=gift('loaf','bakery market','黄油吐司',2,'烤一烤就能闻到黄油香。')
    frame(s,2,6,12,9,W)
    for x in [4,8,11]:bead(s,x,6,4,Y)
    s.rect(3,7,10,6,Y[3]).rect(4,7,7,5,B[4]).hline(5,9,6,B[4]).set(6,9,Y[3])
    s=gift('comic','oldbooks books','绝版漫画',4,'翻到最后一页，有人画了个续集。')
    book(s,1,10,14,T);book(s,0,6,14,R);book(s,2,2,13,V);s.rect(10,8,2,5,R[3])
    s.hline(6,11,4,B[3]).set(4,10,B[4]).hline(7,9,12,B[3])
    s=gift('post','oldbooks books flower','海岛明信片',1,'背面留白，能写好几行。')
    frame(s,0,2,16,12,B);s.rect(2,4,12,8,F[2]).rect(2,8,12,4,T[2]).hline(2,7,10,F[4])
    s.ellipse(10,6,1,1,LIGHT).vline(5,5,9,W[0]).hline(3,7,5,G[1]).set(4,4,G[1])
    s=gift('console','arcade blindbox','迷你掌机',6,'电池装好了，开机就能玩。')
    frame(s,2,0,12,16,V);frame(s,4,2,8,7,T);s.rect(5,3,6,4,T[4]).rect(7,5,2,2,T[1])
    s.hline(4,6,11,V[0]).vline(5,10,12,V[0]).set(9,12,R[4]).set(11,11,GOLD)
    s=gift('star','balloon arcade','星星气球',2,'细绳底下拴着一颗玻璃珠。')
    s.vline(7,9,15,W[1])
    for y,k in enumerate([0,1,2,6,6,5,4,3,3,4,4,1]):
        s.hline(7-k,7+k,y,Y[0])
        if k>0 and y<11:s.hline(8-k,6+k,y,Y[4 if y<6 else 3])
    s.rect(3,9,9,3,'00000000')
    for x,y in [(4,9),(4,10),(3,11),(5,10),(6,9),(7,8),(8,9),(9,10),(10,10),(11,11),(10,9)]:s.set(x,y,Y[0])
    s.set(5,9,Y[3]).set(9,9,Y[3])
    s.hline(4,6,4,WHITE).rect(6,11,3,2,R[2])
    s=gift('paw','pets blindbox','猫爪抱枕',4,'拿手指戳一下，慢慢才会弹回来。')
    bead(s,8,10,5,B);s.ellipse(8,10,3,2,R[3])
    for x,y in [(2,6),(6,3),(10,3),(13,6)]:bead(s,x,y,2,B);s.set(x,y,R[3])
    s.hline(7,9,8,R[4]).set(6,9,R[4]).set(10,11,R[2])
    s=gift('fish','pets craft','小鱼布偶',2,'鱼肚子里塞了猫薄荷。')
    bead(s,6,8,5,T)
    for x in range(10,16):
        d=x-10;s.vline(x,8-d,8+d,T[0])
        if d>0 and x<15:s.vline(x,9-d,7+d,T[3])
    s.rect(4,6,2,2,T[0]).set(4,6,WHITE).vline(7,6,9,T[4])
    s=gift('bunch','flower boutique','洋桔梗花束',4,'花店阿姨多添了两枝没开的。')
    for x,y,p in [(3,5,R),(7,3,V),(12,5,R),(8,7,B)]:
        s.line(x,y,7,14,G[1]);bead(s,x,y,3,G);flower(s,x,y,p)
    bow(s,7,11)
    s=gift('pop','candy balloon','彩虹棒棒糖',1,'吃完记得照镜子，舌头会变蓝。')
    s.vline(7,9,15,W[0]).vline(8,9,15,B[3]);bead(s,7,6,6,R)
    for i,c in enumerate([LIGHT,T[3],F[4],R[3],LIGHT]):s.ellipse(7,6,4-i,4-i,c)
    s=gift('radio','arcade oldbooks','口袋收音机',5,'拧到最左边，能听到深夜电台。')
    s.line(4,6,12,0,W[0]);frame(s,0,5,16,10,R);bead(s,5,10,3,V)
    s.rect(10,7,4,2,LIGHT).set(12,7,W[0]);bead(s,11,11,1,B)
    s=gift('charm','blindbox sneakers','小熊挂件',3,'背包拉链上正好缺个它。')
    bead(s,8,3,3,W);bead(s,3,6,3,B);bead(s,12,6,3,B);bead(s,8,9,6,B)
    s.ellipse(8,11,2,2,B[4]).set(5,8,W[0]).set(10,8,W[0]).hline(7,8,10,W[1])

    s=gift('cake','甜品节','樱桃小蛋糕',3,'最上面那颗樱桃留给你。')
    frame(s,1,6,14,9,Y);s.rect(2,7,12,3,WHITE).hline(2,13,11,R[2])
    for x in [3,7,11]:bead(s,x,6,2,B)
    s.line(8,3,11,0,G[1]);bead(s,7,3,2,R)
    s=gift('pudding','甜品节','焦糖布丁',2,'倒扣在盘子里，轻轻拍两下。')
    s.ellipse(8,12,7,3,F[0]).ellipse(8,12,6,2,WHITE)
    for y in range(4,13):
        w=4+y//6;s.hline(8-w,8+w,y,W[0]).hline(9-w,7+w,y,Y[4] if y>6 else W[2]).set(6,y,LIGHT)
    s.hline(4,12,12,Y[2]).hline(5,11,9,LIGHT);s.ellipse(8,4,4,2,W[1]).hline(6,8,3,R[4])
    s=gift('zong','端午节','板栗肉粽',3,'剥开粽叶，板栗比肉还大。')
    for i in range(13):
        w=i//2+1;s.hline(8-w,8+w,1+i,G[0]).hline(9-w,7+w,1+i,G[3-i%3//2])
    s.line(4,7,12,12,G[0]).line(5,12,12,7,LIGHT).hline(3,13,11,Y[3])
    s.hline(1,15,14,G[0]).line(6,10,11,13,B[3]).line(6,7,10,11,L[4])
    s=gift('sachet','端午节','艾草香囊',4,'拉紧抽绳，香味能留好久。')
    bead(s,8,3,3,Y);bead(s,8,9,6,T);bow(s,8,5);flower(s,8,11,Y)
    s=gift('moon','中秋节','双黄月饼',3,'切到哪一边都有蛋黄。')
    bead(s,7,8,7,W);bead(s,7,7,6,Y)
    for x,y in [(4,7),(10,7),(7,4),(7,10)]:flower(s,x,y,Y)
    s.rect(6,6,3,3,Y[1]).set(7,7,LIGHT)
    s=gift('bunny','中秋节','玉兔纸灯',4,'提手要拎稳，兔子耳朵有点重。')
    for x in [3,9]:frame(s,x,0,4,9,B);s.vline(x+2,2,5,R[4])
    bead(s,8,10,5,B);s.set(6,9,W[0]).set(10,9,W[0]).set(8,11,R[2])
    s=gift('pen','读书日','蘸水钢笔',4,'一起附了瓶蓝黑墨水。')
    frame(s,0,9,9,7,T);s.rect(2,7,5,3,T[0]).rect(2,11,5,3,F[4])
    for i,c in enumerate([V[0],V[3],V[2],V[0]]):s.line(7+i,9,12+i,1,c)
    s.line(7,9,5,12,Y[3])
    s=gift('leaf','读书日','银杏书签',2,'书翻开，还有淡淡的叶脉。')
    s.line(6,9,11,15,W[1])
    for x in range(1,15):
        y=1+abs(7-x)//2+(x==7)*2;s.line(7,11,x,y,Y[1]).line(7,10,x,y+1,Y[3+x%2])
    s.line(7,10,5,5,Y[2])
    s=gift('ghost','怪兽夜','幽灵软糖',2,'白的是荔枝，透明的是薄荷。')
    bead(s,8,7,6,V);s.rect(2,7,13,7,V[0]).rect(3,5,11,8,F[4]).rect(5,3,7,3,F[4])
    for x in [4,8,12]:s.hline(x-1,x+1,14,V[1]).set(x,13,F[3])
    s.vline(13,6,12,F[3]).hline(7,9,3,WHITE).hline(4,5,10,R[4]).hline(11,12,10,R[4])
    for x in [6,10]:s.vline(x,6,8,V[0])
    s.set(8,9,R[2])
    s=gift('mask','怪兽夜','小狐面具',4,'摊主说，戴上它可以多领一颗糖。')
    for x in [2,10]:frame(s,x,0,4,8,R)
    bead(s,8,8,6,B);s.ellipse(8,8,5,5,B[4]).hline(4,6,7,R[2]).hline(10,12,7,R[2]).set(8,11,W[0])
    for key,s in gifts.items():
        stock[key]['src']=uri(s)

    pieces={}
    def decor(key,shops,name,cost,line,role,layer,w,h,p,**extra):
        key=item(key,shops,name,cost,line,'decor')
        s=Sprite(w,h)
        pieces[key]=s
        assets['catalog'][key]=dict(group='市集',name=name,role=role,layer=layer,
            seats=extra.pop('seats',0),w=w,h=h,ramp=['#'+c for c in p],**extra)
        return s

    s=decor('seat','boutique market','海盐双人沙发',9,'扶手里缝了一圈滚边，靠枕也配好了。','sofa','floor',40,17,T,seats=2)
    for x in [3,33]:frame(s,x,12,4,5,W)
    frame(s,2,0,36,14,T)
    for x in [4,20]:
        frame(s,x,1,16,10,T);frame(s,x,9,16,5,T)
        for dx in [4,11]:s.set(x+dx,5,T[1]).set(x+dx,6,T[4])
    for x in [0,35]:frame(s,x,6,5,9,T);s.hline(x+1,x+3,13,B[2])
    frame(s,6,4,8,7,B);flower(s,10,7,R);s.hline(6,33,14,W[0])
    s=decor('desk','books market','榉木长桌',7,'抽屉在两边，正中间给膝盖留了空。','table','floor',38,16,B)
    for x in [2,32]:frame(s,x,3,4,13,B);s.hline(x+1,x+2,14,Y[3])
    for x in [5,23]:frame(s,x,3,10,6,B);s.hline(x+3,x+6,6,W[1]).set(x+4,6,GOLD)
    frame(s,0,0,38,5,B);s.hline(6,15,2,B[3]).hline(25,32,2,B[3])
    s=decor('shelf','oldbooks books','胡桃木书橱',8,'上层放精装书，下层放漫画。','cupboard','floor',26,35,W)
    frame(s,1,1,24,34,W);frame(s,0,0,26,4,B)
    for y in [4,14]:
        s.rect(3,y,20,9,W[0])
        for i,p in enumerate([T,B,R,G,V]):
            x=4+i*3;h=6+(i+y)%3;s.rect(x,y+9-h,3,h,p[1]).rect(x,y+9-h,2,h,p[2])
            s.hline(x,x+1,y+10-h,p[4]).hline(x,x+1,y+7,B[3])
        s.vline(21,y+3,y+8,B[2]).hline(3,22,y+9,B[3])
    for x in [3,13]:frame(s,x,24,10,9,W);s.rect(x+4,27,2,2,Y[4])
    s=decor('flowers','flower craft','蓝釉绣球花',5,'蓝釉罐是花店老板自己烧的。','plant_study','floor',18,21,T,tabletop=True)
    for x,y,p in [(4,7,V),(9,4,F),(13,8,V),(8,10,F)]:
        s.line(x,y,9,15,G[1]);bead(s,x,y,4,G)
        for dx,dy in [(0,-2),(-2,1),(1,1)]:flower(s,x+dx,y+dy,p)
    frame(s,4,13,10,8,T);frame(s,3,12,12,4,T);s.hline(5,12,17,B[4]).vline(6,15,18,F[4])
    s=decor('rug','pets boutique','奶牛猫地毯',4,'有一对耳朵。尾巴呢？在另一头。','rug','rug',44,9,V)
    s.ellipse(21,5,20,3,V[0]).ellipse(21,5,19,2,B[3]).ellipse(21,5,18,2,B[4])
    s.ellipse(31,5,4,2,V[2]).ellipse(26,4,2,1,V[2])
    s.hline(36,42,4,V[1]).vline(42,2,4,V[1]).hline(39,42,1,V[1]).set(39,1,V[3])
    for y,(left,right) in enumerate([(4,16),(4,16),(4,16),(3,17),(3,17),(3,17),(4,16),(5,15),(7,13)]):
        if y<2:
            for x in (4,16):s.hline(min(x,x+(1 if x<10 else -1)*y),max(x,x+(1 if x<10 else -1)*y),y,V[0])
        else:
            s.hline(left,right,y,V[0])
            if y<8:s.hline(left+1,right-1,y,B[4])
    for x in [5,15]:s.set(x,2,R[4])
    for x in [7,13]:s.vline(x,4,5,V[0])
    s.hline(4,5,6,R[4]).hline(15,16,6,R[4]).set(10,5,R[2]).set(10,6,V[1])
    s.hline(18,21,6,V[2]).hline(20,22,7,V[2])
    s=decor('lamp','craft tea','琥珀落地灯',6,'灯罩上有细细的褶，晚上打开更好看。','floor_lamp','floor',16,31,Y,glints=[(7,9)])
    frame(s,2,27,12,4,W);s.rect(6,9,4,19,W[0]).vline(7,10,27,Y[4]).vline(8,10,27,Y[2])
    s.vline(11,10,18,W[1]);bead(s,11,18,1,R)
    for y in range(12):
        k=y//4;s.hline(4-k,11+k,y,Y[0])
        if y and y<11:
            for x in range(5-k,11+k):s.set(x,y,Y[2+(x%3!=0)+(x<8)])
    s.hline(2,13,10,LIGHT)
    s=decor('poster','arcade sneakers','午夜球场海报',4,'球已经离手了。进没进呢？','art','wall',20,25,T)
    frame(s,0,0,20,25,T);s.rect(2,2,16,21,B[4]).rect(3,3,14,18,V[1]).rect(3,17,14,4,T[2])
    s.rect(9,5,7,5,F[3]).hline(7,14,9,R[3]).line(8,10,10,13,F[3]).line(13,10,11,13,F[3])
    bead(s,6,6,3,Y);s.line(3,18,9,18,F[3]).hline(5,12,21,V[1])
    s=decor('garland','balloon blindbox','玻璃糖串灯',4,'六颗糖球，一颗一个颜色。','sconce','wall',36,11,T,glints=[(3,5),(15,7),(27,8)])
    for x in range(36):s.set(x,round(4-abs((x%18)-9)**2/21),T[0])
    for i,p in enumerate([Y,R,T,V,F,G]):
        x=3+6*i;y=6+(i%3==1)*2;s.vline(x,y-4,y,T[1]);bead(s,x,y,2,p);s.set(x,y,LIGHT)
    s=decor('tea','tea ice market','格纹小茶桌',5,'桌布垂下来一小截，刚好盖住旧划痕。','table','floor',27,14,G)
    for x in [3,20]:frame(s,x,4,4,10,W)
    frame(s,0,0,27,5,B);frame(s,8,0,11,9,G)
    for x in [10,14,17]:s.vline(x,1,7,G[4])
    for y in [2,5]:s.hline(9,17,y,B[4])
    for x in range(9,19,2):s.set(x,9,B[3])
    s=decor('sun','bakery candy','日出面包店',4,'早上六点，店里第一炉面包出炉。','art','wall',28,19,W)
    frame(s,0,0,28,19,W);s.rect(2,2,24,15,B[4]).rect(3,3,22,13,R[4]).ellipse(17,9,5,5,Y[4])
    for i in range(22):
        y=11+(i//4)%3;s.vline(3+i,y,15,T[1]);s.vline(3+i,y+2,15,G[3])
    s.rect(6,9,8,6,B[3]).rect(9,11,2,4,W[1]).set(12,11,WHITE)
    for i in range(4):s.hline(8-i,11+i,6+i,R[1]).set(8-i,6+i,R[3])

    # Fair exclusives. Neighbouring booths share their festival's stock.
    s=decor('sundae','甜品节','草莓奶霜椅',7,'靠背像一圈打发的奶油。','sofa','floor',22,21,R,seats=1)
    for x in [3,15]:frame(s,x,16,4,5,W)
    for x,y in [(5,7),(16,7),(11,5)]:bead(s,x,y,5,R)
    frame(s,2,7,18,10,R);frame(s,3,11,16,6,B)
    for x in [0,17]:frame(s,x,9,5,9,R)
    flower(s,11,7,B)
    s=decor('paddle','端午节','龙舟挂饰',5,'两支桨，是去年的冠军队留下的。','art','wall',28,18,G)
    s.line(2,8,14,1,W[1]).line(14,1,25,8,W[1]);bead(s,14,1,1,Y)
    for y,x in enumerate([1,2,3,4,6,8]):
        s.hline(x,27-x,7+y,G[0])
        if 0<y<5:s.hline(x+1,26-x,7+y,G[2 if y<3 else 1])
    s.hline(4,24,8,Y[4])
    for x in range(6,23,4):s.hline(x,x+1,10,LIGHT)
    for x in [5,12,19]:
        s.line(x,6,x+5,14,W[0]).line(x+1,6,x+6,14,W[3])
        s.line(x+4,13,x+6,16,Y[1]).line(x+5,13,x+7,16,Y[3])
    frame(s,1,3,7,6,G);s.set(3,5,WHITE).hline(0,4,7,R[3]).line(6,3,9,1,Y[3])
    s.hline(0,2,6,Y[4]).vline(6,8,9,Y[3]).line(24,7,27,4,R[2]).line(24,8,27,6,Y[3])
    s=decor('lantern','中秋节','桂月吊灯',6,'灯底挂着一小撮金穗。','pendant','wall',19,26,Y,glints=[(7,9),(13,13)])
    s.vline(9,0,24,W[0]);bead(s,9,12,8,Y)
    for x in [5,9,13]:s.vline(x,6,18,Y[2])
    for y in [3,18]:frame(s,5,y,9,4,W)
    s.rect(8,22,3,4,R[2]).vline(9,22,25,Y[4]);flower(s,10,12,B)
    s=decor('reading','读书日','松绿阅读椅',8,'坐下去，手肘正好搁在木扶手上。','sofa','floor',22,24,G,seats=1)
    frame(s,2,0,18,22,W);frame(s,3,1,16,15,G)
    for x in [7,14]:
        for y in [5,10]:s.set(x,y,G[0]).set(x+1,y,G[4])
    frame(s,2,13,18,6,G)
    for x in [0,17]:frame(s,x,11,5,13,W);frame(s,x,10,5,5,B)
    s=decor('pumpkin','怪兽夜','南瓜夜灯',6,'它只会笑，不会咬人。','floor_lamp','floor',21,19,Y,tabletop=True,glints=[(6,10),(14,10)])
    s.rect(9,0,4,6,G[0]).vline(10,1,4,L[3])
    for x in [6,14,10]:bead(s,x,11,6 if x!=10 else 7,Y)
    for x in [6,13]:s.rect(x,9,3,3,Y[0]).set(x+1,10,LIGHT)
    s.hline(7,14,14,Y[0]).set(9,14,Y[4]).set(12,14,Y[4])
    for key,s in pieces.items():
        assets['catalog'][key]['src']=uri(s)

    patterns=assets.setdefault('seasonPatterns',{})
    def paper(key,shops,name,base,tile):
        key=item(key,shops,name,3,'墙纸花纹，底色可以自己挑。','paper',base=base)
        patterns[key]=[name,tile.split('/')]
    paper('berry','bakery tea candy','樱桃','mistPink','....##./...#.#./..#..#./.##.###/###.###/###..#./.#.....')
    paper('daisy','flower market craft','雏菊','butter','...#.../.#.#.#./..###../##...##/..###../.#.#.#./...#...')
    paper('argyle','boutique books oldbooks','菱格针织','denim','#..#..#/.##.##./.#...#./#..#..#/.#...#./.##.##./#..#..#')
    paper('pawprint','pets blindbox','小爪印','mistPeach','..#.#../#.....#/#..#..#/..###../.#####./.##.##./.......')
    paper('orbit','sneakers arcade balloon ice','环形星','iris','......./..###../.#...##/.######/##...#./..###../.......')
    paper('cream','甜品节','甜筒','salmon','..###../.#####./#######/.#####./..###../..###../...#...')
    paper('bamboo','端午节','竹影','mint','...#..#/...#.#./#..##../.###.../...###./...#..#/...#...')
    paper('rabbit','中秋节','月兔','midnight','.#...#./.#...#./.##.##./.#####./##.#.##/#######/.#####.')
    paper('page','读书日','翻页','honey','......./##...##/#.###.#/#..#..#/#..#..#/#######/...#...')
    paper('bat','怪兽夜','蝙蝠','purple','......./#.....#/##.#.##/#######/#.###.#/...#.../.......')
    return stock
