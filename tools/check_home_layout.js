// Run against map-test and the formal build: node tools/check_home_layout.js [test.html] [formal.html]
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { chromium } = require("playwright");

const html = readFileSync(process.argv[2] || "desktop/dist/map-test/index.html", "utf8");
const formalHtml = readFileSync(process.argv[3] || "desktop/dist/index.html", "utf8");
const errors = [];
const original = "living,stairs,kitchen/bath,bedroom,stairs,study";

async function openPage(browser, save, formal = process.env.HOME_LAYOUT_RELEASE === "1") {
  const viewport = process.env.HOME_LAYOUT_COMPACT ? {width:360,height:300} : {width:1280,height:900};
  const page = await browser.newPage({viewport,reducedMotion:"reduce"});
  page.on("pageerror", error=>errors.push(error.stack));
  const saveKey = formal ? "buddy-save" : "season-test-buddy-save";
  if (save) await page.addInitScript(({key,raw})=>localStorage.setItem(key,raw),{key:saveKey,raw:JSON.stringify(save)});
  await page.route("**/*", route=>route.request().isNavigationRequest()
    ? route.fulfill({contentType:"text/html;charset=utf-8",body:formal ? formalHtml : html})
    : route.abort());
  await page.goto("http://test.local/");
  await page.waitForFunction(()=>typeof booted !== "undefined" && booted);
  return page;
}

(async () => {
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    const page=await openPage(browser),dialog=page.getByRole('dialog',{name:'装修房屋',exact:true});
    const click=name=>dialog.getByRole('button',{name,exact:true}).click();
    const seams=await page.evaluate(()=>{
      const model={height:()=>62,feet:()=>53,edge:b=>Math.round(10+b*322/8)};
      const paint=homeWorkshopPainter({},model);
      const room=paint.canvas(W,62).getContext('2d');
      const paper=[Array(8).fill('mistPink|stars')];
      const render=walls=>paint.shell(room,{floors:1,paper,walls,stairs:[]});
      const pixel=(x,y)=>Array.from(room.getImageData(x,y,1,1).data).join(',');
      const failures=[];
      for(const pattern of Object.keys(paint.patterns)){
        paper[0].fill('mistPink|'+pattern);
        render([]);
        for(let b=0;b<8;b++){
          const x=model.edge(b),width=model.edge(b+1)-x;
          const sample=paint.canvas(width,41).getContext('2d');
          paint.paperSample(sample,'mistPink',pattern);
          const actual=room.getImageData(x,7,width,41).data,expected=sample.getImageData(0,0,width,41).data;
          if(actual.some((value,i)=>value!==expected[i]))failures.push([pattern,b]);
          if(['stars','cloud','diamond','dots','sprig','check'].includes(pattern)){
            const base=pixel(x,7);
            for(let y=7;y<48;y++)if(pixel(x,y)!==base||pixel(x+width-1,y)!==base)failures.push([pattern,b,y]);
          }
        }
      }
      paper[0].fill('mistPink|stars');
      render([]);
      const base=pixel(10,13),wholeStar=pixel(17,13)!==base;
      render([{x:19,floor:0}]);
      return {failures,wholeStar,clearAtOldWall:pixel(17,13)===base};
    });
    assert.deepEqual(seams,{failures:[],wholeStar:true,clearAtOldWall:true});
    const originalSave=await page.evaluate(()=>{speed=0;lifeFlags.peoplePending=false;document.querySelector("dialog.kin[open]")?.close();closeGuide();prefs.guided=true;return snapshot();});
    // Open from Buddy's actual hit region while she is still under the blanket.
    const head=await page.evaluate(()=>{const r=view.getBoundingClientRect();return [r.x+(D.sleepLying[0]+7)*r.width/W,r.y+(D.sleepLying[1]+8)*r.height/H];});
    await page.mouse.click(...head);
    await page.getByRole('menuitem',{name:'装修房屋'}).click();
    const backdrop=await dialog.evaluate(el=>{
      const style=getComputedStyle(el,'::backdrop');
      return [style.backgroundColor,style.backgroundImage];
    });
    assert.deepEqual(backdrop,['rgba(0, 0, 0, 0)','none']);
    const frozen=await page.evaluate(()=>{speed=1;return sim.t;});
    await click('加一层');await click('加一层');
    assert(await dialog.getByRole('button',{name:'加一层'}).isDisabled());
    await click('完工');assert((await dialog.locator('output').textContent()).includes('没有楼梯'));
    assert.equal(await page.evaluate(()=>sim.t),frozen);
    async function at(x,y,h,drag=null){
      const canvas=dialog.locator('.ws-stage canvas');
      await canvas.evaluate((el,ratio)=>{const wrap=el.closest('dialog'),y=el.getBoundingClientRect().top+el.clientHeight*ratio;
        const r=wrap.getBoundingClientRect();if(y<r.top+20||y>r.bottom-20)wrap.scrollTop+=y-(r.top+r.height/2);
      },y/h);
      const r=await canvas.boundingBox();
      const to=(x,y)=>[r.x+x*r.width/342,r.y+y*r.height/h];
      if(drag){await page.mouse.move(...to(x,y));await page.mouse.down();await page.mouse.move(...to(...drag),{steps:6});await page.mouse.up();}
      else await page.mouse.click(...to(x,y));
    }
    await click('楼梯');
    // Connect second to third beside the original flight, then third to fourth.
    await at(214,139,230);await at(203,84,230);
    await click('墙纸');
    assert(await dialog.locator('.wall-finish .ws-swatch').count()>40);
    const star=dialog.getByRole('button',{name:'星星阵列',exact:true}).locator('canvas');
    const sample=await star.evaluate(el=>el.toDataURL());
    await click('覆盆子粉');
    assert.notEqual(await star.evaluate(el=>el.toDataURL()),sample);
    await click('砖墙');await at(42,25,230);
    const palette=dialog.locator('.wall-finish');
    assert.equal(await palette.isVisible(),false);
    await click('墙纸');
    assert.equal(await palette.isVisible(),true,'one click reopens the wallpaper palette after painting');
    assert.equal(await dialog.getByRole('button',{name:'砖墙',exact:true}).getAttribute('aria-pressed'),'true');
    const originalViewport=page.viewportSize();
    await page.setViewportSize({width:340,height:240});
    const withinFrame=el=>{
      const frame=el.closest('dialog'), bounds=frame.getBoundingClientRect(), panel=el.getBoundingClientRect();
      return panel.top>=Math.max(0,bounds.top)-1 && panel.bottom<=Math.min(innerHeight,bounds.top+frame.clientHeight)+1;
    };
    await page.waitForFunction(withinFrame,await palette.elementHandle());
    assert(await palette.evaluate(el=>el.scrollHeight>el.clientHeight),'short window scrolls inside wallpaper palette');
    const lastPattern=palette.locator('.ws-pattern').last();
    await lastPattern.scrollIntoViewIfNeeded();
    assert(await palette.evaluate(withinFrame),'scrolling to the last pattern keeps the palette inside the editor');
    await lastPattern.click();
    await page.setViewportSize(originalViewport);
    await click('墙纸');
    await click('墙纸');assert.equal(await palette.isVisible(),false);
    await click('隔墙');await at(90,25,230);
    await click('盆栽');await click('琴叶榕');await click('雾蓝');await at(54,29,230);
    assert.equal(await dialog.locator('.ws-menu img').count(),4);
    await click('镜像');await click('换色');await click('陶红');
    await at(54,40,230,[66,40]);
    await click('复制');await at(120,26,230);
    await click('桌子');await click('椭圆茶桌');await click('原色');await at(158,36,230);
    await click('电器');await click('旋钮老电视');await click('原色');await at(268,36,230);
    assert.match(await dialog.locator('output').textContent(),/桌面/);
    await at(158,36,230);
    await click('桌子');await click('椭圆茶桌');await click('原色');await at(258,48,230);
    await click('盆栽');await click('向日葵盆栽');await click('原色');await at(258,42,230);
    await click('盆栽');await click('郁金香盆栽');await click('原色');await at(301,51,230);
    await click('选取');await at(158,52,230,[179,52]);
    await click('减一层');await dialog.getByRole('alertdialog').getByRole('button',{name:'算了'}).click();
    await click('减一层');await dialog.getByRole('alertdialog').getByRole('button',{name:'移除'}).click();
    await click('撤回');
    await click('取消');await dialog.getByRole('alertdialog').getByRole('button',{name:'算了'}).click();
    await click('完工');await dialog.getByRole('alertdialog').getByRole('button',{name:'完工'}).click();
    const design=await page.evaluate(()=>{speed=0;render();return homeLayout.saved.free;});
    assert.equal(design.floors,4);assert.equal(design.paper[3][0],'berry|brick');
    assert.equal(design.stairs.length,3);
    const flights=[...design.stairs].sort((a,b)=>a.floor-b.floor);
    assert(flights[1].x<flights[0].x && flights[2].x>flights[1].x);assert(design.walls.some(w=>w.floor===3));
    const added=design.items.filter(i=>i.kind==='fiddle_leaf');assert.equal(added.length,2);
    assert(added.every(i=>i.flip && i.color==='clay'));assert.notEqual(added[0].id,added[1].id);
    const crt=design.items.find(i=>i.kind==='crt'),tea=design.items.find(i=>i.kind==='oval_tea_table');
    assert(crt && tea && crt.support===tea.id);assert(tea.x>154,'table and TV moved together');
    const sunflower=design.items.find(i=>i.kind==='potted_sunflower');
    const tulips=design.items.find(i=>i.kind==='potted_tulips');
    assert(sunflower?.support,'sunflower attached to tea table');
    assert(tulips && !tulips.support,'tulips can stand on the floor');
    const roam=await page.evaluate(()=>{
      const random=Math.random;
      try{return FLOOR_Y.map((_,floor)=>{Math.random=()=>(floor+.5)/FLOOR_Y.length;
        return workshop.petRoamPoint().y===FLOOR_Y[floor];});}
      finally{Math.random=random;}
    });assert.deepEqual(roam,[true,true,true,true]);
    const walking=await page.evaluate(()=>{
      const p=homeLayout.saved.free.items.find(i=>i.kind==='fiddle_leaf');
      workshop.interact(p);startAct('water_living',true);const route=structuredClone(sim.route);
      sim.s=sim.target;arrive();render();return {route,y:here().y,scene:sceneHouseHeight(),heights:[...FLOOR_Y]};
    });
    assert.equal(walking.y,53);assert.equal(walking.scene,230);
    assert(walking.heights.every(y=>walking.route.some(p=>p[1]===y)));
    const save=await page.evaluate(()=>snapshot());
    const restored=await openPage(browser,save);
    assert.deepEqual(await restored.evaluate(()=>homeLayout.saved.free.items),design.items);
    assert.equal(await restored.evaluate(()=>here().y),53);
    await restored.evaluate(()=>{speed=0;closeGuide();homeLayout.open();});
    await restored.getByRole('button',{name:'减一层'}).click();
    await restored.getByRole('alertdialog').getByRole('button',{name:'移除'}).click();
    await restored.getByRole('button',{name:'取消',exact:true}).click();
    await restored.getByRole('alertdialog').getByRole('button',{name:'放弃修改'}).click();
    assert.deepEqual(await restored.evaluate(()=>homeLayout.saved.free.items),design.items);
    const checks=await page.evaluate(()=>{
      const snapshot=homeLayout.saved,base=snapshot.free;
      const apply=free=>{homeLayout.install({...snapshot,free});workshop.resetActors();};
      const room=structuredClone(base);room.items=room.items.filter(i=>!['coffee','guest_chair','chair'].includes(i.kind));
      const tv=room.items.find(i=>i.kind==='tv'),sofa=room.items.find(i=>i.kind==='sofa'),bed=room.items.find(i=>i.kind==='bed');
      apply(room);sim.player=true;workshop.interact(tv);closePicker();startAct('tv',true);const chair=sim.route.at(-1);
      room.items=room.items.filter(i=>i!==sofa);apply(room);startAct('tv',true);const stand=homeLayout.saved.free.activity.seat==null;
      startAct('cook',true);const dining=homeLayout.saved.free.activity.table===room.items.find(i=>i.kind==='table').id;
      workshop.interact(bed);startAct('sleep',true);sim.s=sim.target;sim.mode='act';render();
      const slept=Number.isFinite(D.sleepLying[0])&&here().y===FLOOR_Y[bed.floor];
      sim.mode='idle';socialState.guest={id:'dad',phase:'visiting'};homeLayout.open();
      const locked=!homeLayout.editing;socialState.guest=null;apply(base);
      return {seated:chair[0]>=sofa.x && chair[0]<sofa.x+50,stand,dining,slept,locked};
    });
    assert.deepEqual(checks,{seated:true,stand:true,dining:true,slept:true,locked:true});
    const renovation=await page.evaluate(()=>{
      const state=homeLayout.saved,version1=structuredClone(state.free);
      const tv=version1.items.find(i=>i.kind==='crt');
      tv.lift-=3;version1.version=1;
      homeLayout.install({...state,free:version1});
      const migrated=homeLayout.saved.free.items.find(i=>i.id===tv.id).lift===tv.lift+3;
      const free=structuredClone(state.free);
      free.items=free.items.filter(i=>!['computer','keyboard'].includes(i.kind));
      homeLayout.install({...state,free});workshop.resetActors();fit();
      const table=free.items.find(i=>i.kind==='table');
      sim.meal=null;
      workshop.interact(table);
      const menu=[ringOf,ringEl.textContent.includes('做饭')];
      ringPick('forum');ringPick('back');
      const stayedAtTable=ringOf==='computer'&&ringCenter().x===workshop.itemPoint(table).x;
      closeRing();startAct('pc_code',true);sim.s=sim.target;sim.mode='act';render();
      const atTable=homeLayout.saved.free.activity.item===table.id;
      const pcOffset=Math.abs(here().x-homeLayout.saved.free.activity.pcOrigin)>=7;
      workshop.resetActors();startAct('computer',true);sim.s=sim.target;sim.mode='act';render();
      const temp=workshop.available('computer')&&chair.on&&homeLayout.saved.free.activity.item===null;
      const windowItem=free.items.find(i=>i.kind==='win_living');
      const read=(x,y,w,h)=>{
        const k=view.width/W;
        return Array.from(vctx.getImageData(Math.round(x*k),Math.round(y*k),Math.round(w*k),Math.round(h*k)).data);
      };
      const colors=(kind,heavy,hour)=>{
        weather.kind=kind;weather.heavy=heavy;sim.t=hour*60;realClock+=8;render();
        return read(windowItem.x+10,workshop.top(windowItem)+3,13,15).join(',');
      };
      const views=new Set([colors('clear',false,12),colors('clear',false,18),colors('clear',false,23),
        colors('rain',false,12),colors('storm',true,12),colors('snow',false,12),colors('snow',true,12)]);
      workshop.resetActors();sim.t=23*60;weather.kind='clear';
      const roomBrightness=x=>{
        sim.route=[[x,FLOOR_Y[0]]];sim.s=0;sim.mode='idle';realClock+=1;render();
        return read(317,FLOOR_Y[0]-44,1,1).slice(0,3).reduce((a,b)=>a+b);
      };
      const off=roomBrightness(36),on=roomBrightness(317);
      homeLayout.install(state);workshop.resetActors();fit();
      const model={height:()=>230,feet:(_,floor)=>221-56*floor,pitch:56};
      const painter=homeWorkshopPainter({},model),plan={floors:4};
      const cloudFrame=tick=>painter.outside(plan,0,painter.windowWeather('clear',false),tick,0,{strength:0});
      const first=cloudFrame(0),later=cloudFrame(96);
      const cloudsMove=Array.from({length:4},(_,floor)=>{
        const y=221-56*floor-55;
        const before=first.getContext('2d').getImageData(0,y,W,26).data;
        const after=later.getContext('2d').getImageData(0,y,W,26).data;
        return before.some((channel,i)=>channel!==after[i]);
      }).every(Boolean);
      return {migrated,menu,stayedAtTable,atTable,pcOffset,temp,views:views.size,cloudsMove,lit:on>off+45};
    });
    assert.deepEqual(renovation,{migrated:true,menu:['computer',false],stayedAtTable:true,atTable:true,pcOffset:true,temp:true,views:7,cloudsMove:true,lit:true});
    const bathChecks=await page.evaluate(()=>{
      const state=homeLayout.saved,free=structuredClone(state.free);
      const door=free.items.find(i=>i.kind==='entry');door.x=38;
      free.items.push({id:'shower1',kind:'wall_shower',x:122,floor:2,lift:1},{id:'shower2',kind:'rain_shower',x:150,floor:2,lift:1,flip:true});
      homeLayout.install({...state,free});workshop.resetActors();workshop.interact(door);
      const anchored=ringCenter().x===door.x+8 && ringCenter().y===workshop.top(door)+21;closeRing();
      const original=window.summerLodge.drawShower,seen=[];
      window.summerLodge.drawShower=(ctx,t)=>{seen.push(homeLayout.saved.free.activity.item);original(ctx,t);};
      try{for(const shower of free.items.slice(-2)){
        workshop.resetActors();workshop.interact(shower);
        const request=sim.windup;if(request?.act!=='bath')throw Error('shower did not request bath');
        sim.windup=null;startAct(request.act,true);sim.s=sim.target;arrive();render();
      }}finally{window.summerLodge.drawShower=original;homeLayout.install(state);workshop.resetActors();}
      return [anchored,seen.includes('shower1'),seen.includes('shower2')];
    });
    assert.deepEqual(bathChecks,[true,true,true]);
    const actions=await page.evaluate(()=>{
      const saved=homeLayout.saved, free=structuredClone(saved.free);
      for(const [n,kind] of ['front_washer','acoustic_guitar','ferry','slipcover_sofa'].entries()){
        free.items.push({kind,id:'extra'+n,x:20+60*n,lift:kind==='ferry'?18:1,floor:3});
      }
      homeLayout.install({...saved,free});
      const results=[];
      for(const [kind,act] of Object.entries({bathtub:'bath',tv:'tv',toilet:'toilet',computer:'pc_video',stove:'cook',table:'eat',bed:'sleep',plant_living:'water_living',front_washer:'laundry',acoustic_guitar:'play_instrument',ferry:'art',slipcover_sofa:'guest_seat'})){
        if(act==='eat')sim.meal={createdAt:sim.t,pic:null};const i=free.items.find(q=>q.kind===kind);workshop.resetActors();workshop.interact(i);closeRing();closePicker();
        sim.windup=null;startAct(act,true);sim.s=sim.target;sim.mode='act';render();
        if(homeLayout.saved.free.activity.item!==i.id)throw Error('wrong target for '+kind);
        results.push(kind);
      }
      for(const kind of ['win_bed','desk_lamp']){
        const i=free.items.find(q=>q.kind===kind);workshop.interact(i);render();results.push(kind);
      }
      homeLayout.install(saved);workshop.resetActors();return results;
    });
    console.log('Rendered while in use:',actions.join(', '));
    for(const name of ['团团','圆圆']){
      await page.evaluate(()=>{const offers=PetRules.weekly(petState,sim.t,D.pets.breeds);
        petConfirm(offers.find(o=>!petState.pets.some(p=>o.id===p.id)));});
      await page.getByRole('button',{name:'我明白',exact:true}).click();
      await page.getByRole('textbox',{name:'宠物名字'}).fill(name);
      await page.getByRole('button',{name:'就叫这个！'}).click();
      await page.evaluate(()=>{petState.pets.at(-1).status='home';workshop.supplyPetKit();});
    }
    const pets=await page.evaluate(()=>{const items=homeLayout.saved.free.items;
      const mats=items.filter(i=>i.kind==='mat'),feeders=items.filter(i=>i.kind==='feeder');
      return [mats.length,feeders.length,petBedX(petState.pets[0]),petBedX(petState.pets[1])];});
    assert.deepEqual(pets.slice(0,2),[2,1]);assert.notEqual(pets[2],pets[3]);
    const garden=await page.evaluate(()=>{
      const state=homeLayout.saved,free=structuredClone(state.free);
      free.items.push({id:'cherry',kind:'potted_cherry',x:15,floor:3,lift:1},
        {id:'lavender',kind:'potted_lavender',x:291,floor:3,lift:1});
      homeLayout.install({...state,free});workshop.resetActors();
      const p=petState.pet;
      const interaction=['cherry','lavender'].map(id=>{
        const target=perchLocation('plant',id);
        p.perch={id:'plant',itemId:id,phase:'on',until:sim.t+10};
        p.actionUntil=sim.t+10;perchTick(sim.t,sim.t+1);render();
        return target.itemId===id && p.position.x===target.at[0] && p.position.y===target.at[1];
      });
      homeLayout.install(state);workshop.resetActors();return interaction;
    });
    assert.deepEqual(garden,[true,true]);
    const formal=await openPage(browser,save,true);
    assert.equal(await formal.evaluate(()=>workshop.active()),true);
    assert.deepEqual(await formal.evaluate(()=>snapshot().homeLayout.free.items),design.items);
    await page.evaluate(old=>restore(old),originalSave);assert.equal(await page.evaluate(()=>workshop.active()),false);
    assert.deepEqual(errors,[]);console.log('PASS · person menu, frozen clock, floor limits, linked stairs, paper, partitions, paint, mirror, drag, copy, undo, confirmations, travel, bed, seats, meals, guests, beta/formal saves');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
