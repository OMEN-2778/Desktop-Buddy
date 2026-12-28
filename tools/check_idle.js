// Start a static server in desktop/dist after building the desktop release page.
// CHROMIUM=/usr/bin/chromium node tools/check_idle.js http://127.0.0.1:8911/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1100,height:800}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   const AudioBase=window.Audio;
   window.Audio=class extends AudioBase {constructor(...args){super(...args);window.soundSources.push(this);}};
   window.soundSources=[];
  });
  const run=fn=>p.evaluate(fn);
  const click=id=>p.locator('#'+id).click();
  const boot=async()=>{
   await p.goto(process.argv[2]||'http://127.0.0.1:8911/',{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof booted!=='undefined'&&booted);
   await run(()=>{lifeFlags.peoplePending=false;lifeFlags.cards={seen:[],last:sim.t};closeGuide();prefs.guided=true;prefs.autosave=false;speed=3;prefs.scale=25;fit();document.documentElement.classList.add('desktop');});
  };
  await boot();
  await run(()=>{window.playerAudio=()=>soundSources.find(a=>a.src.includes('/BGM/home/spring-day.mp3'));setSettingsOpen(true);});
  await p.locator('#setPop button[title="禁用来电"]').click();
  assert.equal(await run(()=>idleDesk.blocks('calls')&&!idleDesk.blocks('cards')&&!canReceiveCall()),true);
  await run(()=>setSettingsOpen(false));await p.waitForTimeout(500);await p.locator('#moodFace').hover();
  await click('idleHide');
  assert.equal(await run(()=>idleDesk.blocks('cards')&&idleDesk.blocks('choices')&&getComputedStyle(view).visibility==='visible'),true);
  await p.locator('#idleStage').hover();await click('idleExit');
  assert.equal(await run(()=>idleDesk.blocks('calls')&&!idleDesk.blocks('cards')),true);
  await p.locator('#moodFace').hover();
  await click('idleMusic');
  const time=await run(()=>sim.t);
  await p.waitForFunction(()=>+document.querySelector('#idleDeck input').value>0);
  assert.equal(await run(()=>sim.t),time);
  assert.equal(await run(()=>idleStage.offsetHeight),118);
  await run(()=>{window.track=playerAudio();track.currentTime=track.duration-.2;});
  await p.waitForFunction(()=>track.src.includes('spring-night'));
  await click('idleOrder');await click('idleOrder');
  await p.waitForFunction(()=>track.currentTime>0);
  await run(()=>{track.currentTime=track.duration-.2;});
  await p.waitForFunction(()=>track.currentTime<2&&!track.paused);
  assert.equal(await run(()=>track.src.includes('spring-night')),true);
  await click('idlePrev');await click('idleNext');
  await click('idleCover');
  assert.equal(await run(()=>document.querySelectorAll('#idleSheet input:checked').length),38);
  await run(()=>document.querySelectorAll('#idleSheet input').forEach(x=>x.click()));
  assert.equal(await run(()=>track.paused&&prefs.idle.off.length===38),true);
  await run(()=>document.querySelectorAll('#idleSheet input')[16].click());
  await p.waitForFunction(()=>track.src.includes('disco')&&track.currentTime>0);
  await click('idleFold');await click('idleExit');
  await p.waitForFunction(t=>sim.t>t,time);
  await p.locator('#diaryBox').hover();await click('idleInfo');
  assert.equal(await run(()=>idleAbout.open),true);
  await p.keyboard.press('Escape');
  await boot();
  assert.deepEqual(await run(()=>[prefs.idle.off.length,prefs.idle.mode,prefs.idle.calls]),[37,2,true]);
  assert.deepEqual(errors,[]);
  console.log('PASS idle controls, pause/resume, media transitions, playlist, info and persistence');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
