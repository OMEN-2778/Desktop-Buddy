// Run against a built game. Each test uses a fresh Chromium storage context.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8786/';
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({viewport:{width:1200,height:940},reducedMotion:'no-preference'});
    const errors = [];
    page.on('pageerror', e=>errors.push(e.message));
    const ready = async () => {
      await page.waitForFunction(()=>typeof booted!=='undefined' && booted);
      await page.waitForTimeout(1500);
      await page.evaluate(()=>{
        closeGuide();closePicker();closeSocialSheet();closePetPanel();speed=0;
        clearTimeout(card?.timer);card=null;cardEl.hidden=cardRes.hidden=true;dimHouse(false);prefs.autosave=false;
        socialState.nextCall=socialState.nextVisit=1e9;
        cardMoment=rollCard=rollEvents=()=>false;
      });
    };
    await page.goto(base);await ready();
    await page.evaluate(()=>{openGuide();closeGuide();});
    await page.waitForTimeout(540);
    assert.deepEqual(await page.evaluate(()=>[guideOn,guideSlot.classList.contains('open'),guideEl.hidden]),[false,false,true]);
    await page.evaluate(()=>{
      setSettingsOpen(true);setSettingsOpen(false);setSettingsOpen(true);
      setDiaryOpen(true);setDiaryOpen(false);setDiaryOpen(true);
    });
    await page.waitForTimeout(400);
    assert.deepEqual(await page.evaluate(()=>[setPop.hidden,diaryPop.hidden]),[false,false]);
    await page.evaluate(()=>{setSettingsOpen(false);setDiaryOpen(false);});
    assert.deepEqual(await page.evaluate(async()=>{
      if(saving)await saving;
      const realSave=store.save, writes=[];
      let release;
      store.save=async data=>{
        if(!writes.length)await new Promise(done=>{release=done;});
        writes.push([data.sim.t,data.sim.needs.social,data.look.name]);
      };
      try {
        sim.t=100;sim.needs.social=60;look.name='一';
        const first=saveGame();
        sim.t=200;sim.needs.social=65;look.name='二';
        const second=saveGame();
        sim.t=300;sim.needs.social=70;look.name='三';
        release();await Promise.all([first,second]);
        return [writes[1],JSON.parse(localStorage.getItem('buddy-look-v2')).name];
      }finally{store.save=realSave;}
    }),[[200,65,'二'],'二']);
    const save=await page.evaluate(async()=>{
      sim.t=720;sim.mode="idle";sim.act=null;prefs.autosave=true;await saveGame();
      const data=JSON.parse(localStorage.getItem(SAVE_KEY));
      data.look.name='小满';data.savedAt=1;
      return data;
    });
    assert.deepEqual(await page.evaluate(()=>{
      const before=localStorage.getItem(SAVE_KEY);
      sim.t+=10;openFriendHousePreview('cream');
      const opened=!!friendHousePreview;
      window.dispatchEvent(new Event('pagehide'));closeFriendHousePreview();
      return [opened,localStorage.getItem(SAVE_KEY)===before];
    }),[true,true]);
    const upload = data=>page.locator('#importSave').setInputFiles({
      name:'buddy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))
    });
    await upload({...save,sim:{...save.sim,queue:'invalid'}});
    await page.waitForTimeout(300);
    assert.ok(await page.evaluate(()=>booted&&JSON.parse(localStorage.getItem(SAVE_KEY)).look.name==='三'));
    await page.evaluate(()=>{
      const write=store.save;
      store.save=async data=>{await new Promise(r=>setTimeout(r,350));return write(data);};
      void saveGame();
    });
    await Promise.all([page.waitForEvent('load'),upload(save)]);
    await ready();
    assert.equal(await page.evaluate(()=>nameOf()),'小满');
    await page.evaluate(()=>{sim.t=720;sim.mode='idle';sim.act=null;openRing('buddy');});
    await page.waitForTimeout(520);
    await page.getByRole('menuitem',{name:'装修房屋'}).click();
    assert.ok(await page.evaluate(()=>workshop.editing), JSON.stringify(await page.evaluate(()=>[wiping,homeGuestPresent(),cardHolds(),sim.place,ringOf,lastSaid])));
    const dialog=page.locator('dialog.workshop'), palette=dialog.locator('.ws-colors');
    await dialog.locator('.ws-cards button').first().click();
    for(const [width,height] of [[360,300],[760,490],[1200,940]]){
      await page.setViewportSize({width,height});
      await page.waitForTimeout(350);
      assert.ok(await palette.evaluate(el=>{
        const a=el.getBoundingClientRect(),b=el.closest('dialog').getBoundingClientRect();
        return a.height>20&&a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1;
      }), 'Palette outside '+width+'×'+height);
    }
    await dialog.getByRole('button',{name:'墙纸',exact:true}).click();
    assert.ok(await palette.isVisible());
    await page.keyboard.press('Escape');
    await palette.waitFor({state:'hidden'});
    assert.ok(await dialog.isVisible());
    assert.deepEqual(errors,[]);
    console.log('PASS: rapid toggles, queued saves, import, preview isolation and workshop resizing');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
