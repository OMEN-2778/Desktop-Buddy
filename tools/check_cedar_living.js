// Actual preview build, including the seasonal collection in the home workshop.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1450,height:1024},reducedMotion:'no-preference'});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  const ev=(fn,...args)=>p.evaluate(fn,...args);
  const ready=()=>p.waitForFunction(()=>window.cedarTown?.state.loaded&&booted);
  await p.goto(process.argv[2]||'http://127.0.0.1:8799/map-test/');await ready();
  await ev(()=>{
   closeGuide();lifeFlags.peoplePending=false;prefs.guided=true;prefs.autosave=false;speed=0;
   sim.mode='idle';prefs.scale=50;fit();cardMoment=rollCard=rollEvents=()=>false;
   socialState.nextCall=socialState.nextVisit=1e12;
   for(const k in sim.needs)sim.needs[k]=90;
   homeLayout.open();
  });
  const dialog=p.locator('dialog.workshop');
  const click=label=>dialog.getByRole('button',{name:label,exact:true}).first().click({timeout:4000});
  assert(await dialog.isVisible());assert.equal(await dialog.locator('nav button').filter({hasText:'圣诞'}).count(),0);
  await click('取消');await click('放弃修改');
  await ev(()=>{
   Object.assign(springFarm.state,{coins:100,unlocked:true});
   sim.place='winter_test';sim.t=44*1440+720;seasonHouse.explore();cedarTown.reset();fit();
  });
  const go=id=>ev(id=>{
   closeSocialSheet();const c=cedarTown;c.visit(id);
   for(let i=0;i<20&&c.state.target;i++)c.tick(8,.02);
   return [c.state.x,c.state.y];
  },id);
  const [x,y]=await go('beacon');
  assert(x<-432&&y>=169);
  assert(await ev(()=>springFarm.X.F.inv.cedar_18===1));
  const quay=await go('quay');
  assert(Math.hypot(quay[0]+412,quay[1]-271)<5);
  assert.match(await p.locator('#socialSheetTitle').textContent(),/海钓达人/);
  await ev(async()=>{closeSocialSheet();await store.save(snapshot());});
  await p.reload();await ready();
  assert.deepEqual(await ev(()=>[cedarTown.state.x,cedarTown.state.y]),quay);
  await ev(()=>{speed=0;prefs.guided=true;closeGuide();socialState.nextCall=socialState.nextVisit=1e12;cardMoment=rollCard=rollEvents=()=>false;});
  console.log('PASS west paths, pier, fishing and negative-coordinate reload');
  const readings=await ev(()=>{
   const c=cedarTown,s=c.state,shots=[];
   Object.assign(s,{x:555,y:150});
   for(const day of [49,50,51]){
    sim.t=day*1440+720;c.tick(.02,.02);shots.push(s.sleigh?.day??null);
    if(day!==50)continue;
    s.sleigh.wait=.2;c.tick(0,1);shots.push(s.sleigh.wait);
    c.tick(.1,.3);shots.push(s.sleigh.flight);
    c.tick(.1,5);shots.push(s.sleigh.flight);
    c.tick(.1,6);shots.push(s.sleigh.flight==null&&s.sleigh.wait>=115);
   }
   for(const kind of ['snow','heavy','blizzard']){
    c.setWeather(kind);c.tick(0);shots.push(c.forecast());
   }
   sim.t=16*1440+720;shots.push(c.forecast());
   sim.t=44*1440+720;c.setWeather('clear');
   return shots;
  });
  assert.deepEqual(readings,[null,50,.2,0,5,true,null,'snow','heavy','blizzard','clear']);
  const changed=await ev(()=>{
   const c=cedarTown,s=c.state,g=c.canvas.getContext('2d');
   Object.assign(s,{x:251,y:155,time:0});c.tick(0);
   const snap=()=>g.getImageData(177,94,48,42).data;
   const a=snap();s.time=3.7;c.tick(0);const b=snap();
   return a.filter((v,i)=>v!==b[i]).length;
  });
  assert(changed>20);
  console.log('PASS local snowfall, moving scenery, Christmas schedule, pause and cooldown');
  const depth=await ev(()=>{
   const c=cedarTown,s=c.state,g=c.canvas.getContext('2d'),draw=g.drawImage;
   const {x,y}=s,t=sim.t;
   let bands=[],inBounds=true;
   g.drawImage=function(img,...a){
    if(img.width===1800&&img.height<=128){
     const [u,v,w,h]=a;
     bands.push([u,v]);
     if(u<0||v<0||u+w>img.width||v+h>img.height)inBounds=false;
    }
    return draw.call(this,img,...a);
   };
   const shot=(x,y)=>{
    bands=[];Object.assign(s,{x,y});c.tick(0);
    return bands;
   };
   // Sample the brass rings at the inn chimney and clock cornice in world space.
   const hooks=()=>[[499,47],[546,45]].map(([x,y])=>
    Array.from(g.getImageData(x-1-s.camX,y-s.camY,1,1).data));
   try{
    sim.t=49*1440+720;
    const a=shot(500,147),before=hooks(),b=shot(600,167),after=hooks();
    for(const day of [16,49]){
     sim.t=day*1440+720;
     for(const x of [-464,1240])for(const y of [144,203,258,259,360])shot(x,y);
    }
    return {delta:b.map(([u,v],i)=>[u-a[i][0],v-a[i][1]]),before,after,inBounds};
   }finally{g.drawImage=draw;sim.t=t;Object.assign(s,{x,y});c.tick(0);}
  });
  assert.deepEqual(depth.delta,[[10,15],[22,16],[42,17],[64,18],[80,19],[100,20]]);
  // Snowfall tints the brass a little differently as the screen scrolls.
  for(const [r,g,b,a] of [...depth.before,...depth.after]){
   assert(r>235&&g>170&&g<215&&b<125&&a===255,'missing gold hook');
  }
  assert(depth.inBounds);
  console.log('PASS six depth planes, summer/winter camera limits and world-anchored lights');
  const found=await ev(()=>{
   const c=cedarTown,keys=[];
   for(const [x,y] of [[-443,191],[994,319],[1101,338]]){
    c.pick(x,y-3);for(let i=0;i<20&&c.state.target;i++)c.tick(8,.01);
    keys.push(Object.keys(lifeFlags.cedar.decor||{}).length);
   }
   return keys;
  });
  assert.deepEqual(found,[1,2,3]);
  assert(await p.locator('.cedar-award').isVisible());
  await go('market');await p.locator('.cedar-sheet button').filter({hasText:'圣诞家饰'}).click();
  assert.equal(await p.locator('[data-design]').count(),22);
  const buy=k=>p.locator('[data-design="'+k+'"]').click({timeout:4000});
  const balance=await ev(()=>springFarm.X.F.coins);
  await buy('fir');
  assert(await p.locator('[data-design="fir"]').isDisabled());
  assert.equal(await ev(()=>springFarm.X.F.coins),balance-8);
  await buy('pine');
  await ev(()=>{
   closeSocialSheet();lifeFlags.cedar.quests.ella={done:true,log:[]};cedarTown.restore();cedarTown.restore();
  });
  assert.deepEqual(await ev(()=>Object.keys(lifeFlags.cedar.decor).sort()),['bells','fir','globe','pine','print','table'].map(k=>'yule_'+k));
  await go('inn');await p.waitForFunction(()=>cedarTown.state.inside&&!wiping);
  assert.equal(await ev(()=>cedarTown.state.y),187);
  await ev(()=>{speed=4;cedarTown.leave();});
  await p.waitForFunction(()=>sim.place==='home'&&!wiping);
  await ev(()=>{speed=0;sim.mode="idle";remoteSocial=null;homeLayout.open();});
  await click('圣诞');
  assert.equal(await dialog.locator('[data-kind]').count(),4);
  const at=async(x,y)=>{
   const c=dialog.locator('.ws-stage canvas'),r=await c.boundingBox();
   await p.mouse.click(r.x+x*r.width/342,r.y+y*r.height/174);
  };
  await click('加一层');await click('楼梯');await at(214,84);
  await click('圣诞');await click('星顶圣诞树');await click('原色');await at(85,35);
  await click('墙纸');await click('冷杉林');await at(85,25);
  await click('完工');await dialog.locator('.ws-confirm .ws-yes').click({timeout:5000});
  const check=()=>ev(()=>{
   const plan=homeLayout.saved.free;
   return [plan.items.some(i=>i.kind==='yule_fir'),plan.paper[2].some(p=>p.endsWith('|yule_pine')),Object.keys(lifeFlags.cedar.decor).length];
  });
  assert.deepEqual(await check(),[true,true,6]);
  await ev(async()=>{await store.save(snapshot());});await p.reload();await ready();
  assert.deepEqual(await check(),[true,true,6]);
  assert.deepEqual(errors,[]);
  console.log('PASS 22 designs, 3 hidden ornaments, purchases, prior quest, workshop placement, wallpaper, saved reload');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
