// Run against either minified desktop page. The public entry points are clicked here;
// scene setup and the exhaustive stock pass use the game's own handlers.
const english=process.argv.includes('--en');
const tr=(zh,en)=>english?en:zh;
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1600,height:1100}});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  p.setDefaultTimeout(12000);p.setDefaultNavigationTimeout(60000);
  const ev=(fn,...args)=>p.evaluate(fn,...args);
  const ready=()=>p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&window.townMarket,null,{timeout:30000});
  await p.goto(process.argv[2]||'http://127.0.0.1:8799/map-test/');await ready();
  if(english)await ev(()=>chooseLanguage("en"));
  await ev(()=>{
   lifeFlags.peoplePending=false;closeGuide();prefs.guided=true;prefs.autosave=false;speed=0;
   sim.mode='idle';sim.act=null;sim.idleUntil=Infinity;card=null;cardMoment=rollCard=rollEvents=()=>false;
   socialState.nextCall=socialState.nextVisit=1e12;
   for(const k in sim.needs)sim.needs[k]=90;
   prefs.scale=50;fit();setSettingsOpen(true);
  });
  const slider=p.locator('#volume-sfx');
  await p.waitForTimeout(580);
  const r=await slider.boundingBox();
  const knob=()=>ev(()=>parseFloat(getComputedStyle(document.querySelector('#volume-sfx').previousElementSibling,'::before').scale)||1);
  await p.mouse.move(r.x+10,r.y+16);await p.mouse.down();await p.waitForTimeout(270);
  assert(await knob()>1.22,'knob should expand');
  await p.mouse.move(r.x+r.width+15,r.y+16,{steps:8});await p.mouse.up();await p.waitForTimeout(450);
  assert.equal(await knob(),1);assert.equal(await slider.inputValue(),'100');
  await p.emulateMedia({reducedMotion:'reduce'});
  await slider.focus();await p.keyboard.down('Home');assert.equal(await knob(),1);await p.keyboard.up('Home');
  assert.equal(await slider.inputValue(),'0');
  console.log('PASS range hold, drag outside, release, reduced motion and keyboard');
  await ev(()=>{
   setSettingsOpen(false);
   window.enterMall=()=>{
    closeSocialSheet();closePicker();closeRing();sim.mode='act';sim.act='mall';sim.place='mall';sim.t=720;
    sim.down=null;sim.windup=null;sim.queue=[];sim.route=[[MALL.at,MALL.feet]];sim.s=0;sim.target=0;
    sim.graceUntil=Infinity;weather.kind='clear';weather.force='clear';arriveAt('mall');fit();
   };
   window.visitShop=id=>{
    closeSocialSheet();const it=MALL.items.find(x=>x.id===id);mallGoTo(it);
    if(mallS.goal){mallS.x=mallS.goal.x;stopAt(it);}
   };
   window.fair=name=>{
    closeSocialSheet();sim.place='park';sim.park={zone:'central'};
    for(let day=0;day<56;day++){sim.t=day*1440+720;if(festName()===name)break;}
    openFestStall(festStallsHere()[0]);
   };
   enterMall();stopAt(MALL.items.find(x=>x.id==='market'));
  });
  assert(await ev(()=>socialSheet.hidden&&!townMarket.hasGoods()));
  const tile=k=>p.locator('.town-tile[data-key="town_'+k+'"]');
  const buy=p.locator('.town-shop .fu-primary');
  const back=p.locator('.town-detail .fu-actions button').first();
  for(const n of [25,50,75,100]){
   await ev(n=>{prefs.scale=n;fit();visitShop('market');},n);
   await tile('milk').click();
   assert(await buy.evaluate(b=>{
    const box=b.closest('.social-sheet-content').getBoundingClientRect(),r=b.getBoundingClientRect();
    return r.top>=box.top-1&&r.bottom<=box.bottom+1&&r.right<=box.right+1;
   }),'confirmation should fit at '+n);
   await back.click();
  }
  await tile('seat').click();assert(await buy.isDisabled());await back.click();
  assert.equal(await ev(()=>springFarm.X.F.coins),8);
  await tile('milk').click();await buy.evaluate(b=>{b.click();b.click();});
  assert.deepEqual(await ev(()=>[springFarm.X.F.coins,springFarm.X.F.inv.town_milk]),[6,1]);
  await buy.click();assert.equal(await p.locator('.fu-nav button').count(),1);
  assert.match(await p.locator('.fu-detail').textContent(),english?/Brown Sugar Boba/:/黑糖珍奶/);
  await p.getByRole('button',{name:tr('卖一份','Sell one'),exact:true}).click();
  assert.deepEqual(await ev(()=>[springFarm.X.F.coins,!!springFarm.X.F.inv.town_milk,springFarm.X.F.unlocked]),[7,false,false]);
  await ev(()=>{prefs.scale=25;fit();fair('中秋节');});
  const special=p.locator('#picker .pk-item').filter({hasText:tr('限定小铺','Shop')});
  assert(await p.locator('#picker .pk-item').count()>1);
  await special.click();await tile('lantern').click();
  await ev(()=>sim.t+=1440);await buy.click();
  assert.equal(await ev(()=>springFarm.X.F.coins),7);
  console.log('PASS four sizes, automatic visit, cancel, insufficient funds, double click, resale and expired booth');
  const checks=await ev(()=>{
   const f=springFarm.X.F;
   f.coins=500;
   const sold=new Set(),stalls=new Set(),malls=new Set();
   let expected=500,errors=[];
   function shop(id){
    const mall=/^[a-z]+$/.test(id);
    if(mall){enterMall();visitShop(id);malls.add(id);}
    else{fair(id);pickBody.querySelector('.pk-item').click();stalls.add(id);}
    const panel=socialSheet.querySelector('.town-detail');
    for(const tile of socialSheet.querySelectorAll('.town-tile')){
     const key=tile.dataset.key,it=TOWN_GOODS[key];if(sold.has(key))continue;
     const count=()=>it.kind==='gift'?f.inv[key]:Number(townMarket.owned(key));
     tile.click();panel.querySelector('.fu-primary').click();expected-=it.cost;
     if(count()!==1||f.coins!==expected)errors.push(key);
     panel.querySelector('button').click();sold.add(key);
     if(it.kind!=='gift'){
      tile.click();if(panel.querySelector('.fu-primary').textContent!==uiLabel('去仓库'))errors.push('repeat '+key);
      panel.querySelector('button').click();
     }
    }
   }
   for(const id of new Set(Object.values(TOWN_GOODS).flatMap(i=>i.shops)))shop(id);
   closeSocialSheet();sim.place='home';sim.mode='idle';sim.act=null;remoteSocial=null;sim.t=720;arriveAt('home');fit();
   openRing('buddy');
   return [sold.size,malls.size,stalls.size,errors,Object.keys(f.inv).length,Object.keys(f.townDesigns).length];
  });
  assert.deepEqual(checks,[53,15,5,[],28,25]);
  await p.locator('.ring button').filter({hasText:tr('丢丢平板电脑','Buddy Tablet')}).first().click();
  await p.locator('.fu-grid .fu-cell').last().click();
  assert(await p.locator('.fu-detail button').first().evaluate(b=>{
    const main=b.closest('.fu-main').getBoundingClientRect(),r=b.getBoundingClientRect();
    return r.top>=main.top&&r.bottom<=main.bottom&&b.closest('.fu-gifts').querySelector('.fu-grid').scrollTop>0;
  }),'compact actions must remain visible at end of inventory');
  await p.locator(`.fu-cell[title="${tr('艾草香囊','Mugwort Sachet')}"]`).click();
  await p.getByRole('button',{name:tr('送人','Gift'),exact:true}).click();
  await p.locator('#picker .pk-item:enabled').first().click();
  assert(await ev(()=>!springFarm.X.F.inv.town_sachet&&phoneCall.kind==='gift'));
  await p.locator('.call-decline').click();await p.waitForFunction(()=>!phoneHolds());
  await ev(async()=>{await store.save(snapshot());});await p.reload();await ready();
  assert.deepEqual(await ev(()=>[townMarket.hasGoods(),springFarm.X.F.phase,Object.keys(springFarm.X.F.inv).length,Object.keys(springFarm.X.F.townDesigns).length]),[true,'none',27,25]);
  console.log('PASS 53 goods, 15 mall counters, 5 festivals, warehouse, gift call, reload without skipping farm');
  await p.emulateMedia({reducedMotion:'no-preference'});
  await ev(()=>{
   lifeFlags.peoplePending=false;closeGuide();speed=0;sim.place='home';sim.mode='idle';remoteSocial=null;prefs.scale=50;fit();
   FarmUI.computer('gift',springFarm.X.pcState());
  });
  await p.locator('.fu-tabs button').filter({hasText:tr('家装','Decor')}).click();
  await p.getByRole('button',{name:tr('去装修','Decorate'),exact:true}).click();
  const dialog=p.locator('dialog.workshop');
  const click=label=>dialog.getByRole('button',{name:label,exact:true}).first().click();
  const at=async(x,y)=>{
   const r=await dialog.locator('.ws-stage canvas').boundingBox();
   await p.mouse.click(r.x+x*r.width/342,r.y+y*r.height/174);
  };
  await click(tr('加一层','Add floor'));await click(tr('楼梯','Stairs'));await at(214,84);await click(tr('市集','Market'));
  assert.equal(await dialog.locator('[data-kind]').count(),15);
  await click(tr('海盐双人沙发','Sea Salt Loveseat'));await click(tr('原色','Original'));await at(85,35);
  await click(tr('墙纸','Wallpaper'));await click(tr('月兔','Moon Rabbits'));await at(85,25);
  await click(tr('完工','Done'));await dialog.locator('.ws-confirm .ws-yes').click();
  await ev(async()=>{await store.save(snapshot());});await p.reload();await ready();
  assert.deepEqual(await ev(()=>{const plan=homeLayout.saved.free;
   return [plan.items.some(i=>i.kind==='town_seat'),plan.paper[2].some(p=>p.endsWith('|town_rabbit'))];}),[true,true]);
  assert.deepEqual(errors,[]);
  console.log('PASS animated tablet → workshop, furniture placement, wallpaper, saved room');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
