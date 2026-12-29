const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{const errors=[];fs.mkdirSync('/workspace/artifacts/card-pill',{recursive:true});
for(const motion of ['reduce','no-preference']){const p=await b.newPage({viewport:{width:1600,height:1100},reducedMotion:motion});p.on('pageerror',e=>errors.push(e.message));await p.goto(process.argv[2]||'http://127.0.0.1:8786/');await p.waitForFunction(()=>booted);await p.evaluate(()=>{lifeFlags.peoplePending=false;prefs.guided=true;prefs.autosave=false;document.querySelector('dialog.kin[open]')?.close();closeGuide();closePicker();closeSocialSheet();speed=0;sim.mode='idle';sim.act=null;sim.windup=null;sim.idleUntil=Infinity;socialState.nextCall=socialState.nextVisit=1e9;});
for(const size of [25,50,75,100])for(const long of [false,true]){await p.evaluate(({size,long})=>{setScale(size);if(card)clearTimeout(card.timer);cardRes.hidden=true;cardRes.classList.remove('closing');const cd=CARDS.find(c=>!c.service&&c.a.out.some(o=>o.mood)),o=cd.a.out.find(o=>o.mood);card={cd,k:'a',o:{...o,text:long?o.text.repeat(25):o.text},vars:cardVars(),phase:'wait'};showResult();clearTimeout(card.timer);},{size,long});// Measure the resting pill after both the game zoom and the entrance.
 // Fixed wall time can sample the overshoot on a slow compositor.
 await p.evaluate(async()=>{
   await new Promise(requestAnimationFrame);
   const anim=[];
   for(let el=crMood;el;el=el.parentElement)
     for(const a of el.getAnimations())if(a.effect.getTiming().iterations===1)anim.push(a.finished);
   await Promise.allSettled(anim);
   await new Promise(requestAnimationFrame);
 });
 const r=await p.evaluate(()=>{const m=crMood.getBoundingClientRect(),w=crWrap.getBoundingClientRect(),box=crBox.getBoundingClientRect(),v=view.getBoundingClientRect(),c=getComputedStyle(crMood);return {font:parseFloat(c.fontSize),h:m.height,natural:parseFloat(c.lineHeight)+parseFloat(c.paddingTop)+parseFloat(c.paddingBottom),wrap:w.height,box:box.height,inside:m.top>=v.top&&m.bottom<=v.bottom,house:v.width,panel:cardRes.getBoundingClientRect().width,scroll:crBox.firstElementChild.scrollHeight>crBox.firstElementChild.clientHeight};});assert.ok(r.font>=12,JSON.stringify(r));assert.ok(Math.abs(r.h-r.natural)<2,'Squashed pill '+JSON.stringify(r));assert.ok(r.inside,'Pill clipped');assert.ok(Math.abs(r.house-r.panel)<1,'Result exceeds house');if(long)assert.ok(r.scroll,'Long result not scrollable');if(size===25&&long&&motion==='reduce')await p.locator('#cardRes').screenshot({path:'/workspace/artifacts/card-pill/result-25.png'});
 if(long&&size===25){
   const copy=p.locator('.cr-copy');
   await copy.hover();await p.mouse.wheel(0,100);
   await p.waitForFunction(()=>crBox.firstElementChild.scrollTop>0);
   assert.equal(await p.evaluate(()=>card.phase),'result');
 }
 await p.evaluate(()=>{closeResult();});await p.waitForFunction(()=>card===null,null,{timeout:4000});assert.equal(await p.evaluate(()=>card),null);assert.ok(await p.evaluate(()=>[...moods.keys()].length>0),'Reward mood missing');}
 await p.close();}assert.deepEqual(errors,[]);console.log('PASS: result pills keep readable natural proportions at 25/50/75/100%, short/long text, both motion settings; long results scroll, house bounds hold, close/fly animation completes and mood reward applies.');}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
