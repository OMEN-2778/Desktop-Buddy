// Run after make_demo.py + make_season_game_test.py. Uses an isolated browser save.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1140,height:860},reducedMotion:'reduce'}),errors=[];
  p.setDefaultTimeout(120000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,300))});
  p.on('dialog',d=>{errors.push('Native '+d.message());d.dismiss()});
  const ask=p.locator('dialog.kin-ask');
  const release=process.env.PEOPLE_RELEASE==='1';
  const html=fs.readFileSync(release?'desktop/dist/index.html':'desktop/dist/map-test/index.html','utf8');
  const saveKey=release?'buddy-save':'fate-preview-save';
  await p.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({body:html,contentType:'text/html;charset=utf-8'}):r.abort());
  const boot=()=>p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&window.seasonMapTest?.state.spring.state.loaded);
  const click=(el,name)=>el.getByRole('button',{name,exact:true}).click();
  const album=p.locator('.album'),ink=p.locator('.ink');
  await p.goto(release?'http://people.test/':'http://people.test/?fate=1');await boot();
  await p.waitForFunction(()=>guideOn);
  await p.evaluate(()=>{speed=0;});await p.locator('.gd-x').first().click();await album.waitFor();
  await p.keyboard.press('Escape');
  assert(await album.isVisible());
  assert(await p.evaluate(()=>cardHolds()&&lifeFlags.peoplePending));
  if(process.env.SHOTS)await album.screenshot({path:process.env.SHOTS+'/album.png'});
  await click(album,'＋ 新建小人');
  await album.locator('.st-nameinput').fill('鹿小南');
  await album.getByLabel('感情关系').selectOption('dating');
  await click(album,'完成');await p.waitForFunction(key=>!!localStorage.getItem(key),saveKey);
  await p.reload();await boot();
  await p.waitForTimeout(1600);
  assert(await p.evaluate(()=>{
    speed=0;sim.mode='idle';sim.act=null;
    if(card){clearTimeout(card.timer);card=null;cardEl.hidden=true;}
    const c=loveBook.partner();
    if(!c||c.name!=='鹿小南'||loveBook.allowed({...c,child:true})||loveBook.allowed({...c,kin:'sister'}))return false;
    setContactsOpen(true);fillContacts();openContactActions(c.id);return true;
  }));
  assert(await p.evaluate(()=>{
    const c=loveBook.partner();
    const valid=[...contactsList.children].every(el=>el.querySelector('.heart-stats-row')&&!el.querySelector('.affinity'));
    setContactsOpen(false);speed=1;sim.t=720;sim.needs.energy=90;sim.needs.hunger=90;
    socialState.nextCall=1e8;socialState.nextVisit=1e8;
    return valid&&loveBook.respond(c,'visit')&&cardHolds();
  }));
  const box=p.locator('.reply-choice');
  const before=await p.evaluate(()=>[sim.t,loveBook.partner().love.points]);
  await p.waitForTimeout(1000);
  assert.equal(await p.evaluate(()=>sim.t),before[0]);
  assert.equal(await box.locator('button').count(),2);
  await box.waitFor({state:'hidden',timeout:36000});
  assert(await p.evaluate(points=>!socialState.guest&&loveBook.partner().love.points===points,before[1]));
  console.log('30s timeout, paused simulation, guest consent, meters passed');
  await p.evaluate(()=>{
    const c=loveBook.partner(),random=Math.random;
    try{
      Math.random=()=>.8;
      for(let i=0;i<80;i++){
        loveBook.act(c.id,'missYou');
        if(!remoteSocial)throw Error('Unable to start missYou');
        if(remoteSocial.item.talk.lines.some(t=>t.includes('看车次'))){
          for(let j=0;j<8&&remoteSocial;j++)tickSocial(10,performance.now());
          return;
        }
        remoteSocial=null;
      }
      throw Error('No train reply');
    }finally{Math.random=random}
  });
  await box.waitFor({timeout:5000});
  assert.match(await p.locator('.story-speech').innerText(),/我现在能去你家/);
  assert(await p.evaluate(()=>{
    const c=loveBook.partner();
    document.querySelector('.reply-choice button[aria-pressed=false]').click();
    return socialState.guest?.id===c.id&&socialState.guest.phase==='scheduled';
  }));
  assert(await p.evaluate(()=>{
    socialState.guest=null;
    const c=loveBook.partner();
    if(!requestIncomingCall(c.id,'heartCall'))return false;
    showIncomingCall();finishIncomingCall(true);return true;
  }));
  await box.waitFor();
  await box.locator('button[aria-pressed=true]').click();
  assert(await p.evaluate(()=>{
    const c=loveBook.partner();
    const old=sim.place;
    try{
      for(const dest of ['front','park','mall','bar','beach','disco']){
        sim.place=dest;
        const st=friendOutingState={id:c.id,count:1,dest,phase:'active',seen:[]};
        if(!loveBook.dateMoment(c,st))throw Error(dest);
        document.querySelector('.reply-choice button').click();
        if(loveBook.dateMoment(c,st))return false;
      }
      friendOutingState=null;sim.place='summer_test';
      return !loveBook.respond(c,'visit')&&!socialState.guest;
    }finally{sim.place=old;friendOutingState=null}
  }));
  await p.evaluate(()=>{
    const c=loveBook.partner(),random=Math.random;
    speed=0;sim.t=720;sim.needs.hygiene=90;
    function respond(roll,accept=true,who=c){
      Math.random=()=>roll;
      if(!loveBook.respond(who,'text'))throw Error('blocked '+roll);
      const box=document.querySelector('.story-choices.reply-choice');
      if(!storySpeechOpen()||!box||!cardHolds())throw Error('no story UI');
      const choice=box.querySelectorAll('button')[accept?0:1];
      choice.click();
      if(storySpeechOpen())throw Error('not dismissed');
    }
    try{
      loveBook.set(c,'both');
      respond(.1,false);
      if(friendOutingState)throw Error('declined');
      respond(.1);
      if(friendOutingState?.id!==c.id)throw Error('appointment');
      friendOutingState=null;
      const farm=window.springFarm.state;
      const total=()=>Object.values(farm.inv).reduce((a,b)=>a+b,0);
      const n=total();
      farm.unlocked=false;respond(.3);
      if(total()!==n)throw Error('locked');
      farm.unlocked=true;respond(.3);
      if(total()!==n+1)throw Error('inventory');
      const other={...c,name:'阿布',id:'other',love:null};
      socialState.contacts.push(other);loveBook.set(other,'both');
      respond(.1,false,c);respond(.1,true,other);
      if(!c.love.seen.checkin||!other.love.seen.checkin)throw Error('two sides');
      loveBook.set(c,'dating');respond(.1,false,c);
      if(!c.love.fight)throw Error('partner reaction');
      const raw=structuredClone(c.love);delete c.love;loveBook.restore(c,{love:raw});
      if(!c.love.seen.checkin)throw Error('save');
      if(!requestIncomingCall(other.id,'heartCall'))throw Error('call');
      showIncomingCall();
      if(incomingCall.querySelector('strong').textContent!=='暧昧对象阿布')throw Error('label');
    }finally{Math.random=random}
  });
  console.log('story choices, invitations, tablet, overlapping relationships and caller label passed');
  assert.deepEqual(errors,[]);
  console.log('visit, call, six destinations, seasonal exclusion passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
