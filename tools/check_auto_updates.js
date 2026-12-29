const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
function harness(auto=true){
 let clock=100000,timerId=0;const timers=new Map(),events={},calls=[],prefs={autoUpdate:auto};
 const element=()=>({hidden:true,textContent:'',title:'',style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},getBoundingClientRect:()=>({top:40}),getAttribute:()=> 'false',addEventListener(name,fn){this[name]=fn},querySelector(){return element()},offsetHeight:10,parentElement:{getBoundingClientRect:()=>({top:0}),clientWidth:400}});
 const el=element(),buttons={};el.querySelector=k=>k==='span'?element():(buttons[k]??=element());
 const set=(fn,delay=0,interval=false)=>{const id=++timerId;timers.set(id,{fn,at:clock+delay,delay,interval});return id};
 const c={console,Date:class extends Date{static now(){return clock}},document:{hidden:false,getElementById:()=>el,addEventListener:(name,fn)=>events[name]=fn},window:{addEventListener:(name,fn)=>events[name]=fn},setTimeout:(fn,ms)=>set(fn,ms),clearTimeout:id=>timers.delete(id),setInterval:(fn,ms)=>set(fn,ms,true),localStorage:{getItem:()=>null,setItem(){},removeItem(){}},prefs,saveSettings(){},buildSettings(){},diaryBox:element(),view:{offsetLeft:0,offsetWidth:342},desktopDragging:false,card:null,pickOn:null,wardrobeOpen:false,guideOn:false,ringOf:null,diaryOn:false,listOpen:false,wiping:false,sim:{mode:'idle'},setGear:element(),contactsPanel:{getAttribute:()=> 'true'},phoneHolds:()=>false,remoteSocial:null,socialDialogHolds:()=>false,saveGame:async()=>true,appVersion:'',response:null,failCheck:false,failDownload:false};
 c.TAURI={event:{listen:(name,fn)=>events[name]=fn},core:{invoke:async(cmd)=>{calls.push(cmd);if(cmd==='check_update'){if(c.failCheck)throw Error('network');return c.response;}if(cmd==='download_update'){if(c.failDownload)throw Error('network');return '0.1.999';}if(cmd==='app_version')return '0.1.70';}}};
 c.buddyI18n={locale:"zh-CN"};c.uiLabel=s=>s;
 c.hudText=(key,params={})=>require("../prototype/demo/locales/hud.json")[key]["zh-CN"].replace(/\{(\w+)\}/g,(_,k)=>params[k]);
 c.textWraps=()=>false;c.roundClip=()=>"none";c.requestAnimationFrame=()=>0;c.makeRoom=()=>{};c.fbUnderTop=()=>null;
 vm.createContext(c);vm.runInContext(fs.readFileSync('prototype/demo/updates.js','utf8'),c);
 const flush=async()=>{for(let i=0;i<15;i++)await Promise.resolve()};
 return {c,calls,timers,events,buttons,run:s=>vm.runInContext(s,c),flush,setClock:v=>clock=v,advance:async ms=>{const end=clock+ms;for(let i=0;i<200;i++){const due=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!due)break;const[id,t]=due;clock=t.at;if(t.interval)t.at+=t.delay;else timers.delete(id);t.fn();await flush();}clock=end;await flush();}};
}
(async()=>{
 let h=harness();h.run('startUpdateChecks();startUpdateChecks()');await h.flush();assert.equal(h.calls.filter(c=>c==='check_update').length,1);assert.equal([...h.timers.values()].filter(t=>t.interval).length,1);await h.advance(3600000);assert.equal(h.calls.filter(c=>c==='check_update').length,2);
 h=harness(false);h.run('updLater=true;updDeferredUntil=Date.now()+3600000;upd.state="offered";setAutoUpdate(true)');await h.flush();assert.equal(h.calls.filter(c=>c==='check_update').length,1);assert.equal(h.run('updLater'),false);
 h=harness();h.c.failCheck=true;h.run('startUpdateChecks()');await h.flush();assert.equal(h.run('upd.state'),'idle');await h.advance(60000);assert.equal(h.calls.filter(c=>c==='check_update').length,2);h.c.failCheck=false;await h.advance(120000);assert.equal(h.run('updateFailures'),0);
 h=harness();let resolve;h.c.TAURI.core.invoke=async cmd=>{h.calls.push(cmd);if(cmd==='check_update')return new Promise(r=>resolve=r)};h.run('checkUpdate();checkUpdate();checkUpdate(true)');assert.equal(h.calls.filter(c=>c==='check_update').length,1);resolve(null);await h.flush();assert.equal(h.run('upd.state'),'idle');
 h=harness();h.c.response={version:'0.1.999'};h.run('startUpdateChecks()');await h.flush();assert.ok(h.calls.includes('download_update'));assert.equal(h.run('upd.state'),'ready');h.c.prefs.autoUpdate=false;await h.advance(30000);assert.ok(!h.calls.includes('apply_update'),'Disabling auto-update cancels unattended restart');
 h=harness();h.c.saveGame=async()=>false;h.run('upd.state="ready";applyUpdate()');await h.flush();assert.equal(h.run('upd.state'),'ready');assert.ok(!h.calls.includes('apply_update'),'Failed save prevents restart');
 h=harness();h.run('upd.state="ready";applyUpdate()');await h.flush();await h.advance(1200);assert.ok(h.calls.includes('apply_update'));
 h=harness(false);h.c.response={version:'0.1.999'};h.run('startUpdateChecks()');await h.flush();assert.equal(h.run('upd.state'),'offered');assert.ok(!h.calls.includes('download_update'));h.buttons['.up-later'].click();await h.advance(3600000);assert.equal(h.calls.filter(c=>c==='check_update').length,2,'Later only defers the next automatic check, not the whole session');
 h=harness();h.c.response={version:'0.1.999'};h.c.failDownload=true;h.run('startUpdateChecks()');await h.flush();await h.advance(60000+120000+300000);assert.equal(h.calls.filter(c=>c==='download_update').length,3,'Repeated download errors stop retrying until the hourly check');
 const config=JSON.parse(fs.readFileSync('desktop/src-tauri/tauri.conf.json'));const [primary,...fallbacks]=config.plugins.updater.endpoints;
 assert.equal(primary,'https://github.com/OMEN-2778/Desktop-Buddy-Releases/releases/latest/download/latest.json');
 assert.ok(fallbacks.some(url=>url.endsWith(primary)&&url!==primary),'a public-release mirror must be configured');assert.ok(config.plugins.updater.pubkey);
 console.log('PASS: startup + hourly checks, enable immediately, deferred reminder recovery, concurrency guard, bounded network retry, disable while downloading, save-before-restart and signed updater fallback endpoints');
})().catch(e=>{console.error(e);process.exitCode=1});
