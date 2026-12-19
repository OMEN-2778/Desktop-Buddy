// Run against a release build. Never touch an actual desktop save.
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1600,height:1100}}),errors=[];
  const html=fs.readFileSync(process.argv[2]||'desktop/dist/index.html','utf8');
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({body:html,contentType:'text/html;charset=utf-8'}):r.abort());
  await p.goto('http://home.local/');await p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&guideOn);
  await p.evaluate(()=>{
   lifeFlags.peoplePending=false;closeGuide();prefs.guided=true;speed=0;
   sim.t=720;sim.mode='idle';sim.act=sim.windup=null;sim.idleUntil=Infinity;
   cardMoment=rollCard=rollEvents=()=>false;
   festToday=()=>T.festivals.find(x=>x.name==='端午节');fbTick();
  });
  await p.waitForTimeout(1300);
  for(const scale of [25,50,75,100]){
   await p.evaluate(s=>{
    setScale(s);showSay('那明天一起去吧。');
    showPeerSay('明天有空吗？一起去公园吧。','阿布：',contactFor('friend','abu'));
    peekDiary('一天结束了。');
   },scale);
   await p.waitForTimeout(650);
   await p.evaluate(scale=>{
    const rect=selector=>document.querySelector(selector).getBoundingClientRect();
    const f=rect('#festBanner'),v=rect('#view'),n=rect('#needs'),t=rect('#skybar');
    if(!(f.width>0&&n.bottom<f.top&&t.bottom<f.top&&f.bottom<v.top&&Math.abs(f.left-n.left)<1))throw Error('festival position '+scale);
    if(scale>=75 && (rect('#peerHud').right>n.left||rect('#popSay').right>n.left||rect('#diaryBox').left<n.left||n.left<v.left+v.width/2))throw Error('columns '+scale);
    for(const selector of ['#needs','.fb-act','#moodFace',...(scale>=75?['#diaryBox']:[])]){
     const r=rect(selector),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
     if(!hit?.closest(selector))throw Error('blocked '+selector+' at '+scale+' by '+hit?.className);
    }
   },scale);
  }
  await p.evaluate(()=>{
   hidePeerSay(true);setScale(75);
   if(!startContactTalk('mom'))throw Error('automatic chat');
   setContactsOpen(true);openContactActions('abu','chat');const why=contactActions.querySelector('[data-action=text]').outerHTML;contactActions.querySelector('[data-action=text]').click();
   if(remoteSocial?.item.how!=='player'||remoteSocial.item.contactId!=='abu'||!contactTalkUnavailable(true))throw Error('manual text '+[why,remoteSocial?.item.how,remoteSocial?.item.contactId,contactTalkUnavailable(true)]);
   remoteSocial=null;startContactTalk('dad');loveBook.act('abu','single');
   if(!remoteSocial?.romance||remoteSocial.item.contactId!=='abu'||!contactTalkUnavailable(true))throw Error('manual romance');
   remoteSocial=null;setSettingsOpen(true);
  });
  await p.waitForTimeout(650);
  await p.locator('#setPop').getByRole('button',{name:'保存',exact:true}).click({timeout:4000});
  await p.waitForFunction(()=>saveReceipt.dataset.state==='done');
  if(process.env.SHOTS)await p.locator('#widget').screenshot({path:process.env.SHOTS+'/receipt.png'});
  await p.evaluate(async()=>{
   const original=store.save,saveButton=[...setPop.querySelectorAll('button')].find(b=>b.textContent==='保存');
   try{
    store.save=async()=>{throw Error('空间不足');};
    const pending=saveFromSettings(saveButton);
    if(!saveButton.disabled||saveReceipt.dataset.state!=='writing')throw Error('no write feedback');
    await pending;
    if(saveButton.disabled||saveReceipt.dataset.state!=='error'||!saveReceipt.textContent.includes('空间不足'))throw Error('no failure feedback');
   }finally{store.save=original}
   await saveGame();
   if(saveReceipt.dataset.state!=='error')throw Error('automatic save replaced feedback');
   saveReceipt.hidden=true;setSettingsOpen(false);prefs.autosave=false;
   for(const key of Object.keys(windowState)){
    for(const [button,state] of [['air','open'],['shade','drawnOpen'],['air','drawn'],['shade','closed']]){
     useFurniture(key);ringPick('pane:'+button);render();
     if(windowState[key]!==state)throw Error(key+' '+state);
    }
   }
  });
  for(const kind of ['bathtub','atelier_bathtub'])for(const flip of [false,true]){
   await p.evaluate(({kind,flip})=>{
    const item=(kind,x,floor=0,lift=1)=>({kind,x,floor,id:kind,lift,flip});
    const bath=item(kind,90,1),mat=item('cats_bunny',190,0,-3);
    const windows=['win_bed','win_study','win_living','round','arch_window','set_drape','set_moon','set_flags','set_awning'].map((id,n)=>item(id,10+50*(n%5),n<5?0:1,19));
    const items=[item('entry',10),item('bed',32,1),bath,item('toilet',130,1),item('table',32),item('stove',62),item('fridge',120),mat,item('slipcover_sofa',190),...windows];
    const free={version:2,floors:2,paper:Array.from({length:2},()=>Array(8).fill('warm')),items,stairs:[{floor:0,bay:7,x:308}],walls:[]};
    homeLayout.install({...homeLayout.saved,free});workshop.resetActors();fit();
    if(!workshop.active())throw Error('plan');
    if(workshop.hit(mat.x+13,workshop.top(mat)+20)?.id!==mat.id)throw Error('bed occluded');
    for(const i of windows){
     for(const [button,state] of [['air','open'],['shade','drawnOpen'],['shade','open'],['air','closed']]){
      workshop.interact(homeLayout.saved.free.items.find(t=>t.id===i.id));ringPick('pane:'+button);render();
      if(homeLayout.saved.free.items.find(t=>t.id===i.id).state!==state)throw Error(i.id+' '+state);
     }
    }
    workshop.interact(bath);
    if(sim.windup?.act!=='bath')throw Error('bath not requested');
    sim.windup=null;startAct('bath',true);sim.s=sim.target;arrive();render();
    if(sim.act!=='bath'||D.bathHead[1]!==workshop.top(bath)+4)throw Error('bath position');
   },{kind,flip});
   if(process.env.SHOTS)await p.locator('#view').screenshot({path:process.env.SHOTS+'/'+kind+flip+'.png'});
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: 4 HUD scales, contact priorities, save states, 9 window types, pet bed occlusion, both bath orientations');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
