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
  await page.goto('http://thread.test/',{timeout:90000});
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
  await ev(()=>{
    setLook({...look,name:'阿布',gender:'m'});
    const plan=homeLayout.familyPlan(),bed=plan.items.find(i=>workshop.interiors.m.spec(i).role==='bed');
    const p={bed:bed.id,look,needs:{...sim.needs},traits:{care:20,social:12,sensitivity:28},act:null,mode:'idle',until:10000,travel:true};
    const members=[{...p,id:'p0',name:'阿布'},{...p,id:'p1',kid:true,name:'阿奇',
      look:{...socialState.world[4].look,name:'阿奇',gender:'m'},x:52,y:FLOOR_Y[0]}];
    sim.t=5040;
    household.restore({version:1,members,activeId:'p0',next:2,pairs:[{a:'p0',b:'p1',kind:'siblings',bond:74,since:2000,quiet:599}],nextAt:1e9});
    window.advanceScene=(minutes)=>{
      for(let i=0;i<minutes;i++){
        sim.t++;realClock+=.18;household.tick(sim.t-1,sim.t,.18);
      }
      if(sim.place==='home')render();
    };
    render();
  });
  const initial=await snap(),thread=()=>ev(()=>household.save()?.thread);
  const go=n=>ev(n=>window.advanceScene(n),n);
  const see=async()=>{
    const point=await ev(()=>{
      const p=household.members[1],r=view.getBoundingClientRect();
      return [r.left+p.x*r.width/W,r.top+(p.y-12)*r.height/sceneHouseHeight()];
    });
    await page.mouse.click(...point);
    await page.waitForSelector('#household[data-page="visit"][open]',{timeout:3000});
  };
  assert.equal(await thread(),undefined);
  await go(25);
  assert.equal((await thread())?.thread,'sink');
  assert.equal((await thread()).where,'bath');
  assert.equal(await ev(()=>household.members[1].act),'reflect');
  await shot('quiet','#widget');await see();await shot('quietChoice');
  await ev(()=>buddyI18n.apply('en'));await shot('quietEnglish');
  assert.match(await page.locator('.family-chat').textContent(),/getting on your nerves/);
  await ev(()=>buddyI18n.apply('zh-CN'));
  await a('answer_later');
  const pending=await snap();
  assert.deepEqual(pending.household.thread.steps,['start','later']);
  await load(pending);
  await ev(()=>{const before=sim.place;sim.place='park';advanceScene(190);sim.place=before;});
  assert.equal((await thread()).left,180);
  await load(pending);
  await see();await a('answer_back');assert.equal(await thread(),undefined);
  assert.equal((await snap()).household.pairs[0].bond,78);
  await load(pending);
  await ev(()=>{household.members[1].until=sim.t+500;});
  await go(185);assert.equal((await thread()).steps.at(-1),'missed');
  const missed=await snap();
  assert.equal(missed.household.pairs[0].bond,72);
  await load(missed);await see();await shot('apology');await a('answer_madeUp');
  const fixed=await snap();
  assert.equal(fixed.household.pairs[0].bond,74);
  assert.deepEqual(fixed.household.records[0].steps,['start','later','missed','madeUp']);
  await load(fixed);
  await ev(()=>{buddyI18n.apply('en');hidePeerSay(true);setDiaryOpen(true);});
  await click('#diaryList li:last-child .talk-btn');
  assert.match(await page.locator('#diaryList li:last-child').textContent(),/apologized/);
  assert.match(await page.locator('#diaryList li:last-child .talk-log').textContent(),/I thought you forgot/);
  assert.doesNotMatch(await page.locator('#diaryList li:nth-last-child(3)').textContent(),/apologized/);
  await ev(()=>{buddyI18n.apply('zh-CN');fillDiary();diaryList.scrollTop=diaryList.scrollHeight;});
  await shot('diaryStory','#diaryPop');
  await ev(()=>{setDiaryOpen(false);for(let i=0;i<405;i++)log('entry '+i);});
  const saved=await snap();
  assert.equal(saved.diary.length,400);
  await load(saved);
  await ev(()=>{hidePeerSay(true);setDiaryOpen(true);});
  assert.equal(await page.locator('#diaryList time').count(),40);
  for(let n=0;n<9;n++)await ev(()=>diaryList.firstElementChild.querySelector('button').click());
  assert.equal(await page.locator('#diaryList time').count(),400);
  assert.match(await page.locator('#diaryList li:first-child').textContent(),/entry 5$/);
  await ev(()=>setDiaryOpen(false));
  for(const action of ['space','now']){
    await load(initial);await go(25);await see();await a('answer_'+action);
    assert.equal(await thread(),undefined);assert.equal((await snap()).household.records[0].steps.at(-1),action);
  }
  const warm=structuredClone(initial);
  for(const [activity,expected] of [['dance','beat'],['read','margin'],['computer','rematch'],['tv','ending'],['snack','crumbs']]){
    Object.assign(warm.household.pairs[0],{last:4981,quiet:0,shared:{activity,at:4981}});
    await load(warm);await go(1);assert.equal((await thread()).thread,expected);
  }
  const fight=structuredClone(initial);
  Object.assign(fight.household.pairs[0],{lastFight:5001,tension:true,last:5001,quiet:0});
  await load(fight);await go(1);assert.equal((await thread()).thread,'fuss');
  // Chronology and status survive a switch of perspective between spouses.
  const marriage=structuredClone(initial),e=marriage.household.pairs[0];
  Object.assign(e,{kind:'partners',married:true,bond:78,heart:80,quiet:0,last:5000});
  marriage.household.members[1].kid=false;
  for(const [day,h,scene] of [[1,9,'day1'],[7,12,'week'],[30,12,'month'],[55,18,'eve'],[56,9,'year'],[2,20,'night1']]){
    const s=structuredClone(marriage);
    s.sim.t=(day+2)*1440+h*60;
    Object.assign(s.household.pairs[0],{last:s.sim.t-20,wedding:2*1440+90});
    s.household.members[1].until=s.sim.t+190;
    s.household.nextAt=s.sim.t+999;
    await load(s);await go(1);
    assert.equal((await thread())?.thread,'wedding_'+scene);
  }
  await see();
  await shot('partnerChoice');
  const timer=await ev(()=>{
    const b=document.querySelector('#household .family-default');
    return [b.dataset.action,getComputedStyle(b,'::after').animationName];
  });
  assert.deepEqual(timer,['answer_now','family-wait']);
  await a('answer_later');
  const promise=await snap();
  await load(promise);await go(181);
  const missedSpouse=await snap();
  assert.equal(missedSpouse.household.pairs[0].heart,78);
  assert.ok(missedSpouse.moods.some(([key])=>key==='house_sorry'));
  assert.ok(missedSpouse.household.members[1].moods.some(([key])=>key==='house_disappointed'));
  await load(promise);
  await ev(()=>{
    const saved=window.setTimeout;
    window.setTimeout=(fn,delay,...args)=>saved(fn,delay>58000?70:delay,...args);
    const p=household.members[1];household.hit(p.x,p.y-12);
    window.setTimeout=saved;
  });
  await page.waitForFunction(()=>!household.paused&&!household.save().thread,null,{timeout:3000});
  const kept=await snap(),pair=kept.household.pairs[0];
  assert.deepEqual([pair.bond,pair.heart],[82,85]);
  assert.ok(kept.moods.some(([key])=>key==='house_close'));
  assert.ok(kept.household.members[1].moods.some(([key])=>key==='house_close'));
  await load(kept);await open('p1');await shot('spouse');await a('switch');
  assert.equal(await ev(()=>household.activeId),'p1');
  const swap=await snap();
  swap.sim.t+=1440;
  Object.assign(swap.household.pairs[0],{last:swap.sim.t-30,cool:0});
  swap.household.members[0].until=swap.sim.t+200;swap.household.nextThread=0;
  await load(swap);await go(1);
  assert.equal((await thread())?.a,'p1');assert.equal((await thread())?.b,'p0');
  assert.deepEqual(errors,[]);
  console.log('PASS: household consequences, on-screen response, both languages, intent, missed and kept promises, saves, diary paging');
 }finally{await browser.close();}
})().catch(e=>{console.error(e.stack?.slice(-1200));process.exitCode=1;});
