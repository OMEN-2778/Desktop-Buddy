// Four pet slots, the portrait menu, multi-pet actions and a shared household.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1640,height:1120},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({
   path:process.argv[2]||'desktop/dist/index.html',contentType:'text/html; charset=utf-8'
  }):r.abort());
  await page.goto('http://pets.test/');
  await page.waitForFunction(()=>typeof booted!=='undefined'&&booted&&!!workshop,null,{timeout:60000});
  await page.evaluate(()=>{
   lifeFlags.peoplePending=false;document.querySelector('dialog.kin[open]')?.close();closeGuide();closePicker();
   prefs.guided=true;prefs.autosave=false;speed=0;
   Object.assign(sim,{place:'home',mode:'idle',act:null,windup:null,talk:null,idleUntil:Infinity,t:720});
   cardMoment=rollCard=rollEvents=()=>false;socialState.nextCall=socialState.nextVisit=1e12;
   homeLayout.open();
  });
  const editor=page.getByRole('dialog',{name:'装修房屋',exact:true});
  await editor.getByRole('button',{name:'完工',exact:true}).click();
  await editor.getByRole('alertdialog').getByRole('button',{name:'完工',exact:true}).click();
  await page.evaluate(async()=>{
   petState=PetRules.fresh(8);const offers=PetRules.weekly(petState,sim.t,D.pets.breeds);
   for(const [i,name] of [[0,'点点'],[1,'团子'],[6,'Taco'],[7,'Cookie']]){
    if(!workshop.roomForNewPet())throw Error('No room on default layout');
    if(!PetRules.adopt(petState,offers[i],name,sim.t))throw Error('Adoption failed');
    workshop.supplyPetKit();const pet=petState.pets.at(-1);
    Object.assign(pet,{status:'home',arrivalAt:sim.t,position:{x:32+petState.pets.length*22,y:FLOOR_Y[0]}});
    await ensurePetImage(pet.breed);
   }
   focusPet(petState.pets[3]);gainPetAffinity(4,'pat','p1');gainPetAffinity(7,'pat','p2');
   const saved=JSON.parse(JSON.stringify(snapshot()));restore(saved);speed=0;
  });
  assert.deepEqual(await page.evaluate(()=>{
   const kit=homeLayout.saved.free.items;return [petState.pets.length,petState.pet.name,
    kit.filter(i=>i.kind==='feeder').length,kit.filter(i=>i.kind==='mat').length,
    new Set(petState.pets.map(p=>JSON.stringify(workshop.petPoint('mat',p)))).size,
    ...['p0','p1','p2','p3'].map(id=>petAffinity(petState.pet,id))];
  }),[4,'Cookie',1,4,4,34,34,34,34]);
  for(const lang of ['zh-CN','en'])for(const zoom of [25,50,75,100]){
   await page.evaluate(({lang,zoom})=>{buddyI18n.apply(lang);setScale(zoom);fit();closePetPanel();openRing('pet_services','computer');},{lang,zoom});
   await page.getByRole('menuitem',{name:lang==='en'?'My pets':'我的宠物',exact:true}).click();
   const items=page.locator('#petPanel .pet-offer');
   assert.equal(await items.count(),4);
   assert.equal(await page.evaluate(()=>{
    const r=petPanel.getBoundingClientRect(),v=view.getBoundingClientRect(),b=petPanel.querySelector('.pet-panel-body');
    return r.left>=v.left-1&&r.right<=v.right+1&&r.top>=v.top-1&&r.bottom<=v.bottom+1&&b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1;
   }),true,'Roster overflow at '+zoom+'%');
   if(process.env.PET_FAMILY_SHOTS)await page.locator('#petPanel').screenshot({path:process.env.PET_FAMILY_SHOTS+'/roster-'+lang+zoom+'.png'});
  }
  await page.locator('#petPanel .pet-offer').nth(3).click();
  assert.equal(await page.locator('#petHud .pc-name').textContent(),'Cookie');
  await page.getByRole('menuitem',{name:/Group play/}).click();
  await page.getByRole('button',{name:'All together'}).click();
  await page.getByRole('menuitem',{name:'Share treats'}).click();
  assert.deepEqual(await page.evaluate(()=>{
   if(sim.windup?.act!=='pet_both_treat')throw Error('No action');
   const action=sim.windup.act;sim.windup=null;focusPet(petState.pets[1]);
   startAct(action);sim.s=sim.target;arrive();
   return [petState.pet.name,petState.pets.filter(p=>p.lastTreat===sim.t).length,
    petState.pets.filter(p=>petFeederTaken(p)).length];
  }),['Cookie',4,0]);
  const report=await page.evaluate(()=>{
   // Keep incidental perch choices and off-screen roaming repeatable in this isolated page.
   let seed=104729;
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   sim.act=null;sim.mode='idle';sim.windup=null;sim.idleUntil=Infinity;
   function reset(){
    for(const p of petState.pets){
     p.needs={hunger:85,energy:85,company:85};
     Object.assign(p,{carried:false,perch:null,walk:null,motion:null,interaction:null,reservedUntil:0,actionUntil:0,activityNow:'idle',pair:null});
    }
   }
   reset();
   for(const p of petState.pets.slice(0,2))p.activityNow='sleep';
   petPairNext=sim.t;tickPetPair(sim.t-1,sim.t);
   const paired=petState.pets[2].pair?.with===petState.pets[3].uid;
   reset();petPairNext=Infinity;
   petState.pet.activityNow='sleep';petState.feeder=0;
   const refill=preparePetHumanAction('pet_feed');onPetHumanArrive('pet_feed');
   if(!refill||petState.feeder!==900||petState.pet.activityNow!=='sleep')throw Error('Refill interrupted a nap');
   reset();
   for(const p of petState.pets)p.needs.hunger=28;
   for(let k=0;k<1440;k++){sim.t+=.25;tickPets(sim.t-.25,sim.t);}
   const food=petState.pets.map(p=>Math.floor(p.needs.hunger));
   reset();for(const p of petState.pets)p.needs.energy=8;
   for(let k=0;k<340;k++){sim.t+=.25;tickPets(sim.t-.25,sim.t);}
   const beds=petState.pets.map(p=>withPet(p,()=>{const a=petPoint();return [a.x,a.y].join(',');}));
   const original=window.household;
   try{
    const p=petState.pets[3],pt=withPet(p,petPoint);
    window.household=Object.defineProperties(Object.create(original||null),{
     activeId:{value:'p1'},members:{value:[{id:'p1',name:'Al'},{id:'p2',name:'Bo'}]},point:{value:id=>id==='p2'?pt:null}
    });
    const before=petAffinity(p);if(before<34)throw Error('Lost shared bond');
    reset();p.favoriteNext=0;
    if(!withPet(p,()=>petVisitFavorite(p,sim.t))||p.motion?.friend!=='p2')throw Error('No favorite');
    for(let k=0;k<32;k++){sim.t+=.25;tickPets(sim.t-.25,sim.t);}
    if(petAffinity(p)!==before+1||petAffinity(p,'p2')!==petAffinity(p))throw Error('Household bond diverged');
   }finally{window.household=original;}
   const lines=Array.from({length:4},()=>petLocaleLine(['pack_photo'],{A:'A',B:'B',owner:'Z'},0));
   return {paired,food,beds,lines};
  });
  console.log(report);
  assert(report.paired,'Pairs beyond the first two');
  assert(report.food.every(v=>v>=75),'One feeder must serve all four');
  assert.equal(new Set(report.beds).size,4);
  assert.equal(new Set(report.lines).size,4);
  assert.deepEqual(errors,[]);
  console.log('PASS 4 pets, 4 beds, 1 feeder, shared bonds, roster, partner selection, group treats, save/load and both languages at all sizes');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
