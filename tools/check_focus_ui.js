// CHROMIUM_PATH=/usr/bin/chromium node tools/check_focus_ui.js http://127.0.0.1:8922/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1640,height:1260},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const run=(fn,arg)=>p.evaluate(fn,arg),click=id=>p.locator('#'+id).click();
  await p.goto(process.argv[2]||'http://127.0.0.1:8922/');
  await p.waitForFunction(()=>typeof booted!=='undefined'&&booted);
  await run(()=>{
   lifeFlags.peoplePending=false;closeGuide();prefs.guided=true;prefs.autosave=false;
   prefs.scale=25;fit();
   window.testClock=Date.now();Date.now=()=>testClock;
   idleMusic.click();idleMore.click();idleFocus.click();
  });
  const set=async(m,s)=>{
   await p.locator('#idleSetMinutes').fill(m);
   await p.locator('#idleSetSeconds').fill(s);
  };
  const time=()=>run(()=>idleTimer.querySelector('time').textContent);
  await click('idleAdjust');await set('00','00');
  assert(await p.locator('#idleApply').isDisabled());
  await set('00','60');await p.keyboard.press('Enter');
  assert(await p.locator('#idleEdit').isVisible());
  await set('01','59');await p.keyboard.press('ArrowUp');
  assert.deepEqual(await run(()=>[idleSetMinutes.value,idleSetSeconds.value]),['02','00']);
  await p.keyboard.press('Enter');assert.equal(await time(),'02:00');
  await click('idleGo');await click('idleAdjust');await set('44','10');await p.keyboard.press('Escape');
  assert.equal(await run(()=>prefs.idle.timer.until-testClock),120000);
  await click('idleAdjust');await set('10','09');await click('idleApply');
  assert.equal(await run(()=>prefs.idle.timer.until-testClock),609000);
  await click('idleGo');
  assert.equal(await run(()=>prefs.idle.timer.paused),609000);
  await p.locator('#idleMinutes button').first().click();await click('idleCancel');
  assert.equal(await time(),'10:09');
  await click('idleAdjust');await set('00','05');await click('idleApply');
  assert.equal(await run(()=>prefs.idle.timer.paused),5000);
  await click('idleGo');await click('idleAdjust');await set('55','55');
  await run(()=>{testClock+=5010;});
  await p.waitForFunction(()=>prefs.idle.timer.rest&&idleEdit.hidden);
  assert.equal(await time(),'05:00');
  await click('idleAdjust');await set('07','42');await click('idleApply');
  assert(await run(()=>prefs.idle.timer.rest&&prefs.idle.timer.until-testClock===462000));
  await click('idleGo');
  for(const lang of ['en','zh-CN'])for(const scale of [25,50,75,100]){
   await run(([lang,scale])=>{buddyI18n.apply(lang);prefs.fontSize=1.2;prefs.scale=scale;fit();},[lang,scale]);
   await p.waitForFunction(w=>idleStage.offsetWidth===w,342*scale/25);
   for(const editing of [false,true]){
    if(editing)await click('idleAdjust');
    const overflow=await run(()=>{
     const box=idleTimer.getBoundingClientRect();
     return [...idleTimer.querySelectorAll('button,input,canvas,strong,.focus-fields')].filter(e=>{
      if(!e.offsetWidth||!e.offsetHeight)return false;
      const r=e.getBoundingClientRect();
      return e.scrollWidth-e.clientWidth>1||e.scrollHeight-e.clientHeight>1||
       r.left<box.left-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1;
     }).map(e=>[e.id||e.tagName,e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]);
    });
    assert.deepEqual(overflow,[],JSON.stringify({lang,scale,editing,overflow}));
    if(editing)await click('idleCancel');
   }
  }
  await click('idleReset');assert.equal(await time(),'02:00');
  assert.deepEqual(errors,[]);
  console.log('PASS focus input, keyboard, running, paused, break, stale edit, two languages × four scales');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
