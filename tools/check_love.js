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
    c.love.history.push('你睡了吗|还没¦怎么啦');
    addSocialMemory(c,'说想你了','你睡了吗　还没　怎么啦');
    for(let n=0;n<8;n++)addSocialMemory(c,'互发消息','聊天',[[true,'在吗'],[false,'在呀']]);
    addSocialMemory(c,'互发消息','聊天',[[true,'明天还去吗？'],[false,'去啊'],[false,'老地方见！']]);
    setContactsOpen(true);fillContacts();openContactActions(c.id);return true;
  }));
  const tap=key=>p.locator('.contact-actions [data-action="'+key+'"]').click();
  await tap('chat');assert(await p.locator('[data-action=video]').isVisible());await tap('root');
  await tap('love');
  const menuRect=await p.locator('.court-menu').boundingBox();
  assert(menuRect.x>=0&&menuRect.y>=0&&menuRect.x+menuRect.width<=1140&&menuRect.y+menuRect.height<=860);
  if(process.env.SHOTS)await p.locator('.court-menu').screenshot({path:process.env.SHOTS+'/court.png'});
  await p.locator('[data-action=overview]').click();
  const panel=p.locator('dialog.hearts[open]');
  await panel.waitFor();
  assert.equal((await panel.boundingBox()).width,menuRect.width);
  assert(await panel.evaluate(el=>getComputedStyle(el,'::backdrop').backgroundColor==='rgba(0, 0, 0, 0)'));
  const history=panel.locator('article');
  assert(await history.evaluate(el=>el.scrollHeight>el.clientHeight&&el.scrollHeight-el.scrollTop-el.clientHeight<2));
  assert.deepEqual(await history.locator('div').evaluateAll(nodes=>nodes.slice(0,3).map(n=>[n.className,n.textContent])),
    [['mine','你睡了吗'],['theirs','还没'],['theirs','怎么啦']]);
  assert.deepEqual(await history.locator('div').evaluateAll(nodes=>nodes.slice(-3).map(n=>[n.className,n.textContent])),
    [['theirs','明天还去吗？'],['mine','去啊'],['mine','老地方见！']]);
  for(const width of [310,370,540,820,1140]){
    await p.setViewportSize({width,height:width<500?660:860});
    await p.waitForTimeout(250);
    assert(await history.evaluate(el=>el.scrollHeight-el.scrollTop-el.clientHeight<2),'latest at '+width);
    assert(await panel.evaluate(el=>{
      const r=el.getBoundingClientRect(),house=document.querySelector('#view').getBoundingClientRect();
      return r.left>=house.left-.5&&r.right<=house.right+.5&&el.scrollWidth<=el.clientWidth;
    }),'romance width '+width);
  }
  if(process.env.SHOTS)await panel.screenshot({path:process.env.SHOTS+'/heart.png'});
  await click(panel,'关闭');await panel.waitFor({state:'hidden'});
  await p.evaluate(()=>{
    const c=loveBook.partner(),saved=structuredClone(c.love),start=sim.t;
    for(const place of ['home',...Object.keys(loveTrips),'flirt']){
      sim.place=place==='flirt'?'home':place;
      c.love=structuredClone(saved);
      if(place==='flirt')loveBook.set(c,'both');
      const seen=new Set();
      for(let i=0;i<120;i++){
        sim.t=start+i*360;loveBook.tick();
        if(i%20===19){
          const raw=JSON.parse(JSON.stringify({love:c.love}));
          delete c.love;loveBook.restore(c,raw);
        }
        const mode=['text','call','text','video'][i%4];
        const line=chatItem(mode,'friend','phone',c.id).talk.lines.join('|');
        if(seen.has(line))throw Error(place+' '+i+' '+line);
        seen.add(line);
      }
    }
    sim.t=start;sim.place='home';c.love=saved;
  });
  assert.equal(await p.evaluate(()=>{
    const c=loveBook.partner(),base=100.0000000000001,titles=new Set();
    for(const map of Object.keys(loveTrips)){
      sim.place=map;sim.t=base;loveBook.tick();
      setContactsOpen(true);fillContacts();openContactActions(c.id);
      if(contactActions.querySelector('[data-action=outing],[data-action=visit],[data-action=invite]'))throw Error('travel');
      closeContactActions();
      for(const dt of [0,360,2880,10080]){
        sim.t=base+dt;
        for(const mode of ['call','text','video']){
          const t=chatItem(mode,'friend','phone',c.id).talk;
          if(t.id!=='heart_talk')throw Error(t.title);
          if(titles.has(t.title))throw Error([map,dt,sim.t,c.love.start,t.title]);titles.add(t.title);
        }
      }
      sim.place='home';loveBook.tick();
    }
    sim.t=base;return titles.size;
  }),36);
  await p.evaluate(()=>{
    setContactsOpen(false);
    const c=loveBook.partner();
    if(card){clearTimeout(card.timer);card=null;cardEl.hidden=true;}
    withHeroHooks.push(id=>id===c.id);loveBook.open(c.id);
  });
  await click(panel,'约会小事');await click(panel,'靠着聊会儿');
  assert((await panel.innerText()).includes('从午饭聊到小时候'));
  await click(panel,'关闭');await panel.waitFor({state:'hidden'});
  for(const [hero,mate,text] of [['m','m','借一件男朋友的衬衫'],['f','f','交换一对女友手链'],['m','f','互换情侣杯'],['f','m','互换情侣杯']]){
    await p.evaluate(([hero,mate])=>{
      if(card){clearTimeout(card.timer);card=null;cardEl.hidden=true;}
      const c=loveBook.partner();look.gender=hero;c.look.gender=mate;
      loveBook.open(c.id);
    },[hero,mate]);
    await panel.getByText(text,{exact:true}).waitFor({timeout:3000});await click(panel,'关闭');await panel.waitFor({state:'hidden'});
  }
  await p.evaluate(()=>{withHeroHooks.pop();loveBook.open(loveBook.partner().id);});
  await click(panel,'更多');await click(panel,'分手');await click(ask,'取消');
  await click(panel,'分手');await click(ask,'确认分手');
  assert(await p.evaluate(()=>!loveBook.partner()));
  await click(panel,'关闭');await panel.waitFor({state:'hidden'});
  assert(await p.evaluate(()=>{
    const c=socialState.contacts.find(x=>x.name==='鹿小南');
    loveBook.set(c,'none','bold');c.affinity=80;
    function tryTalk(key,roll){
      const original=Math.random;
      try{Math.random=()=>roll;loveBook.act(c.id,key);}finally{Math.random=original;}
      if(!remoteSocial?.romance)throw Error(key+' missing '+[!!card,contactTalkUnavailable(true),storyLocked(),!!document.querySelector('dialog[open]'),phoneCall.phase,sim.place]);
      const lines=remoteSocial.item.talk.lines;
      speed=1;
      for(let i=0;i<=lines.length&&remoteSocial;i++)tickSocial(6,performance.now());
      speed=0;if(remoteSocial)throw Error('聊天未完成');return lines[1];
    }
    loveBook.act(c.id,'flirt');
    if(!remoteSocial?.romance||c.love.points!==0)return false;
    speed=1;sim.mode='down';tickSocial(6,performance.now());sim.mode='idle';speed=0;
    if(remoteSocial||c.love.points!==0)return false;
    const first=tryTalk('single',.1),second=tryTalk('single',.1);
    if(first===second||c.love.questions!==2||c.love.points!==0)return false;
    tryTalk('flirt',.9);if(c.love.points!==6)return false;
    tryTalk('flirt',.05);if(c.love.points!==4)return false;
    const raw=JSON.parse(JSON.stringify({love:c.love}));delete c.love;loveBook.restore(c,raw);
    if(c.love.questions!==2||c.love.points!==4)return false;
    for(let i=0;i<4;i++)tryTalk('flirt',.99);
    if(c.love.points!==18||c.love.earned!==20)return false;
    for(let i=0;i<2;i++){sim.t+=800;loveBook.completed(c);}
    if(loveBook.offer(c)||loveBook.menu(c,'love').some(([a])=>a==='heart-confess'))return false;
    const low=loveBook.odds(c);c.love.points=70;
    const mid=loveBook.odds(c);c.love.points=95;const high=loveBook.odds(c);
    if(!(low.cool>mid.cool&&low.awkward>mid.awkward&&high.accept>mid.accept&&loveBook.offer(c)))return false;
    peopleBook.resolve({cd:{kinId:c.id,title:'有句话想说'},o:{heart:'yes',text:'好',friendship:1}});
    if(loveBook.partner()!==c)return false;
    const duplicate={...c,id:'duplicate',love:null};loveBook.set(duplicate,'dating');if(duplicate.love)return false;
    return loveBook.partner()===c;
  }));
  assert.deepEqual(errors,[]);console.log('恋爱存档、旅行分段与分手通过');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
