// Browser integration for a compiled desktop page. Optional second argument:
// a JSON array of snapshots exported by a pre-household version of the game.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1480,height:1060},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,460));});
  page.on('console',msg=>{if(/Unknown translation/.test(msg.text()))errors.push(msg.text());});
  await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({
   path:process.argv[2]||'desktop/dist/index.html',contentType:'text/html; charset=utf-8'
  }):r.abort());
  const ev=(f,...args)=>page.evaluate(f,...args),wait=ms=>page.waitForTimeout(ms);
  const click=selector=>page.locator(selector).first().click({timeout:4500});
  const field=(action,id='')=>'#household [data-action="'+action+'"]'+(id?'[data-id="'+id+'"]':'');
  const a=(action,id)=>click(field(action,id)),name=n=>page.locator('#household-name').fill(n);
  const open=id=>ev(id=>household.open(id),id);
  const snap=()=>ev(()=>JSON.parse(JSON.stringify(snapshot())));
  const load=s=>ev(s=>{
    restore(s);speed=0;lifeFlags.peoplePending=false;sim.idleUntil=Infinity;
    socialState.nextCall=socialState.nextVisit=1e10;hidePeerSay(true);
  },s);
  const shot=async(file,sel='#household')=>{
    if(!process.env.FAMILY_SHOTS)return;
    await wait(135);
    const clip=await page.locator(sel).boundingBox();
    await page.screenshot({path:process.env.FAMILY_SHOTS+'/'+file+'.png',clip});
  };
  await page.goto('http://household.test/',{timeout:90000});
  await page.waitForFunction(()=>typeof booted!=='undefined'&&booted&&window.household?.save!=null,null,{timeout:90000});
  await ev(()=>{
    lifeFlags.peoplePending=false;document.querySelector('dialog.kin[open]')?.close();closeGuide();closePicker();closeRing();
    prefs.guided=true;prefs.autosave=false;speed=0;
    Object.assign(sim,{place:'home',mode:'idle',act:null,item:null,talk:null,windup:null,idleUntil:Infinity,t:720,graceUntil:0});
    socialState.nextCall=socialState.nextVisit=1e10;cardMoment=rollCard=rollEvents=()=>false;
    for(const k in sim.needs)sim.needs[k]=85;
    setScale(50);fit();syncUI();hidePeerSay(true);popSay.hidden=true;
  });
  const original=await snap();
  assert.ok(!original.household);
  await ev(()=>openRing('buddy'));await click('#ring button:has-text("家庭")');
  await a('add');await a('f');await name('May');await shot('character');
  assert.equal(await page.locator(field('look')).evaluate(el=>getComputedStyle(el).boxShadow),'none');
  await a('next');await shot('relationships');await a('next');
  assert.equal(await page.locator(field('move')).isDisabled(),true,'No bed to spare');
  await a('back');await a('partners');await a('next');await a('bed');await a('move');
  await a('member','p1');await a('marry');await a('marry');await a('ok');
  assert.equal(await page.locator(field('birth')).count(),0);
  await a('adopt');await a('look');await a('ready');await a('next');
  assert.ok(await page.locator(field('adopt')).isDisabled());
  await a('back');await a('cancel');await a('member','p1');await a('switch');
  assert.equal(await ev(()=>household.activeId),'p1');
  assert.equal((await snap()).household.members.length,2);
  if(process.argv[3]){
    for(const old of JSON.parse(fs.readFileSync(process.argv[3],'utf8'))){
      await load(old);
      const fresh=await snap();
      assert.ok(!fresh.household);assert.deepEqual(fresh.look,old.look);
      assert.deepEqual(fresh.sim.needs,old.sim.needs);
      assert.deepEqual(fresh.homeLayout.free?.items,old.homeLayout.free?.items);
      const pets=s=>s.pets.pets.map(p=>[p.uid,p.breed,p.name]);
      assert.deepEqual(pets(fresh),pets(old));
      const date=s=>s.social.contacts.find(c=>c.love?.stage==='dating');
      assert.deepEqual(date(fresh)?.love?.points,date(old)?.love?.points);
    }
  }
  await load(original);
  await ev(()=>{
    const layout=homeLayout.familyPlan(),m=workshop.interiors.m,bed=layout.items.find(i=>m.spec(i).role==='bed');
    layout.floors=3;layout.stairs.push({...layout.stairs[0],floor:1});layout.paper.push(layout.paper[0].slice());
    layout.items.push({...bed,x:12,floor:2,id:'spare'},{...bed,x:86,floor:2,id:'second'});
    if(m.check(layout,false).length)throw Error('Broken test floor plan');
    homeLayout.install({...homeLayout.saved,free:layout});workshop.resetActors();household.remodel();fit();household.open();
  });
  await a('add');await a('m');await name('Miles');await a('next');await a('partners');await a('next');
  await a('pin','f1');await a('move');
  await a('member','p1');await a('marry');await a('marry');await shot('wedding');await a('ok');
  for(const [key,n] of [['birth','Ada'],['adopt','June']]){
    if(key==='adopt')await a('member','p1');
    await a(key);await a('f');await name(n);await a('look');await a('ready');await a('next');
    await a('bed','spare');await a(key);
  }
  assert.equal(await page.locator(field('add')).count(),1);
  await a('close');
  await ev(async()=>{
    petState=PetRules.fresh(8);const offers=PetRules.weekly(petState,sim.t,D.pets.breeds);
    for(const [i,name] of [[0,'点点'],[1,'团子'],[6,'Taco'],[7,'Cookie']]){
      if(!workshop.roomForNewPet()||!PetRules.adopt(petState,offers[i],name,sim.t))throw Error('Pet admission failed');
      workshop.supplyPetKit();const pet=petState.pets.at(-1);
      Object.assign(pet,{status:'home',arrivalAt:sim.t,position:{x:32+petState.pets.length*22,y:FLOOR_Y[0]}});
      await ensurePetImage(pet.breed);
    }
    focusPet(petState.pets[0]);gainPetAffinity(8,'pat');
    socialState.contacts[0].affinity=68;
    sim.needs.fun=73;
  });
  const family=await snap();
  assert.deepEqual(family.household.members.map(p=>p.name),['Buddy','Miles','Ada','June']);
  assert.equal(family.household.pairs.length,6);
  await load(family);await open();await shot('homePeople');
  await a('beds');await shot('floorMap');
  await a('member','p2');await a('pin','f1');assert.ok(await page.locator(field('save')).isDisabled());
  await a('bed','second');await a('save');
  assert.equal((await snap()).household.members[2].bed,'second');
  await load(family);
  for(const lang of ['zh-CN','en'])for(const zoom of [25,50,75,100]){
    await ev(({lang,zoom})=>{buddyI18n.apply(lang);setScale(zoom);fit();},{lang,zoom});
    await wait(260);
    const [count,w,g,panel]=await ev(()=>{
      const box=sel=>document.querySelector(sel).getBoundingClientRect();
      return [document.querySelectorAll('.family-faces button').length,box('.needs-summary').width,
        box('.needs-summary').left-box('.family-faces').right,document.querySelector('.needs-panel').offsetWidth];
    });
    assert.equal(count,3);assert.ok(w>72&&g>=0&&panel>=160,JSON.stringify({lang,zoom,w,g,panel}));
    if(lang==='zh-CN'&&zoom<=50)await shot('switch'+zoom,'#widget');
    if(zoom<=50){
      await page.locator('.needs-summary').hover();
      assert.equal(await page.locator('#needs').getAttribute('aria-expanded'),'true');
      await page.mouse.move(1,1);
    }
  }
  await ev(()=>{setScale(50);fit();});
  await click('.family-faces [data-id=p2]');await wait(260);
  assert.deepEqual(await ev(()=>[household.activeId,look.name,household.isKid,petAffinity(petState.pets[0],'p2')]),['p2','Ada',true,38]);
  await open();await shot('english');await a('member','p3');
  assert.equal(await page.locator(field('date')).count(),0);
  await a('choice');await shot('opportunity','#card');
  await ev(()=>chooseCard('b'));await page.waitForFunction(()=>card?.phase==='result');
  assert.equal((await snap()).household.records[0].option,1);
  await ev(()=>{card.lockUntil=0;closeResult();});await page.waitForFunction(()=>!card);
  await load(await snap());
  assert.deepEqual(await ev(()=>{
    setContactsOpen(true);fillContacts();
    return [contactsList.querySelectorAll('button').length,socialState.contacts.length,!!contactsList.innerText.trim()];
  }),[0,0,true]);
  await shot('emptyContacts','#contactsPanel');
  assert.deepEqual(await ev(()=>{
    setContactsOpen(false);sim.needs.fun=42;
    const c=meetWorldNpc({personId:'abu'}),first=c.affinity;c.affinity=53;
    gainPetAffinity(8,'pat');
    setContactsOpen(true);fillContacts();
    const ids=[...contactsList.querySelectorAll('button')].map(el=>el.dataset.id);
    setContactsOpen(false);
    return [first,ids,petAffinity(petState.pets[0]),petAffinity(petState.pets[1])];
  }),[8,['abu'],38,30]);
  const child=await snap();
  for(let i=0;i<4;i++){
    await load(i===0?child:await snap());
    assert.deepEqual(await ev(()=>[nameOf(),sim.needs.fun,socialState.contacts[0].affinity,petState.pets.length]),['Ada',42,53,4]);
  }
  await open('p0');await a('switch');
  assert.deepEqual(await ev(()=>[nameOf(),sim.needs.fun,socialState.contacts[0].affinity]),['Buddy',73,68]);
  assert.equal(await ev(()=>petAffinity(petState.pets[0])),38);
  await open('p2');await a('switch');
  assert.deepEqual(await ev(()=>[nameOf(),sim.needs.fun,socialState.contacts[0].affinity]),['Ada',42,53]);
  await load(family);
  await ev(()=>{
    const plan=homeLayout.familyPlan();plan.items=plan.items.filter(i=>i.id!=='spare');
    if(!household.needsBeds(plan))throw Error('Should reassign evicted sleepers');
    household.assignDraft(plan,next=>window.newAssignments=next);
  });
  await a('pin','second');await a('member','p3');await a('pin','second');await a('save');
  assert.deepEqual(await ev(()=>window.newAssignments),{p0:'f1',p1:'f1',p2:'second',p3:'second'});
  assert.equal((await snap()).household.members[2].bed,'spare','Editor drafts do not commit');
  await open('p2');await a('activities');await a('coRead');
  const result=await ev(()=>{
    sim.windup=null;startAct('read');sim.s=sim.target;arrive();
    for(let i=0;i<100;i++){
      sim.t+=.5;realClock+=.5;
      household.tick(sim.t-.5,sim.t,.5);
      if(household.save().records[0]?.id?.startsWith('book_'))return true;
    }
    return household.save().records[0];
  });
  assert.equal(result,true);
  await load(family);
  await ev(()=>{
    const s=household.save();sim.t=1390;sim.needs.energy=38;
    Object.assign(sim,{act:'sleep',mode:'act',actEnd:2090,nap:false,sleepPlace:'bed'});
    for(const p of s.members.slice(1)){
      Object.assign(p,{act:'sleep',mode:'act',until:1870});delete p.path;
    }
    household.restore(s);render();
  });
  await shot('asleep','#widget');assert.ok(await ev(()=>household.sharedSleep()));
  const night=await snap();await load(night);
  assert.equal(await ev(()=>{render();return household.sharedSleep();}),true);
  const broken=structuredClone(family);broken.household.version=999;
  await load(broken);assert.deepEqual((await snap()).household,broken.household);
  await load(family);
  for(const n of ['Max','Theo']){
    await open('p1');await a('adopt');await a('m');await name(n);await a('next');
    await a('bed','second');await a('adopt');await a('close');
  }
  await open();await shot('sixPeople');
  assert.equal(await page.locator(field('add')).count(),0);
  await a('beds');await shot('sixBeds');await a('members');await a('member','p1');
  for(const k of ['birth','adopt'])assert.equal(await page.locator(field(k)).count(),0);
  await a('close');
  const six=await snap();
  assert.equal(six.household.members.length,6);assert.equal(six.household.pairs.length,15);
  // World resources belong to this save, independently of the active person.
  const shared=()=>ev(()=>{
    const a=seasonMapTest.state.autumn.state,q=infeiQuests.Q(),x=springFarm.X;
    const food=x.pcState().gifts.items.find(item=>item.icon===x.ITEMS.egg.icon);
    return [a.quest,a.stage,a.found.includes('notice'),q.mill.step,q.letter.step,
      x.F.coins,x.F.inv.egg,food?.n,summerLife.B().stock.length,x.F===springFarm.state];
  });
  await ev(()=>{
    const x=springFarm.X,q=infeiQuests.Q();
    Object.assign(x.F,{unlocked:true,phase:'done',coins:40});
    x.addItem('egg',3);q.mill.step=9;q.letter.step=2;
    summerLife.B().stock=['seaweed_salad'];
    Object.assign(seasonMapTest.state.autumn.state,{quest:2,stage:1,found:['notice']});
  });
  assert.deepEqual(await shared(),[2,1,true,9,2,40,3,3,1,true]);
  await open('p2');await a('switch');
  assert.deepEqual(await shared(),[2,1,true,9,2,40,3,3,1,true]);
  const amount=await ev(()=>{
    const x=springFarm.X;
    infeiFarm.sell('egg',1);infeiQuests.Q().letter.step=9;
    Object.assign(seasonMapTest.state.autumn.state,{quest:6,stage:4});
    return 40+x.ITEMS.egg.price;
  });
  for(const id of ['p1','p3','p4','p5','p0']){
    await load(await snap());await open(id);await a('switch');
    assert.deepEqual(await shared(),[6,4,true,9,9,amount,2,2,1,true]);
  }
  console.log('PASS: one household quest log, autumn story, tablet and storage across all six members');
  await load(family);
  // Populate history with all other topics, so a real conversation between
  // parent and child must address the listener (including in the diary).
  const all=fs.readFileSync(__dirname+'/../prototype/demo/household_stories.js','utf8');
  const ids=Array.from(all.matchAll(/"id":"([^"]+)"/g),m=>m[1]).filter(id=>id!=='home_hoodie_laundry');
  await ev(ids=>{
    const s=household.save();s.seen=ids;
    Object.assign(s.members[2],{mode:'act',act:'sweep',until:sim.t+200});
    household.restore(s);buddyI18n.apply('zh-CN');
  },ids);
  await open('p2');await a('talk');
  const first=await ev(()=>{
    realClock+=4;sim.t+=.5;household.tick(sim.t-.5,sim.t,.5);
    return lastSaid;
  });
  assert.match(first,/Ada，你的衣服该洗了/);
  await shot('namedTalk','#widget');
  await ev(()=>{
    for(let i=0;i<4;i++){realClock+=6;sim.t+=.5;household.tick(sim.t-.5,sim.t,.5);}
    hidePeerSay(true);
  });
  const memory=await snap();
  assert.equal(memory.household.records[0].id,'home_hoodie_laundry');
  await load(memory);
  await ev(()=>buddyI18n.apply('en'));
  await open();await a('album');
  assert.match(await page.locator('.family-log').first().textContent(),/Ada, time to wash that hoodie/);
  await a('close');
  await load(six);
  const counts=await ev(()=>{
    const acts=new Set();let saves=0;
    for(let i=0;i<3600;i++){
      sim.t+=3;realClock+=.6;
      household.tick(sim.t-3,sim.t,.6);tickPeerSpeech(realClock*1000);
      if(card){
        clearTimeout(card.timer);card.k=i%2?'a':'b';card.o=card.cd[card.k].out[0];
        cardNeeds();cardEl.hidden=true;card=null;dimHouse(false);
      }
      for(const p of household.members.slice(1)){
        if(p.act)acts.add(p.act);
        if(![p.x,p.y,...Object.values(p.needs)].every(Number.isFinite))throw Error('Invalid position or need');
      }
      if(i%40===0)render();
      if(i%175===0){
        const s=JSON.parse(JSON.stringify(snapshot()));restore(s);speed=0;saves++;
        if(household.members.length!==6||petState.pets.length!==4)throw Error('Missing member at '+i);
      }
    }
    return [acts.size,saves,household.save().seen.length];
  });
  assert.ok(counts[0]>=10&&counts[1]===21&&counts[2]>5,JSON.stringify(counts));
  assert.deepEqual(errors,[]);
  console.log('PASS: marriage, customization, beds, four pets, both languages, 4 sizes, activity, cards, legacy saves, switching, 7.5 days',counts);
 }finally{await browser.close();}
})().catch(e=>{console.error(e.stack?.slice(-1600));process.exitCode=1;});
