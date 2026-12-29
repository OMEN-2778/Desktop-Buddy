// Run against the desktop preview. No persistent profile or save.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.text().includes('Unknown translation'))errors.push(m.text());});
  await p.goto(process.argv[2]||'http://127.0.0.1:8922/');
  await p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&window.cedarTown?.state.loaded);
  await p.evaluate(()=>{
   lifeFlags.peoplePending=false;closeGuide();prefs.guided=true;prefs.autosave=false;
   prefs.scale=50;speed=0;sim.t=720;
   socialState.nextCall=socialState.nextVisit=1e12;
   cardMoment=rollCard=rollEvents=()=>false;
   Object.assign(springFarm.state,{unlocked:true,phase:'done',welcomed:true});
   for(const k in sim.needs)sim.needs[k]=90;
   sim.place='winter_test';arriveAt(sim.place);fit();
  });
  const names=['pine','deer','ella','tom','noa','ing','lin','bo','leif','jo','sia','kai'];
  const visit=id=>p.evaluate(id=>{
   const c=cedarTown;
   c.visit(id);for(let i=0;i<12&&c.state.target;i++)c.tick(9,.01);
   return {text:document.querySelector('.story-bubble')?.ariaLabel,
    actions:[...document.querySelectorAll('.story-choices:not([hidden]) button')].map(b=>b.textContent)};
  },id);
  const close=()=>p.keyboard.press('Escape');
  const choose=i=>p.locator('.story-choices:not([hidden]) button').nth(i).click();
  for(const lang of ['zh-CN','en']){
   await p.evaluate(lang=>buddyI18n.apply(lang),lang);
   for(const id of names){
    const {text,actions}=await visit(id);
    assert.equal(actions.length,3,id);
    assert(text&&text.length);
    assert.equal(actions[1],lang==='en'?'Let’s chat':'聊一会儿');
    if(lang==='en')assert.doesNotMatch(text+actions.join(''),/\p{Script=Han}|cedarPeople\./u);
    await close();
   }
  }
  for(const id of ['ella','tom','noa','leif']){
   await visit(id);await choose(1);
   assert.equal(await p.evaluate(id=>lifeFlags.cedar.chats[id],id),1);
   await close();
  }
  await visit('tom');await choose(0);await close();
  const coins=await p.evaluate(()=>{springFarm.X.addItem('cedar_23',1);buddyI18n.apply('zh-CN');return springFarm.X.F.coins;});
  assert.equal((await visit('tom')).actions[0],'交付 小木鹿 × 1');
  await choose(0);await close();
  const result=await p.evaluate(()=>[lifeFlags.cedar.quests.tom.done,lifeFlags.cedar.decor.yule_chair,springFarm.X.F.coins]);
  assert.deepEqual(result,[true,true,coins+6]);
  assert.equal((await visit('tom')).actions[0],'再聊一句');
  await close();
  assert.deepEqual(errors,[]);
  console.log('PASS 12 bilingual quest NPCs, 4 personal conversations, switched language during quest, single reward');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
