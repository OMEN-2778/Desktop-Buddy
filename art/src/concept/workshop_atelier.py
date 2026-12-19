"""Additional home furniture. Preserve legacy sprite ids, dimensions and placement."""
from pixelkit import P,Sprite
from make_spring_preview import uri
A,W,B,O,S,T,C,G,L,H,F,D,N,R,Y,U,Z,K,V=(P.ash,P.walnut,P.birch,P.oat,P.sage,P.teal,P.clay,P.mustard,P.leaf,P.sky_soft,P.porcelain,P.slate,P.oak,P.wall_blush,P.blossom,P.steel,P.glass,P.cut,P.brick)
class Tile(Sprite):
    def rect(self,x,y,w,h,c):
        assert w>=0 and h>=0 and x>=0 and y>=0 and x+w<=self.w and y+h<=self.h,(self.w,self.h,x,y,w,h)
        return super().rect(x,y,w,h,c)
    def set(self,x,y,c):
        assert self.inside(x,y), (self.w,self.h,x,y)
        return super().set(x,y,c)
def put(k,name,g,role,s,r,layer='floor',seats=0,**more):
    assert k not in entries
    entries[k]=dict(name=name,group=g,role=role,layer=layer,seats=seats,w=s.w,h=s.h,src=uri(s),ramp=r,**more)
def panel(s,x,y,w,h,r,cut=0,face=2):
    # Chamfered oak, enamel or upholstered block. Inner edges follow the silhouette.
    for i in range(h):
        d=min(i,h-i-1)
        t=([1,0] if cut==1 else [2,1,0] if cut==2 else [4,2,1,1,0] if cut==3 else [0])
        a=t[min(d,len(t)-1)];l=x+a;b=x+w-1-a
        s.hline(l,b,y+i,r[0])
        if not d or b-l<2:continue
        s.hline(l+1,b-1,y+i,r[-1] if i==1 else r[1] if i==h-2 else r[face])
        if i>1 and i<h-2:s.set(l+1,y+i,r[3]).set(b-1,y+i,r[1])
    return s
def foot(s,x,y,h,r=W):
    s.rect(x,y,3,h,r[0]).vline(x+1,y+1,y+h-2,r[2])
    if h>4:s.set(x+1,y+1,r[3])
def feet(s,n=2,h=4):
    for x in (n,s.w-3-n):foot(s,x,s.h-h,h)
def dial(s,x,y,r=G):
    s.hline(x-1,x+1,y+1,r[0]).hline(x-1,x+1,y,r[2]).set(x-1,y,r[4])
def framed(s,x,y,w,h,r):
    s.rect(x,y,w,h,r[1]).hline(x,x+w-1,y+h-1,r[3]).vline(x+w-1,y+1,y+h-2,r[3]).rect(x+1,y+1,w-2,h-2,r[2])
def pine(s,x,y,r=L):
    s.vline(x,y-5,y,r[1])
    for i in range(3):
        u=x-1 if i%2 else x+1
        s.hline(u,u+(u-x),y-1-i,r[1]).set(u,y-2-i,r[3])
def knob(s,x,y,r=G):
    s.rect(x,y,2,2,r[0]).set(x,y,r[-1]).set(x+1,y,r[2])
def glass(s,x,y,w,h):
    s.rect(x,y,w,h,Z[0]).rect(x+1,y+1,w-2,h-2,Z[1]).vline(x+1,y+1,y+h-2,Z[2])
    s.line(x+2,y+4,x+5,y+1,Z[3]).line(x+5,y+3,x+7,y+1,Z[2])
def cover(s,x,y,w,r):
    s.rect(x,y,w,4,W[0]).hline(x+1,x+w-2,y+1,r[4]).hline(x+1,x+w-2,y+2,r[2]).hline(x+2,x+6,y+2,r[3])
def sprig(s,x,y,r):
    s.set(x,y-1,r[3]).hline(x-1,x+1,y,r[2]).set(x,y+1,r[2]).set(x,y,G[4])
def plaid(s,x,y,w,h,r):
    s.rect(x,y,w,h,r[2])
    for j in range(h):
        for i in range(w):
            if i%5<2 or j%5<2:s.set(x+i,y+j,r[1 if i%5<2 and j%5<2 else 3])
def old(k,s,r):
    data=base[k]
    assert (s.w,s.h)==(data['w'],data['h'])
    original=k
    k='atelier_'+k
    put(k,editions[original],data['group'],data['role'],s,r,data['layer'],data['seats'])
    for attr in ['cabinetFinishes','tabletop','quilt','rise']:
        if attr in data:entries[k][attr]=data[attr]
def update():
    s=Tile(15,31);feet(s,1,3)
    panel(s,0,0,15,29,O,2);panel(s,0,0,15,11,F,2);panel(s,0,10,15,19,F,1)
    s.vline(13,2,26,O[1]).hline(2,12,10,O[0])
    for y in (6,12):
        s.rect(2,y,5,2,U[1]).hline(3,5,y,U[4]).set(2,y,F[3])
    s.rect(7,14,4,5,B[2]).rect(7,14,4,4,B[4]).rect(8,13,2,2,V[3]).hline(8,9,16,O[1])
    s.rect(4,21,2,2,T[2]).set(4,21,T[4]).hline(8,11,3,U[3])
    old('fridge',s,F)
    s=Tile(30,32)
    s.rect(3,1,2,20,U[1]).vline(3,2,19,U[3]).rect(4,0,8,2,U[1]).hline(5,10,0,U[4]).rect(9,2,5,2,U[2]).hline(8,14,4,U[0])
    for x in (9,11,13):s.set(x,5,U[3])
    s.rect(2,12,5,3,U[2]).hline(2,6,12,U[4]).set(3,13,Z[3]).set(5,13,C[3])
    for x in [5,22]:foot(s,x,27,5,U)
    panel(s,2,19,26,11,T,3);panel(s,0,17,30,6,F,2)
    s.hline(3,26,19,Z[2]).hline(6,23,20,Z[3]).hline(8,12,19,Z[4])
    for x in (6,12,18,23):s.vline(x,24,26,T[3])
    panel(s,19,16,7,10,O,1);s.hline(20,24,22,C[2]).hline(20,24,24,C[3]).vline(23,17,21,O[3])
    s.rect(24,12,3,5,S[2]).rect(25,11,2,2,S[0]).hline(24,26,14,F[3])
    old('bathtub',s,T)
    s=Tile(52,22);s.rect(2,19,48,3,W[1]);panel(s,1,9,50,12,S)
    cover(s,0,7,52,B)
    for x,w in [(2,12),(14,11)]:
        framed(s,x,11,w,9,S);dial(s,x+w//2-1,12);s.vline(x+2,15,17,S[3])
    s.hline(13,13,11,S[0]).vline(13,12,19,S[0])
    panel(s,25,10,26,11,U);s.rect(28,14,20,5,D[0]).hline(29,46,14,D[2]).hline(30,45,17,D[1])
    s.hline(30,45,13,U[4]).line(32,17,34,15,D[2]).line(35,17,37,15,D[2])
    for x in (28,32,43,47):knob(s,x,11,U)
    s.rect(36,11,5,2,T[0]).hline(37,39,11,T[4])
    s.hline(3,17,8,U[2]).hline(5,15,8,U[3]).vline(6,1,7,U[1]).hline(6,10,0,U[2]).vline(11,1,3,U[2]).vline(7,1,6,U[4])
    s.rect(19,3,3,4,T[2]).hline(19,21,5,F[3]).set(20,2,U[1])
    for x in (29,41):s.hline(x,x+7,7,U[0])
    panel(s,29,2,10,5,C,1);s.hline(28,39,2,U[2]).hline(32,34,1,W[0]).hline(32,34,0,W[2])
    old('stove',s,U)
    s=Tile(22,34);feet(s,1,4);panel(s,1,2,20,30,A);cover(s,0,0,22,N)
    for x in (2,11):
        framed(s,x,5,9,16,A);framed(s,x,21,9,5,A)
        for j in range(3):s.vline(x+2+2*j,7+(j%2),18,A[1]).vline(x+3+2*j,7+(j%2),18,A[3])
        knob(s,x+(6 if x==2 else 1),17)
    s.vline(10,4,25,W[1]);panel(s,2,26,18,5,N)
    for x in (6,14):dial(s,x,28)
    old('wardrobe',s,A)
    s=Tile(22,13);feet(s,2,11);panel(s,2,2,18,5,N);cover(s,0,0,22,A)
    s.rect(12,1,6,6,S[1]).rect(13,1,4,6,S[3]).hline(13,16,5,F[3]);s.set(3,7,B[3]).set(18,7,B[3])
    old('table',s,N)
    s=Tile(18,25);feet(s,2,9);panel(s,2,0,14,17,N,2);panel(s,4,2,10,13,S,2)
    for x in (6,10):s.set(x,7,S[0]).set(x+1,8,S[4])
    s.hline(6,11,4,S[3]);panel(s,0,14,18,6,N,1); panel(s,1,14,16,4,S,1)
    s.hline(5,12,22,W[1]);old('guest_chair',s,S)
    s=Tile(34,13);feet(s,2,12);s.rect(3,3,28,3,N[1]);panel(s,20,2,12,10,A)
    for y in (4,8):
        s.hline(21,30,y+2,N[1]);dial(s,25,y)
    cover(s,0,0,34,A);s.hline(6,18,4,A[2]);old('desk',s,A)
    s=Tile(45,23)
    for a,b in ((8,35),(35,8)):
        s.line(a,6,b,21,U[0]).line(a+1,6,b+1,21,U[2])
    s.rect(6,21,5,2,U[0]).rect(33,21,5,2,U[0]);panel(s,0,0,45,9,D,1)
    s.rect(3,4,39,4,F[2]).hline(3,41,7,F[3])
    for j in range(2,39,2):
        s.vline(j+2,5,7,O[1])
        if (j//2)%7 not in (0,3):s.vline(j+2,4,5,D[0])
    for x in (3,34):
        for i in range(4):s.vline(x+i*2,1,2,D[1])
    s.rect(18,1,8,2,Z[1]).hline(19,23,1,Z[3]).rect(12,2,2,1,C[3]).set(28,2,G[3])
    old('stage_keyboard',s,D)
# Front-facing beds have a dark return under the lip, with the cushion behind it.
def cushion(s,x,y,w,r=O):
    panel(s,x,y,w,6,r,2,3)
    s.hline(x+3,x+5,y+2,r[4]).set(x+w-4,y+3,r[2])
def basket(s,x,y,w,r=N):
    for i in range(6):
        d=i//2
        s.hline(x+d,x+w-1-d,y+i,r[0])
        if i<5:s.hline(x+d+1,x+w-2-d,y+i,r[1])
        for j in range(2+(i%2)*2,w-3,4):
            if i<5 and d<j<w-2-d:s.hline(x+j,x+j+1,y+i,r[3 if i in (0,1,3) else 2])
    s.hline(x+2,x+w-3,y,r[4])
def sleepwell():
    s=Tile(26,9);panel(s,0,0,26,9,S,3);s.hline(3,22,6,S[3])
    for x in (5,12,19):sprig(s,x,3,O)
    s.rect(20,6,3,2,O[3]).set(21,6,C[2]);old('mat',s,S)
    s=Tile(27,15);panel(s,1,0,25,14,N,3);panel(s,3,2,21,9,W,3,1)
    for x in range(5,23,3):s.set(x,1,B[2]).set(x-1,2,N[3])
    cushion(s,3,5,21,S);panel(s,4,3,8,6,O,2);sprig(s,8,5,C)
    basket(s,0,9,27);s.rect(17,8,6,5,O[1]);plaid(s,18,8,4,5,C)
    old('pet_bed_basket',s,N)
    s=Tile(27,11)
    panel(s,1,0,25,11,C,3);panel(s,4,2,19,7,V,2,1)
    s.ellipse(13,5,7,2,O[2]).hline(9,16,4,O[4])
    panel(s,0,3,6,6,C,2);panel(s,21,3,6,6,C,2)
    for x in (3,7,11,15,19,23):
        s.hline(x-1,x+1,7,C[3]).set(x,8,C[4]).set(x+1,9,C[1])
    old('pet_bed_donut',s,C)
    s=Tile(32,15);feet(s,2,9);panel(s,1,1,30,10,N,1)
    for x in range(4,29,4):s.rect(x,4,2,4,W[1]).vline(x+1,4,6,B[3])
    cushion(s,3,6,25,T);panel(s,4,4,8,5,O,1)
    for x in (0,28):panel(s,x,0,4,14,N,1);s.hline(x+1,x+2,3,W[1])
    s.hline(4,27,12,W[1]);plaid(s,16,7,8,6,T)
    old('pet_bed_cot',s,T)
    s=Tile(31,9);panel(s,0,0,31,9,S,2)
    for x in range(3,29,5):
        s.line(x,2,x+2,4,S[1]).line(x+2,4,x,6,S[1]).set(x+1,3,S[4]).set(x+1,5,S[4])
    s.hline(2,28,7,S[3]).rect(21,6,4,2,B[4]).set(23,6,G[2]);old('pet_bed_quilt',s,S)
    s=Tile(25,22)
    for x in (2,16):
        for i in range(8):
            d=min(i//2,3);s.hline(x+3-d,x+3+d,i,O[0])
            if d:s.hline(x+4-d,x+2+d,i,R[2])
    panel(s,1,5,23,17,O,3);panel(s,0,9,25,11,O,3)
    s.rect(3,6,19,7,O[2]).hline(5,18,6,O[3])
    for x in (9,12,15):s.vline(x,6,7+(x==12),N[1])
    panel(s,4,9,17,12,N,3,1);panel(s,5,10,15,10,W,3,1)
    cushion(s,5,15,15,S)
    for x in (1,21):s.hline(x,x+2,13,O[4]).hline(x,x+2,15,O[4])
    old('pet_bed_cave',s,O)
    s=Tile(32,13)
    for i in range(6):
        s.vline(i,1+i//2,11-i//2,T[0]);s.vline(i,2+i//2,10-i//2,T[2])
    s.line(1,3,5,6,T[4]).line(1,9,5,6,T[1]);panel(s,5,0,27,13,T,3)
    panel(s,7,2,16,9,T,3,1);cushion(s,8,4,14,O)
    s.rect(25,4,3,3,D[0]).set(25,4,F[3]).hline(26,28,8,C[4])
    for x in (9,14,19):s.hline(x,x+2,10,T[3]).set(x+1,11,T[4])
    old('pet_bed_fish',s,T)
    s=Tile(30,13);panel(s,2,1,26,12,S,2);panel(s,5,3,20,7,S,1,1);cushion(s,4,6,22,O)
    for x in (0,23):
        panel(s,x,0,7,12,S,2);panel(s,x,4,7,7,O,2);s.rect(x+2,6,3,3,S[2]).set(x+3,7,S[4])
    s.hline(7,22,11,S[3]);old('pet_bed_bolster',s,S)

def grainline(s,x,y,n,r):
    for j in range(0,n-3,9):
        s.hline(x+j,x+j+3,y,r[3]).set(x+j+2,y+1,r[1])
def turned(s,x,y,h,r=N):
    s.vline(x,y,y+h-1,W[0]).vline(x+1,y,y+h-1,r[1])
    for t in (y+1,y+h-4):
        s.rect(x-1,t,4,3,W[1]).hline(x,x+1,t,r[3]).set(x,t+1,r[2])
def drawer(s,x,y,w,h,r=N):
    panel(s,x,y,w,h,r);dial(s,x+w//2-1,y+2)
def tables():
    s=Tile(12,11);feet(s,1,5);panel(s,1,1,10,8,N);cover(s,0,0,12,A)
    s.hline(2,9,6,N[1]);knob(s,5,4);s.hline(3,8,7,W[1]);old('nightstand',s,N)
    s=Tile(22,11);feet(s,2,9);s.rect(4,7,14,2,N[1]).hline(4,17,7,N[3]);cover(s,0,0,22,W)
    s.hline(4,17,4,W[1]).hline(6,12,6,O[2]).hline(6,11,5,T[2]);old('coffee',s,W)
    s=Tile(22,11);feet(s,3,8)
    s.ellipse(10.5,4,10.5,3,W[0]).ellipse(10.5,3,10.5,3,W[0]).ellipse(10.5,3,9.5,2,N[2]).ellipse(10.5,2,8,1,A[3])
    s.hline(7,13,2,A[4]).hline(9,16,4,N[3]).hline(7,14,6,W[2])
    old('oval_tea_table',s,N)
    s=Tile(22,11);feet(s,1,8);panel(s,0,1,22,8,N)
    for x in (1,11):drawer(s,x,3,10,5,A)
    s.hline(1,20,1,A[4]);old('drawer_tea_table',s,A)
    s=Tile(22,11);feet(s,2,9);s.rect(4,7,14,2,W[0]).hline(4,17,7,B[2])
    s.rect(0,0,22,5,Z[0]).rect(1,1,20,3,Z[2]).hline(1,20,1,Z[3]).hline(5,18,3,Z[1])
    for x in (4,6,14):s.line(x,3,x+2,1,Z[4])
    old('glass_tea_table',s,Z)
    s=Tile(34,13);feet(s,2,11);panel(s,2,2,30,6,W)
    for x in [3,17]:drawer(s,x,3,14,5,N)
    cover(s,0,0,34,W);s.rect(5,1,9,1,S[3]);old('drawer_desk',s,N)
    s=Tile(34,13)
    for x in (2,22):
        for d in range(3):
            s.line(x+d,3,x+d+7,12,N[2 if d==1 else 0]);s.line(x+d,12,x+d+7,3,N[3 if d==1 else 0])
        knob(s,x+4,7)
    s.hline(10,23,10,W[0]).hline(10,23,9,W[3]);cover(s,0,0,34,N);s.hline(2,31,4,N[1]);old('trestle_desk',s,N)
    s=Tile(49,18)
    for x in (5,41):turned(s,x,3,15);s.rect(x-2,16,6,2,W[1]).hline(x-2,x+3,16,N[2])
    s.rect(7,12,34,2,N[1]).hline(8,40,12,N[3]);panel(s,2,2,45,6,N);grainline(s,6,5,37,N);cover(s,0,0,49,A)
    for x in (5,42):knob(s,x,5)
    old('harvest_table',s,N)
    s=Tile(29,20)
    for x in (4,24):
        s.ellipse(x,17,2,2,U[0]).ellipse(x,17,1,1,U[3]).set(x,17,G[3])
        s.rect(x-1,2,2,15,W[0]).vline(x-1,3,15,N[2])
    for y in (1,12):cover(s,1,y,27,N)
    s.rect(7,8,4,4,T[2]).hline(7,10,8,T[4]).rect(12,6,4,6,O[1]).rect(13,7,3,5,O[3]).hline(13,15,7,C[2])
    s.rect(18,9,5,3,B[2]).hline(17,22,9,B[4]).hline(5,23,5,G[2]);old('side_table_cart',s,N)
    s=Tile(29,20);s.ellipse(14,17,10,2,W[0]).ellipse(14,16,8,2,N[1]).hline(10,18,15,N[3])
    panel(s,11,4,7,13,N,2)
    for y in (8,13):s.rect(10,y,9,2,W[0]).hline(11,17,y,G[2])
    s.ellipse(14,5,14,4,W[0]).ellipse(14,4,14,4,W[0]).ellipse(14,4,13,3,N[2]).ellipse(14,3,11,2,A[3])
    s.hline(5,11,2,A[4]).hline(14,20,4,A[2]).hline(10,18,7,N[3])
    old('side_table_pedestal',s,N)
    s=Tile(29,20)
    for x in (3,24):turned(s,x,4,16,W)
    cover(s,3,13,23,N);drawer(s,2,3,25,7,N);cover(s,0,0,29,A)
    s.hline(10,18,6,G[3]).hline(10,18,7,G[0]);old('side_table_drawer',s,N)
def nest(s,x,y,w,h,r,pad):
    panel(s,x,y,w,h,r,3,1)
    panel(s,x+2,y+2,w-4,h-3,W,3,0)
    cushion(s,x+2,y+h-6,w-4,pad)
def paw(s,x,y,r):
    s.hline(x-1,x+1,y,r).hline(x-2,x+2,y+1,r).hline(x-1,x+1,y+2,r)
    for i in [-3,-1,1,3]:s.vline(x+i,y-3+abs(i)//2,y-2+abs(i)//2,r)
def cats():
    def cat(k,n,s,r):put('cats_'+k,n,'宠物用品','mat',s,r,'rug')
    s=Tile(31,25)
    for i in [8,22,15]:
        y=14 if i!=15 else 13
        for d,c in enumerate([C[0],C[1],C[2]]):s.ellipse(i,y,8-d,10-d,c)
        s.line(i-5,y-3,i-3,y-6,C[4]).vline(i-5,y-2,y,C[3])
    nest(s,5,9,21,15,C,O)
    s.rect(14,1,4,5,L[0]).vline(15,1,4,L[3]).hline(15,18,0,L[0])
    for i in (9,18):s.rect(i,4,5,2,L[1]).hline(i+1,i+3,4,L[3])
    s.line(9,3,14,6,L[2]).line(17,6,22,3,L[2])
    cat('pumpkin','南瓜小屋',s,C)
    s=Tile(27,30)
    for i in [5,16]:
        panel(s,i,0,6,14,O,2,3);s.rect(i+2,3,2,8,R[1])
    panel(s,0,8,27,22,O,3,3)
    nest(s,3,15,21,14,O,Y)
    for i in (9,17):s.vline(i,11,12,W[0])
    s.hline(12,14,13,Y[1]).set(13,14,Y[0]);sprig(s,21,8,Y);sprig(s,18,7,C)
    cat('bunny','兔耳绒窝',s,O)
    s=Tile(32,23)
    panel(s,2,5,28,18,B,1);s.rect(4,7,24,3,N[1])
    for i in (0,17):panel(s,i,0,15,7,N,1)
    s.hline(4,11,4,B[2]).rect(23,1,4,5,A[-1]).hline(3,28,20,N[1])
    nest(s,4,8,16,14,N,T)
    paw(s,24,14,N[0]);s.rect(21,18,6,2,B[4]).hline(22,25,18,N[2])
    cat('parcel','快递箱猫窝',s,N)
    s=Tile(31,26)
    for i in range(8):s.hline(17-i,18+i//3,i,D[0]).hline(18-i,18,i,D[2])
    panel(s,2,5,27,21,D,3)
    for i in (0,24):
        panel(s,i,17,7,6,D,2)
        x=6 if i==0 else 24
        s.rect(x-1,9,3,3,D[0]).set(x,9,F[3])
    nest(s,4,11,23,14,O,Z)
    for x in range(8,24,4):
        s.hline(x-1,x+1,13,F[3]).vline(x,13,15,F[2])
    cat('shark','鲨鱼睡袋',s,D)
    s=Tile(28,21)
    panel(s,2,4,24,17,N,2);panel(s,0,0,28,11,N,3)
    panel(s,2,2,24,8,B,2,3);s.rect(4,6,20,6,B[3])
    for i in [6,20]:s.rect(i,6,2,2,W[1])
    s.hline(12,15,8,N[1]).set(11,7,N[1]).set(16,7,N[1])
    cushion(s,2,13,24,O);s.rect(11,12,6,4,G[2]).rect(11,12,5,3,G[4])
    cat('toast','黄油吐司窝',s,B)
    s=Tile(36,24);panel(s,0,0,36,21,T,3);panel(s,0,0,36,11,O,3,3)
    s.hline(1,34,9,C[2]);glass(s,4,4,9,6);nest(s,13,5,19,15,T,O)
    for i in [6,27]:
        s.ellipse(i,20,3,3,U[0]).ellipse(i,20,2,2,U[1]).ellipse(i,20,1,1,A[4])
    sprig(s,7,14,G);cat('camper','露营车小窝',s,T)
def aquarium(s,x,y,w,h):
    glass(s,x,y,w,h)
    s.hline(x+2,x+w-2,y+1,Z[3]).hline(x+2,x+w-2,y+h-2,A[3])
    for u in [x+3,x+w-6,x+w-4]:pine(s,u,y+h-2,L)
    for u,v,r in [(x+8,y+h-4,G),(x+w-11,y+4,C)]:
        s.hline(u-1,u+2,v,r[3]).set(u+1,v-1,r[2]).set(u-2,v-1,r[2]).set(u-2,v+1,r[2])
        s.set(u+3,v-1,Z[4]).set(u+4,v-2,Z[3])
def more_tables():
    def table(k,n,s,r,l='floor'):put('tables_'+k,n,'桌子','table',s,r,l)
    s=Tile(38,17);cover(s,0,0,38,W)
    for x in [4,29]:
        for d in [-1,1]:
            s.line(x+2,11,x+2+d*3,16,U[0]).line(x+2+d*3,4,x+2,9,U[0])
            s.vline(x+2+d,7,13,U[1])
        knob(s,x+2,9)
    s.hline(6,31,13,U[0]).rect(13,12,12,3,U[1])
    for i in range(14,25,2):s.set(i,13,U[3])
    drawer(s,10,3,18,5,W);table('iron','铸铁踏板桌',s,W)
    s=Tile(24,17);panel(s,5,3,14,13,A,2)
    for i in range(7,18,2):s.vline(i,5,13,A[1])
    panel(s,3,13,18,4,B,1);panel(s,0,0,24,5,O,2,3)
    for i in (5,14):s.line(i,3,i+3,1,O[2])
    table('fluted','云石柱脚桌',s,A)
    s=Tile(36,17)
    for i in [4,30]:turned(s,i,2,15)
    for i in range(0,36,6):
        panel(s,i,1,6,10,C,2)
        sprig(s,i+2,6,O)
    panel(s,0,0,36,6,C,2,3);s.hline(1,34,4,O[4]);table('berry','小花边餐桌',s,C)
    s=Tile(32,14);feet(s,2,4);aquarium(s,1,1,30,10);cover(s,0,0,32,D);s.hline(2,29,2,Z[3]).hline(19,23,4,C[3]).set(21,3,C[2])
    s.rect(1,10,30,2,D[0]).hline(3,28,10,D[2]);table('fish','游鱼茶几',s,D,'front')
    s=Tile(24,17)
    for i in [3,18]:
        foot(s,i,6,11,U);s.hline(i-1,i+3,16,U[0])
    s.hline(6,17,13,U[2]);panel(s,1,2,22,8,S,1);cover(s,0,0,24,B)
    s.rect(4,4,16,4,S[0]).rect(5,6,8,2,O[3]).hline(5,5,7,V[2]).hline(12,18,5,A[2])
    table('class','放学课桌',s,S)
    s=Tile(27,13)
    for i in [2,20]:
        panel(s,i,4,5,9,B,1);s.hline(i+1,i+3,10,O[4]).set(i+2,11,O[1])
    panel(s,0,0,27,7,B,2)
    for i in [6,20]:s.vline(i,3,4,W[0]).hline(i-1,i+1,5,R[2])
    s.set(13,3,W[0]).hline(12,14,4,N[1]);table('paw','猫爪矮桌',s,B,'front')
def add(k,n,s,r,g='杂项',role='decor',layer='floor',seats=0,**kw):
    put('set_'+k,n,g,role,s,r,layer,seats,**kw)
def window(k,n,s,r):
    from PIL import Image
    blind=s.to_image().convert('RGBA')
    mask=Image.new('RGBA',blind.size)
    sky={tuple(bytes.fromhex(c[1:])) for c in H}
    for y in range(s.h):
        for x in range(s.w):
            if blind.getpixel((x,y))[:3] in sky:
                mask.putpixel((x,y),(255,255,255,255))
                blind.putpixel((x,y),tuple(bytes.fromhex(O[(1,3,3,2)[y%4]][1:]))+(255,))
    assert mask.getbbox()
    add(k,n,s,r,'窗户','win_study','wall',panes=dict(glass=uri(mask),drawn=uri(blind)))
def sky(s,x,y,w,h):
    s.rect(x,y,w,h,H[0]).rect(x+1,y+1,w-2,h-2,H[1])
    s.rect(x+1,y+h//2,w-2,h//2-1,H[2]).hline(x+2,x+w//2,y+h//2,H[3])
    s.line(x+3,y+7,x+7,y+3,H[3]).line(x+5,y+8,x+7,y+6,H[3])
def cafe():
    s=Tile(19,15);panel(s,0,0,19,7,V,2)
    for i in [4,13]:knob(s,i,2,U)
    s.ellipse(9,3,2,2,G[0]).ellipse(9,3,1,1,F[3]).set(9,3,U[0])
    s.rect(1,6,4,8,V[0]).rect(2,6,2,6,V[2]).vline(16,5,10,U[1]).rect(7,6,5,2,U[0]).hline(10,15,6,U[2])
    s.rect(7,9,5,4,O[0]).rect(8,9,3,3,O[4]).hline(7,12,11,O[1]).set(12,10,O[1])
    panel(s,0,12,19,3,U,1);add('espresso','双阀咖啡机',s,V,layer='top')
    s=Tile(33,21);feet(s,1,4);panel(s,0,0,33,19,T,2);glass(s,2,2,29,14)
    for y in [7,13]:
        for i,r in enumerate([B,Y,W,G] if y==7 else [T,C,Y,B]):
            x=i*6+5;s.rect(x,y-2,4,3,r[2]).hline(x,x+3,y-2,O[4]).set(x+2,y-3,C[3]).hline(x,x+2,y-1,r[3])
        s.hline(3,29,y+1,B[3]).hline(3,29,y+2,T[0])
    s.vline(4,3,14,Z[3]).vline(28,3,14,Z[2]);dial(s,16,17);add('cakes','奶油蛋糕柜',s,T,'橱柜','stand')
    s=Tile(15,23)
    for x in [1,10]:turned(s,x+1,11,12)
    s.ellipse(7,6,6,6,W[0]).ellipse(7,6,5,5,N[2]).ellipse(7,6,4,4,W[0]).ellipse(7,6,3,3,'#00000000')
    s.rect(6,4,3,8,W[0]).vline(7,4,11,N[3]);cushion(s,0,10,15,T)
    add('bistro','曲木餐椅',s,T,'椅子','guest_chair','floor',1)
    s=Tile(28,16);panel(s,11,2,6,12,T,1);panel(s,6,12,16,4,T,2)
    for y in (6,10):s.hline(11,16,y,G[1]).hline(12,15,y,G[3])
    panel(s,0,0,28,5,W,2);s.hline(2,25,1,B[3]).hline(4,10,2,N[2])
    add('tavern','胡桃木小圆桌',s,T,'桌子','table')
    s=Tile(36,29);panel(s,2,4,32,23,N);sky(s,5,5,26,20)
    s.rect(17,6,2,19,N[1]).hline(4,31,16,N[1]).hline(4,31,17,B[4])
    for i in range(0,36,6):
        r=V if i%12==0 else O;panel(s,i,0,6,9,r,2,3)
        s.hline(i,i+5,0,r[0]).rect(i,1,6,5,r[2]).hline(i,i+5,5,r[-1])
    cover(s,0,25,36,N);window('awning','条纹篷窗',s,V)
    s=Tile(22,16)
    for x,y in [(4,5),(11,9),(18,5)]:
        s.vline(x,0,y,U[0]).rect(x-1,y-1,3,2,W[0])
        panel(s,x-3,y,7,7,G,2);s.vline(x-1,y+2,y+4,O[4])
    s.hline(4,18,0,W[0]);add('amber','琥珀三盏灯',s,G,'灯具','pendant','wall')
def record(s,x,y,r):
    s.ellipse(x,y,5,5,K[0]).ellipse(x,y,4,4,K[1]).ellipse(x,y,3,3,K[0])
    s.line(x-4,y,x,y-4,K[2]).line(x+1,y+3,x+3,y+1,K[2]).ellipse(x,y,1,1,r[3]).set(x,y,K[0])
def lounge(s,r,w=22):
    feet(s,2,5);panel(s,2,0,w-4,s.h-7,r,3)
    for x in range(6,w-4,5):
        for y in (4,8):s.set(x,y,r[1]).set(x,y+1,r[3])
    cushion(s,1,s.h-10,w-2,r)
    for x in (0,w-6):panel(s,x,s.h-13,6,10,r,2)
def sound():
    s=Tile(42,29);feet(s,1,6);panel(s,2,1,38,25,W,1)
    for x in (4,22):framed(s,x,15,16,10,W)
    framed(s,4,3,34,8,W);cover(s,0,0,42,W)
    s.rect(14,5,14,6,A[4]).vline(21,5,10,A[2])
    for x in (16,23):
        for y in (6,8):s.hline(x,x+3,y,A[1])
    s.rect(0,10,42,6,W[0]).rect(3,11,36,3,F[3]).hline(2,14,14,W[3])
    for x in range(4,39,2):
        if x%14 not in (6,0):s.vline(x,11,12,K[0])
    for x in [17,20,23]:s.rect(x,24,2,3,G[2]).set(x,26,G[4])
    add('piano','立式钢琴',s,W,role='music')
    s=Tile(24,24);feet(s,4,4);panel(s,1,16,22,6,W,1);dial(s,11,19)
    s.hline(3,18,15,U[0]).hline(5,16,14,K[2]).vline(19,9,15,G[0]).vline(18,8,14,G[2])
    for i in range(12):
        d=i//2;s.vline(i+7,1+d,13-d,G[0]).vline(i+7,2+d,12-d,G[2]).set(i+7,4+d//2,G[4])
    s.ellipse(6,7,6,7,G[0]).ellipse(6,7,5,6,G[3]).ellipse(7,7,4,5,G[1]).ellipse(9,7,2,2,W[1])
    s.line(10,12,14,15,U[2]);add('gram','铜喇叭留声机',s,G,role='music',layer='top')
    s=Tile(31,21);feet(s,2,5);panel(s,0,1,31,17,N,1);cover(s,0,0,31,N)
    s.rect(2,4,27,12,W[0]).rect(3,5,11,10,C[2]);record(s,9,10,G)
    for i,r in enumerate([B,D,C,O,T,N]):s.rect(16+i*2,5+i%2,2,10-i%2,r[1]).vline(16+i*2,6+i%2,13,r[3])
    add('records','唱片收纳柜',s,N,'橱柜','stand')
    s=Tile(15,25);panel(s,0,0,15,25,W,1);panel(s,2,2,11,21,D,1,1)
    for y,a in [(7,3),(16,5)]:
        for j,c in enumerate([K[0],U[2],U[0],U[1],K[0]]):
            if j<a:s.ellipse(7,y,a-j,a-j,c)
        s.set(7,y-1,U[3])
    s.hline(6,8,22,G[3]);add('speaker','木壳音箱',s,W,role='music')
    s=Tile(22,24);lounge(s,V);add('velvet','枣红丝绒椅',s,V,'沙发','sofa','floor',1)
    s=Tile(18,32);panel(s,3,28,12,4,W,1);s.rect(8,8,3,21,G[0]).vline(9,8,27,G[3])
    for y in [1,14,26]:s.ellipse(9,y+1,2,2,G[0]).ellipse(9,y+1,1,1,G[2])
    for y in range(4,14):
        d=(13-y)//2
        s.hline(d,17-d,y,G[0])
        if 4<y<13:
            s.hline(d+1,16-d,y,B[4])
            for x in [5,9,13]:s.set(x,y,G[2])
    s.vline(14,14,18,G[1]).set(14,19,G[2]);add('tassel','拉绳落地灯',s,G,'灯具','floor_lamp')
def boudoir():
    s=Tile(42,20);feet(s,1,5);panel(s,1,11,40,7,N,1);panel(s,0,2,6,16,N,1)
    s.ellipse(3,2,2,2,N[0]).ellipse(3,2,1,1,G[3])
    cushion(s,4,9,36,O);cushion(s,4,6,11,O);panel(s,13,7,29,10,Y,2,3)
    s.hline(16,38,14,O[4]);s.rect(15,8,4,8,O[4]).vline(18,8,15,R[2])
    for x in [21,28,35]:sprig(s,x,11,Y)
    add('bed','蔷薇木床',s,Y,'床','bed',quilt=[13,7,29,10])
    s=Tile(32,34)
    for x in [3,27]:turned(s,x,21,13)
    for a,c in enumerate([N[0],N[3],N[1],Z[1],Z[2]]):s.ellipse(15,10,10-a,10-a,c)
    s.line(10,10,16,4,Z[4]).line(11,12,14,9,Z[3]).line(13,12,19,6,Z[3])
    for x in [4,25]:s.rect(x,9,2,11,N[1]);knob(s,x,9)
    drawer(s,2,20,14,6,B);drawer(s,16,20,14,6,B);cover(s,0,18,32,N)
    for x,r in [(2,Y),(28,T)]:
        s.rect(x-1,15,4,3,r[1]).set(x,16,r[4]);knob(s,x,13)
    add('vanity','椭圆镜妆台',s,N,'桌子','table')
    s=Tile(16,13)
    for x in [2,12]:turned(s,x,4,9)
    cushion(s,0,0,16,Y);s.hline(2,13,5,Y[0]).hline(3,12,6,G[2])
    for x in [3,7,11]:s.set(x,3,Y[1])
    add('pouf','软包妆凳',s,Y,'椅子','guest_chair','floor',1)
    s=Tile(24,36);feet(s,2,5);panel(s,1,1,22,32,N);cover(s,0,0,24,B)
    for i in range(4):
        y=4+i*7;panel(s,3,y,18,7,B,1,3)
        for x in (7,15):knob(s,x,y+3)
    add('tallboy','白橡四斗柜',s,B,'橱柜','wardrobe')
    s=Tile(36,31);panel(s,3,1,30,29,N,1);sky(s,5,2,26,26)
    s.rect(17,2,2,26,A[1]).hline(5,30,13,A[1]).hline(5,30,14,A[4])
    for y in range(1,29):
        w=4+abs(y-17)//3
        for i in range(w):
            for x in (1+i,34-i):s.set(x,y,Y[0 if i in (0,w-1) else [2,3,4,2,1][i%5]])
    for x in [0,29]:
        panel(s,x,16,7,4,G,1);sprig(s,x+4,18,O)
    cover(s,0,0,36,N);cover(s,0,27,36,N);window('drape','蝴蝶结帘窗',s,Y)
    s=Tile(14,16);panel(s,2,12,10,4,G,2);s.rect(6,5,2,8,G[1]).vline(6,8,12,G[3])
    for x in [0,7,3]:
        panel(s,x,1 if x!=3 else 0,7,9,Y,2,3)
        s.vline(x+2,3,6,Y[4])
    knob(s,6,9);add('tulip','花苞台灯',s,Y,'灯具','bed_lamp','top')
def tatami():
    s=Tile(38,15)
    for y in range(3,15):
        d=(14-y)//2;s.hline(d,37-d,y,D[0])
        if y<14:
            for x in range(d+1,37-d):
                s.set(x,y,D[1 if x%8==d else 3 if x%8==d+1 else 2] if y<12 else A[4] if y==12 else D[1])
    for x in range(8,35,8):sprig(s,x,8,O)
    cover(s,3,0,32,N);add('kotatsu','藏青暖桌',s,D,'桌子','table','front')
    s=Tile(18,15);panel(s,1,0,16,14,N,3);panel(s,3,2,12,10,S,2)
    for x in (6,11):s.set(x,5,S[0]).set(x,6,S[3])
    cushion(s,0,9,18,S);add('zaisu','和室靠椅',s,S,'椅子','guest_chair','floor',1)
    s=Tile(33,33)
    for i,c in enumerate([W[0],N[2],W[1],H[1]]):s.ellipse(16,16,16-i,16-i,c)
    for y in range(33):
        for x in range(33):
            if (x-16)**2+(y-16)**2>164:continue
            if x in [10,22] or 9<x<23 and y in [8,24] or (x<10 or x>22) and y%5==1:s.set(x,y,N[1])
            elif y>16:s.set(x,y,H[2])
    s.line(12,14,16,10,H[3]);window('moon','月洞格窗',s,N)
    s=Tile(13,22);s.vline(6,0,6,W[1]);panel(s,0,5,13,15,V,3)
    for y in [8,11,14,17]:s.hline(2,10,y,V[1]).set(3,y,V[3])
    s.rect(4,4,5,2,W[0]).rect(4,19,5,2,W[0]).set(6,21,G[2])
    add('paper','朱红纸灯笼',s,V,'灯具','pendant','wall')
    s=Tile(23,11);panel(s,0,8,23,3,W,1);s.ellipse(11,5,5,4,T[0]).ellipse(11,5,4,3,T[2])
    s.hline(8,14,2,T[3]).hline(10,12,0,W[1]).line(7,6,4,3,T[1]).line(7,5,4,3,T[0])
    s.vline(17,4,6,W[1]).set(16,3,W[1]).set(16,7,W[1]);sprig(s,10,5,O)
    for x in (1,18):panel(s,x,5,4,4,O,1)
    add('tea','青瓷茶具',s,T,layer='top')
    s=Tile(48,17);panel(s,0,10,48,7,N,2);s.hline(3,44,14,B[3]);cushion(s,2,7,44,O);cushion(s,3,3,12,O)
    panel(s,15,4,30,9,T,2)
    for i in (20,28,36):s.line(i,8,i+3,6,T[3]).line(i+3,6,i+6,8,T[3])
    s.rect(16,5,3,7,O[4]).vline(19,6,11,B[2]);add('futon','青海波铺床',s,T,'床','bed',quilt=[15,4,30,9])
def bay():
    s=Tile(42,26);panel(s,0,0,42,24,D,2)
    for x in [2,15,28]:sky(s,x,3,12,19)
    s.hline(1,40,10,O[4]).hline(1,40,11,D[1])
    for i,r in enumerate([V,O,T,G,O,V,T]):
        x=i*5+3;y=2+min(i,6-i)
        s.hline(x,x+4,y,W[1]).hline(x+1,x+3,y+1,r[2]).set(x+2,y+2,r[2])
    cover(s,0,22,42,B);window('flags','彩旗三联窗',s,D)
    s=Tile(32,23);panel(s,0,0,32,23,D,1);aquarium(s,1,2,30,19)
    s.hline(3,28,2,Z[4]);s.line(6,14,14,6,Z[2])
    for x,y in [(14,9),(19,14)]:
        s.ellipse(x,y,3,2,G[3]).vline(x,y-2,y+2,O[4]).set(x+2,y,D[0]).vline(x-4,y-1,y+1,C[3])
    add('tank','珊瑚水族箱',s,D,layer='top')
    s=Tile(41,21);feet(s,2,5);panel(s,1,1,39,17,N,3)
    for x in range(3,38,3):s.vline(x,4,11,B[3]).vline(x+1,5,11,N[1])
    for i in (4,20):
        panel(s,i,5,17,10,T,2,3);cushion(s,i,11,17,O)
    for i in (0,36):panel(s,i,8,5,10,B,1)
    panel(s,6,8,8,7,O,2);sprig(s,9,11,C)
    add('coast','海盐藤沙发',s,T,'沙发','sofa','floor',2)
    s=Tile(21,21)
    for y in range(21):
        for x in range(21):
            u,v=x-10,y-10;d=u*u+v*v
            if 24<=d<=105:
                r=V if min(abs(u),abs(v))<4 else O
                tone=0 if d>=89 or d<35 else (3 if u+v<0 else 2) if d<76 else (4 if u+v<0 else 1)
                s.set(x,y,r[tone])
    add('ring','救生圈挂饰',s,V,'挂画','art','wall')
    s=Tile(22,24)
    for x in [0,16]:
        for i,c in enumerate([N[0],N[2],N[0]]):
            s.line(x+i,23,x+3+i,11,c).line(x+i,11,x+3+i,23,c)
    panel(s,1,0,20,17,N,1)
    for i in range(6):
        r=O if i%2==0 else D;s.rect(2+i*3,2,3,12,r[3]).rect(2+i*3,11,3,3,r[2])
    panel(s,4,2,14,5,O,2);cover(s,0,14,22,B)
    add('deck','条纹沙滩椅',s,D,'椅子','guest_chair','floor',1)
    s=Tile(27,32)
    for dx in [-9,0,9]:
        for i,c in enumerate([W[0],N[2],W[0]]):s.line(12+i,10,12+i+dx,31,c)
    for n in range(23):
        h=1+n//6;y=11-n//3
        s.vline(1+n,y-h,y+h,D[0]).vline(1+n,y-h+1,y+h-1,D[2]).set(1+n,y-h+1,D[4])
        if n in (0,5,13,14,21,22):s.vline(1+n,y-h,y+h,G[1]).set(1+n,y-h+1,G[4])
    s.ellipse(23,4,3,4,D[0]).ellipse(23,4,2,3,Z[1]).line(22,4,23,2,Z[3])
    knob(s,12,11);add('scope','观星望远镜',s,D)
def garden():
    s=Tile(31,40)
    for x,y,h in [(7,4,33),(20,16,21)]:
        panel(s,x,y,5,h,N)
        for i in range(y+2,y+h-2,3):s.hline(x+1,x+3,i,B[4])
    cover(s,1,36,29,W);cover(s,10,15,21,N);cushion(s,0,0,19,S)
    s.vline(16,6,9,W[1]).ellipse(16,11,2,2,G[1]).ellipse(16,11,1,1,G[3])
    panel(s,0,19,19,17,S,2);nest(s,2,22,15,14,S,O)
    add('tree','绒球猫爬架',s,S,'宠物用品')
    s=Tile(33,27);panel(s,2,9,29,18,N)
    for y in [12,16,20,24]:s.hline(3,29,y,N[1]).hline(3,29,y+1,N[3])
    for i in range(15):
        s.hline(16-i,16+i,i,N[1])
        if i:s.hline(17-i,15+i,i,B[2])
    for j,c in enumerate([V[0],V[3],V[2],V[0]]):s.line(0,12+j,16,j,c).line(16,j,32,12+j,c)
    paw(s,16,9,W[1]);nest(s,7,12,19,15,N,V)
    add('house','红瓦宠物屋',s,V,'宠物用品','mat','rug')
    s=Tile(29,26);panel(s,1,8,27,18,S,1);glass(s,2,9,25,15)
    for i in range(9):
        s.hline(13-i*3//2,15+i*3//2,i,S[0])
        if i>1:s.hline(14-i*3//2,14+i*3//2,i,Z[2])
    for x in [6,14,22]:
        panel(s,x-3,18,7,6,C,1);pine(s,x,18);sprig(s,x,13,Y if x==6 else G)
    for x in [1,9,19,27]:s.vline(x,8,24,S[0])
    s.hline(1,27,8,S[4]);cover(s,0,22,29,N)
    add('houseplant','玻璃小温室',s,S,'盆栽','plant_living')
    s=Tile(23,28);s.line(1,15,11,0,N[0]).line(11,0,21,15,N[0])
    basket(s,1,15,21,B)
    for x,y in [(7,15),(11,14),(16,15),(4,21),(18,24),(14,19),(8,19)]:
        pine(s,x,y);sprig(s,x-1,y-4,Y if x%2 else G)
    pine(s,18,27);add('hanging','垂吊花篮',s,B,'盆栽','plant_study','wall')
    s=Tile(25,39);panel(s,2,35,21,4,W,1)
    s.line(2,35,2,9,W[0]).line(3,35,3,9,N[3]).line(2,9,10,0,W[0]).hline(10,14,0,W[0]).vline(14,0,5,W[1])
    for i,c in enumerate([W[0],B[3],N[2],N[0],N[1]]):s.ellipse(14,18,10-i,14-i,c)
    for x in [10,14,18]:s.vline(x,12,22,B[2])
    panel(s,8,15,13,11,O,3);cushion(s,6,23,17,S)
    for y in [10,13,16,19,22]:
        for x in (6,22):s.set(x,y,N[0])
    add('egg','藤编吊椅',s,N,'沙发','sofa','floor',1)
    s=Tile(22,14);s.ellipse(17,7,4,5,T[0]).ellipse(17,7,3,4,'#00000000')
    s.line(1,4,8,12,T[0]).line(1,3,8,11,T[2]).line(2,3,9,11,T[0]).line(0,4,3,1,G[1])
    panel(s,7,0,10,11,T,3);s.rect(9,2,6,4,'#00000000');panel(s,6,5,12,9,T,1)
    sprig(s,12,9,O);add('can','雏菊洒水壶',s,T,layer='top')

editions = dict(
    fridge="磁贴小冰箱", bathtub="铜脚搪瓷缸", stove="炖锅灶台", wardrobe="格栅衣柜",
    table="桌旗餐桌", guest_chair="软背木椅", desk="双屉白蜡书桌", stage_keyboard="配重电钢琴",
    mat="滚边绗缝垫", pet_bed_basket="搭毯柳条窝", pet_bed_donut="奶油甜圈窝",
    pet_bed_cot="格毯小木床", pet_bed_quilt="麦穗软垫", pet_bed_cave="胡须猫耳窝",
    pet_bed_fish="青鱼睡垫", pet_bed_bolster="纽扣双枕窝", nightstand="胡桃床头柜",
    coffee="双层矮茶几", oval_tea_table="椭圆木茶桌", drawer_tea_table="双屉茶桌",
    glass_tea_table="海蓝玻璃几", drawer_desk="铜扣书桌", trestle_desk="铆钉交叉桌",
    harvest_table="雕花长餐桌", side_table_cart="调料推车", side_table_pedestal="金圈独脚桌",
    side_table_drawer="镂空边桌")

def extend(catalog):
    global entries,base
    base,entries=catalog,{}
    for draw in (update,sleepwell,tables,cats,more_tables,cafe,sound,boudoir,tatami,bay,garden):
        draw()
    assert not entries.keys() & catalog.keys()
    catalog.update(entries)
