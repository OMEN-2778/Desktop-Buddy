// Deterministic boundary tests for adoption, neglect, returns and save continuity.
const assert=require('node:assert/strict'),P=require('../prototype/demo/pets_state.js');
const breeds=[...Array.from({length:12},(_,i)=>({id:'cat'+i,species:'cat'})),...Array.from({length:12},(_,i)=>({id:'dog'+i,species:'dog'}))];
const copy=x=>JSON.parse(JSON.stringify(x));
const create=(seed=12)=>{const s=P.fresh(seed);P.weekly(s,0,breeds);assert(P.adopt(s,s.offers[0],'团子',0));return s;};
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} != ${b}`);
let s=P.fresh(12),list=copy(P.weekly(s,0,breeds));assert.equal(list.length,12);assert.equal(list.filter(o=>o.breed.startsWith('cat')).length,6);assert.equal(list.filter(o=>o.breed.startsWith('dog')).length,6);assert.deepEqual(P.weekly(s,10079,breeds),list);s=P.restore(copy(s),breeds);assert.deepEqual(P.weekly(s,3000,breeds),list);assert.notDeepEqual(P.weekly(s,10080,breeds),list);
assert(!P.adopt(s,s.offers[0],' ',10080));assert(P.adopt(s,s.offers[0],'豆豆',10080));assert(!P.adopt(s,s.offers[1],'第二只',10080));assert.equal(s.feeder,900);assert(s.installed);let events=[];
P.tick(s,10080,11519,{},x=>events.push(x));assert.equal(s.pet.status,'pending');P.tick(s,11519,11520,{},x=>events.push(x));assert.equal(s.pet.status,'home');assert.deepEqual(events,['arrival']);
s.pet.activityNow='idle';s.pet.needs.hunger=100;s.feeder=0;P.tick(s,11520,13320,{nearby:true},()=>{});near(s.pet.needs.hunger,0);assert.equal(s.pet.status,'home');
s=create();P.tick(s,0,1440,{});s.pet.needs={hunger:55,energy:80,company:80};s.pet.activityNow='eat';P.tick(s,1440,1450,{atFeeder:true,nearby:true});near(s.pet.needs.hunger,55-10/18+40);near(s.feeder,860);
s.feeder=1;s.pet.needs.hunger=30;P.tick(s,1450,1451,{atFeeder:true});near(s.feeder,0);near(s.pet.needs.hunger,30-1/18+1);
s.pet.activityNow='sleep';s.pet.needs.energy=5;P.tick(s,1451,1751,{nearby:true});assert(s.pet.needs.energy>88);
for(const key of ['hunger','energy','company']){s=create(100);s.pet.status='home';s.pet.needs={hunger:100,energy:100,company:100};s.pet.needs[key]=0;s.pet.activityNow='sleep';s.feeder=0;
 // Energy neglect requires no rest; other needs are kept safe through independent checks.
 if(key==='energy')s.pet.activityNow='idle';
 let t=0;for(;t<1439;t++){for(const k of ['hunger','energy','company'])if(k!==key)s.pet.needs[k]=100;P.tick(s,t,t+1,{},()=>{});}assert.equal(s.pet.status,'home');P.tick(s,1439,1440,{},()=>{});if(key==='energy')assert.equal(s.pet.status,'away');else if(key==='hunger'||key==='company')assert.equal(s.pet.status,'away');
 assert.equal(s.sadUntil,4320);assert.equal(s.banUntil,11520);const saved=copy(s),roll=s.pet.willReturn;s=P.restore(saved,breeds);assert.equal(s.pet.willReturn,roll);assert.equal(s.pet.returnAt,4320);assert.equal(P.refusal(s,4320),'ban');P.tick(s,1440,4319,{},()=>{});assert.equal(s.pet.status,'away');P.tick(s,4319,4320,{},()=>{});assert.equal(s.pet?.status,roll?'home':undefined);assert.equal(s.missing.length,roll?0:1);assert.equal(P.refusal(s,11519),'ban');assert.equal(P.refusal(s,11520),null);   // one pet home: room for a second
}
// Restoring without advancing the simulation must never advance any timer.
s=create();s.pet.status='home';s.pet.needs.hunger=0;P.tick(s,0,120,{});s.pet.needs.hunger=40;P.tick(s,120,121,{});assert.equal(s.pet.low.hunger,0);
const saved=copy(s),restored=P.restore(saved,breeds);assert.equal(restored.pet.arrivalAt,saved.pets[0].arrivalAt);assert.equal(restored.pet.low.hunger,saved.pets[0].low.hunger);assert.equal(restored.sadUntil,saved.sadUntil);
// Fixed rolls exercise both return outcomes, rather than relying on statistical luck.
const outcomes=new Set();for(let seed=1;seed<100;seed++){s=create(seed);P.escape(s,2000,()=>{});const yes=s.pet.willReturn;outcomes.add(yes);s=P.restore(copy(s),breeds);P.tick(s,2000,4880,{},()=>{});assert.equal(s.pet?.status,yes?'home':undefined);assert.equal(s.missing.length,yes?0:1);}assert.equal(outcomes.size,2);
s=create();s.pet.affinity=77;assert.equal(P.restore(copy(s),breeds).pet.affinity,77);const old=copy(s);delete old.pets[0].affinity;assert.equal(P.restore(old,breeds).pet.affinity,30);
s.matColor='rose';assert.equal(P.restore(copy(s),breeds).matColor,'rose');assert.equal(P.restore({...copy(s),matColor:'bad'},breeds).matColor,'sage');
// Old two-pet saves remain playable; 放弃领养 after 3 days, 7-day ban, kit back with the last one.
s=create(7);P.tick(s,0,1440,{});assert.equal(P.refusal(s,1440),null);assert(P.adopt(s,s.offers[7],'二号',1440));assert.equal(s.pets.length,2);assert.equal(P.refusal(s,1440),'pending');
s.sel=1;P.tick(s,1440,2880,{});assert.equal(s.pets[1].status,'home');assert.equal(P.refusal(s,2880),null);assert(!P.adopt(s,s.offers[7],'重复',2880));
let r2=P.restore(copy(s),breeds);assert.equal(r2.pets.length,2);assert.equal(r2.pets[1].name,'二号');assert.equal(r2.sel,1);assert.equal(r2.pet.name,'二号');assert(!('pet' in JSON.parse(JSON.stringify(s))));
// Fill the remaining two places one delivery at a time; reloading never
// changes the active pet, and a fifth adoption is denied.
const pack=P.restore(copy(r2),breeds);
for(const [i,name] of [[2,'三号'],[3,'四号']]){
 assert(P.adopt(pack,pack.offers[6+i],name,i*P.DAY));
 assert.equal(P.refusal(pack,i*P.DAY),'pending');
 pack.sel=i;P.tick(pack,i*P.DAY,(i+1)*P.DAY,{});
 assert.equal(pack.pet.status,'home');
}
pack.pet.bonds={p1:84,p2:65,p3:12};pack.pet.bondAt={'p1:pat':12,pat:4};pack.recentText={'zh.favorite':[1,3,0]};
const r4=P.restore(copy(pack),breeds);
assert.equal(P.activeCount(r4),4);assert.equal(r4.pet.name,'四号');assert.equal(r4.pet.affinity,84);assert(!r4.pet.bonds);assert.equal(r4.pet.bondAt.pat,12);
assert.deepEqual(r4.recentText,pack.recentText);
assert.equal(P.refusal(r4,4*P.DAY),'occupied');assert(!P.adopt(r4,r4.offers[10],'第五只',4*P.DAY));
const firstFour=r4.pets.map(p=>p.uid);
for(const p of [...r4.pets]){
 r4.sel=r4.pets.indexOf(p);P.escape(r4,4*P.DAY,()=>{},p);p.willReturn=false;
 P.tick(r4,6*P.DAY-1,6*P.DAY,{});
}
const missingFour=P.restore(copy(r4),breeds);
assert.equal(missingFour.missing.length,4);
for(const id of firstFour){
 assert(P.postNotice(missingFour,id,6*P.DAY));
 assert(P.reclaim(missingFour,id,7*P.DAY));
}
assert.equal(missingFour.missing.length,0);assert.equal(missingFour.pets[3].affinity,84);assert(!missingFour.pets[3].bonds);
assert.deepEqual(P.abandonable(s,1440+3*1440-1).map(p=>p.name),[]);assert.deepEqual(P.abandonable(s,1440+3*1440).map(p=>p.name),['团子']);assert(!P.abandon(s,s.pets[1],5760));
assert(P.abandon(s,s.pets[0],5760));assert.equal(s.pets.length,1);assert.equal(s.pet.name,'二号');assert(s.installed);assert.equal(P.refusal(s,5760),'ban');assert.equal(P.refusal(s,5760+7*1440),null);assert.equal(P.restore(copy(s),breeds).banWhy,'abandon');
assert(P.abandon(s,s.pets[0],2880+3*1440));assert.equal(s.pets.length,0);assert(!s.installed);assert.equal(s.feeder,0);assert.equal(s.pet,null);
const v1=P.restore({version:1,seed:3,pet:{breed:'cat1',status:'home',name:'旧存档',needs:{hunger:50}}},breeds);assert.equal(v1.pets.length,1);assert.equal(v1.pet.name,'旧存档');
// With old cases closed by a new adoption, keep the latest two records.
s=create();s.pet.status='away';s.pet.willReturn=false;s.pet.returnAt=10;s.pet.affinity=77;
const first=s.pet.uid;
P.tick(s,9,10,{});assert.equal(s.pet,null);assert.equal(s.installed,false);assert.equal(s.feeder,0);
assert.equal(s.missing[0].uid,first);assert.equal(s.missing[0].affinity,77);
for(const [n,name] of [[1,'栗子'],[2,'糯米']]){
 assert(P.adopt(s,s.offers[n],name,10*n));
 s.sel=0;s.pet.status='away';s.pet.willReturn=false;s.pet.returnAt=10*(n+1);
 P.tick(s,s.pet.returnAt-1,s.pet.returnAt,{});
}
assert.deepEqual(s.missing.map(p=>p.name),['糯米','栗子']);
assert.equal(P.postNotice(s,first,30),false);
s=P.restore(copy(s),breeds);
const uid=s.missing[0].uid,ready=30+P.DAY;
const withoutNotice=P.restore(copy(s),breeds);
assert(P.adopt(withoutNotice,withoutNotice.offers[3],'新成员',30));
assert.equal(P.postNotice(withoutNotice,uid,30),false);
assert(P.postNotice(s,uid,30));assert(!P.postNotice(s,uid,40));s=P.restore(copy(s),breeds);
assert.equal(s.missing[0].searchReadyAt,ready);
assert.equal(P.reclaim(s,uid,ready-1),null);
const searching=P.restore(copy(s),breeds);
assert(P.adopt(searching,searching.offers[3],'启事未完成',31));
assert.equal(P.reclaim(P.restore(copy(searching),breeds),uid,ready),null);
// An open search stays open until a space is available.
const full=P.restore(copy(s),breeds);
full.pets=copy(pack.pets);
assert.equal(P.activeCount(full),4);assert.equal(P.reclaim(full,uid,ready),null);
full.pets.pop();full.feeder=23;full.banUntil=ready+7*P.DAY;
const found=P.reclaim(full,uid,ready);
assert.equal(found.uid,uid);assert.equal(found.name,'糯米');assert.equal(found.status,'home');assert.equal(full.feeder,23);
assert.equal(P.refusal(full,ready),'ban');assert.equal(P.reclaim(full,uid,ready),null);
assert.equal(full.missing[0].name,'栗子');assert.equal(P.restore(copy(full),breeds).missing.length,1);
// A successful new adoption closes existing searches even with empty places.
const two=P.restore(copy(s),breeds);
two.pets.push({...r2.pets[1],uid:'existing',arrivalAt:0});
assert(P.adopt(two,two.offers[5],'第二只',ready));
assert.deepEqual(two.pets.map(p=>p.status),['home','pending']);
assert.equal(P.reclaim(two,uid,ready),null);
assert(two.missing.find(p=>p.uid===uid).replaced);
// Only a successful new adoption closes the notices, even ones already ready.
assert(!P.adopt(s,s.offers[3],' ',ready));assert.equal(s.missing[0].replaced,false);
assert(P.adopt(s,s.offers[3],'新成员',ready));
assert.equal(P.activeCount(s),1);
assert.equal(s.pet.status,'pending');
assert(s.missing.every(p=>p.replaced));assert.equal(P.reclaim(s,uid,ready),null);
const previousSave=copy(s);for(const p of previousSave.missing)delete p.replaced;
assert(P.restore(previousSave,breeds).missing.every(p=>p.replaced));
s=P.restore(copy(s),breeds);
assert.equal(P.reclaim(s,uid,ready),null);
const delivery=s.pet.arrivalAt;P.tick(s,delivery-1,delivery,{});
assert.equal(P.reclaim(s,uid,delivery),null);
assert(P.abandon(s,s.pet,delivery+3*P.DAY));
assert.equal(P.activeCount(s),0);assert.equal(P.reclaim(P.restore(copy(s),breeds),uid,delivery+3*P.DAY),null);
// A loss that occurs after a previous adoption gets a fresh notice.
const later=P.restore(previousSave,breeds);
later.pet.status='away';later.pet.willReturn=false;later.pet.returnAt=delivery+2*P.DAY;
P.tick(later,later.pet.returnAt-1,later.pet.returnAt,{});
assert.equal(later.missing[0].replaced,false);assert(P.postNotice(later,later.missing[0].uid,delivery+2*P.DAY));
// Version-two saves may still have a lost pet in the active array.
const oldLoss=create();oldLoss.pet.status='lost';oldLoss.pet.returnAt=1200;oldLoss.pet.affinity=88;
const legacyLost=copy(oldLoss);delete legacyLost.missing;
const migrated=P.restore(legacyLost,breeds);
assert.equal(migrated.pet,null);assert.equal(migrated.installed,false);
assert.equal(migrated.missing[0].uid,oldLoss.pet.uid);assert.equal(migrated.missing[0].affinity,88);
console.log('PASS 12 weekly offers; singleton adoption; 24h delivery; 30h fullness; exact feeder accounting; sleep recovery; each neglect cause; 24h threshold; 48h fixed return; 7d ban; offline freeze; saved roll; both outcomes; four pets max, four simultaneous searches and shared bonds; 放弃领养 after 3 days with 7-day ban; kit returned; v1 saves; two missing records; notices, migration, replacement cutoff and recovery');
