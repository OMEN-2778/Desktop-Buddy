// Exercise the real card pipeline and the shared tablet wallet on the desktop page.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||
    (fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,140));});
    await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({
      path:process.argv[2]||'desktop/dist/index.html',contentType:'text/html;charset=utf-8'
    }):r.fulfill({status:204}));
    await page.goto('http://spending.test/',{timeout:90000});
    await page.waitForFunction(()=>typeof booted!=='undefined'&&booted&&window.household?.save!=null,null,{timeout:90000});
    await page.evaluate(()=>{
      lifeFlags.peoplePending=false;document.querySelector('dialog.kin[open]')?.close();closeGuide();closePicker();closeRing();
      prefs.guided=true;prefs.autosave=false;speed=0;
      Object.assign(sim,{place:'home',mode:'idle',act:null,item:null,talk:null,windup:null,idleUntil:Infinity,t:720});
      socialState.nextCall=socialState.nextVisit=1e10;cardMoment=rollCard=rollEvents=()=>false;
      const X=springFarm.X;
      X.F.coins=15;X.F.inv={egg:3,[Object.keys(X.CROP)[0]]:5,pearl:2};
      summerLife.B().stock=['a','b'];
    });
    const account=()=>page.evaluate(()=>{
      const f=springFarm.X.F;
      return {coins:f.coins,items:{...f.inv},stock:f.bay.stock.slice(),entries:f.ledger.length};
    });
    const act=async(title,key,auto)=>{
      await page.evaluate(({title,key,auto})=>{
        const cd=CARDS.find(c=>c.title===title);
        if(!cd)throw Error('Missing card '+title);
        showCard(cd);chooseCard(key,auto);
      },{title,key,auto});
      if(!auto){
        await page.waitForFunction(()=>card?.phase==='result');
        await page.evaluate(()=>closeResult());
      }
      await page.waitForFunction(()=>!card);
    };
    // The same permission boundary applies to a single-resident save.
    assert.equal(await page.evaluate(()=>household.multiple),false);
    await act('珍珠贩子','a',true);
    assert.equal((await account()).coins,15);
    await act('珍珠贩子','a',false);
    assert.equal((await account()).coins,14);
    const scanned=await page.evaluate(async()=>{
      const check=(condition,msg)=>{if(!condition)throw Error(msg);};
      for (const c of CARDS) {
        const next=cardAutoChoice(c);
        if(next==='skip')check(['a','b'].every(k=>c[k].out.some(cardNeedsPlayer)),c.title+' should have a safe choice');
        else check(c[next].out.every(o=>!cardNeedsPlayer(o)),c.title+' unsafe choice');
      }
      const option=(label,...out)=>({label,out:out.map(o=>({text:label,need:{},...o}))});
      const safe=option('All good',{friendship:1},{});
      const cardOf=(a,b)=>({title:'Plans',text:'What do you think?',a,b});
      // The second outcome alone may cost a friendship or start a fight.
      for(const o of [{householdBond:-1},{householdTension:true},{friendship:-2},{heart:'fight'},
                      {farm:{item:{egg:-1}}},{bay:{loseStock:true}},{bay:{coins:-1}}]){
        const dangerous=option('Risky',{friendship:3},o);
        check(cardAutoChoice(cardOf(dangerous,safe))==='b','Unsafe A '+JSON.stringify(o));
        check(cardAutoChoice(cardOf(safe,dangerous))==='a','Unsafe B '+JSON.stringify(o));
        check(cardAutoChoice(cardOf(dangerous,dangerous))==='skip','Should skip '+JSON.stringify(o));
      }
      for(const emo of ['scared','embarrassed','sad','angry','bored']){
        const moody=option('Risky',{}, {mood:{emo,pts:3}});
        check(cardAutoChoice(cardOf(moody,safe))==='b',emo+' risk');
      }
      const rand=Math.random;
      try{
        for(const [r,k] of [[.05,'a'],[.95,'b']]){
          Math.random=()=>r;
          check(cardAutoChoice(cardOf(safe,safe))===k,'Tie breaker '+k);
        }
      }finally{Math.random=rand;}
      // Capture the real one-minute callback, including its stale-card guard.
      function arm(cd) {
        const schedule=window.setTimeout;
        let expire,id;
        try{
          window.setTimeout=(fn,ms,...args)=>{
            const handle=schedule(fn,ms,...args);
            if(ms===CARD_WAIT){expire=fn;id=handle;}
            return handle;
          };
          showCard(cd);
        }finally{window.setTimeout=schedule;}
        check(typeof expire==='function'&&id===card.timer,'Missing countdown');
        return expire;
      }
      const settled=async()=>{
        for(let i=0;card&&i<100;i++)await new Promise(r=>setTimeout(r,20));
        check(!card,'Timeout did not settle');
      };
      const risky=option('Risky',{friendship:-1},{});
      const old=arm(cardOf(safe,risky));
      clearTimeout(card.timer);
      for(const [lang,size,compact] of [['zh-CN',25],['en',100],['en',25,true]]){
        buddyI18n.apply(lang);setScale(size);fit();
        const savedStyle=view.style.cssText;
        if(compact){
          // The two-floor house at 25% on a 200% DPI desktop.
          view.style.setProperty('height','59px','important');
          view.style.setProperty('width','171px','important');
        }
        for(const key of ['a','b','skip']){
          const cd=key==='skip'?cardOf(option('Yes',{heart:'yes'}),option('No',{heart:'no'}))
            :key==='a'?cardOf(safe,risky):cardOf(risky,safe);
          if(compact)cd.b={...cd.b,label:'Keep walking'};
          const expire=arm(cd);
          old();
          check(card.phase==='ask'&&cardEl.dataset.auto===key&&card.autoChoice===key,'Preview and default differ');
          const rail=cardEl.querySelector('.cd-rail').getBoundingClientRect();
          const label=cardEl.querySelector('.cd-lapse').textContent;
          const clock=cardEl.querySelector('.cd-clock').getAnimations()[0];
          check(clock?.effect.getTiming().duration===CARD_WAIT,'Wrong countdown duration');
          clock.pause();clock.currentTime=CARD_WAIT/2;
          check(Math.abs(cardEl.querySelector('.cd-clock').getBoundingClientRect().width-rail.width/2)<1,'Clock is not draining');
          check(rail.bottom<=cardEl.getBoundingClientRect().bottom+1,'Countdown out of bounds');
          if(compact)check(cardEl.classList.contains('short-card')&&cardEl.scrollHeight<=cardEl.clientHeight,'Compact card clipped');
          if(key==='skip')check(label===(lang==='en'?'Skip on timeout':'超时跳过'),'Skip label');
          else{
            const r=cardOpts.find(b=>b.dataset.k===key).getBoundingClientRect();
            check(!label&&rail.top>=r.bottom&&rail.left>=r.left&&rail.right<=r.right,'Countdown outside choice '+key);
          }
          const last=logEl.firstChild;
          expire();
          check(key==='skip'?card.phase==='closing':card.k===key&&card.auto,'Wrong action on timeout');
          await settled();
          check((last===logEl.firstChild)===(key==='skip'),'Unexpected diary outcome');
        }
        if(compact)view.style.cssText=savedStyle;
      }
      // The choice bar and the result/diary use the same localized option.
      const en=s=>!/[\u3400-\u9fff]/.test(s);
      for(const title of ['珍珠贩子','集市收鸡蛋','邻居想要一筐菜','涨潮了','鲸鱼邮局','跑出来的小羊','一场及时雨','卖菜的小摊']){
        const cd=CARDS.find(c=>c.title===title);
        for(const key of ['a','b']){
          const opt=cd[key],choice=opt.label.replace(/[。.]$/,'');
          for(const o of opt.out){
            for(const s of [title,cd.text,opt.label,choice,o.text,o.mood?.name,o.say]){
              if(typeof s==='string')check(en(uiLabel(s).replaceAll('{名字}','Sam')),title+' in English / '+s);
            }
            const line='「'+title+'」（Sam自己拿了主意）'+choice+'——'+o.text.replaceAll('{名字}','Sam');
            check(en(diaryDisplay(line)),title+' in English diary / '+diaryDisplay(line));
          }
        }
      }
      // Exercise the actual incoming confession and both explicit answers.
      // A timeout must not mark the offer rejected, create a memory or
      // leave the game paused. The same NPC can ask again.
      const npc={id:'kin_814',name:'Ellis',look:doll.normalize({...doll.PRESETS.m,name:'Ellis'}),
                 kin:'friend',affinity:83,memories:[]};
      socialState.contacts.unshift(npc);
      try{
        loveBook.set(npc,'both');npc.love.points=85;
        const offer=()=>{
          try{
            Math.random=()=>.1;
            const cd=peopleBook.chance(null,{seen:[]});
            check(cd?.kinId===npc.id&&cd.a.out[0].heart==='yes'&&cd.b.out[0].heart==='no','Missing confession');
            return cd;
          }finally{Math.random=rand;}
        };
        const state=()=>JSON.stringify([npc.affinity,npc.love,npc.memories]);
        const before=state(),last=logEl.firstChild,expire=arm(offer());
        check(en(cardEl.textContent)&&cardEl.querySelector('p').textContent.includes('Ellis'),'Missing English confession or name');
        check(card.autoChoice==='skip','A confession must wait for the player');
        expire();await settled();
        check(before===state()&&last===logEl.firstChild,'A timeout changed the relationship or diary');
        check(cardEl.hidden&&!view.classList.contains('dim')&&!cardHolds(),'Stuck after a confession');
        for(const [k,stage] of [['a','dating'],['b','off']]){
          arm(offer());
          cardOpts.find(b=>b.dataset.k===k).click();
          for(let i=0;card?.phase!=='result'&&i<100;i++)await new Promise(r=>setTimeout(r,20));
          check(card?.phase==='result'&&npc.love.stage===stage,'Wrong explicit answer '+k);
          check(en(crBox.textContent),'Untranslated confession result');
          closeResult();await settled();
          loveBook.set(npc,'both');npc.love.points=85;
        }
      }finally{socialState.contacts.splice(socialState.contacts.indexOf(npc),1);}
      buddyI18n.apply('zh-CN');setScale(50);fit();
      return CARDS.length;
    });
    await page.evaluate(()=>household.open());
    const click=action=>page.locator('#household [data-action="'+action+'"]').first().click({timeout:6000});
    await click('add');await click('f');await page.locator('#household-name').fill('May');
    for(const action of ['next','partners','next','bed','move'])await click(action);
    assert.equal(await page.evaluate(()=>household.multiple),true);
    await page.evaluate(()=>document.querySelector('dialog.kin[open]')?.close());

    await page.evaluate(()=>household.open());
    await page.locator('#household [data-action="member"][data-id="p1"]').click({timeout:6000});
    await click('choice');
    const preview=await page.evaluate(()=>{
      const k=card.autoChoice;
      if(!card.cd.familyEvent || k!=='skip'&&card.cd[k].out.some(cardNeedsPlayer))throw Error('Unsafe household preview');
      chooseCard(k==='a'?'b':'a',true);
      return k;
    });
    await page.waitForFunction(()=>!card);
    if(preview!=='skip')assert.equal(await page.evaluate(()=>snapshot().household.records[0].option),preview==='a'?0:1);

    const before=await account();
    for(const [title,branch] of [['珍珠贩子','a'],['集市收鸡蛋','a'],['邻居想要一筐菜','a'],['涨潮了','b']]){
      await act(title,branch,true);
      const now=await account();
      assert.equal(now.coins,before.coins,title);
      assert.equal(now.entries,before.entries,title);
      for(const [k,n] of Object.entries(before.items))assert.equal(now.items[k],n,title+' / '+k);
      assert.deepEqual(now.stock,before.stock,title);
    }
    const protectedBalance=await account();
    const flags=await page.evaluate(async()=>{
      const crop=CARDS.find(c=>c.title==='邻居想要一筐菜');
      const out=farm=>({...crop.a.out[0],farm});
      const purchase=farm=>({label:'Needs permission',out:[out({coins:1}),out(farm)]});
      const delay=()=>new Promise(r=>setTimeout(r,20));
      const mixed={...crop,a:purchase({coins:-2}),b:purchase({giveCrop:true})};
      showCard(mixed);chooseCard('b',true);
      for(let i=0;card&&i<100;i++)await delay();
      if(card)throw Error('Card did not expire');
      // A restored or independently resolved automatic outcome must not
      // bypass the wallet/inventory checks in a seasonal settlement hook.
      for(const farm of [{coins:-3},{sellPlain:'egg'},{sellPremium:'crop'},{giveCrop:true},{item:{egg:-1}}]){
        card={cd:crop,vars:cardVars(),o:out(farm),auto:true};cardNeeds();card=null;
      }
      const bay=CARDS.find(c=>c.title==='珍珠贩子');
      card={cd:bay,vars:cardVars(),o:bay.a.out[1],auto:true};cardNeeds();card=null;
      return [cardEl.hidden,view.classList.contains('dim')];
    });
    assert.deepEqual(flags,[true,false]);
    assert.deepEqual(await account(),protectedBalance);
    await act('珍珠贩子','a',false);
    assert.equal((await account()).coins,protectedBalance.coins-1);
    await act('集市收鸡蛋','a',false);
    assert.equal((await account()).items.egg,protectedBalance.items.egg-1);
    assert.deepEqual(errors,[]);
    console.log('PASS',scanned,'chance cards, both languages, countdown and timeout, independent manual choices, relationship and spending guards for one or more residents');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
