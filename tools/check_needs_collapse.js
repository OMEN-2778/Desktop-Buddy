const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:1600,height:1200},reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(process.argv[2]||'http://127.0.0.1:8786/');
  await p.waitForFunction(()=>typeof booted!=='undefined'&&booted);
  await p.waitForTimeout(1400);
  await p.evaluate(()=>{
   lifeFlags.peoplePending=false;document.querySelector('dialog.kin[open]')?.close();
   prefs.guided=true;closeGuide();closePicker();speed=0;sim.t=720;sim.mode='idle';
   sim.act=null;sim.windup=null;sim.talk=null;sim.idleUntil=Infinity;sim.graceUntil=0;
   socialState.nextCall=socialState.nextVisit=1e9;cardMoment=rollCard=rollEvents=()=>false;
   for(const k in sim.needs)sim.needs[k]=95;
  });
  const track=p.locator('#needs'),pane=p.locator('#needsPanel');
  await track.hover();
  assert.equal(await track.getAttribute('aria-expanded'),'true');
  await p.mouse.move(0,0);
  assert.equal(await track.getAttribute('aria-expanded'),'false');
  await track.focus();
  await p.keyboard.press('Escape');
  await p.keyboard.press('Enter');
  assert.equal(await pane.getAttribute('aria-hidden'),'false');
  await p.keyboard.press('Escape');
  assert.equal(await pane.getAttribute('aria-hidden'),'true');
  const dir=process.argv[3]||'/workspace/artifacts/needs-single-row';
  fs.mkdirSync(dir,{recursive:true});
  for(const lang of ['zh-CN','en']){
   await p.evaluate(lang=>buddyI18n.apply(lang),lang);
   for(const scale of [25,50,75,100]){
    await p.evaluate(v=>{setScale(v);setNeedsOpen(true);},scale);
    await p.waitForTimeout(140);
    const r=await pane.evaluate(el=>{
     const bars=[...el.querySelectorAll('.need-well')],style=getComputedStyle(el);
     const labels=[...el.querySelectorAll('.need-label')].map(e=>({
      font:parseFloat(getComputedStyle(e).fontSize),fits:e.scrollWidth<=e.clientWidth+1
     }));
     return {ys:bars.map(e=>e.getBoundingClientRect().top),widths:bars.map(e=>e.getBoundingClientRect().width),
      clip:getComputedStyle(el.querySelector('.need .fill')).clipPath,labels,outline:style.clipPath,
      blur:style.backdropFilter,ink:style.backgroundColor,border:getComputedStyle(el,'::before').borderImageSource!=='none'};
    });
    assert.equal(r.labels.length,6);
    assert.equal(r.widths.length,6);
    assert.ok(Math.max(...r.ys)-Math.min(...r.ys)<1,'Six bars are not on one row');
    assert.ok(r.widths.every(w=>Math.abs(w-14)<1),'Bars are not thin');
    assert.ok(r.clip.startsWith('polygon(')&&r.outline.startsWith('polygon(')&&r.border);
    assert.ok(r.labels.every(e=>e.font>=12&&e.fits),lang+' '+scale+': '+JSON.stringify(r.labels));
    assert.match(r.blur,/blur\(/);
    assert.match(r.ink,/^rgba\(255, 255, 255, 0\.[0-8]/);
    await pane.screenshot({path:dir+'/'+(lang==='en'?'en-':'')+scale+'.png'});
    await p.evaluate(()=>setNeedsOpen(false));
   }
  }
  const cdp=await p.context().newCDPSession(p);
  await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-transparency',value:'reduce'}]});
  assert.match(await pane.evaluate(el=>getComputedStyle(el).backgroundColor),/^rgba\(255, 255, 255, 0\.9/);
  await cdp.send('Emulation.setEmulatedMedia',{features:[]});
  await p.evaluate(()=>buddyI18n.apply('zh-CN'));
await p.emulateMedia({reducedMotion:'no-preference'});await p.evaluate(()=>{setScale(25);setNeedsOpen(false);});await p.waitForTimeout(650);
const bounce=await p.evaluate(async()=>{const bars=[...document.querySelectorAll('.need-well')],max=bars.map(()=>0);setNeedsOpen(true);const start=performance.now();while(performance.now()-start<1300){bars.forEach((e,i)=>{const t=getComputedStyle(e).transform;max[i]=Math.max(max[i],t==='none'?1:new DOMMatrix(t).m22);});await new Promise(requestAnimationFrame);}return max;});assert.ok(bounce.every(v=>v>1.15),'Rebound is too subtle: '+bounce);
await p.evaluate(()=>{setNeedsOpen(false);const ok=(value,message)=>{if(!value)throw Error(message);},reset=()=>{sim.mode='idle';sim.act=null;sim.down=null;sim.graceUntil=0;moods.clear();for(const k in sim.needs)sim.needs[k]=50;};
 for(const emo of ['happy','playful','energized','inspired','confident','flirty','focused']){reset();ML.__positive_test={name:'测试正面心情',emo,pts:100,min:30};addMood('__positive_test',{diary:false,words:false});checkCollapse();ok(sim.mode!=='down','Positive emotion causes collapse: '+emo);}
 reset();ML.__positive_test={name:'开心',emo:'playful',pts:20,min:30};ML.__tummy_test={name:'肚子疼',emo:'uncomfortable',pts:3,min:30};addMood('__positive_test',{diary:false,words:false});addMood('__tummy_test',{diary:false,words:false});checkCollapse();ok(sim.mode!=='down','Stomach discomfort plus playful became laugh-collapse');collapse('playful');ok(sim.mode!=='down','Direct positive collapse is still accepted');
 for(const emo of EXTREME){reset();ML.__negative_test={name:'测试极端负面情绪',emo,pts:8,min:30};addMood('__negative_test',{diary:false,words:false});checkCollapse();ok(sim.mode==='down'&&sim.down.cause===emo,'Negative collapse cause lost: '+emo);}
 for(const need of ['hunger','energy']){reset();ML.__positive_test={name:'开心',emo:'playful',pts:100,min:30};addMood('__positive_test',{diary:false,words:false});sim.quickFoodAt=sim.t+60;sim.needs[need]=0;checkCollapse();ok(sim.mode==='down'&&sim.down.cause===need,'Fatal need has wrong cause');}
 reset();let saved=snapshot();saved.sim.mode='down';saved.sim.down={cause:'playful',t:sim.t};restore(saved);ok(sim.mode!=='down'&&!sim.down,'Old positive collapse not repaired');saved.sim.needs.hunger=0;restore(saved);ok(sim.mode==='down'&&sim.down.cause==='hunger','Old collapse lost genuine hunger');ok(!T.collapse.playful,'Laugh-collapse text remains registered');
});assert.deepEqual(errors,[]);console.log('PASS: six thin pixel-rounded bars on one row at 4 zooms; >15% staggered rebound; positive emotions never cause collapse; discomfort/positive mix safe; true hunger/exhaustion and negative causes retained; old saves repaired. Rebound: '+bounce.map(v=>v.toFixed(2)).join(', '));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
