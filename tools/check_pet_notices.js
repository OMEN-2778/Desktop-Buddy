// Run against the minified desktop build with the workshop enabled.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {chromium} = require('playwright');

const html = readFileSync(process.argv[2] || 'desktop/dist/index.html');
const errorLog = [];

async function open(browser, save) {
  const page = await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'});
  page.on('pageerror', error => errorLog.push(error.message));
  if (save) await page.addInitScript(raw => localStorage.setItem('buddy-save', JSON.stringify(raw)), save);
  await page.route('**/*', route => route.request().isNavigationRequest()
    ? route.fulfill({body:html,contentType:'text/html; charset=utf-8'}) : route.abort());
  await page.goto('http://test.local/');
  await page.waitForFunction(() => booted && !!workshop);
  await page.evaluate(() => {
    closeGuide();prefs.guided=true;prefs.autosave=false;speed=0;
    sim.place='home';sim.mode='idle';sim.act=null;sim.windup=null;wiping=false;
    cardMoment=rollCard=rollEvents=()=>false;
    socialState.nextCall=socialState.nextVisit=1e12;
  });
  return page;
}

const ringItem = (page, name) => page.getByRole('menuitem',{name,exact:true});

async function tapComputer(page) {
  const point = await page.evaluate(() => {
    const item=homeLayout.saved.free.items.find(i=>i.kind==='computer');
    const y=workshop.top(item),area=view.getBoundingClientRect();
    for(let row=2;row<12;row++)for(let col=2;col<14;col++){
      const wx=item.x+col,wy=y+row;
      const x=area.x+wx*area.width/W,sy=area.y+wy*area.height/workshop.height;
      if(document.elementFromPoint(x,sy)===view&&!buddyHit(wx,wy)&&!mailBubbleHit(wx,wy)&&workshop.hit(wx,wy)?.id===item.id)
        return [x,sy];
    }
    throw Error('Computer does not have a clickable pixel');
  });
  await page.mouse.click(...point);
}

async function noticeMenu(page) {
  await tapComputer(page);
  await ringItem(page,'宠物 ▸').click();
  await ringItem(page,'寻宠启事').click();
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    const page=await open(browser);
    await page.evaluate(() => {
      sim.t=7*1440+10*60;
      const state=PetRules.fresh(20),offers=PetRules.weekly(state,sim.t,D.pets.breeds);
      PetRules.adopt(state,offers[0],'栗子',sim.t);
      const legacy=JSON.parse(JSON.stringify(state));
      delete legacy.missing;
      Object.assign(legacy.pets[0],{status:'lost',returnAt:sim.t,affinity:86});
      legacy.banUntil=sim.t+5*PetRules.DAY;
      restorePets(legacy);
      homeLayout.open();
    });
    const editor=page.getByRole('dialog',{name:'装修房屋',exact:true});
    await editor.getByRole('button',{name:'完工',exact:true}).click();
    await editor.getByRole('alertdialog').getByRole('button',{name:'完工',exact:true}).click();
    assert.equal(await page.evaluate(() => homeLayout.saved.free.items.filter(i=>['feeder','mat'].includes(i.kind)).length),0);

    await tapComputer(page);
    const anchor=await page.evaluate(()=>ringCenter());
    for(const action of ['领养宠物','放弃领养','寻宠启事']) assert.equal(await ringItem(page,action).count(),0);
    await ringItem(page,'宠物 ▸').click();
    for(const action of ['领养宠物','放弃领养','寻宠启事']) assert.equal(await ringItem(page,action).count(),1);
    assert.deepEqual(await page.evaluate(()=>ringCenter()),anchor);
    await ringItem(page,'返回').click();
    assert.deepEqual(await page.evaluate(()=>ringCenter()),anchor);
    await ringItem(page,'宠物 ▸').click();
    await ringItem(page,'寻宠启事').click();
    await page.getByRole('button',{name:'栗子 · 可发布启事',exact:true}).click();
    await page.getByRole('button',{name:'发布启事',exact:true}).click();
    await page.getByRole('button',{name:'关闭宠物窗口'}).click();
    const saved=await page.evaluate(() => snapshot());
    assert.equal(saved.pets.missing.length,1);
    assert.equal(saved.pets.missing[0].searchReadyAt,saved.sim.t+1440);

    const reopened=await open(browser,saved);
    await noticeMenu(reopened);
    await reopened.getByRole('button',{name:'栗子 · 寻找中',exact:true}).click();
    assert.equal(await reopened.getByRole('button',{name:'接回家'}).count(),0);
    await reopened.close();
    saved.sim.t=saved.pets.missing[0].searchReadyAt;
    saved.sim.lastDay=Math.floor(saved.sim.t/1440)+1;
    const ready=await open(browser,saved);
    await noticeMenu(ready);
    await ready.getByRole('button',{name:'栗子 · 已找到',exact:true}).click();
    await ready.getByRole('button',{name:'接回家',exact:true}).click();
    const result=await ready.evaluate(() => ({
      pet:petState.pet.name,uid:petState.pet.uid,affinity:petState.pet.affinity,
      missing:petState.missing.length,kit:homeLayout.saved.free.items.filter(i=>i.kit).map(i=>i.kind)
    }));
    assert.deepEqual(result,{pet:'栗子',uid:saved.pets.missing[0].uid,affinity:86,missing:0,kit:['feeder','mat']});
    await ready.evaluate(() => {
      PetRules.escape(petState,sim.t,petEvent);
      const p=petState.pet;p.willReturn=false;
      sim.t=p.returnAt;
      tickPets(sim.t-1,sim.t);
    });
    assert.deepEqual(await ready.evaluate(() => [
      petState.pets.length,petState.missing.length,petState.missing[0].uid,
      homeLayout.saved.free.items.filter(i=>i.kit).length
    ]),[0,1,result.uid,0]);
    // A ready notice closes only when the new adoption actually succeeds.
    const adoptionSave=structuredClone(saved);
    adoptionSave.sim.t=adoptionSave.pets.banUntil;
    adoptionSave.sim.lastDay=Math.floor(adoptionSave.sim.t/1440)+1;
    const adopt=await open(browser,adoptionSave);
    const adoption=async()=>{
      await tapComputer(adopt);
      await ringItem(adopt,'宠物 ▸').click();
      await ringItem(adopt,'领养宠物').click();
      await adopt.locator('.pet-offer').first().click();
    };
    await adoption();
    const warning=adopt.getByText('确认领养后，之前走失的宠物将无法寻回。',{exact:true});
    await warning.waitFor({timeout:3000});
    await adopt.getByRole('button',{name:'我再考虑考虑',exact:true}).click();
    await adopt.getByRole('button',{name:'关闭宠物窗口'}).click();
    assert.equal(await adopt.evaluate(()=>petState.missing[0].replaced),false);
    await adoption();
    await adopt.getByRole('button',{name:'我明白',exact:true}).click();
    await adopt.getByRole('textbox',{name:'宠物名字'}).fill('杏仁');
    await adopt.getByRole('button',{name:'就叫这个！',exact:true}).click();
    const replaced=await adopt.evaluate(()=>snapshot());
    assert.equal(replaced.pets.pets.length,1);
    assert.equal(replaced.pets.pets[0].status,'pending');
    const checkClosed=async(page)=>{
      await noticeMenu(page);
      await page.getByRole('button',{name:'栗子 · 已结束',exact:true}).click();
      await page.getByText('你已经领养了新的宠物，这条寻宠启事已结束。',{exact:true}).waitFor();
      assert.equal(await page.getByRole('button',{name:'接回家'}).count(),0);
      assert.equal(await page.getByRole('button',{name:'发布启事'}).count(),0);
      assert.equal(await page.evaluate(()=>petState.pets.length),1);
    };
    await checkClosed(adopt);
    await adopt.close();
    const afterAdoption=await open(browser,replaced);
    await checkClosed(afterAdoption);
    assert.deepEqual(errorLog,[]);
    console.log('PASS: legacy loss, renovation, computer submenu, persisted notice, recovery, adoption cancellation and replacement cutoff after reload');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
