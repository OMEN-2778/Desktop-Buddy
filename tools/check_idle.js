// Run after npm run web. Optionally pass the URL of a server supporting audio range requests.
// CHROMIUM=/usr/bin/chromium node tools/check_idle.js
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1640,height:900}});
  p.setDefaultTimeout(60000);
  const dist=path.join(__dirname,'../desktop/dist');
  if(!process.argv[2])await p.route('**/*',r=>{
   if(r.request().isNavigationRequest())return r.fulfill({path:path.join(dist,'index.html')});
   const url=new URL(r.request().url());
   if(!url.pathname.startsWith('/audio/'))return r.abort();
   const file=path.join(dist,url.pathname),range=r.request().headers().range;
   if(!range)return r.fulfill({path:file});
   const data=fs.readFileSync(file),first=Number(range.match(/bytes=(\d+)/)[1]);
   return r.fulfill({status:206,headers:{'accept-ranges':'bytes','content-range':'bytes '+first+'-'+(data.length-1)+'/'+data.length},
    body:data.subarray(first),contentType:'audio/mpeg'});
  });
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
  assert.equal(await run(()=>idleStage.offsetWidth),342);
  await run(()=>{window.track=playerAudio();track.currentTime=track.duration-.2;});
  await p.waitForFunction(()=>track.src.includes('spring-night'));
  await click('idleOrder');await click('idleOrder');
  await p.waitForFunction(()=>track.currentTime>0);
  await run(()=>{track.currentTime=track.duration-.2;});
  await p.waitForFunction(()=>track.currentTime<2&&!track.paused);
  assert.equal(await run(()=>track.src.includes('spring-night')),true);
  await click('idlePrev');await click('idleNext');
  // Drag the sleeve, then a slider. A drag must never open the playlist.
  const box=()=>p.locator('#idleStage').boundingBox();
  const before=await box();
  await p.mouse.move(before.x+40,before.y+60);
  await p.mouse.down();await p.mouse.move(before.x+92,before.y+90,{steps:5});await p.mouse.up();
  await p.waitForTimeout(600);
  const after=await box();
  assert.ok(Math.abs(after.x-before.x-52)<2&&Math.abs(after.y-before.y-30)<2);
  assert.equal(await run(()=>idleDrawer.inert),true);
  await click('idleSpeaker');await p.waitForTimeout(450);
  assert.ok(await run(()=>idleDrawer.getBoundingClientRect().bottom<=idlePlayer.getBoundingClientRect().top&&!idleMixer.hidden));
  await click('idlePlay');await click('idleSpeaker');
  await click('idleMore');await click('idleMix');
  await p.waitForTimeout(500);
  const rain=await p.locator('#idleMixer input').nth(1).boundingBox();
  await p.mouse.move(rain.x+2,rain.y+3);await p.mouse.down();
  await p.mouse.move(rain.x+rain.width*.68,rain.y+3,{steps:4});await p.mouse.up();
  assert.ok(await run(()=>prefs.idle.levels[0]>50&&track.paused));
  assert.ok(Math.abs((await box()).x-after.x)<1);
  await run(()=>document.querySelectorAll('#idleMixer input').forEach((el,i)=>{
   el.value=20+i*10;el.dispatchEvent(new Event('input'));el.dispatchEvent(new Event('change'));
  }));
  assert.equal(await run(()=>track.volume),.2);
  await click('idleFold');await click('idleFocus');
  await p.locator('#idleMinutes button').first().click();await click('idleGo');
  await click('idleGo');assert.ok(await run(()=>prefs.idle.timer.paused>0));
  await click('idleGo');await click('idleFold');
  await run(()=>{const now=Date.now;Date.now=()=>now()+900050;});
  await p.waitForFunction(()=>prefs.idle.timer.rest&&prefs.idle.records.includes('focus'));
  await click('idleRecords');await p.locator('#idleShelf button').first().click();
  assert.equal(await run(()=>prefs.idle.special[0]),'focus');
  await click('idleFocus');await click('idleReset');await click('idleFold');
  await run(()=>{window.oldPlace=sim.place;sim.place='park';});
  await p.waitForFunction(()=>prefs.idle.records.includes('park'));
  await run(()=>{sim.place=oldPlace;});
  for(const scale of [25,50,75,100]){
   await runScale(scale);
   await p.waitForFunction(w=>idleStage.offsetWidth===w,342*scale/25);
   assert.ok(await run(()=>[idleDeck,idleCover,idlePlay,idleFocus,idleRecords].every(el=>{
    const r=el.getBoundingClientRect(),s=idleStage.getBoundingClientRect();
    return r.left>=s.left&&r.right<=s.right+1&&r.bottom<=s.bottom+1;
   })));
  }
  function runScale(scale){return p.evaluate(async n=>{prefs.scale=n;fit();await new Promise(r=>setTimeout(r,600));},scale);}
  await runScale(25);
  await p.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
  await run(()=>{prefs.fontSize=1.2;});
  await click('idleFocus');
  assert.ok(await run(()=>getComputedStyle(idlePlayer).color==='rgb(52, 52, 52)'&&
   getComputedStyle(idlePlayer).backgroundColor.startsWith('rgba(255, 255, 255,')&&
   getComputedStyle(idlePlayer).backdropFilter.includes('blur(')&&
   idleDrawer.getBoundingClientRect().bottom<idlePlayer.getBoundingClientRect().top&&
   idleTimer.scrollWidth<=idleTimer.clientWidth+1));
  await click('idleFold');
  await p.emulateMedia({colorScheme:'light',reducedMotion:'no-preference'});
  await click('idleCover');
  assert.equal(await run(()=>document.querySelectorAll('#idleSheet input:checked').length),38);
  await run(()=>document.querySelectorAll('#idleSheet input').forEach(x=>x.click()));
  assert.equal(await run(()=>track.paused&&prefs.idle.off.length===38),true);
  await run(()=>document.querySelectorAll('#idleSheet input')[16].click());
  await p.waitForFunction(()=>track.src.includes('disco')&&track.currentTime>0);
  await click('idleFold');await click('idleExit');
  await p.waitForFunction(t=>sim.t>t,time);
  await p.waitForTimeout(650);await p.locator('#diaryBox').hover();await click('idleInfo');
  assert.equal(await run(()=>idleAbout.open),true);
  await p.keyboard.press('Escape');
  await boot();
  assert.deepEqual(await run(()=>[prefs.idle.off.length,prefs.idle.mode,prefs.idle.calls]),[37,2,true]);
  assert.deepEqual(await run(()=>[prefs.idle.levels,prefs.idle.musicLevel,prefs.idle.timer.rounds,prefs.idle.special,prefs.idle.records]),[[30,40,50,60],20,1,["focus"],["focus","park"]]);
  assert.deepEqual(errors,[]);
  console.log('PASS idle controls, media transitions, drag, mixer, timer, collection, four scales, white glass in dark mode, playlist and persistence');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
