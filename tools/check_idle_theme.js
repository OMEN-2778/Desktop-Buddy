// Run against the built desktop game. Exercise the real next/previous buttons.
// Only the animation clock is stepped, so intermediate frames are repeatable.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
 try{
  const p=await browser.newPage({viewport:{width:1640,height:1240}});
  const errors=[];
  p.setDefaultTimeout(90000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(process.argv[2]||'http://127.0.0.1:8922/');
  await p.waitForFunction(()=>typeof booted!=='undefined'&&booted);
  await p.evaluate(()=>{
   lifeFlags.peoplePending=false;closeGuide();prefs.guided=true;prefs.autosave=false;
   document.querySelector('dialog.kin[open]')?.close();
   speed=0;prefs.scale=25;fit();idleMusic.click();idleMore.click();idleFocus.click();idleGo.click();
  });
  await p.waitForTimeout(1150);
  const report=await p.evaluate(()=>{
   const nativeRAF=window.requestAnimationFrame,nativeCancel=window.cancelAnimationFrame,now=performance.now;
   const pending=new Map();let id=0,stamp=now.call(performance);
   window.requestAnimationFrame=fn=>{pending.set(--id,fn);return id;};
   window.cancelAnimationFrame=key=>key<0?pending.delete(key):nativeCancel(key);
   performance.now=()=>stamp;
   function frame(ms){
    stamp+=ms;const tasks=Array.from(pending.values());pending.clear();tasks.forEach(fn=>fn(stamp));
   }
   const sample=()=>({
    accent:idleStage.style.getPropertyValue('--song'),
    digit:idleTimer.querySelector('time canvas').toDataURL(),
    until:prefs.idle.timer.until,
    playing:getComputedStyle(idlePlay).backgroundImage,
    label:idleDeck.querySelector('strong').textContent
   });
   try{
    const a=sample();idleNext.click();const start=sample();
    frame(380);const half=sample();idlePrev.click();const reversed=sample();
    idleNext.click();idleNext.click();idlePrev.click();frame(820);
    const b=sample();idlePrev.click();frame(820);const end=sample();
    return {a,start,half,reversed,b,end};
   }finally{
    window.requestAnimationFrame=nativeRAF;window.cancelAnimationFrame=nativeCancel;
    delete performance.now;
   }
  });
  const {a,start,half,reversed,b,end}=report;
  assert(a.until);
  for(const row of Object.values(report))assert.equal(row.until,a.until);
  for(const k of ['accent','digit','playing']){
   assert.equal(start[k],a[k],k);
   assert.notEqual(half[k],a[k],k);assert.notEqual(half[k],b[k],k);
   assert.equal(reversed[k],half[k],k);assert.equal(end[k],a[k],k);
  }
  assert.equal(b.label,start.label);assert.equal(end.label,a.label);
  await p.emulateMedia({reducedMotion:'reduce'});
  const n=await p.evaluate(()=>{
   const accents=new Set(),covers=new Set();
   const current=()=>idleStage.style.getPropertyValue('--song');
   for(const row of idleSheet.children){
    const color=current();
    row.querySelector('button').click();
    accents.add(current());
    covers.add(idleCover.querySelector('canvas').toDataURL());
    if(accents.size>1&&color===current())throw Error('Adjacent tracks have identical accents');
   }
   return [accents.size,covers.size];
  });
  assert.deepEqual(n,[10,38]);
  assert.deepEqual(errors,[]);
  console.log('PASS 38 covers, 10 themes, interruption/reversal, timed digits, reduced motion, focus deadline');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
