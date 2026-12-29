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
  async function computer(){
    await p.waitForTimeout(1500);
    await p.evaluate(()=>{
      speed=0;sim.t=720;sim.mode='idle';sim.act=null;sim.idleUntil=Infinity;
      if(card){clearTimeout(card.timer);card=null;cardEl.hidden=true;}
      openRing('computer');
    });
    await p.getByRole('menuitem',{name:'命运重来器'}).click();
    await album.waitFor();
  }
  await p.goto(release?'http://people.test/':'http://people.test/?fate=1');await boot();
  await p.waitForFunction(()=>guideOn);
  await p.evaluate(()=>{speed=0;});await p.locator('.gd-x').first().click();await album.waitFor();
  await p.keyboard.press('Escape');
  assert(await album.isVisible());
  assert(await p.evaluate(()=>cardHolds()&&lifeFlags.peoplePending));
  const fits=el=>{
    const r=el.getBoundingClientRect(),house=document.querySelector("#view").getBoundingClientRect();
    return getComputedStyle(el,'::backdrop').backgroundColor==='rgba(0, 0, 0, 0)' &&
      el.scrollWidth<=el.clientWidth && r.left>=house.left-.5 && r.right<=house.right+.5 && r.bottom<=innerHeight;
  };
  await p.waitForFunction(()=>document.documentElement.style.getPropertyValue('--kin-width'));
  assert(await album.evaluate(fits));
  if(process.env.SHOTS)await album.screenshot({path:process.env.SHOTS+'/album.png'});
  assert.equal(await album.getAttribute('data-page'),'list');
  assert.equal(await album.locator('.st-nameinput').count(),0,'No active person before selection');
  const mom=album.locator('[data-id=mom]'),back=album.locator('[data-act=back]');
  const oldMom=await p.evaluate(()=>contactFor('mom').affinity);
  await mom.click();await click(album,'关系紧张');await click(album,'否 · 接手果园');
  await click(album,'性格');await click(album,'外向');
  await back.click();assert.equal(await p.evaluate(()=>contactFor('mom').affinity),oldMom,'Draft must not modify contacts');
  await mom.click();assert.equal(await album.getByRole('button',{name:'关系紧张'}).getAttribute('aria-pressed'),'true');
  await back.click();
  await click(album,'＋ 新建小人');
  const draftName=album.locator('.st-nameinput');
  await draftName.fill('');await click(album,'造型');await album.locator('.st-random').click();
  await click(album,'完成');assert.equal(await draftName.inputValue(),'','Wardrobe changes must not fill blank names');
  await draftName.fill(await p.evaluate(()=>nameOf()));await click(album,'完成');
  assert(await album.locator('output.kin-error').isVisible(),'Reject a duplicate player name');
  await draftName.fill('小满月');
  const role=album.getByLabel('与主角的关系');
  await role.selectOption('dad');await ask.waitFor();await p.keyboard.press('Escape');
  await ask.waitFor({state:'hidden'});assert.equal(await role.inputValue(),'friend');
  await role.selectOption('sister');
  await click(album,'造型');
  assert.equal(await album.locator('.kin-palette[open]').count(),0,'Palettes start collapsed');
  assert(await album.locator('.st-panel.on .kin-palette').evaluate(el=>el.clientWidth>=.9*el.parentElement.clientWidth),'Color drawer fills the row');
  await album.locator('.st-panel.on summary').click();await album.locator('.st-panel.on .st-swatch').first().click();
  assert.equal(await album.locator('.kin-pencil').count(),6);
  await album.locator('.st-panel.on .kin-pencil').click();
  for(const width of [310,370,540,820,1140]){
    await p.setViewportSize({width,height:width<500?660:860});
    await p.waitForTimeout(250);
    assert(await ink.evaluate(fits),'drawing width '+width);
    assert(await album.evaluate(fits),'album width '+width);
  }
  assert.match(await ink.locator('header b').innerText(),/^自由绘制/);
  assert(await ink.evaluate(fits));
  if(process.env.SHOTS)await ink.screenshot({path:process.env.SHOTS+'/ink.png'});
  await ink.locator('.ink-grid').click({position:{x:48,y:50}});
  const replace=ink.locator('[data-toggle=replace]');
  await replace.check();
  await click(ink,'撤回');assert(!await replace.isChecked());
  await click(ink,'重做');await click(ink,'取消');await click(ask,'取消');assert(await ink.isVisible());assert(await replace.isChecked());
  await click(ink,'撤回');await click(ink,'撤回');
  assert(await ink.locator('[data-act=undo]').isDisabled());
  await ink.locator('.ink-grid').click({button:'right',position:{x:10,y:30}});
  assert(await ink.locator('[data-act=undo]').isDisabled());
  await click(ink,'重做');await click(ink,'取消');await click(ask,'取消');assert(await ink.isVisible());await click(ink,'穿上');
  await click(album,'完成');if(process.env.SHOTS)await ask.screenshot({path:process.env.SHOTS+'/dialog.png'});await click(ask,'确认切换');await p.waitForFunction(key=>!!localStorage.getItem(key),saveKey);
  await p.reload();await boot();
  assert(await p.evaluate(()=>{
    speed=0;const c=socialState.contacts.find(c=>c.kin==='sister');
    return c?.look.ink.hair.front&&c.name==='小满月'&&!lifeFlags.peoplePending&&peopleBook.orchard()&&
      !!chatItem('call','mom').talk.lines.length&&contactFor('mom').affinity===10&&contactFor('dad').affinity>70&&
      CNY_STEPS.every(step=>peopleBook.holiday(step.id,'home')&&peopleBook.holiday(step.id,'farm'));
  }));
  console.log('新档、亲友、手绘、春节分支通过');
  const frames=await p.evaluate(()=>{
    const dot=i=>({front:{[i]:'#010203'},back:{[i]:'#010203'},sit:{[i+40]:'#010203'}});
    const tests=[];
    for(const slot of ['hair','face','acc','pin','top','bottom','socks']){
      const head=['hair','face','acc'].includes(slot);
      for(const bob of [0,1])for(const pose of ['front','sit','back']){
        const n=head?87:367,l={...look,ink:{[slot]:dot(n)}},f={bob,sitting:pose==='sit'};
        let buf=pose==='back'?doll.pixelsBack(l,f):doll.pixels(l,f);
        if(pose==='sit')buf=doll.sitPixels(buf,l,undefined,bob);
        const at=[];for(let k=0;k<560;k++)if(buf[4*k]===1&&buf[4*k+1]===2&&buf[4*k+2]===3)at.push(k);
        if(at.length!==1||at[0]!==n+(head?bob*20:0)+(pose==='sit'?40:0))tests.push({slot,bob,pose,at});
      }
    }
    return tests;
  });
  assert.deepEqual(frames,[]);console.log('42 组逐帧锚点通过');
  await computer();await mom.click();
  await p.setViewportSize({width:370,height:380});await p.waitForTimeout(300);
  assert(await album.evaluate(fits));
  assert(await album.evaluate(el=>{
    const body=el.querySelector('.album-scroll');
    return body.getBoundingClientRect().top>=el.querySelector('header').getBoundingClientRect().bottom-.5 &&
      body.scrollHeight>body.clientHeight && body.scrollWidth===body.clientWidth;
  }));
  await click(album,'亲密');await click(album,'取消');
  await p.setViewportSize({width:370,height:660});
  assert(await ask.evaluate(fits));
  await click(ask,'放弃修改');await p.setViewportSize({width:1140,height:860});
  assert.equal(await p.evaluate(()=>contactFor('mom').affinity),10);
  await p.setViewportSize({width:1140,height:860});
  assert(await p.evaluate(()=>{
    sim.t=720;
    const cd=peopleBook.chance(null,{seen:[]});if(!cd)return false;
    const c=contactFor(null,cd.kinId),before=c.affinity;
    peopleBook.resolve({cd,o:cd.a.out[0]});
    return c.affinity===before+2&&c.memories.length&& !peopleBook.chance('visit',{seen:[]});
  }));
  console.log('电脑入口、小屏、取消、机会卡通过');
  await p.evaluate(()=>{sim.windup=null;openWardrobe()});
  await p.locator('#studio .st-tabs [data-tab="acc"]').click();
  await p.locator('#studio .st-panel.on .kin-pencil').click();
  await click(ink,'随头部');
  await ink.locator('.ink-grid').click({position:{x:90,y:60}});
  await click(ink,'随身体');
  await ink.locator('.ink-grid').click({position:{x:110,y:285}});
  assert(await ink.evaluate(fits));
  if(process.env.SHOTS)await ink.screenshot({path:process.env.SHOTS+'/pins.png'});
  await click(ink,'穿上');
  assert(await p.evaluate(()=>{closeWardrobe();return !!(look.ink.acc.front&&look.ink.pin.front)}));
  console.log('主角造型室双层饰品通过');
  await p.evaluate(()=>{
    const old=JSON.parse(JSON.stringify(snapshot()));
    delete old.flags.peoplePending;delete old.flags.orchardRoute;
    for(const c of old.social.contacts){delete c.kin;delete c.nickname;delete c.customTraits;}
    old.social.contacts=old.social.contacts.filter(c=>!c.id.startsWith('kin_'));
    Object.assign(old.springFarm,{letter:1,phase:'done',unlocked:true,welcomed:true,coins:87,beds:{1:{crop:'carrot',progress:1,watered:0,at:50,picks:0}},animals:[{kind:'chicken',id:'ch1',name:'瓜子',love:6,day:0}],ledger:[{t:100,note:'旧账'}]});
    localStorage.setItem(SAVE_KEY,JSON.stringify(old));booted=false;
  });
  await p.reload();await boot();await p.waitForTimeout(1500);
  assert(await p.evaluate(()=>!guideOn&&!lifeFlags.peoplePending&&!peopleBook.orchard()&&!!look.ink.pin.front));
  await computer();await mom.click();await click(album,'否 · 接手果园');await click(album,'完成');await click(ask,'确认切换');
  await p.waitForTimeout(350);await p.reload();await boot();
  assert(await p.evaluate(()=>{
    const F=springFarm.state;
    return F.coins===87&&F.beds[1].crop==='carrot'&&F.ledger[0].note==='旧账'&&F.animals[0].name==='瓜子'&&F.phase==='done'&&peopleBook.orchard()&&mailState().box.some(l=>l.orchardHandover);
  }));
  assert(await p.evaluate(()=>{
    peopleBook.switchRoute('family');peopleBook.switchRoute('orchard');
    return mailState().box.filter(l=>l.orchardHandover).length===1;
  }));
  console.log('旧档开通后换线、账本、动物、地块、交接信通过');
  await Promise.all([p.waitForEvent('load'),p.evaluate(()=>resetSave())]);await boot();
  await p.waitForFunction(()=>guideOn);await p.evaluate(()=>{speed=0;});await p.locator('.gd-x').first().click();await album.waitFor();
  await click(album,'沿用原设定');
  assert(await p.evaluate(()=>{
    springFarm.sendLetter();peopleBook.switchRoute('orchard');
    return mailState().box.filter(l=>l.springFarm).length===1&&mailState().box.find(l=>l.springFarm).name==='桑禾';
  }));
  console.log('重生、未读信件换线通过');
  await p.evaluate(()=>{
    sim.t=720;speed=4;sim.mode='idle';sim.act=null;sim.idleUntil=Infinity;
    if(card){clearTimeout(card.timer);card=null;cardEl.hidden=true;}
    socialState.nextCall=socialState.nextVisit=1e12;cardMoment=rollCard=rollEvents=()=>false;
    readMail();setDiaryOpen(false);
    sim.dest='spring_test';sim.outBack=null;sim.outWhy=null;command('go_out');sim.windup=null;startAct('go_out');sim.s=sim.target;arrive();
  });
  await p.waitForFunction(()=>springFarm.state.phase==='meet'&&!wiping);
  await p.evaluate(()=>seasonMapTest.ctl().go(3,120));await p.waitForTimeout(600);
  const v=await p.locator('#view').boundingBox(),[cam,h,mx]=await p.evaluate(()=>[seasonMapTest.ctl().state.camera||0,seasonMapTest.ctl().canvas.height,springFarm.mom.x]);
  await p.mouse.click(v.x+(mx-cam)/342*v.width,v.y+90/h*v.height);
  let seen=0;
  for(let i=0;i<35;i++){
    await p.waitForFunction(k=>springFarm.state.phase==='done'||springFarm.speech.open&&springFarm.lines>k,seen);
    if(await p.evaluate(()=>springFarm.state.phase==='done'))break;
    seen=await p.evaluate(()=>springFarm.lines);
    await p.waitForTimeout(360);
    const choice=p.locator('.story-choices button').first();
    if(await choice.isVisible())await choice.click();
    else await p.locator('.story-bubble').first().click();
  }
  assert(await p.evaluate(()=>{
    const f=springFarm.state;
    if(!f.pearPromise||f.phase!=='done'||JSON.stringify(f.storyLog).includes('妈妈的嘱咐'))return false;
    f.firstHarvest=true;springFarm.roll();if(!f.pearPromise)return false;
    f.pickedPear=true;springFarm.roll();springFarm.roll();
    return !f.pearPromise&&mailState().box.filter(l=>l.title==='一颗梨的回信').length===1;
  }));
  assert.deepEqual(errors,[]);console.log('桑禾迎接、看房、下地与果园交接通过');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
