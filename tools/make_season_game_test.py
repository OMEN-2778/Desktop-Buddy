"""Build the full game with the season-map adapters.
  default: test-only page desktop/dist/map-test/index.html (all season maps, cheats, own save keys).
  --pc-test: standalone desktop test with Cedar and Orbit, no cheat or debug panel.
  --mobile: the same 茵菲谷 release injected into prototype/demo/mobile.html (手机版, owner 2026-11-03).
  --release: the formal desktop game with 茵菲谷, 草帽湾 and 栗尾市,
  no cheats or test panel, written over prototype/demo/index.html for
  desktop/scripts/copy-web.mjs. Run tools/make_demo.py first."""
from pathlib import Path
import hashlib,json,sys,re,subprocess,tempfile
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
import make_spring_preview as SP
import make_summer_preview as SU
from autumn_runtime import runtime_data as autumn_data, story_looks, town_runtime_data

def controller(name,data):
    template=(ROOT/f'prototype/{name}/index.src.html').read_text()
    dom=re.search(r'<main>(.*?)</main>',template,re.S)[1]
    dom=re.sub(r'id="([^"]+)"',lambda m:f'id="season-{name}-{m[1]}"',dom)
    source=(ROOT/f'prototype/{name}/viewer.js').read_text().replace('/*__DATA__*/null',json.dumps(data,ensure_ascii=False,separators=(',',':')))
    source=source.replace('dt*42','dt*opts.walkSpeed').replace('Math.abs(dy)>0?27:42','Math.abs(dy)>0?opts.walkSpeed*.7:opts.walkSpeed').replace('inSea()?30:42','inSea()?opts.walkSpeed*1.15:opts.walkSpeed')
    source=source.replace("const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d'),images=new Map();","const canvas=document.getElementById('scene'),images=new Map();let ctx=canvas.getContext('2d');")
    exported='springPreview' if name=='spring' else 'summerPreview'
    if name=='spring':source=source.replace('ctx.drawImage(lodging,27,0);actor();','ctx.drawImage(lodging,27,0);peopleRenderer?.(ctx,{region:-1,inside:true,time:state.time});actor();')
    extra="actor=()=>opts.drawHero(ctx,state.x,state.y,state,null);" if name=='spring' else "hero=(x,y)=>{if(state.inCabana)return;opts.drawHero(ctx,x,y,state,{under:under(),floating:floating(),sheet:img(DATA.heroes[state.gender][state.suit]),cell:cell()});};"
    # a door always finishes, even while the map is paused (a phone call answered mid-door froze it half black, owner 2026-11-05)
    ticks='if(!state.paused)state.time+=realDt;advanceDoor(realDt);move(dt);draw();' if name=='spring' else 'if(!state.paused)fx.tickWater(realDt);if(!state.paused)state.time+=realDt;advanceDoor(realDt);move(dt);camera(realDt);prepare();draw();updateUI();'
    return f'''function makeSeason_{name}(opts){{
 const realDocument=globalThis.document,realWindow=globalThis.window;
 const root=realDocument.createElement('section');root.className='season-controller';root.dataset.kind='{name}';root.innerHTML={json.dumps(dom,ensure_ascii=False)};root.hidden=true;
 const document=new Proxy(realDocument,{{get(obj,key){{if(key==='getElementById')return id=>root.querySelector('#season-{name}-'+id);if(key==='addEventListener')return (type,fn,...rest)=>obj.addEventListener(type,e=>{{if(opts.active())fn(e);}},...rest);const value=Reflect.get(obj,key,obj);return typeof value==='function'?value.bind(obj):value;}}}});
 const window={{addEventListener:(type,fn,...rest)=>realWindow.addEventListener(type,e=>{{if(opts.active())fn(e);}},...rest)}};
 const requestAnimationFrame=()=>0;
 {source}
 {extra}
 {"const originalDiscover=discover;discover=(id,text)=>{const fresh=!state.found.has(id);originalDiscover(id,text);if(fresh)opts.record(text);};" if name=='summer' else ''}
 const api=window.{exported};api.root=root;api.canvas=canvas;const renderCanvas=realDocument.createElement('canvas');api.renderCanvas=renderCanvas;
 let resolution=1;api.setResolution=r=>resolution=Math.max(1,r);
 function prepare(){{const w=canvas.width*resolution,h=canvas.height*resolution;if(renderCanvas.width!==w||renderCanvas.height!==h){{renderCanvas.width=w;renderCanvas.height=h;}}ctx=renderCanvas.getContext('2d');ctx.setTransform(resolution,0,0,resolution,0,0);ctx.imageSmoothingEnabled=false;}}
 api.personSheet=(gender,suit)=>{'img(DATA.heroes[gender][suit])' if name=='summer' else 'null'};
 api.tick=(dt,realDt=dt)=>{{prepare();{ticks}}};api.clearKeys=()=>keys.clear();
 canvas.getBoundingClientRect=()=>opts.view.getBoundingClientRect();canvas.focus=()=>opts.view.focus();
 root.querySelector('canvas').hidden=true;root.querySelector('h1')?.remove();root.querySelector('small')?.remove();root.querySelector('[id$="-pause"]')?.setAttribute('hidden','');root.querySelector('[id$="-gender"]')?.setAttribute('hidden','');
 return api;
}}
'''

def quest_icons():
    """任务 icons (art/src/concept/quest_icons.py, built to art/out/concept/quest_icon_*.png)."""
    out={}
    for f in sorted((ROOT/'art/out/concept').glob('quest_icon_*.png')):out[f.stem[len('quest_icon_'):]]=SP.uri(f)
    assert 'scroll' in out,'build art/src/concept/quest_icons.py first'
    return out

def infei_seasons(spring):
    """茵菲谷 in summer / autumn / winter (art/src/concept/infei_seasons.py): same scene list as spring."""
    from PIL import Image
    import numpy as np
    art=ROOT/'art/out/concept';out={}
    def masked(im,sky):
        a=np.array(im.convert('RGBA'));s=np.array(sky.convert('RGBA'))
        a[...,3][np.all(a[...,:3]==s[:a.shape[0],:a.shape[1],:3],axis=2)]=0;return Image.fromarray(a)
    for season in ('summer','autumn','winter'):
        scenes=[]
        for sp in spring:
            key=sp['id'];pre=f'infei_{season}_'
            if key=='ranch':
                def wide(names):
                    im=Image.new('RGBA',(684,118))
                    for i,n in enumerate(names):
                        if (art/(n+'.png')).exists():im.paste(Image.open(art/(n+'.png')).convert('RGBA'),(i*342,0))
                    return im
                bg=wide([pre+'orchard',pre+'pasture']);trees=[SP.uri(wide([pre+'orchard_trees_'+str(f),pre+'pasture_trees_'+str(f)])) for f in (0,1)]
                front=SP.uri(wide(['__none__',pre+'pasture_front']))
            else:
                bg=Image.open(art/(pre+key+'.png'));trees=[SP.uri(art/(pre+key+'_trees_'+str(f)+'.png')) for f in (0,1)];front=None
            sky=Image.open(__import__('io').BytesIO(__import__('base64').b64decode(sp['sky'].split(',')[1])))
            bg=masked(bg,sky)
            scenes.append({**{k:sp[k] for k in ('sky','id','name','width','clouds')},'bg':SP.uri(bg),'depth':SP.depth_planes(key,season,bg),'trees':trees,'front':front})
        out[season]=scenes
    return out

def farm_story_source():
    # Spring story + first farming loop (test page only): farm UI art, empty-bed crops, the farm module.
    import make_farm_ui_preview as FU
    import spring_fields as F
    from pixelkit import Sprite
    art=FU.art();art.pop('backs')
    hexc=lambda c:c if isinstance(c,str) else '#%02x%02x%02x'%tuple(c[:3])
    import infei_crops as IC, infei_seasons as IS, front_yard as FY, random as R
    kinds=list(F.CROPS)+list(IC.NEW)
    def crop_sprite(kind,stage):
        s=Sprite(16,20);IC.crop(s,kind,stage,8,19);return FU.uri(s.to_image())
    def stage_pic(kind,stage):   # the farm-UI stage strip: a bit of bed soil under the plant
        s=Sprite(16,24);s.hline(1,14,23,F.SOIL[2]).hline(3,12,22,F.SOIL[3]);IC.crop(s,kind,stage,8,22);return FU.uri(s.to_image().crop((0,6,16,24)))
    for k in IC.NEW:art['stages'][k]=[stage_pic(k,i) for i in range(4)]
    def tree_pic(kind,season,stage):
        # One fruit tree for a pit, per season and stage (0 sapling, 1 young, 2 grown, 3 with fruit).
        x,base=60,80;at=(x,base-16,base,10,9)
        s2=season if season!='winter' or kind!='orange' else 'summer'   # citrus keeps its leaves
        if s2!='spring':IS._season(s2)
        try:
            if season=='winter' and kind!='orange' and stage>=2:t=FY.tree('fruit','winter',0,at=at)
            elif stage==2 and season!='spring':t=FY.tree(kind if kind!='orange' else 'fruit',F.SEASON,0,at=at)
            else:t=F.fruit_tree(kind,0,at,stage=stage)
        finally:IS._restore()
        if season=='winter':IS.snowcap(t,t.px[...,3]>0,R.Random(kind+str(stage)))
        im=t.to_image();bb=im.getbbox();return {'src':FU.uri(im.crop(bb)),'dx':bb[0]-x,'dy':bb[1]-base}
    trees={k:{se:[tree_pic(k,se,st) for st in range(4)] for se in ('spring','summer','autumn','winter')} for k in ('peach','pear','apple','orange')}
    FS=F.FS;trim=lambda sp:(lambda im:im.crop(im.getbbox()))(sp.to_image() if hasattr(sp,'to_image') else sp)
    animals={'cow':[FU.uri(trim(FS.cow(f))) for f in range(4)],'sheep':[FU.uri(trim(FS.sheep(f))) for f in range(4)],
             'lamb':[FU.uri(trim(FS.sheep(f,lamb=True))) for f in range(4)],'chicken':[FU.uri(trim(FS.chicken(f,False))) for f in (0,1)]}
    data={'plots':F.PLOTS,'slots':[F.plot_slots(*p) for p in F.PLOTS],'soil':[hexc(c) for c in F.SOIL],
          'crops':{k:[crop_sprite(k,i) for i in range(4)] for k in kinds},'trees':trees,'pits':F.PITS,'animals':animals}
    return ('\nconst FARM_UI_ART='+json.dumps(art,separators=(',',':'))+';\nconst SPRING_FARM_DATA='+json.dumps(data,separators=(',',':'))+';\n'
            +(ROOT/'prototype/demo/farm_ui.js').read_text()+'\n')

def spring_data():
    d=SP.runtime_data(bare_farm=True);d['seasons']=infei_seasons(d['scenes']);return d

def furniture_masks():
    import _farmstead as farmstead
    import summer_isle
    import autumn_city

    def collect(render, dx=0, dy=0):
        entries = []
        render(entries)
        return [[key, x+dx, y+dy, SP.uri(sprite)] for key, x,y,sprite in entries]

    from pixelkit import Sprite
    door = []
    farmstead.cn_farmhouse(Sprite(342,120), door)
    barn = Sprite(342,120)
    farmstead.granary(barn, 150, 84)
    x, y, right, bottom = barn.to_image().getbbox()
    yard = [[key, x, y, SP.uri(sprite)] for key,x,y,sprite in door]
    crop = Sprite(right-x, bottom-y)
    crop.px[:] = barn.px[y:bottom,x:right]
    yard.append(['barn',x+342,y,SP.uri(crop)])
    return dict(yard=yard,spring=collect(farmstead.cn_farmhouse_inside, 27), summer=collect(summer_isle.lodge_inside, 40, 28),
                autumn=collect(autumn_city.detective_inside))

MOBILE='--mobile' in sys.argv
PC_TEST='--pc-test' in sys.argv
if PC_TEST and (MOBILE or '--release' in sys.argv):
    sys.exit('Use --pc-test on its own')
RELEASE='--release' in sys.argv or MOBILE or PC_TEST
CEDAR=not MOBILE
ORBIT=not MOBILE
RELEASE_CHEATS='function installSeasonCheats(){return {flags:{},fillHero(){},fillPets(){},enforce(){}};}\n'
def main():
    src=ROOT/('prototype/demo/mobile.html' if MOBILE else 'prototype/demo/index.html')   # --mobile: the 手机版 page gets 茵菲谷 too
    page=src.read_text()
    assert 'seasonalTest' not in page,'run tools/make_demo.py first'
    styles = []
    def add_style(name, css):
        styles.append(f'<style id="{name}">\n{css}\n</style>')
    layout_flag = 'const HOME_LAYOUT_ENABLED = false;'
    assert page.count(layout_flag) == 1, 'expected the default-off house layout flag'
    if not MOBILE:
        from workshop_assets import catalogue, ui_skin, tool_icons
        workshop_dir = ROOT / 'prototype/map-test/home'
        workshop_src = '\n'.join((workshop_dir / (name + '.js')).read_text() for name in ('model','paint','presets','editor','activities','runtime'))
        # Instantiate after the base game has declared its DOM and geometry, before boot loads art.
        page = page.replace('/*__FREE_HOME__*/', workshop_src)
        home_assets=dict(catalogue(),icons=tool_icons())
        sys.path.insert(0,str(ROOT/'art/src/concept'))
        if CEDAR:
            import _cedar_home
            _cedar_home.extend(home_assets, SP.uri)
        import _town_goods
        goods = _town_goods.extend(home_assets, SP.uri)
        page = page.replace('const homeLayout = (() => {', 'workshop = makeHomeWorkshop(' + json.dumps(home_assets, ensure_ascii=False, separators=(',', ':')) + ');\nconst homeLayout = (() => {')
        css=(workshop_dir/'workshop.css').read_text()
        for k,url in ui_skin().items(): css=css.replace('@'+k+'@',url)
        add_style('workshop-ui', css)
        page = page.replace(layout_flag, 'const HOME_LAYOUT_ENABLED = true;')
    page=page.replace('const cardHolds =','let cardHolds =')
    page=page.replace("bar:'酒吧'}","bar:'酒吧',spring_test:'茵菲谷',summer_test:'草帽湾',autumn_test:'栗尾市'}")
    page=page.replace('const sceneHouseHeight=()=>','let sceneHouseHeight=()=>')
    page=page.replace("if(place==='park')","if(place==='summer_test'){if(typeof seasonMapTest!=='undefined'&&seasonMapTest.state.summer?.state.inside)return 'BGM/seasons/indoor-all-seasons.mp3';return season==='autumn'?'BGM/seasons/autumn-day.mp3':'BGM/seasons/summer-day.mp3';}if(place==='autumn_test')return 'BGM/park/festival-streetlights.mp3';if(place==='spring_test')return 'BGM/infei/infei-'+(night?'night':season)+'.mp3';if(place==='airport_test')return 'BGM/infei/infei-airport.mp3';if(place==='park')")
    for key in ([] if RELEASE else ['buddy-save','buddy-settings','buddy-look-v2','buddy-look-at']):
        page=page.replace('"'+key+'"','"season-test-'+key+'"')
    autumn=(ROOT/'prototype/autumn/navigation.js').read_text()+'\n'+(ROOT/'prototype/autumn/story.js').read_text()+(ROOT/'prototype/autumn/game.js').read_text()+'\nconst AUTUMN_MAP_DATA='+json.dumps(autumn_data() if MOBILE else town_runtime_data(),ensure_ascii=False,separators=(',',':'))+';\n'
    source='const SEASON_FURNITURE = '+json.dumps(furniture_masks(),separators=(',',':'))+';\n'+autumn+(ROOT/'prototype/season/effects.js').read_text()+controller('spring',spring_data())+controller('summer',SU.runtime_data())+(ROOT/'prototype/map-test/people.js').read_text()+(RELEASE_CHEATS if RELEASE else (ROOT/'prototype/map-test/cheats.js').read_text())+(ROOT/'prototype/map-test/adapter.js').read_text()
    import base64
    airport_images={k:'data:image/png;base64,'+base64.b64encode((ROOT/('art/out/concept/'+k+'.png')).read_bytes()).decode() for k in ['airport_terminal','airport_vista','airport_terminal_front','airport_plane','airport_cabin','airport_cabin_front','trip_airport']}
    source+=farm_story_source()
    if RELEASE:source='var SEASON_RELEASE=true;\n'+('' if MOBILE else 'var LIWEI_RELEASE=true;\n')+source
    if not RELEASE:source+='\nconst SEASON_TEST_PAGE=true;   /* 内测: 草帽湾 flights from the airport */\n'
    source+='\nconst AIRPORT_IMAGES='+json.dumps(airport_images)+';\n'+(ROOT/'prototype/airport/flight.js').read_text()+(ROOT/'prototype/airport/planes.js').read_text()+'\n'+(ROOT/'prototype/map-test/airport.js').read_text()+'\n'+(ROOT/'prototype/map-test/spring_cards.js').read_text()+(ROOT/'prototype/map-test/spring_talk.js').read_text()+(ROOT/'prototype/map-test/spring_story.js').read_text()+(ROOT/'prototype/map-test/gift_thanks.js').read_text()+'\n'+(ROOT/'prototype/map-test/infei_farm.js').read_text()+'\n'+(ROOT/'prototype/map-test/infei_more.js').read_text()+'\n'+(ROOT/'prototype/map-test/infei_more2.js').read_text()+'\n'+(ROOT/'prototype/map-test/season_night.js').read_text()+'\n'+(ROOT/'prototype/map-test/season_house.js').read_text()+'\n'+(ROOT/'prototype/map-test/infei_home.js').read_text()+'\nconst QUEST_ICONS='+json.dumps(quest_icons())+';\nconst INFEI_COVERS='+json.dumps({k:SP.uri(ROOT/f'art/out/concept/infei_cover_{k}.png') for k in ('mine','parents')})+';\n'+'\n'+(ROOT/'prototype/map-test/quest_panel.js').read_text()+'\n'+(ROOT/'prototype/map-test/infei_quests.js').read_text()+'\n'+(ROOT/'prototype/map-test/infei_side.js').read_text()+'\n'+(ROOT/'prototype/map-test/infei_audio.js').read_text()+'\n'+(ROOT/'prototype/map-test/infei_hover.js').read_text()+'\nconst SUMMER_LIFE_ART='+json.dumps({'humpback':SP.uri(ROOT/'art/out/concept/summer_humpback.png'),'stall':SP.uri(ROOT/'art/out/concept/summer_hero_stall.png'),'cover':SP.uri(ROOT/'art/out/concept/summer_lodge_cover.png'),'flower':SP.uri(ROOT/'art/out/concept/summer_flower_stall.png'),**{k:SP.uri(ROOT/f'art/out/concept/summer_market_{v}.png') for k,v in (('mbg','bg'),('msky','sky'),('mfar','far'),('mmid','mid'),('fruit','fruit'),('fish','fish'),('hat','hat'),('fountain','fountain'),('cafe','cafe'))}})+';\n'+(ROOT/'prototype/map-test/summer_life.js').read_text()+'\n'+(ROOT/'prototype/map-test/summer_more.js').read_text()+'\n'+(ROOT/'prototype/map-test/bay_friends.js').read_text()+'\n'+(ROOT/'prototype/map-test/summer_cards.js').read_text()+'\n'+(ROOT/'prototype/map-test/summer_float.js').read_text()+'\n'+(ROOT/'prototype/map-test/season_auto.js').read_text()+'\n'+(ROOT/'prototype/map-test/summer_lodge.js').read_text()+'\n'+(ROOT/'prototype/map-test/autumn_home.js').read_text()+'\n'+(ROOT/'prototype/map-test/season_social.js').read_text()+'\n'+(ROOT/'prototype/map-test/season_parents.js').read_text()+'\n'+(ROOT/'prototype/map-test/season_motion.js').read_text()+'\n'+(ROOT/'prototype/map-test/summer_hover.js').read_text()+'\n'+(ROOT/'prototype/map-test/infei_ui.js').read_text()
    if not MOBILE:
        v4 = ROOT / 'prototype/autumn/v4'
        page = page.replace("if(place==='autumn_test')return 'BGM/park/festival-streetlights.mp3';",
            "if(place==='autumn_test')return window.liweiNeighborhood?.music() || 'BGM/liwei/lake-radio-'+(seasonMapTest.state.autumn.state.stage>=4?'clean':'polluted')+'.mp3';")
        liwei_audio=[f'BGM/liwei/{f.name}' for f in sorted((ROOT/'AUDIO_LIBRARY/LIWEI').glob('*.mp3')) if not f.name.startswith('liwei-repair-')]
        liwei_audio += [f'SFX/game/{f.name}' for f in sorted((ROOT/'AUDIO_LIBRARY/LIWEI').glob('liwei-repair-*.mp3'))]
        k=page.index('const GAME_AUDIO_FILES = [')+len('const GAME_AUDIO_FILES = [')
        page=page[:k]+','.join(map(json.dumps,liwei_audio))+','+page[k:]
        # The base version hash does not cover the city soundtrack.
        repair_revision=hashlib.sha256((ROOT/'AUDIO_LIBRARY/LIWEI/repair-after-hours.mp3').read_bytes()).hexdigest()[:8]
        page=re.sub(r'(const GAME_AUDIO_VERSION\s*=\s*")([^"]+)(")',
                    lambda token:token[1]+token[2]+'-'+repair_revision+token[3],page,count=1)

        source += '\nconst LIWEI_LOOKS=' + json.dumps(story_looks(),ensure_ascii=False) + ';'
        page = page.replace('run = cardHolds() || wiping', 'run = window.liweiStory?.locked() || cardHolds() || wiping')
        source += '\nconst LIWEI_CHATS=' + (v4/'chats.json').read_text() + ';'
        source += '\nconst LIWEI_CHAT_OPENINGS=' + (v4/'chat_openings.json').read_text() + ';'
        source += '\nconst LIWEI_HERO_MOODS=' + (v4/'hero-moods.json').read_text() + ';'
        source += '\nconst LIWEI_SCRIPT=' + (v4/'script.json').read_text() + ';\n' + (v4/'director.js').read_text()
        for image in ('bench', 'stall'):
            source += f'\nconst LIWEI_REPAIR_{image.upper()}=' + json.dumps(SP.uri(ROOT/f'art/out/concept/liwei_repair_{image}.png')) + ';'
        icons = {key:SP.uri(ROOT/f'art/out/concept/liwei_repair_icon_{key}.png')
                 for key in ('coil','guard','fault','flag','mine','light','dark','spark','bolt','seal','chill','piercer','battery','runner','armored','wrench')}
        source += '\nconst LIWEI_REPAIR_ICONS=' + json.dumps(icons) + ';'
        arcade = {key:SP.uri(ROOT/f'art/out/concept/liwei_arcade_{key}.png') for key in ('gear','turret','drone','heavy')}
        source += '\nconst LIWEI_ARCADE_ART=' + json.dumps(arcade) + ';'
        source += '\n' + '\n'.join((v4/name).read_text() for name in ('neighborhood-data.js','repair-defense.js','repair-board-games.js','repair-questions.js','repair-arcade.js','repair-games.js','neighborhood.js'))
        add_style('repair-ui', (v4/'repair.css').read_text())
        if not RELEASE:
            testing = 'new URLSearchParams(location.search).get("repair-test")==="1"'
            page = page.replace('"season-test-buddy-save"',
                f'({testing}?"liwei-repair-buddy-save":new URLSearchParams(location.search).has("liwei")?"liwei-v4-buddy-save":"season-test-buddy-save")')
            for key in ('settings','look-v2','look-at'):
                page = page.replace(f'"season-test-buddy-{key}"', f'({testing}?"liwei-repair-buddy-{key}":"season-test-buddy-{key}")')
    # 茵菲谷 audio (AUDIO_LIBRARY/INFEI, never in the release): served from /map-test/audio/ like the game's own files
    infei=[f'BGM/infei/{f.name}' for f in sorted((ROOT/'AUDIO_LIBRARY/INFEI/BGM').glob('*.mp3'))]+[f'SFX/game/{f.name}' for f in sorted((ROOT/'AUDIO_LIBRARY/INFEI/SFX').glob('*.mp3'))]
    k=page.index('const GAME_AUDIO_FILES = [')+len('const GAME_AUDIO_FILES = [')
    page=page[:k]+','.join(json.dumps(f) for f in infei)+','+page[k:]
    if RELEASE:
        source=source.replace('再测试季节地图吧','再出发吧')
    if not RELEASE:
        for key in ('save','settings','look-v2','look-at'):
            page = page.replace(f'"season-test-buddy-{key}"', f'(new URLSearchParams(location.search).has("fate")?"fate-preview-{key}":"season-test-buddy-{key}")')
    if not MOBILE:
        town = ROOT / 'prototype/map-test'
        source += '\nconst TOWN_GOODS=' + json.dumps(goods,ensure_ascii=False,separators=(',',':')) + ';\n' + (town/'market.js').read_text()
        add_style('town-market', (town/'market.css').read_text())
        people = ROOT / 'prototype/map-test/people'
        source += '\n' + '\n'.join((people / file).read_text() for file in ('stories.js', 'editor.js', 'paint.js', 'letters.js', 'days.js', 'court.js', 'more.js', 'threads.js', 'moments.js', 'love.js'))
        add_style('people-ui', (people / 'people.css').read_text())
    tracks=[]
    if CEDAR:
        # Cedar is available in the desktop release and desktop test builds.
        from base64 import b64encode
        from io import BytesIO
        from PIL import Image
        sys.path.insert(0,str(ROOT/'art/src/concept'))
        import _cedar, cedar_icons
        def sprite_uri(sprite):
            png=BytesIO()
            Image.fromarray(sprite.px).save(png, 'PNG')
            return 'data:image/png;base64,'+b64encode(png.getvalue()).decode()
        atlas={k:sprite_uri(v) for k,v in _cedar.build().items()}
        atlas.update({k:sprite_uri(v) for k,v in cedar_icons.build().items()})
        cedar=ROOT/'prototype/map-test/cedar'
        source='const CEDAR_ART='+json.dumps(atlas)+';\n'+source
        source+='\n'+'\n'.join((cedar/(name+'.js')).read_text() for name in ('lodge','landscape','games','town'))
        add_style('cedar-ui',(cedar/'town.css').read_text())
        tracks=[('BGM/cedar' if d=='BGM' else 'SFX/game',f)
                for d in ('BGM','SFX') for f in sorted((ROOT/'AUDIO_LIBRARY/CEDAR'/d).glob('*.mp3'))]
        page=page.replace('"spring_test", "summer_test", "autumn_test"','"spring_test", "summer_test", "autumn_test", "winter_test"')
        cue="if(place==='park')return festival"
        assert page.count(cue)==1
        page=page.replace(cue,"if(place==='winter_test')return 'BGM/cedar/'+season+'.mp3';"+cue)
    if ORBIT:
        tracks.extend(('BGM/orbit',ROOT/'AUDIO_LIBRARY/ORBIT/BGM'/name)
                      for name in ('launch-bay.mp3','deep-orbit.mp3'))
    if tracks:
        k=page.index('const GAME_AUDIO_FILES = [')+len('const GAME_AUDIO_FILES = [')
        page=page[:k]+''.join(json.dumps(d+'/'+f.name)+',' for d,f in tracks)+page[k:]
        # The normal asset revision only covers the base game and Liwei.
        revision=hashlib.sha256()
        for _,track in tracks:
            revision.update(track.read_bytes())
        page=re.sub(r'(const GAME_AUDIO_VERSION\s*=\s*")([^"]+)(")',
                    lambda token:token[1]+token[2]+'-'+revision.hexdigest()[:8]+token[3],page,count=1)
    if ORBIT:
        from orbit_assets import orbit_sources
        page, orbit, css = orbit_sources(ROOT, page)
        source += '\n' + orbit
        add_style('orbit-ui', css)
    if not MOBILE:
        from album_stickers import stickers
        from autumn_runtime import image_uri
        idle = ROOT / 'prototype/map-test/idle'
        source += '\nconst IDLE_STICKERS=' + json.dumps(stickers(image_uri)) + ';\n'
        source += '\nconst IDLE_ART=' + json.dumps(SP.uri(idle/'sleeves.png')) + ';\n'
        source += '\n' + '\n'.join((idle / f).read_text() for f in ('albums.js','studio.js','player.js'))
        from pixel_frames import listening_fonts, listening_shapes
        add_style('idle-ui', listening_fonts() + listening_shapes() + (idle/'player.css').read_text() + (idle/'focus.css').read_text())
    if not MOBILE:
        demo = ROOT / 'prototype/demo'
        modules = ('household_rules', 'household_stories', 'household_cards', 'household_more_cards', 'household_spouse_stories',
                   'household_threads_kin', 'household_threads_bonds', 'household_threads_play',
                   'household_threads_married', 'household_promises', 'household_deck', 'household_threads', 'household_life',
                   'household_contacts', 'household_work', 'household_ui', 'household_routines', 'household_props', 'household')
        source += '\n;(() => {\n' + '\n'.join((demo / (name+'.js')).read_text() for name in modules) + '\n})();\n'
        add_style('household-skin', (demo / 'household.css').read_text())
    if PC_TEST:
        # The independent host has no updater. Avoid a misleading auto-update
        # switch and polling a disabled bridge in a long-running offline session.
        source += '''
startUpdateChecks = () => {};
const pcUpdateRow = SETTINGS.findIndex(row => row.id === 'updates');
if (pcUpdateRow >= 0) SETTINGS.splice(pcUpdateRow, 1);
'''
    mark='(async function boot() {'
    assert page.count(mark)==1
    page=page.replace(mark,source+'\n'+mark)
    season_css = (ROOT/'prototype/map-test/style.css').read_text()
    if RELEASE:
        season_css = season_css.replace('#seasonGameTest{', '#seasonGameTest{display:none!important;', 1)
    add_style('season-ui', season_css)
    add_style('farm-ui', (ROOT/'prototype/demo/farm_ui.css').read_text())
    if not MOBILE:
        from pixel_frames import frames
        skin = (ROOT/'prototype/map-test/pixel_finish.css').read_text()
        add_style('desktop-skin', skin.replace('/*__PIXEL_FRAMES__*/', frames()))
    assert page.count('<!--__SEASON_STYLES__-->') == 1
    page = page.replace('<!--__SEASON_STYLES__-->', '\n'.join(styles))
    if RELEASE:
        src.write_text(page);print(('mobile' if MOBILE else 'release')+' season-map page',round(len(page)/1024),'KiB');return
    page=page.replace('<title>Buddy 小屋</title>','<title>Desktop Buddy · 季节地图测试</title>')
    start=page.index('<script>')+8;end=page.index('</script>',start)
    with tempfile.TemporaryDirectory(prefix='buddy-season-test-') as tmp:
        a,b=Path(tmp)/'game.js',Path(tmp)/'game.min.js';a.write_text(page[start:end])
        subprocess.run(['node',str(ROOT/'desktop/node_modules/terser/bin/terser'),str(a),'--compress','--mangle','--output',str(b)],check=True)
        page=page[:start]+b.read_text().replace('</script','<\\/script')+page[end:]
    page='<!doctype html><html lang="zh-CN"><meta charset="utf-8">'+page+'\n</html>'
    out=ROOT/'desktop/dist/map-test/index.html';out.parent.mkdir(parents=True,exist_ok=True);out.write_text(page)
    (out.parent/'FONT-LICENSE.txt').write_bytes((ROOT/'art/fonts/source-han-sans/LICENSE.txt').read_bytes())
    # Full-game audio referenced relatively inside /map-test/, always kept under this page.
    import shutil
    for group in ['BGM','SFX/game','SFX/processed']:shutil.copytree(ROOT/'AUDIO_LIBRARY'/group,out.parent/'audio'/group,dirs_exist_ok=True)
    shutil.copytree(ROOT/'AUDIO_LIBRARY/INFEI/BGM',out.parent/'audio/BGM/infei',dirs_exist_ok=True)
    liwei_dir=out.parent/'audio/BGM/liwei'
    liwei_dir.mkdir(exist_ok=True)
    for name in ('lake-radio-polluted.mp3','lake-radio-clean.mp3','repair-after-hours.mp3'):
        shutil.copy2(ROOT/'AUDIO_LIBRARY/LIWEI'/name,liwei_dir/name)
    for f in (ROOT/'AUDIO_LIBRARY/LIWEI').glob('liwei-repair-*.mp3'):
        shutil.copy2(f,out.parent/'audio/SFX/game'/f.name)
    shutil.copy2(ROOT/'prototype/map-test/bgm.html',out.parent/'bgm.html')   # 茵菲谷 music listening page (/map-test/bgm.html)
    if not RELEASE:
        for d,f in tracks:
            (out.parent/'audio'/d).mkdir(parents=True,exist_ok=True)
            shutil.copy2(f,out.parent/'audio'/d/f.name)
    for f in (ROOT/'AUDIO_LIBRARY/INFEI/SFX').glob('*.mp3'):shutil.copy2(f,out.parent/'audio/SFX/game'/f.name)
    print(out,round(len(page)/1024),'KiB')
if __name__=='__main__':main()
