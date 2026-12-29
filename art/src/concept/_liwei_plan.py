"""Shared Liwei runtime and review artwork. Layout units are half native size."""
import json
import math
import random
from pathlib import Path
from functools import lru_cache
import numpy as np
import front_yard as yard
from PIL import Image, ImageDraw, ImageChops
from autumn_city import City, P, backdrop
from _liwei_details import lake, mine_portal, ore_cart, powder, railway, strip, waterfront
import _liwei_streets as streetscape
import doll

ASSETS = Path(__file__).resolve().parents[2] / 'out/concept'
OUT = ASSETS / 'liwei-plan'
W, H = 994, 2176
SUMMIT_SLICE = 266
RIDGE_Y = (137, 151)
RUNWAY_FENCE = (154, 630, 786, 752)
AIRPORT_GATE = (470, 752)
# All rectangles use layout coordinates from the owner's plan. The reviewer uses this
# same union for painted roads, mouse destinations and resident paths.
STREETS = [
    (109,110,311,149),(190,140,235,203),(47,189,220,208),(49,197,66,951),
    (58,310,405,392),(351,360,369,575),(58,410,360,427),(268,417,284,499),
    (57,489,361,503),(180,491,196,920),(57,567,362,583),(57,639,190,652),
    (57,717,365,732),(304,720,323,924),(356,720,370,924),(322,720,357,939),
    (0,902,496,952),(58,944,75,989),(59,977,311,997),(291,984,307,1047),
    (210,983,226,1022),(211,1013,259,1025),
    (194,602,307,610),(194,603,204,647),(296,603,307,647),(194,641,307,650),
    (146,272,160,326),(150,266,292,278),
]
PARK_LAMPS = ((409,1215),(592,1215),(410,1280),(592,1280))
STREET_LAMPS = ((138,977),(569,975),(353,1134),(398,1284),(136,1435),
                (747,1803),(139,1801),(597,1802),(138,837),(701,829))

# Forecourts and accesses at exact facade thresholds.
BLOCKS = [
 ('hut','',46,188,44,1,'old',''),
 ('mine_office','赤岩矿业',74,488,72,2,'brick','gear'),('townhall','市政厅',153,488,51,2,'old','clock'),
 ('detective_home','侦探事务所',211,488,51,2,'brick','lens'),('clinic','苏医生诊所',290,488,55,2,'civic','cross'),
 ('homes1','',73,566,47,2,'old',''),('homes2','',128,566,47,2,'brick',''),
 ('canteen','工人食堂',201,566,48,1,'brick','awning'),('laundry','洗衣铺',253,566,45,1,'civic','laundry'),
 ('bath','公共浴场',303,566,43,1,'brick','steam'),
 ('hotel','山城旅馆',74,637,46,2,'brick','awning'),('homes4','',128,637,46,2,'old',''),
 ('homes5','',74,716,46,1,'old',''),('dorm2','',128,716,46,1,'brick',''),
 ('dorm1','',74,797,46,1,'old',''),('toilet','公厕',128,797,46,1,'civic',''),
 ('dorm3','',74,885,46,2,'old',''),('dorm4','',128,885,46,2,'old',''),
 ('store','栗尾货铺',381,900,48,2,'brick','awning'),('syrup','枫糖铺',438,900,49,1,'old','awning'),
 ('workshop','机修间',204,900,55,1,'brick','gear'),('shed','',264,900,36,1,'brick',''),
]
STREETS += [(68,832,122,840),(150,829,181,839),(88,798,158,806),(120,798,131,902),(73,884,174,904)]
PLACES = {k:(int(x+w/2),y+3) for k,_,x,y,w,*_ in BLOCKS}
PLACES.update(lookout=(209,132),pavilion=(265,132),airstrip=(AIRPORT_GATE[0]//2,387),mine=(339,726),
              nursery=(227,606),koi=(265,644),swing=(216,644),chestnut=(285,723),
              plaza=(232,571),notice=(295,575),market=(235,722),pier=(298,1036),reeds=(249,1020))
# Keep the existing 20×28 doll and 27px door. All facades face the viewer.
# Planes recede straight up the map, keeping the left/right edges aligned.
# Use the shared City drawing primitives with material-specific inks for
# the restored streets. The same inks paint the ground and all cover layers.
RESTORED_INKS = {
    old: new
    for source, destination in (
        (P.walnut, P.liwei_bark), (P.wood, P.liwei_boards),
        (P.brick, P.liwei_brick), (P.steel, P.liwei_zinc),
        (P.slate, P.liwei_slate), (P.sea_grey, P.liwei_marine),
        (P.teal, P.liwei_water), (P.cedar_larch, P.liwei_patina),
        (P.cedar_honey, P.liwei_lamplight), (P.sage, P.liwei_lawn),
        (P.autumn, P.liwei_maple), (P.mustard, P.liwei_ginkgo),
        (P.oat, P.liwei_stone),
    )
    for old,new in zip(source,destination,strict=True)
}
RESTORED_INKS.update({
    P.ash[0]: P.liwei_bark[1], P.oak[0]: P.liwei_bark[0],
    P.cedar_teal[2]: P.liwei_water[2], P.cedar_teal[3]: P.liwei_water[4],
    P.cedar_slate[2]: P.liwei_slate[1], P.cedar_slate[3]: P.liwei_slate[4],
    P.cedar_timber[2]: P.liwei_brick[2], P.clay[1]: P.liwei_brick[1],
    P.ink[0]: P.liwei_zinc[0], P.cut[0]: P.liwei_zinc[0],
})


class Town(City):
    def __init__(self, stage):
        super().__init__(stage)
        self.inks=RESTORED_INKS if self.clean else {}

    def box(self,x,y,w,h,c):
        super().box(x,y,w,h,self.inks.get(c,c))

    def line(self,pts,c,width=1):
        super().line(pts,self.inks.get(c,c),width)

    def poly(self,pts,c):
        super().poly(pts,self.inks.get(c,c))

    def oval(self,x,y,rx,ry,c):
        super().oval(x,y,rx,ry,self.inks.get(c,c))

    def sign_art(self,drawing,*args):
        # Use the original, higher contrast lettering and backing together.
        inks=self.inks
        self.inks={}
        try:
            drawing(self,*args)
        finally:
            self.inks=inks

    def sign(self,*args):
        self.sign_art(City.sign,*args)


    roof_depth = 40
    roof_colors = P.slate
    roof_key = 'utility'

    def roof(self,x,y,w):
        streetscape.terrace(self,x,y,w,self.roof_key,self.roof_depth,self.roof_colors)

    def placed_sprite(self,sprite,x,y,depth):
        self.scenery.append(((x,y,x+sprite.width,y+sprite.height),sprite,depth))

    def facade(self,base,drawing,*args):
        # Isolate each silhouette and its sign. The base is where an object
        # meets the ground, including when roofs overlap taller objects.
        world=self.start_foliage()
        label_start=len(self.labels)
        drawing(self,*args)
        for label in self.labels[label_start:]:
            self.text(label['x']+max(4,(label['w']-len(label['text'])*10)//2),
                      label['y']+1,label['text'],10)
        del self.labels[label_start:]
        sprite=self.im
        bounds=sprite.getbbox()
        self.im=world
        self.d=ImageDraw.Draw(world)
        if bounds:
            self.placed_sprite(sprite.crop(bounds),*bounds[:2],base)

TREE_RAMPS = {
    'spring': (P.liwei_linden, P.liwei_alder, P.liwei_linden, P.liwei_alder),
    'summer': (P.liwei_ginkgo, P.liwei_apricot),
    'autumn': (P.liwei_maple, P.liwei_ginkgo, P.liwei_apricot, P.liwei_maple),
    'winter': ([P.snow[0], P.snow[1], P.snow[2], P.snow[3], P.snow[3]],),
    'polluted': ([P.oat[0], P.oak[0], P.oak[1], P.oat[2], P.oak[3]],
                 [P.oat[0], P.oat[1], P.oak[1], P.oat[2], P.oat[3]]),
}

@lru_cache(maxsize=128)
def tree_sprite(seed, theme, frame, size):
    rng = random.Random(seed)
    kind = rng.choice(('maple','linden','maple'))
    tone = TREE_RAMPS[theme][seed % len(TREE_RAMPS[theme])]
    pink = theme == 'spring' and seed % 11 == 0
    if pink:
        kind = 'cherry'
        tone = P.blossom
    width = round(rng.randrange(17,27)*size)
    height = round(rng.randrange(15,23)*size)
    x,base = 55+seed*7,104
    season = 'spring' if pink else 'summer'
    sprite = yard.tree(kind,season,frame,
                       at=(x,base-height-round(13*size),base,width,height),ramps=[tone],
                       bark=P.walnut if theme=='polluted' else P.liwei_bark).to_image()
    bounds = sprite.getbbox()
    return sprite.crop(bounds),bounds[0]-x,bounds[1]-base

@lru_cache(maxsize=128)
def shrub_sprite(seed, theme, frame):
    x,base = 60+(seed%22)*11,78
    tone = TREE_RAMPS[theme][seed % len(TREE_RAMPS[theme])]
    sprite = yard.bush('box',x,12+seed%9,9+seed%6,'summer',base,
                       leaf=tone,frame=frame).to_image()
    bounds = sprite.getbbox()
    return sprite.crop(bounds),bounds[0]-x,bounds[1]-base

def place_plant(c,plant,x,y):
    picture,dx,dy=plant
    streetscape.shadow(c,x,y,picture.width)
    c.placed_sprite(picture,x+dx,y+dy,y)

def draw_trees(c, theme, frame, usable):
    rng = random.Random(881)
    locations = []
    for yy in range(226,1822,25):
        for xx in range(12,W-8,30):
            x,y = xx+rng.randrange(-10,11), yy+rng.randrange(-9,10)
            seed = rng.randrange(37)
            if usable.getpixel((min(W-1,max(0,x)),y)):
                locations.append((y,x,seed))
    for y,x,seed in sorted(locations):
        # Low saplings by the ore siding leave its three carts in view.
        size = .58 if 369<=x<=566 and 552<=y<611 else 1
        plant = tree_sprite(seed,theme,frame ^ (seed%3==0),size)
        place_plant(c,plant,x,y)

def warm_haze(image):
    pixels = np.asarray(image).copy()
    colors = pixels[:,:,:3].astype(np.float32)
    value = colors @ np.array([.2126,.7152,.0722],dtype=np.float32)
    colors = colors*.54 + value[:,:,None]*.46
    # Ochre haze over all four dates in the pre-cleanup city.
    colors = colors*.85 + np.array([187,168,128],dtype=np.float32)*.15
    pixels[:,:,:3] = colors.round().astype(np.uint8)
    return Image.fromarray(pixels)

def airport_fence(c):
    left,north,right,south=RUNWAY_FENCE
    gate,_=AIRPORT_GATE

    def section(c,x0,y0,x1,y1):
        City.rail(c,(x0,y0),(x1,y1))
        if y0==y1:
            for x in range(x0+1,x1-4,6):
                c.line([(x,y0-10),(x+4,y0-6),(x+1,y0-3)],P.steel[2])

    c.facade(north,section,left,north,right,north)
    for x in (left,right):
        for y in range(north,south,18):
            end=min(south,y+18)
            c.facade(end,section,x,y,x,end)
    c.facade(south,section,left,south,gate-17,south)
    c.facade(south,section,gate+17,south,right,south)

    def checkpoint(c):
        c.box(gate-17,south-17,34,17,P.steel[0])
        c.box(gate-15,south-16,30,14,P.steel[2])
        for x in range(gate-13,gate+15,4):
            c.box(x,south-15,1,10,P.steel[0])
        c.box(gate-15,south-6,30,2,P.steel[3])
        for x in (gate-19,gate+16):
            c.box(x,south-20,4,21,P.steel[0]);c.box(x,south-21,4,3,P.mustard[3])
        c.box(gate-4,south-10,9,6,P.slate[0]);c.box(gate-3,south-8,7,2,P.mustard[3])
        c.box(gate-1,south-9,2,4,P.mustard[3])
    c.facade(south,checkpoint)


@lru_cache(maxsize=7)
def distant_layers(theme):
    stage={'polluted':0,'repair':2,'closed':3}.get(theme,4)
    sky,far,hills=backdrop(stage,season=theme,birds=False,clouds=False)
    sky=sky.crop((0,0,sky.width,55)).resize((W,SUMMIT_SLICE),Image.Resampling.NEAREST)
    ridges=[im.resize((W,198),Image.Resampling.NEAREST) for im in (far,hills)]
    if stage<4:
        sky,*ridges=[warm_haze(im) for im in (sky,*ridges)]
    return sky,*ridges


def summit_view(theme, terrain):
    sky,far,mid=distant_layers(theme)
    result=sky.copy()
    for layer,y in zip((far,mid),RIDGE_Y):
        result.alpha_composite(layer,(0,y))
    result.alpha_composite(terrain)
    return result


@lru_cache(maxsize=4)
def street_mask(radius=0):
    # The square expansion of a union of rectangles is their expanded union.
    # Reuse the exact masks across seasons and wind poses.
    roads=Image.new('L',(W,H))
    d=ImageDraw.Draw(roads)
    for a,b,e,f in STREETS:
        d.rectangle((2*a-radius,2*b-radius,2*e+radius,2*f+radius),fill=255)
    return roads


def draw(theme, frame):
    r=random.Random(724)
    winter=theme=='winter'
    stage={'polluted':0,'repair':2,'closed':3}.get(theme,4)
    polluted=stage<4
    plant_theme='polluted' if polluted else theme
    c=Town(stage)
    soil = {
        'spring': (P.liwei_alder[2], P.liwei_alder[1], P.liwei_alder[1], P.liwei_linden[3], P.liwei_bark[1]),
        'summer': (P.liwei_straw[2], P.liwei_straw[1], P.liwei_straw[2], P.liwei_straw[3], P.liwei_lawn[2]),
        'autumn': (P.liwei_lawn[2], P.liwei_lawn[1], P.liwei_straw[1], P.liwei_straw[3], P.liwei_maple[1]),
        'winter': (P.snow[2], P.snow[1], P.snow[3], P.snow[2], P.porcelain[3]),
        'polluted': (P.oak[1], P.oat[0], P.oat[1], P.oak[0], P.oat[2]),
    }[plant_theme]
    c.scenery=[]
    c.theme=theme
    c.snowy=winter
    c.im=Image.new('RGBA',(W,H),soil[0]);c.d=ImageDraw.Draw(c.im)
    # Open sky above the lookout rail. Woodland extends onto both shoulders of
    # the ridge, with small steps along the ledge rather than a straight crop.
    c.box(0,0,W,SUMMIT_SLICE,(0,0,0,0))
    c.poly([(0,217),(66,218),(112,222),(184,226),(215,228),(630,228),
            (693,224),(760,220),(845,217),(W,219),(W,SUMMIT_SLICE),(0,SUMMIT_SLICE)],soil[0])
    roads=street_mask()
    forest=Image.new('L',(W,H),255);fd=ImageDraw.Draw(forest)
    for rect in [(0,0,496,108),(0,901,496,1090),(68,425,350,581),(69,576,319,674),(70,659,178,718),(69,732,176,902),(198,733,301,902),(376,833,493,902),(197,679,352,726),(57,308,392,407),(143,215,305,278),(36,126,99,189)]:
        fd.rectangle(tuple(n*2 for n in rect),fill=0)
    # Ground, gravel and a sheltered lakeshore.
    streetscape.garden_floor(c,soil)
    lake(c,theme,frame)
    streetscape.paving(c,roads,street_mask(2),BLOCKS)
    streetscape.service_yards(c)
    if winter:
        powder(c,roads)
    streetscape.high_street(c)
    for a,b,e,f,vertical in [(322,721,355,935,True),(0,919,497,942,False)]:
        c.box(a*2,b*2,(e-a)*2,(f-b)*2,P.slate[2] if winter else P.slate[1])
        if winter:
            for offset in range(0,((f-b) if vertical else (e-a))*2,3):
                t=offset*.06
                width=round(5+2*math.sin(t)+2*math.sin(t*2.23)+math.cos(t*4))
                if vertical:
                    c.box(a*2,b*2+offset,width,3,P.snow[2])
                    c.box(e*2-width,b*2+offset,width,3,P.snow[2])
                else:
                    c.box(a*2+offset,b*2,3,width,P.snow[2])
                    c.box(a*2+offset,f*2-width,3,width,P.snow[2])
        for n in range((b if vertical else a)*2+12,(f if vertical else e)*2-12,45):
            if vertical:c.box(a+e,n,3,22,P.mustard[3])
            else:c.box(n,b+f,21,3,P.mustard[3])
    streetscape.avenue(c)
    strip(c,160,648,614,95)
    streetscape.runway_props(c)
    airport_fence(c)
    for x in (58,310,366):
        for y in range(1840,1883,7):c.box(2*x-13,y,27,3,P.linen[3])
    for x,y in [(143,988),(700,1139),(361,1292),(125,1443),(747,1818),(195,1900)]:
        c.box(x,y,14,5,P.steel[2])
        for k in range(1,13,3):c.box(x+k,y+1,1,3,P.steel[0])
    # Preserve clear silhouettes at the edge of each planting area.
    usable=ImageChops.subtract(forest,street_mask(14))
    draw_trees(c,plant_theme,frame,usable)
    # Set these trunks behind the cabin roof, out of the downhill path.
    for x,y,seed in ((92,274,5),(120,290,12),(149,276,21),(176,286,32),(201,269,6)):
        place_plant(c,tree_sprite(seed,plant_theme,frame,1),x,y)
    # A layered garden behind the repair house, entirely off the paved street.
    for x,y,seed,size in ((158,1330,5,.85),(180,1323,12,1),(204,1331,21,1.05),
                          (224,1326,4,.87),(241,1340,32,.82),(153,1366,3,.78)):
        place_plant(c,tree_sprite(seed,plant_theme,frame,size),x,y)
    for seed,(x,y) in enumerate(((149,1342),(161,1354),(178,1340),(194,1346),
                                 (209,1351),(223,1343),(240,1360),(149,1389)),10):
        place_plant(c,shrub_sprite(seed,plant_theme,frame),x,y)
    # Mountaintop rail, viewing pavilion and paved switchback.
    c.facade(228,City.rail,(224,228),(612,228),True)
    for x in (373,433):
        c.facade(245,streetscape.vista_seat,x,245)
    c.facade(254,streetscape.telescope,540,253)
    # Colliery above the landing strip. A timber headframe, loading bin and coal tubs.
    c.cliff(320,646,414,472,44)
    c.roof_colors=P.slate;c.facade(530,streetscape.utility,460,530,112);c.chimney(586,529,94)
    c.facade(510,streetscape.headframe,412,510)
    railway(c,375,572,542)
    for x,seed in ((400,9),(449,19),(507,31)):
        c.facade(544,ore_cart,x,544,seed)
    # Windsock stays outside the runway lighting and obstacle-free area.
    c.box(151,610,2,29,P.steel[1]);c.box(148,639,8,2,P.pave[0])
    for i in range(6):
        c.box(153+i*4,611+i//2,4,8-i,P.clay[3] if i%2==0 else P.linen[3])
    # A short stone doorstep meets the switchback below the cabin.
    c.box(129,375,15,5,P.pave[1]);c.box(130,375,13,2,P.pave[3])
    for i,entry in enumerate(BLOCKS):
        depth=entry[3]*2-(9 if entry[0]=='clinic' else 0)
        c.facade(depth,streetscape.storefront,i,entry)
    # The small sheds sit along the old haul road.
    c.roof_colors=P.sea_grey
    for x in (406,468,530):c.facade(1573,streetscape.utility,x,1573,51)
    c.roof_colors=P.oat;c.facade(1722,streetscape.utility,506,1722,70)
    plants = [(1640,146,10,.54),(1635,339,11,.54),(1572,580,12,.68)]
    plants += [(1794,x,seed,.68) for seed,x in enumerate((756,863,982),20)]
    c.facade(1764,City.bench,148,1764)
    c.facade(1798,City.rail,(147,1798),(212,1798),True)
    c.facade(1798,City.rail,(267,1798),(345,1798),True)
    # The park has a continuous stone path around the garden and pond.
    c.facade(1150,City.bunting,410,545,1150)
    lawn=P.snow[2] if winter else P.oak[1] if polluted else P.sage[2]
    c.box(410,1222,181,60,lawn)
    turf=random.Random(865)
    for _ in range(260):
        xx,yy=turf.randrange(412,589),turf.randrange(1224,1280)
        color=turf.choice(P.snow[1:4] if winter else soil[1:])
        c.box(xx,yy,turf.randrange(1,4),1,color)
    for yy in (1222,1280):
        c.box(410,yy,181,2,P.pave[2])
        for xx in range(412,589,13):c.box(xx,yy,8,1,P.oat[3])
    for xx in (410,589):
        c.box(xx,1223,2,57,P.pave[2])
    c.pond(528,1248,11)
    c.facade(1272,City.swing,429,1272)
    for xx in (465,560):
        c.facade(1278,City.bench,xx,1278)
    for xx,yy in PARK_LAMPS:
        c.facade(yy,City.lamp,xx,yy)
    for xx,yy,w in ((415,1235,42),(478,1230,39),(546,1230,38),(447,1276,17)):
        def border_bed(c,x,y,width):
            if c.snowy:
                c.box(x,y-6,width,7,P.pave[1])
                for off in range(0,width,3):
                    c.box(x+off,y-8-(off*7%4),min(width-off,3),6,P.snow[3])
            else:
                c.flowerbed(x,y,width,x+y,2)
        c.facade(yy,border_bed,xx,yy,w)
    if winter:
        c.oval(518,1248,28,10,P.snow[1]);c.oval(548,1244,17,7,P.snow[1])
        c.line([(500,1247),(513,1244),(527,1248),(538,1246)],P.snow[3])
    c.facade(1390,streetscape.bazaar)
    c.facade(1390,City.roaster,528,1390)
    for x,ramp in ((408,P.teal),(466,P.clay),(526,P.mustard)):
        c.facade(1430,City.stall,x,1430,ramp)
    # Nursery and saplings moved from the runway verge to the park.
    c.facade(1202,streetscape.garden)
    for x in (407,432,457):
        c.facade(1204,City.planter,x,1178);plants.append((1182,x,x%37,.52))
    for y,x,seed,size in sorted(plants):
        place_plant(c,tree_sprite(seed,plant_theme,frame,size),x,y)
    shrubs = [
        (82,1117),(731,1113),(396,1256),(575,1196),(616,1243),
        (51,1338),(758,1360),(417,1386),(465,1386),(595,1391),
        (406,1565),(550,1559),(193,1634),(285,1635),(790,1652),
        (920,1670),(953,1686),(55,1710),(538,1934),(397,1934),
    ]
    shrub_ground=street_mask(16)
    for seed,(x,y) in enumerate(shrubs):
        if shrub_ground.getpixel((x,y)):
            continue
        place_plant(c,shrub_sprite(seed,plant_theme,frame ^ (seed%3==1)),x,y)
    c.facade(1147,streetscape.notice)
    # The abandoned adit opens directly onto the north–south haul road.
    mx,my=678,1438
    def adit(c):
        c.cliff(mx-88,mx+91,my-108,my-3,10)
        mine_portal(c,mx,my)
        streetscape.portal_trim(c,mx,my)
        c.crate(mx+43,my-11,16,12)
    c.facade(my,adit)
    for x,y in STREET_LAMPS:
        c.facade(y,City.lamp,x,y)
    waterfront(c,[(2*a,2*b,2*e,2*f) for a,b,e,f in STREETS if b>=944])
    streetscape.quayside(c)
    ship=Image.open(ASSETS/'autumn_river_boat.png').convert('RGBA')
    # The dock is 32 pixels wide and the doll is 28 tall. The moored boat is
    # about nine doll-heights long, with its near side clear of the pier.
    ratio=1.75
    ship=ship.resize((round(ship.width*ratio),round(ship.height*ratio)),Image.Resampling.NEAREST)
    x,y=618,1943
    cleat=(x+round(12*ratio),y+round(64*ratio))
    c.line([(605,2019),(619,2030),cleat],P.walnut[1],2)
    c.line([(605,2018),(619,2029),(cleat[0],cleat[1]-1)],P.oak[2])
    # Keep the reflection on the surface directly below the enlarged hull.
    waterline=y+ship.getbbox()[3]-3
    reflection=ship.transpose(Image.Transpose.FLIP_TOP_BOTTOM).resize((ship.width,30),Image.Resampling.NEAREST)
    tint=Image.new('RGBA',reflection.size,P.teal[1] if not winter else P.sea_grey[1])
    tint.putalpha(reflection.getchannel('A').point(lambda a:a//4))
    for row in range(tint.height):
        if row%3!=1:c.im.alpha_composite(tint.crop((0,row,tint.width,row+1)),(x+(row+frame)%3,waterline+row))
    c.placed_sprite(ship,x,y,waterline)
    c.foliage.clear()
    for cx in [35,270,372,514,814,930]:
        for j in range(26):
            x=cx+r.randrange(-30,31);y=1964+int(12*math.sin(x*.02))+r.randrange(-15,18)
            if 0<x<W and not roads.getpixel((x,y)):c.reed(x,y,r.randrange(10000),r.uniform(.65,1.1))
    for im,x,y,_ in sorted(c.foliage,key=lambda item:item[3]):
        if winter:
            # Frost on the reeds below the white banks.
            white=Image.new('RGBA',im.size,P.snow[2]);white.putalpha(im.getchannel('A'))
            im=Image.blend(im,white,.72)
        c.placed_sprite(im,x,y,y+im.height-1)
    for x,y in [(870,1956),(830,1961),(320,1930),(365,1938)]:
        c.facade(y,City.boulder,x,y,12,6,not winter)
    for (left,top,_,_),sprite,_ in sorted(c.scenery,key=lambda item:item[2]):
        c.im.alpha_composite(sprite,(left,top))
    for label in c.labels:c.text(label['x']+max(4,(label['w']-len(label['text'])*10)//2),label['y']+1,label['text'],10)
    if polluted:
        c.im=warm_haze(c.im)
    return c

def build_review():
    OUT.mkdir(exist_ok=True)
    maps={}
    for theme in (*TREE_RAMPS,"repair","closed"):
        town=draw(theme,0)
        gust=draw(theme,1)
        name='town' if theme=='autumn' else theme
        maps[name]=(town,gust)
        for part,img in zip(('sky','far','mid'),distant_layers(theme)):
            img.save(OUT/f'{name}-{part}.png',optimize=True)
        band=(0,0,W,SUMMIT_SLICE)
        summit=town.im.crop(band)
        summit.save(OUT/f'{name}-summit.png',optimize=True)
        gust.im.crop(band).save(OUT/f'{name}-summit-wind.png',optimize=True)
        composite=town.im.copy()
        composite.paste(summit_view(theme,summit),(0,0))
        composite.convert('RGB').save(OUT/f'{name}.png',optimize=True)
        diff=ImageChops.difference(town.im,gust.im)
        changed=Image.new('L',(W,H))
        for channel in diff.split():
            changed=ImageChops.lighter(changed,channel)
        changed=changed.point(lambda value: 255 if value else 0)
        wind=Image.composite(gust.im,Image.new('RGBA',(W,H)),changed)
        wind.save(OUT/f'{name}-wind.png',optimize=True)

    facades=[]
    selected=[]
    atlas_width=1024
    x=y=row_height=0
    views=[view for pair in maps.values() for view in pair]
    all_bounds=([(*bounds,base) for bounds,_,base in view.scenery] for view in views)
    for index,variants in enumerate(zip(*all_bounds,strict=True)):
        ls,ts,rs,bs,bases=zip(*variants)
        left,top,right,bottom=min(ls),min(ts),max(rs),max(bs)
        depth=bases[0]
        if not any(left<2*r+10 and right>2*l-10 and top<2*b and bottom>2*t-28 and depth>2*t
                   for l,t,r,b in STREETS):
            continue
        width,height=right-left,bottom-top
        if x+width>atlas_width:
            x=0
            y+=row_height
            row_height=0
        facades.append((left,top,right,bottom,depth,x,y))
        selected.append(index)
        x+=width
        row_height=max(row_height,height)
    for name,pair in maps.items():
        atlas=Image.new('RGBA',(atlas_width*2,y+row_height))
        for frame,view in enumerate(pair):
            for index,slot in zip(selected,facades,strict=True):
                (left,top,_,_),sprite,_=view.scenery[index]
                ox,oy,*_,tx,ty=slot
                if name in ('polluted','repair','closed'):sprite=warm_haze(sprite)
                atlas.alpha_composite(sprite,(tx+left-ox+frame*atlas_width,ty+top-oy))
        atlas.save(OUT/('building-cover.png' if name=='town' else f'{name}-cover.png'),optimize=True)

    for i,who in enumerate([doll.GIRL,doll.BOY]):
        who.render(expr='neutral').to_image().save(OUT/f'walker{i}.png')
    (OUT/'layout.json').write_text(json.dumps(dict(
        size=[W,H],streets=STREETS,places=PLACES,facades=facades,
        summitSlice=SUMMIT_SLICE,ridgeY=RIDGE_Y,runwayFence=RUNWAY_FENCE,airportGate=AIRPORT_GATE,
        obstacles=[RUNWAY_FENCE,(214,200,628,236),(531,241,550,255),(373,239,408,245),(433,239,466,245),(142,1964,171,1978)]
    ),separators=(',',':')))

if __name__=='__main__':
    build_review()
