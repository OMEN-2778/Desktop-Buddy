// External NPC to household spouse, through the compiled desktop UI only.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),
    args:['--no-sandbox']
  });
  try{
    const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'}),errors=[];
    page.on('pageerror',e=>errors.push(e.stack?.slice(0,460)||e.message));
    page.on('console',m=>{if(/Unknown translation/.test(m.text()))errors.push(m.text());});
    await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({
      path:process.argv[2]||'desktop/dist/index.html',contentType:'text/html; charset=utf-8'
    }):r.abort());
    const ev=(fn,arg)=>page.evaluate(fn,arg);
    const tap=(root,action)=>page.locator(root+' [data-action="'+action+'"]').first().click({timeout:5000});
    const quick=key=>tap('#contactActions',key),family=key=>tap('#household',key);
    const open=()=>ev(()=>{setContactsOpen(true);openContactActions('abu');});
    await page.goto('http://family-marriage.test/',{timeout:90000});
    await page.waitForFunction(()=>typeof booted!=='undefined'&&booted&&window.household?.save!=null,null,{timeout:90000});
    const before=await ev(()=>{
      lifeFlags.peoplePending=false;document.querySelector('dialog.kin[open]')?.close();
      closeGuide();closePicker();closeRing();
      prefs.guided=true;prefs.autosave=false;speed=0;
      Object.assign(sim,{place:'home',mode:'idle',act:null,item:null,talk:null,windup:null,idleUntil:Infinity,t:720,graceUntil:0});
      for(const k in sim.needs)sim.needs[k]=85;
      socialState.nextCall=socialState.nextVisit=1e10;cardMoment=rollCard=rollEvents=()=>false;
      setScale(50);fit();syncUI();hidePeerSay(true);popSay.hidden=true;
      if(!household.canMarryIn)throw Error('Rebuild the desktop page with the NPC wedding flow.');
      const c=contactFor('friend','abu');
      if(household.canMarryIn(c.id))throw Error('Ordinary friendship');
      c.affinity=63;c.kin='friend';c.name='Kai';c.look=doll.normalize({...c.look,name:c.name});
      peopleBook.syncWorld();loveBook.set(c,'dating');c.love.points=69;
      if(household.canMarryIn(c.id)||loveBook.canPropose(c))throw Error('Romance threshold');
      c.love.points=92;
      addSocialMemory(c,'测试','回忆');
      const check=(field,value)=>{
        const old=c[field];
        c[field]=value;
        if(household.canMarryIn(c.id)||loveBook.canPropose(c))throw Error(field);
        c[field]=old;
      };
      check('kin','sister');check('child',true);check('forgotten',true);check('family','dad');
      c.love.fight=true;
      if(household.canMarryIn(c.id)||loveBook.canPropose(c))throw Error('Unresolved argument');
      c.love.fight=false;
      const hero=household.members[0];
      hero.kid=true;
      if(household.canMarryIn(c.id)||loveBook.canPropose(c))throw Error('Child protagonist');
      hero.kid=false;
      if(!household.canMarryIn(c.id)||household.canMarryIn('mom'))throw Error('Wrong partner eligibility');
      return JSON.parse(JSON.stringify(snapshot()));
    });
    assert.equal(before.household,undefined);
    for(const lang of ['zh-CN','en']){
      const facts=await ev(locale=>{
        buddyI18n.apply(locale);
        // Stage a full house just for this synchronous menu render. No invalid
        // bed or relationship fixture is ever handed to the save functions.
        const members=household.members;
        try{
          for(let n=1;n<6;n++)members.push({...members[0],id:'p'+n,name:'Guest'+n});
          setContactsOpen(true);openContactActions('abu');
          const b=contactActions.querySelector('[data-action="marry-in"]');
          if(!b)throw Error('Missing full-house message');
          b.click();
          return [household.full,b.disabled,b.title,b.querySelector('small')?.textContent,
            buddyI18n.text('household.full'),document.getElementById('household').open];
        }finally{members.splice(1);setContactsOpen(false);}
      },lang);
      assert.deepEqual(facts,[true,true,facts[4],facts[4],facts[4],false]);
      await open();
      const btn=page.locator('#contactActions [data-action="marry-in"]');
      assert.equal(await btn.textContent(),lang==='en'?'Marry & move in':'结婚并搬入');
      assert.ok(await page.locator('#contactActions [data-action="outing"]').isEnabled());
      assert.ok(await btn.evaluate(b=>b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1));
      await quick('marry-in');
      await family('cancel');
      await ev(()=>{if(document.getElementById('household').open)document.querySelector('#household [data-action=close]').click();});
      const still=await ev(()=>[household.members.length,loveBook.partner()?.id,loveBook.partner()?.love.points,socialState.contacts.filter(c=>c.id==='abu').length]);
      assert.deepEqual(still,[1,'abu',92,1],'Cancel must not move in or marry anyone.');
    }
    await open();await quick('love');await quick('overview');
    await tap('dialog.hearts[open]','marry-in');
    assert.ok(!await page.locator('dialog.hearts[open]').count());
    await family('bed');
    await family('move');
    await family('ok');
    const saved=await ev(()=>{
      if(document.getElementById('household').open)document.querySelector('#household [data-action=close]').click();
      return JSON.parse(JSON.stringify(snapshot()));
    });
    const verify=save=>{
      const {members,pairs}=save.household;
      assert.equal(members.length,2);assert.equal(pairs.length,1);
      assert.equal(pairs[0].kind,'partners');assert.equal(pairs[0].married,true);
      assert.equal(pairs[0].heart,92);assert.equal(pairs[0].bond,63);
      assert.ok(Number.isFinite(pairs[0].wedding));
      assert.equal(members[1].name,'Kai');assert.equal(members[1].contactId,'abu');
      assert.equal(members[1].look.hair,before.social.contacts.find(c=>c.id==='abu').look.hair);
      assert.equal(members[1].bed,members[0].bed);
      assert.ok(!save.social.contacts.some(c=>c.id==='abu'));
      assert.equal(save.household.records.filter(r=>r.key==='wedding').length,1);
    };
    verify(saved);
    verify(await ev(raw=>{
      restore(raw);speed=0;
      if(!household.resident('abu')||household.canMarryIn('abu')||loveBook.partner()||meetWorldNpc({personId:'abu'}))throw Error('Duplicate identity after reload');
      return JSON.parse(JSON.stringify(snapshot()));
    },saved));
    assert.deepEqual(errors,[]);
    console.log('PASS NPC wedding eligibility, full house, both locales, cancel, bed, wedding and reload');
  }finally{await browser.close();}
})().catch(e=>{console.error(e.stack?.slice(0,1300)||e);process.exitCode=1;});
