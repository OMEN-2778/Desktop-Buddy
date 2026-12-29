// Usage: node tools/check_cedar.js http://127.0.0.1:8799/map-test/
// Run against the normal, minified season game build, with a blank localStorage.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:Number(process.env.CEDAR_DPR||1),reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  page.on('console',m=>{if(m.type()==='error'&&m.text().includes('<path>'))errors.push(m.text());});
  const ev=(fn,...args)=>page.evaluate(fn,...args);
  const wait=fn=>page.waitForFunction(fn,null,{timeout:30000});
  const ready=()=>wait(()=>typeof booted!=='undefined'&&booted&&window.cedarTown?.state.loaded);
  await page.goto(process.argv[2]||'http://127.0.0.1:8799/map-test/');
  await ready();
  await ev(async()=>{
   await airportTravel.ready;
   lifeFlags.peoplePending=false;closeGuide();prefs.guided=true;prefs.autosave=false;
   prefs.scale=50;fit();speed=4;sim.t=720;
   socialState.nextCall=socialState.nextVisit=1e12;
   cardMoment=rollCard=rollEvents=()=>false;
   Object.assign(springFarm.state,{unlocked:true,phase:'done',welcomed:true});
   for(const k in sim.needs)sim.needs[k]=90;
   airportTravel.enter();
  });
  await wait(()=>sim.place==='airport_test'&&!wiping);
  assert.deepEqual(await ev(()=>{
   const r=view.getBoundingClientRect();
   return [75,190,289].map(x=>{
    view.dispatchEvent(new PointerEvent('pointermove',{clientX:r.left+r.width*x/342,clientY:r.top+r.height*35/118}));
    const zh=view.title;buddyI18n.apply('en');const en=view.title;buddyI18n.apply('zh-CN');
    return [zh,en,view.title===zh];
   });
  }),[['选择航班','Flights',true],['第二航站牌 · 航天中心','Board 2 · Space Center',true],['登机口','Gates',true]]);
  // Use the actual board. The PC build hides the browser test panel.
  await page.locator('#view').evaluate(view=>{
   const r=view.getBoundingClientRect();
   view.dispatchEvent(new MouseEvent('click',{clientX:r.left+r.width*75/342,clientY:r.top+r.height*35/118,bubbles:true}));
  });
  await page.getByRole('menuitem',{name:'雪松镇'}).click();
  await wait(()=>sim.place==='winter_test'&&!wiping);
  await ev(()=>{speed=0;});
  const close=()=>ev(()=>closeSocialSheet());
  const press=async txt=>page.locator('.cedar-sheet .social-sheet-content button:visible,.story-choices button:visible,.pk-item:visible').filter({hasText:txt}).first().click({timeout:4000});
  const ring=id=>ev(id=>{openRing('away');ringPick('cedar:'+id);},id);
  await ring('tasks');
  assert.equal(await page.locator('[data-group="cedar-offer"] .qb-card').count(),12);
  await ev(()=>questBoard.close());
  // A language switch must preserve the open sign, its illustrations and navigation.
  const signs=async(count,example)=>{
   const result=await ev(()=>{
    const zh=socialSheet.textContent,buttons=[...socialSheet.querySelectorAll('.fu-btn')];
    buddyI18n.apply('en');const en=socialSheet.textContent;
    buddyI18n.apply('zh-CN');
    return {en,count:buttons.length,restored:socialSheet.textContent===zh&&buttons.every(b=>b.isConnected)};
   });
   assert.equal(result.count,count);assert(result.restored);
   assert(result.en.includes(example));assert.doesNotMatch(result.en,/\p{Script=Han}|signsTravel\./u);
  };
  await ring('map');
  const note=page.locator('.cedar-sheet .social-sheet-content > p');
  const destinations=page.locator('.cedar-sheet .cedar-grid .fu-btn');
  assert.equal(await note.count(),0);
  await signs(23,'North Slope');
  for(const [lang,names] of [
   ['en',['Clock Tower','Old Pier','Lake Cabin','North Slope Ski Area','Pinecone Market','Cedar Woods']],
   ['zh-CN',['钟楼','老栈桥','湖边小屋','北坡滑雪场','松果集市','雪松林']]
  ]){
   await ev(lang=>buddyI18n.apply(lang),lang);
   const places=await destinations.allTextContents();
   for(const name of names)assert(places.includes(name),name);
   assert.equal(await note.count(),0);
  }
  await press('北坡');
  const walk=()=>ev(()=>{const c=cedarTown;for(let i=0;i<10&&c.state.target;i++)c.tick(9,.01);});
  await walk();
  assert(await page.locator('.cedar-game').isVisible());
  for(const size of [25,50,75,100]){
   const bounds=await ev(async size=>{
    closeSocialSheet();prefs.scale=size;fit();cedarTown.visit('ski');cedarTown.tick(5,.1);
    await new Promise(requestAnimationFrame);
    const content=socialSheet.querySelector('.cedar-round'),start=content.querySelector('button');
    return [start.getBoundingClientRect().bottom-content.getBoundingClientRect().bottom,content.scrollWidth-content.clientWidth];
   },size);
   console.log('ski controls',size,bounds);
   assert(bounds[0]<=1&&bounds[1]<3);
  }
  await close();await ev(()=>{prefs.scale=50;fit();});
  const go=async id=>{await close();await ev(id=>cedarTown.visit(id),id);await walk();};
  await ring('map');await destinations.filter({hasText:/^钟楼$/}).click();await walk();
  assert.equal(await page.locator('.cedar-sheet h3').textContent(),'节日日历');
  await signs(10,'Crescent Lake Lantern Festival');
  assert.equal(await page.locator('.cedar-event-copy').count(),20);
  assert.equal(await note.count(),0);
  await go('fair');assert.equal(await note.count(),0);
  await signs(4,'Clock Tower Plaza');
  await close();
  const save=()=>ev(()=>JSON.parse(JSON.stringify(snapshot())));
  await go('wood');await go('wood');assert.equal(await ev(()=>springFarm.X.F.inv.cedar_0),2);
  await ev(()=>{springFarm.state.unlocked=false;});
  await ring('storage');
  assert(await page.locator('.fu-cell[title="松果"]').isVisible());
  assert.equal(await page.locator('.fu-nav button').count(),1);
  assert.equal(await ev(()=>new Set(Object.keys(FARM_UI_ART.icons).filter(k=>k.startsWith('cedar_')).map(k=>FARM_UI_ART.icons[k])).size),42);
  assert.deepEqual(await ev(()=>[20,21].map(i=>springFarm.X.ITEMS['cedar_'+i].line)),
   ['雪松镇 · 极速滑雪','雪松镇 · 滑冰摘星']);
  await close();await ev(()=>{springFarm.state.unlocked=true;openRing('away');});
  const tablet=page.getByRole('menuitem',{name:'丢丢平板电脑'});
  assert.equal(await tablet.count(),1);
  await tablet.click();assert(await page.locator('.fu-cell[title="松果"]').isVisible());
  assert.equal(await page.locator('.fu-nav button').count(),4);
  await close();await ring('tasks');
  await page.locator('[data-group="cedar-offer"] .qb-card').first().click();
  await walk();await press('换个地方');await wait(()=>storySpeechOpen());await page.keyboard.press('Escape');
  await go('pine');await press('交付');await wait(()=>storySpeechOpen());await page.keyboard.press('Escape');
  assert.equal((await save()).flags.cedar.quests.pine.done,true);
  assert.equal((await save()).flags.cedar.decor.yule_stocking,true);
  await go('rock');await go('work');await press('蓝晶吊坠');
  const balance=await ev(()=>springFarm.X.F.coins);await go('market');await press('蓝晶吊坠');
  assert.equal(await ev(()=>springFarm.X.F.coins),balance+8);
  await close();await go('post');await press('风景邮票');
  assert.equal(await ev(()=>springFarm.X.F.inv.cedar_18),1);
  await ev(()=>{springFarm.X.addItem('cedar_18',6);});
  await go('market');await press('风景邮票');await press('打开仓库');
  await page.locator('.fu-cell[title="风景邮票"]').click();await page.getByRole('button',{name:'卖 4 份'}).click();
  assert.equal(await ev(()=>springFarm.X.F.inv.cedar_18),2);
  await go('market');assert(await page.locator('.cedar-grid button').filter({hasText:'风景邮票'}).isDisabled());
  await close();console.log('PASS flight, map, daily limit, commission, workshop, sale');
  for(const [day,key] of [[2,'spring'],[16,'summer'],[30,'autumn'],[44,'winter']]){
   const music=await ev(day=>{sim.t=day*1440+720;cedarTown.tick(0);return gameAudio.chooseMusic();},day);
   assert.equal(music,'BGM/cedar/'+key+'.mp3');
   const res=await page.request.get(new URL('audio/'+music,page.url()).href);
   assert.equal(res.status(),200);
  }
  for(const day of [48,49,50,51]){
   await close();
   await ev(day=>{sim.t=day*1440+720;cedarTown.tick(0);},day);
   assert.equal(await ev(()=>festToday()?.name||''),({49:'平安夜市集',50:'圣诞节市集'})[day]||'');
   if(day===49){
    await ring('map');assert.match(await note.textContent(),/平安夜市集.*包好/);
    await signs(23,'Christmas Eve Market');await close();
    await ev(()=>fbTick());await page.locator('#festBanner [aria-label="去市集"]').click();
    await walk();
   }
   else await go('fair');
   const festive=day===49||day===50;
   assert.equal(await page.getByText('帮忙包礼物',{exact:true}).isVisible(),festive);
   if(festive){
    await press('拆树下');await go('tree');
    assert(await page.getByText('拆树下的礼物').isDisabled());
    await press('帮忙包礼物');await press('开始');
    if(day===49){
     // Observe the three gift patterns, then replay them through keyboard controls.
     await ev(()=>new Promise((resolve,reject)=>{
      const cn=socialSheet.querySelector('canvas'),g=cn.getContext('2d'),deadline=performance.now()+25000;
      let sequence=[],previous=-1;
      function sample(){
       if(performance.now()>deadline)return reject(Error('gift timeout'));
       if(!cn.isConnected||!cn.classList.contains("cedar-game"))return resolve();
       const text=socialSheet.querySelector('strong').textContent;
       if(text.includes('轮到你了')&&sequence.length){
        for(const k of sequence)window.dispatchEvent(new KeyboardEvent('keydown',{key:String(k+1)}));
        sequence=[];previous=-1;
       }else if(text.includes('记住顺序')){
        const id=[62,140,218].findIndex(x=>g.getImageData(x,48,1,1).data.slice(0,3).join() === '255,179,71');
        if(id!==previous&&id>=0)sequence.push(id);
        previous=id;
       }
       requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
     }));
     assert.equal(await ev(()=>lifeFlags.cedar.best.gift),3);
     assert.equal(await ev(()=>lifeFlags.cedar.events['平安夜市集']),49);
    }
    await close();
   }
  }
  assert.equal(await ev(()=>springFarm.X.F.inv.cedar_28),3);
  console.log('PASS four scores, two market days, no double claims');
  // The longest English event must leave room for every action at 25%.
  await ev(()=>{sim.t=54*1440+720;cedarTown.tick(0);prefs.scale=25;fit();buddyI18n.apply('en');fbTick();});
  await wait(()=>fbEl.querySelector('.fb-name').textContent==='Crescent Lake Lantern Festival');
  await page.waitForTimeout(800);
  assert(await ev(()=>{
   const title=fbEl.querySelector('.fb-name'),r=fbEl.getBoundingClientRect();
   return title.scrollWidth<=title.clientWidth+1 && !/\p{Script=Han}/u.test(fbEl.textContent) &&
    [...fbEl.querySelectorAll('.fb-act')].every(b=>b.getBoundingClientRect().right<=r.right);
  }));
  await ev(()=>{prefs.scale=50;fit();buddyI18n.apply('zh-CN');});
  // Simulate the claim record from before the sign was renamed. The
  // calendar and the grant path must agree, even if the action is replayed.
  await ev(()=>{sim.t=10*1440+720;cedarTown.tick(0);lifeFlags.cedar.events['驯鹿散步日']=10;});
  await ring('map');assert.equal(await note.textContent(),'驯鹿日 · 已领取');
  const badges=await ev(()=>springFarm.X.F.inv.cedar_33||0);
  await go('sled');assert.equal(await ev(()=>springFarm.X.F.inv.cedar_33||0),badges);
  await ev(()=>{sim.t=51*1440+720;cedarTown.tick(0);});
  await go('fish');await press('开始');
  const game=page.locator('.cedar-game');
  // The fishing cooldown advances in rendered game time (dt capped at
  // 50ms), so three wall-clock clicks can lose a turn on a busy machine.
  for(let i=1;i<=3;i++){
   for(let attempt=0;attempt<10;attempt++){
    await game.click();
    await page.waitForTimeout(220);
    if(await ev(n=>!document.querySelector('.cedar-game')||
     document.querySelector('.cedar-note')?.textContent.includes('收线 '+n+' / 3'),i))break;
    if(attempt===9)throw Error('Reel input was never accepted for turn '+i);
   }
  }
  await wait(()=>!!lifeFlags.cedar.count.fish||socialSheet.innerText.includes('钓到鱼'));
  await close();
  await ev(()=>{sim.t=720;});
  for(const id of ['ski','ice']){
   await go(id);await press('开始');
   if(id==='ski'){
    await page.keyboard.press('ArrowUp');
    await page.waitForTimeout(220);
    // The active strip is brighter and occupies the upper lane now.
    assert(await ev(()=>{
     const g=socialSheet.querySelector('canvas').getContext('2d');
     const sum=y=>g.getImageData(16,y,14,12).data.reduce((a,b,i)=>a+(i%4===0?b:0),0);
     return sum(43)>sum(69);
    }));
    await page.keyboard.press('ArrowDown');
   }
   // Read the rendered flag / star from the same game canvas the player sees.
   await ev(id=>new Promise((resolve,reject)=>{
    const c=socialSheet.querySelector('canvas'),g=c.getContext('2d');
    const deadline=performance.now()+45000;let last=-1;
    function frame(){
     if(!c.isConnected||!c.classList.contains("cedar-game")||socialSheet.hidden)return resolve();
     if(performance.now()>deadline)return reject(Error('round did not end'));
     const a=g.getImageData(0,0,280,124).data;
     for(let y=id==='ski'?37:12;y<117;y++){
      for(let x=id==='ski'?74:16;x<(id==='ski'?109:265);x++){
       const i=(y*280+x)*4;
       if(a[i]===255&&a[i+1]===179&&a[i+2]===71){
        const r=c.getBoundingClientRect();
        if(last!==x)c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:1,clientX:r.left+(x+2)*r.width/280,clientY:r.top+y*r.height/124}));
        last=x;return requestAnimationFrame(frame);
       }
      }
     }
     requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
   }),id);
   console.log('score',id,await ev(id=>lifeFlags.cedar.best[id],id));
   assert(await ev(id=>lifeFlags.cedar.best[id]>=(id==='ski'?10:3),id));
  }
  await go('inn');await wait(()=>cedarTown.state.inside&&!wiping);
  for(const [id,act] of [['bath','bath'],['toilet','toilet'],['sofa','read'],['bed','sleep'],['stove','cook']]){
   assert.equal(await ev(id=>{cedarTown.use(id,'auto');cedarTown.tick(20,.1);return sim.act;},id),act);
  }
  assert.equal(await ev(()=>{finishAct();cedarTown.tick(20,.1);return sim.act;}),'eat');
  for(const [k,act] of Object.entries({hunger:'cook',bladder:'toilet',energy:'sleep',fun:'read',hygiene:'bath'})){
   const chosen=await ev(k=>{
    sim.meal=null;seasonHouse.explore();for(const k in sim.needs)sim.needs[k]=90;
    sim.needs[k]=18;cedarTown.tick(.1,.1);cedarTown.tick(20,.1);return [sim.place,sim.act];
   },k);
   assert.deepEqual(chosen,['winter_test',act]);
  }
  assert(await ev(()=>{
   seasonHouse.explore();for(const k in sim.needs)sim.needs[k]=90;sim.needs.social=15;
   cedarTown.tick(.1,.1);cedarTown.tick(20,.1);
   return sim.needs.social>15&&sim.place==='winter_test'&&cedarTown.state.inside;
  }));
  const before=await ev(async()=>{
   for(const k in sim.needs)sim.needs[k]=90;
   seasonHouse.explore();Object.assign(springFarm.state,{unlocked:true,phase:'none',welcomed:false});
   await store.save(snapshot());return [lifeFlags.cedar,springFarm.X.F.coins,springFarm.X.F.inv];
  });
  await page.reload();await ready();
  assert.deepEqual(await ev(()=>[lifeFlags.cedar,springFarm.X.F.coins,springFarm.X.F.inv]),before);
  assert.notEqual(await ev(()=>springFarm.X.F.phase),'done','selling before the first farm visit must preserve the welcome');
  assert(await ev(()=>cedarTown.state.inside&&sim.place==='winter_test'));
  await ev(()=>{speed=3;closeGuide();cedarTown.leave();});
  await wait(()=>sim.place==='home'&&!wiping);
  assert.deepEqual(errors,[]);
  console.log('PASS minigames, needs, cook → eat, saved progress, return home');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
