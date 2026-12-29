// Run with node tools/check_household_work.js [compiled-desktop-page.html].
// Exercise actual switch buttons and the game's JSON save/load boundary.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||
    (fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:1480,height:1060},reducedMotion:'reduce'}),errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,460));});
    page.on('console',m=>{if(/Unknown translation/.test(m.text()))errors.push(m.text());});
    await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({
      path:process.argv[2]||'desktop/dist/index.html',contentType:'text/html; charset=utf-8'
    }):r.abort());
    await page.goto('http://household.test/',{timeout:90000});
    await page.waitForFunction(()=>typeof booted!=='undefined'&&booted&&window.household?.save!=null,null,{timeout:90000});
    await page.evaluate(()=>{
      lifeFlags.peoplePending=false;document.querySelector('dialog.kin[open]')?.close();
      closeGuide();closePicker();closeRing();prefs.guided=true;prefs.autosave=false;speed=0;
      Object.assign(sim,{place:'home',mode:'idle',act:null,item:null,talk:null,windup:null,
        idleUntil:Infinity,t:720,graceUntil:0});
      socialState.nextCall=socialState.nextVisit=1e10;cardMoment=rollCard=rollEvents=()=>false;
      for(const k in sim.needs)sim.needs[k]=85;
      setScale(50);fit();syncUI();hidePeerSay(true);popSay.hidden=true;household.open();
    });
    const a=action=>page.locator('#household [data-action="'+action+'"]').first().click({timeout:4500});
    await a('add');await a('f');await page.locator('#household-name').fill('May');
    await a('next');await a('partners');await a('next');await a('bed');await a('move');await a('close');
    await page.evaluate(()=>{
      const check=(ok,why)=>{if(!ok)throw Error(why);};
      const near=(x,y,why)=>check(Math.abs(x-y)<.0001,why+' '+x+' vs '+y);
      const owner=()=>household.members.find(p=>p.id==='p0');
      const go=id=>{
        household.open(id);
        const btn=document.querySelector('#household [data-action="switch"]');
        check(btn,'missing switch '+id);btn.click();
        check(household.activeId===id,'could not switch to '+id+' during '+sim.mode+' '+sim.act+
          ' '+document.querySelector('#household').innerText);
      };
      const reload=()=>{
        const s=JSON.parse(JSON.stringify(snapshot()));
        s.household.nextAt=1e9;restore(s);speed=0;lifeFlags.peoplePending=false;
        socialState.nextCall=socialState.nextVisit=1e10;hidePeerSay(true);
      };
      const tick=d=>{const from=sim.t;sim.t+=d;household.tick(from,sim.t,d);};
      const start=(act,item,d)=>{
        sim.player=true;sim.chosen={act,item};startAct(act);sim.s=sim.target;arrive();
        check(sim.mode==='act'&&sim.act===act,'could not start '+act);
        sim.actEnd=sim.t+d;
      };
      const completions=act=>{
        const text=spaced(buddyI18n.text('household.workDone',{
          a:owner().name,activity:buddyI18n.text('household.'+act)
        }));
        return Array.from(logEl.querySelectorAll('span')).filter(n=>n.textContent===text).length;
      };
      reload();
      springFarm.X.F.coins=31;springFarm.X.addItem('egg',3);
      const balance=()=>JSON.stringify([springFarm.X.F.coins,springFarm.X.F.inv]);
      const initial=balance();
      // Keep the reader tired so the mood outcome is deterministic.
      sim.needs.fun=40;sim.needs.energy=28;
      const book=pickItem('read');start('read',book,24);const end=sim.actEnd;
      go('p1');const other=JSON.stringify(sim.needs);tick(5);reload();
      check(book.vars.书&&owner().work.item.vars.书===book.vars.书,'book lost on background restore');
      go('p0');check(sim.item.vars.书===book.vars.书&&sim.actEnd===end,'book changed on switch');
      reload();check(sim.item.vars.书===book.vars.书&&sim.actEnd===end,'book lost on foreground restore');
      go('p1');tick(3);go('p0');go('p1');tick(16);
      check(!owner().work&&owner().mode==='idle','reading never completed');
      near(owner().needs.fun,40+EFFECT.read.fun*24,'reading progress');
      check(owner().moods.some(([k])=>k==='bookNap')&&!moods.has('bookNap'),'wrong mood recipient');
      check(JSON.stringify(sim.needs)===other,'wrong reading beneficiary');
      check(completions('read')===1,'wrong reading diary count');
      for(let i=0;i<5&&!owner().act;i++)tick(3);
      check(!owner().work&&owner().act,'autonomy did not resume');
      go('p0');check(completions('read')===1&&moods.has('bookNap'),'reading resolved twice');
      buddyI18n.apply('en');
      sim.needs.hunger=18;sim.needs.energy=40;
      const it=pickItem('cook');it.dish={...it.dish,fill:40,plus:{energy:8}};
      start('cook',it,18);const ready=sim.actEnd;
      go('p1');tick(4);reload();go('p0');
      check(sim.item.vars.食物===it.vars.食物&&sim.actEnd===ready,'dish or cook time changed');
      go('p1');tick(14);
      check(owner().work?.act==='eat'&&owner().mode==='walk'&&!sim.meal,'cooking did not lead to meal');
      go('p0');reload();
      check(sim.mode==='walk'&&sim.act==='eat'&&sim.meal?.vars.食物===it.vars.食物,'lost plate on the way to table');
      go('p1');
      for(let n=0;n<40&&owner().mode==='walk';n++)tick(1);
      check(owner().mode==='act'&&owner().act==='eat','failed to reach table');
      tick(6);const left=owner().work.meal.remaining;
      reload();go('p0');near(sim.meal.remaining,left,'meal progress');near(sim.actEnd,sim.t+left,'meal deadline');
      go('p1');
      const p=owner(),{rate,quality}=p.work.meal,h=p.needs.hunger,en=p.needs.energy;
      check(!sim.meal&&left>0,'plate transferred to wrong person');
      tick(left+.01);
      check(!sim.meal&&!p.work&&p.mode==='idle','meal did not finish');
      near(p.needs.energy,en-DECAY.energy*left+(quality==='burnt'?4:8),'meal bonus');
      near(p.needs.hunger,h+rate*left,'meal nutrition');
      check(completions('eat')===1,'wrong meal diary count');
      const energy=p.needs.energy;reload();go('p0');go('p1');tick(1);
      near(owner().needs.energy,energy-DECAY.energy,'duplicate bonus');
      check(!sim.meal&&!owner().work&&completions('eat')===1,'meal repeated after reload');
      // Two running activities, including one finishing under normal player
      // control. Restoring either one must not lose or restart the other.
      const run=d=>{const from=sim.t;step(d,d);household.tick(from,sim.t,d);};
      sim.needs.fun=30;
      const show=pickItem('tv');start('tv',show,14);
      go('p0');sim.needs.fun=40;
      const game=pickItem('computer');start('computer',game,16);
      run(3);go('p1');run(2);reload();go('p0');
      check(JSON.stringify(sim.item.vars)===JSON.stringify(game.vars),'game changed on restore');
      run(4);go('p1');
      check(JSON.stringify(sim.item.vars)===JSON.stringify(show.vars),'show changed on restore');
      run(5);
      check(sim.mode==='idle'&&owner().work?.act==='computer','one finish cleared both');
      near(sim.needs.fun,30+EFFECT.tv.fun*14,'TV progress');
      tick(2);go('p0');
      near(sim.needs.fun,40+EFFECT.computer.fun*16,'computer progress');
      check(!owner().work&&completions('computer')===1,'computer duplicated');
      check(!cookSaved(),'stale stove watcher');
      check(initial===balance(),'changed inventory or coins');
    });
    assert.deepEqual(errors,[]);
    console.log('PASS household work: read, cook, walk, eat, TV + PC, save/load, repeated switches, autonomy, rewards and inventory');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
