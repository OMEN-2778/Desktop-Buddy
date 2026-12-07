const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
const p=await b.newPage({ignoreHTTPSErrors:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(process.argv[2]||'http://127.0.0.1:8786/');await p.waitForFunction(()=>booted);
await p.evaluate(()=>{closeGuide();prefs.guided=true;prefs.autosave=false;cardMoment=rollCard=rollEvents=()=>false;card=null;cardEl.hidden=true;socialState.guest=null;remoteSocial=null;friendVisit=null;friendOutingState=null;sim.place='home';sim.mode='idle';sim.act=null;sim.windup=null;sim.talk=null;sim.idleUntil=Infinity;sim.needs=Object.fromEntries(Object.keys(sim.needs).map(k=>[k,95]));socialState.nextCall=socialState.nextVisit=1e9;});
for(const kind of ['call','friend_home'])for(const initialSpeed of [1,3]){
 const before=await p.evaluate(({kind,initialSpeed})=>{window.originalRandom=Math.random;Math.random=()=>.8;speed=initialSpeed;sim.t=720;sim.mode='idle';sim.act=null;sim.windup=null;phoneCall.phase='idle';sayShownAt=-Infinity;requestIncomingCall('abu',kind);const started=performance.now();showIncomingCall();window.ringStarted=phoneCall.deadline-10000;return {t:sim.t,phase:phoneCall.phase,duration:phoneCall.deadline-started,renderedIn:performance.now()-started};},{kind,initialSpeed});assert.equal(before.phase,'ringing');assert.ok(before.duration>=10000&&before.duration<=10000+before.renderedIn,JSON.stringify({kind,initialSpeed,before}));
 await p.waitForTimeout(6300);assert.equal(await p.evaluate(()=>phoneCall.phase),'ringing','Must still ring after six seconds');assert.equal(await p.evaluate(()=>sim.t),before.t);
 await p.evaluate(()=>{speed=speed===3?1:3;tickSocial(1e9,performance.now()+1e9);});assert.equal(await p.evaluate(()=>phoneCall.phase),'ringing','Unrelated frame clock cannot expire call');
 await p.waitForFunction(()=>phoneCall.phase!=='ringing',null,{timeout:5000});const elapsed=await p.evaluate(()=>performance.now()-ringStarted);assert.ok(elapsed>=9950&&elapsed<11500);
 const missed=await p.evaluate(()=>logEl.querySelector('li span').textContent);assert.equal(missed,'没来得及接听阿布的来电。');await p.waitForTimeout(450);await p.evaluate(()=>{Math.random=window.originalRandom;});
}
await p.evaluate(()=>{
  speed=0;sim.t=720;sim.mode='idle';sim.act=null;sim.windup=null;sim.chosen=null;sim.talk=null;remoteSocial=null;
  requestIncomingCall('abu','visit');showIncomingCall();
  const random=Math.random;try{Math.random=()=>.799;phoneCall.deadline=performance.now()-1;tickSocial(0,0);if(phoneCall.phase!=='accepting')throw Error('80% branch did not accept');}
  finally{Math.random=random;}
});
await p.waitForSelector('.visit-accept');
await p.evaluate(()=>{
  sim.talk={i:1};sim.chosen={act:'pc_video',item:{talk:{lines:['还没开始']}}};
});
await p.locator('.visit-accept').click();
assert.equal(await p.evaluate(()=>socialState.guest?.id),'abu','stale and queued dialogue must not block an accepted visit');
await p.evaluate(()=>{
  socialState.guest=null;sim.mode='act';sim.act='phone_text';
  sim.item={talk:{lines:['正在聊']}};sim.talk={i:0};
  showVisitOffer(contactFor('friend','abu'));
});
await p.locator('.visit-accept').click();
assert.equal(await p.evaluate(()=>socialState.guest),null,'ongoing dialogue must still block a visit');
assert.match(await p.locator('.social-sheet p').textContent(),/正在聊天/);
assert.deepEqual(errors,[]);console.log('PASS: real-time incoming calls at normal and fast speeds, automatic outcomes, and accepted visits while idle');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
