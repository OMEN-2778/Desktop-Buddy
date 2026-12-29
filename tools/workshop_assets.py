"""Build the independent furniture catalogue for the home editor."""
import _farmstead as farm
import workshop_goods
import workshop_collection
import house
import _furniture as F
import friend_furniture as friends
import pet_furniture as pets
from pixelkit import P, Sprite
from PIL import Image
from make_spring_preview import uri


def catalogue():
    house.furnish(house.shell(), buddy=None, lamps=False)
    sprites = {}
    initial = []
    def add(key, name, group, role, sprite, layer='floor', seats=0):
        # Pick a material ramp with visible coverage. Glass, knobs and joinery
        # retain their own colours when the player dyes the main material.
        colors = dict((color, count) for count, color in sprite.to_image().convert('RGB').getcolors(65536))
        ramps = [P.oat, P.sage, P.ash, P.oak, P.walnut, P.porcelain, P.steel, P.clay, P.leaf, P.linen, P.slate, P.teal, P.sky_soft, P.glass, P.mustard]
        def weight(r):
            return sum(colors.get(tuple(bytes.fromhex(c[1:])), 0) for c in r)
        ramp = max(ramps, key=weight)
        sprites[key] = dict(name=name, group=group, role=role, layer=layer, seats=seats,
                            w=sprite.w, h=sprite.h, src=uri(sprite), ramp=ramp)
    def place(key, x, y, floor):
        initial.append(dict(kind=key, x=x, floor=floor, lift=house.levels(floor)[1]+3-y-sprites[key]['h']))
    names = dict(bed='白蜡木床',wardrobe='双门衣柜',toilet='瓷座马桶',bathtub='搪瓷浴缸',vanity='小镜台',towel='挂杆毛巾',
                 sofa='燕麦布沙发',tv='桌面电视',art='丘陵版画',fridge='双门冰箱',stove='洗切灶台',table='方餐桌',
                 computer='桌上电脑',bookshelf='满格书架',guest_chair='木靠背椅',desk_lamp='折臂灯',bed_lamp='床头灯',
                 plant_study='书房绿植',plant_living='常青盆栽',floor_lamp='布罩落地灯',win_living='垂帘方窗',win_bed='卧室纱窗',win_study='卷帘窗')
    groups = {'床':['bed'],'桌子':['table'],'椅子':['guest_chair'],'沙发':['sofa'],'电器':['tv','computer','fridge'],
              '厨卫':['toilet','bathtub','vanity','towel','stove'],'橱柜':['wardrobe','bookshelf'],'盆栽':['plant_study','plant_living'],
              '挂画':['art'],'灯具':['desk_lamp','bed_lamp','floor_lamp'],'窗户':['win_living','win_bed','win_study']}
    for key, (sprite,x,y) in house.CLICK.items():
        if key not in names: continue
        category = next(g for g,ids in groups.items() if key in ids)
        layer = 'wall' if category in ('挂画','窗户') or key=='towel' else 'top' if key in ('computer','tv','bed_lamp','desk_lamp') else 'floor'
        add(key,names[key],category,key,sprite,layer,2 if key=='sofa' else int(key=='guest_chair'))
        place(key,x,y,int(y<56))
    def extra(key,name,group,role,sprite,layer='floor',pos=None,seats=0):
        add(key,name,group,role,sprite,layer,seats)
        if pos: place(key,*pos)
    extra('desk','白蜡书桌','桌子','table',F.desk(),pos=(262,50-F.desk().h+1,1))
    extra('media','矮电视柜','橱柜','stand',F.media_console(),pos=(122,106-F.media_console().h+1,0))
    extra('nightstand','床边小柜','桌子','table',F.nightstand(),pos=(126,50-F.nightstand().h+1,1))
    def raised_coffee(sprite):
        raised=Sprite(sprite.w,sprite.h+3)
        raised.blit(sprite,0,0)
        for y in range(sprite.h,raised.h):
            raised.blit(sprite.crop(0,sprite.h-1,sprite.w,1),0,y)
        return raised

    coffee=raised_coffee(F.coffee_table())
    extra('coffee','矮茶几','桌子','table',coffee,'front',(57,112-coffee.h,0))
    sprites['coffee']['rise']=3
    extra('rug','编织地毯','杂项','rug',F.rug(46),'rug',(45,108,0))
    extra('cupboard','吊橱','橱柜','cupboard',F.wall_cabinets(),'wall',(234,69,0))
    extra('chair','餐椅','椅子','guest_chair',F.chair(),'chair',(302,110-F.chair().h,0),1)
    place('chair',323,110-F.chair().h,0)
    initial[-1]['flip']=True
    extra('round','舷窗','窗户','win_bed',F.round_window(),'wall',(189,15,1))
    extra('sun','晨光版画','挂画','art',F.art_print(22,15,'sun'),'wall')
    extra('clock','挂钟','杂项','clock',F.clock(),'wall')
    extra('feeder','自动喂食器','宠物用品','feeder',pets.feeder())
    extra('mat','绗缝窝垫','宠物用品','mat',pets.mat(),'rug')
    door=Sprite(house.W,house.H)
    house.entry_door(door)
    extra('entry','黄铜把手木门','门','front_door',door.crop(187,68,17,42),'door',(187,68,0))
    extra('farm_sofa','三人木框沙发','沙发','sofa',farm.sofa_cn(),seats=3)
    cabinet=farm.tv_cabinet(36)
    tvset=Sprite(36,F.tv().h+cabinet.h-1)
    tvset.blit(cabinet,0,F.tv().h-1).blit(F.tv(),(36-F.tv().w)//2,0)
    extra('tv_set','带柜中屏电视','电器','tv',tvset)
    extra('sconce','楼梯壁灯','灯具','sconce',F.sconce(),'wall',(213,14,1))
    extra('pendant','书桌吊灯','灯具','pendant',F.pendant(),'wall',(274,5,1))
    extra('keyboard','薄键盘','电器','computer',F.keyboard(),'top',(271,36,1))
    extra('mug','釉面马克杯','杂项','mug',F.mug(),'top',(265,34,1))
    mapping={'plant':('盆栽','plant_living'),'small_plant':('盆栽','plant_living'),'planter':('盆栽','plant_living'),
        'bed':('床','bed'),'futon':('床','bed'),'sofa':('沙发','sofa'),'coffee':('桌子','table'),'desk':('桌子','table'),
        'shelf':('橱柜','bookshelf'),'media':('橱柜','stand'),'wardrobe':('橱柜','wardrobe'),'chair':('椅子','guest_chair'),
        'lamp':('灯具','floor_lamp'),'bath':('厨卫','bath'),'utility':('厨卫','washer'),'music':('杂项','music')}
    for family,keys in friends.GROUPS.items():
        group,role=mapping[family]
        for key in keys:
            actual={'rain_shower':'shower','mirror_basin':'vanity'}.get(key,role)
            art=friends.asset(key)
            extra(key,friends.NAMES[key],group,actual,raised_coffee(art) if family=='coffee' else art,
                  'front' if family=='coffee' else 'floor',seats=(3 if key=='slipcover_sofa' else 2) if family=='sofa' else int(family=='chair'))
            if family=='coffee': sprites[key]['rise']=3
            if family in ('plant','small_plant','planter') and key!='flower_vase': sprites[key]['ramp']=P.wicker
            if family=='small_plant': sprites[key]['tabletop']=True
    sprites['plant_living']['petPlant']=True
    sprites['plant_study']['petPlant']=True
    joinery = [
        ('reading_chair','黄铜扶手椅','沙发','sofa','floor',1),('settle','三座长榻','沙发','sofa','floor',3),
        ('crt','旋钮老电视','电器','tv','top',0),('cinema','壁挂宽屏','电器','tv','wall',0),
        ('harvest_table','长条榉木桌','桌子','table','floor',0),('moon_bed','星点绗缝床','床','bed','floor',0),
        ('linen_press','百叶布草柜','橱柜','wardrobe','floor',0),('arch_window','胡桃木拱窗','窗户','win_study','wall',0)]
    collection=workshop_collection.build()
    for key,name,group,role,layer,seats in joinery:
        extra(key,name,group,role,collection[key],layer,seats=seats)
    for args in workshop_goods.wall_collection():
        extra(*args)
    for args in workshop_goods.collection():
        extra(*args)
    for key,name,group,role,art,layer,ramp,tabletop,pet_plant in workshop_goods.room_decor():
        extra(key,name,group,role,art,layer)
        sprites[key].update(ramp=ramp,tabletop=tabletop,petPlant=pet_plant)
    for key,screen in {'crt':[3,9,14,10],'cinema':[2,2,41,19],'tv_set':[6,2,24,12],'tv':[2,2,24,12]}.items():
        sprites[key]['screen']=screen
    quilts={'bed':(13,8,29,9,P.oat), 'moon_bed':(17,11,28,9,P.slate),
            'layered_futon':(15,5,29,8,P.sage)}
    for key in friends.GROUPS['bed']:
        quilts[key]=(15,7,27,9,P.sage)
    for key,(x,y,w,h,ramp) in quilts.items():
        sprites[key].update(quilt=[x,y,w,h],ramp=ramp)
    # Change glass pixels only, including around the curved frame and muntins.
    for key, original in [('arch_window',collection['arch_window']),('round',F.round_window())]:
        image=original.to_image().convert('RGBA')
        glass={bytes.fromhex(c[1:]) for c in P.sky_soft}
        mask=Image.new('RGBA',image.size)
        blind=image.copy()
        for y in range(image.height):
            for x in range(image.width):
                pixel=image.getpixel((x,y))
                if not pixel[3] or bytes(pixel[:3]) not in glass:
                    continue
                mask.putpixel((x,y),(255,255,255,255))
                tint=P.oat[(1,3,3,2)[y%4]]
                blind.putpixel((x,y),(*bytes.fromhex(tint[1:]),pixel[3]))
        sprites[key]['panes']={'drawn':uri(blind),'glass':uri(mask)}
    # The oven enamel and cabinet paint are independent materials in the original sprite.
    # Give the doors their own five-tone ramp so the joints remain legible in pale finishes.
    companions=dict(sage='#adc0a4',clay='#d7afa0',oak='#d9c4a2',blue='#c4dbea',rose='#dcc2c8',
                    linen='#d6d0df',teal='#aed1c8',slate='#aeb9c7',walnut='#c2a58d',
                    white='#e4e3dc',gray='#b2b4b3',graphite='#767a7d',cream='#e4dbba',lilac='#d4cadf')
    def cabinet_finish(color):
        rgb=bytes.fromhex(color[1:])
        return ['#'+bytes(round(c+(target-c)*mix) for c in rgb).hex()
                for target,mix in ((0,.56),(0,.23),(0,0),(255,.30),(255,.60))]
    sprites['stove'].update(ramp=P.steel,cabinetFinishes={k:cabinet_finish(c) for k,c in companions.items()})
    import workshop_atelier
    workshop_atelier.extend(sprites)
    from _travel_furniture import collection as travel_collection
    for key, name, group, role, layer, sprite, ramp, meta in travel_collection():
        item = 'trip_' + key
        extra(item, name, group, role, sprite, layer)
        sprites[item].update(ramp=ramp, **meta)
    stairs=Sprite(house.W,house.H);house.stairs(stairs)
    rail=Sprite(house.W,house.H);house.stair_railing(rail)
    return dict(catalog=sprites, initial=initial, stairs=uri(stairs.crop(205,56,22,53)), rail=uri(rail.crop(205,37,22,15)),
                ramps=dict(cover=P.oat,sage=P.sage,clay=P.clay,oak=P.oak,blue=P.sky_soft,rose=P.wall_blush,linen=P.linen,
                           teal=P.teal,slate=P.slate,walnut=P.walnut,cream=P.wall_butter,lilac=P.linen,
                           white=['#898a87','#bcbdb9','#dfdfda','#f1f1ec','#fffef9'],
                           gray=['#424445','#626465','#868888','#a5a7a6','#c3c5c3'],
                           graphite=['#212326','#333639','#4a4d50','#66696c','#888b8e']))


def ui_skin():
    # Nine-slice sprites: stepped shoulders, warm reflected light on the rim,
    # a second dark row under the lip. Centres can expand without scaling edges.
    def panel(fill,shadow,edge,light):
        from PIL import Image, ImageDraw
        image=Image.new('RGBA',(27,27))
        pen=ImageDraw.Draw(image)
        pen.rounded_rectangle((0,0,26,26),radius=10,fill=edge)
        pen.rounded_rectangle((1,1,25,25),radius=9,fill=shadow)
        pen.rounded_rectangle((2,1,24,23),radius=8,fill=light)
        pen.rounded_rectangle((2,3,24,23),radius=8,fill=fill)
        return uri(image)
    return {'frame':panel('#f7f4e8','#d4cebc','#b8b9a9','#fffdf1'),
            'key':panel('#eeeadd','#cec6b3','#a49c89','#fffdf1'),
            'active':panel('#cadec5','#9db99e','#647e69','#edf6df'),
            'well':panel('#f5f2e7','#dfd9c8','#c1baa9','#fffdf6')}


def tool_icons():
    # Native 11px tool silhouettes. The same shapes serve both tiny windows
    # and the full toolbar, with separate neutral and brass materials.
    icons={
      '加一层':['.....o.....','....oso....','...ossso...','..ossssso..','.oooosoooo.','....oso....','....ooo....','...........','.ooooooooo.','.ohhhhhhho.','.ooooooooo.'],
      '减一层':['.ooooooooo.','.ohhhhhhho.','.ooooooooo.','...........','....ooo....','....oso....','.oooosoooo.','..ossssso..','...ossso...','....oso....','.....o.....'],
      '隔墙':['...........','.ooooooooo.','.owwwohhho.','.owwwohhho.','.ooooooooo.','.ohowwwwoho','.ohowwwwoho','.ooooooooo.','.owwwohhho.','.ooooooooo.','...........'],
      '楼梯':['.......ooo.','.......oho.','.....ooowo.','.....ohhwo.','...ooowwwo.','...ohhhwwo.','.ooowwwwwo.','.ohhhhhwwo.','.owwwwwwwo.','.ooooooooo.','...........'],
      '墙纸':['..ooooooo..','.ohhhhhhho.','.ohssshhho.','..ooooooho.','.......oho.','...oooooho.','...owoooo..','...owo.....','...owo.....','...ooo.....','...........'],
      '选取':['..o........','..oo.......','..oho......','..ohho.....','..ohhho....','..ohhhho...','..ohhhhho..','..ohoooo...','..oo.oho...','......oho..','.......o...']}
    icons.update({
      '镜像':['.....s.....','.....s.....','.o...s...o.','.oo..s..oo.','.owo.s.owo.','.owwosowwo.','.oooosoooo.','.....s.....','.....s.....'],
      '换色':['...ooooo...','.oohhhhhoo.','ohhwwhhssho','ohhwwhhssho','ohhhhhhhhho','ohsshhwwhho','.ohhhooohho','..ohho..oo.','...ooo.....'],
      '复制':['.oooooo....','.ohhhho....','.ohhoooooo.','.ohhohhhho.','.ohhohhhho.','.oooohhhho.','....ohhhho.','....ohhhho.','....oooooo.'],
      '移除':['....ooo....','..ooooooo..','.ooooooooo.','..ohhhhho..','..osososo..','..osososo..','..osososo..','..ohhhhho..','...ooooo...']})
    return {k:uri(Sprite.from_grid('\n'.join(rows),{'o':P.walnut[1],'s':P.sage[2],'h':P.oat[4],'w':P.oak[2]})) for k,rows in icons.items()}
