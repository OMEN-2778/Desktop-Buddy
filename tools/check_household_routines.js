// Test blank space, idle routines, controller handoff and the actual travel gateway.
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
      for(const lang of ['zh-CN','en']){
        buddyI18n.apply(lang);
        for(const zoom of [25,50,75]){
          setScale(zoom);fit();
          for(const menu of ['buddy','routines']){
            if(menu==='buddy')openRing('buddy');else ringPick('moment:self');
            layoutRing();placeRing();
            const rect=view.getBoundingClientRect(),boxes=[];
            for(const el of ringEl.querySelectorAll('button,.ring-label')){
              const x=parseFloat(el.style.getPropertyValue('--x'))+ringEl.offsetLeft-view.offsetLeft;
              const y=parseFloat(el.style.getPropertyValue('--y'))+ringEl.offsetTop-view.offsetTop;
              const w=el.offsetWidth/2,h=el.offsetHeight/2;
              if(!Number.isFinite(x+y)||x-w< -1||y-h< -1||x+w>rect.width+1||y+h>rect.height+1||
                 boxes.some(b=>Math.abs(x-b.x)<w+b.w&&Math.abs(y-b.y)<h+b.h))
                throw Error([menu,lang,zoom,el.textContent,x,y,w,h,rect.width,rect.height].join('/'));
              boxes.push({x,y,w,h});
            }
          }
          closeRing();
        }
      }
      buddyI18n.apply('zh-CN');setScale(50);fit();closeRing();
    });
    page.on('console',m=>{if(m.text().startsWith('TEST '))console.log(m.text());});
    await page.evaluate(()=>{
      const check=(ok,why)=>{if(!ok)throw Error(why+' ['+[sim.place,sim.act,sim.mode,ringOf,household.activeId].join(',')+']');};
      const click=(x,y,type='click')=>{
        const b=view.getBoundingClientRect();
        view.dispatchEvent(new MouseEvent(type,{clientX:b.left+x*b.width/W,clientY:b.top+y*b.height/sceneHouseHeight(),bubbles:true,cancelable:true,button:type==='click'?0:2}));
      };
      const complete=()=>{check(sim.mode==='walk','Missing route');sim.s=sim.target;arrive();render();};
      const swap=id=>{
        realClock+=.3;household.tick(sim.t,sim.t,0);
        const b=document.querySelector('.family-faces [data-id='+id+']');
        check(b&&!b.closest('[hidden]'),'Missing face '+id);b.click();
      };
      window.tests={check,click,complete,swap};
      const stats=JSON.stringify(springFarm.X.F.inv),wallet=springFarm.X.F.coins;
      household.members[1].x=191;household.members[1].y=109;
      closeRing();click(264,8);check(sim.act==='footstep','Blank ceiling ignored');
      check(sim.route.at(-1)[1]===53&&Math.abs(sim.route.at(-1)[0]-264)<=2,'Upstairs projected incorrectly');
      complete();check(sim.mode==='idle','Still moving');
      click(184,111,'contextmenu');check(ringOf==='routines','No floor menu');
      ringPick('moment:sweep');complete();check(sim.act==='sweep'&&here().y===109,'Wrong floor for sweep');
      swap('p1');check(household.activeId==='p1'&&household.members[0].work?.act==='sweep','Sweep handoff');
      swap('p0');check(sim.act==='sweep','Lost sweep on resume');
      for(const lang of ['zh-CN','en']){
        buddyI18n.apply(lang);closeRing();
        for(const act of ['sweep','stretch','sip_stand','sip_seat','breathe','floor_read']){
          openRing('buddy');ringPick('moment:self');
          check(RINGS.routines.some(([k,l])=>k==='moment:'+act&&l&&!(lang==='en'&&/[一-龥]/.test(l))),'Label '+act);
          ringPick('moment:'+act);complete();check(sim.act===act,'Routine '+act);
          realClock+=.55;render();
        }
        for(const key of ['win_bed','win_study','win_living']){
          useFurniture(key);ringPick('pane:gaze');complete();
          check(sim.act==='window'&&homeMoments.byId(sim.routineItem).kind===key,'Not at '+key);
        }
        homeMoments.interact(homeMoments.legacy('sofa'));ringPick('moment:sip_seat');complete();
        check(here().y===109&&Math.abs(here().x-68)<20,'Wrong sofa');
        const other=household.members[1],ox=other.x,oy=other.y,chair=here().x;
        other.x=chair;other.y=109;
        homeMoments.interact(homeMoments.legacy('sofa'));ringPick('moment:sip_seat');complete();
        check(here().x!==chair&&here().y===109,'Sat on someone else');
        other.x=ox;other.y=oy;
        const before=JSON.parse(JSON.stringify(snapshot()));restore(before);speed=0;
        check(sim.act==='sip_seat'&&Math.abs(here().x-68)<20,'Seat lost on reload');
      }
      buddyI18n.apply('zh-CN');
      const layout=homeLayout.familyPlan(),m=workshop.interiors.m;
      layout.floors=3;layout.stairs.push({...layout.stairs[0],floor:1});layout.paper.push(layout.paper[0].slice());
      const pot=layout.items.find(i=>i.kind==='plant_study');
      const glass=layout.items.find(i=>i.kind==='win_living');
      layout.items.push({...pot,x:70,floor:2,id:'thirdPot'},{...glass,x:100,floor:2,id:'thirdGlass',state:'drawn'});
      check(!m.check(layout,false).length,'Test layout '+m.check(layout,false));
      homeLayout.install({...homeLayout.saved,free:layout});workshop.resetActors();household.remodel();fit();
      const target=id=>household.floorPlan.items.find(i=>i.id===id);
      workshop.interact(target('thirdPot'));ringPick('furn:water_study');check(sim.windup,'No watering command');
      realClock+=2;step(0,0);complete();
      check(sim.act==='water_study'&&here().y===53&&sim.routineItem==='thirdPot','Watered the wrong plant');
      check(Math.abs(here().x-m.center(target('thirdPot')))>=7,'Standing in the pot');
      workshop.interact(target('thirdGlass'));ringPick('pane:gaze');complete();
      check(here().x===m.center(target('thirdGlass'))&&workshop.windowStateOf('thirdGlass')==='closed','Curtain stayed shut');
      for(const [kind,act] of [['wardrobe','fold'],['art','doodle'],['sofa','sip_seat']]){
        workshop.interact(layout.items.find(i=>i.kind===kind));ringPick('moment:'+act);complete();
        check(sim.act===act,'Custom '+act);
      }
      homeMoments.ground(245,67);complete();check(here().y===109&&here().x===245,'Floor selected by nearest feet instead of room');
      const scores={};for(let i=0;i<180;i++)homeMoments.auto(scores);
      check(Object.keys(scores).length>=5,'No ambient variety');
      check(JSON.stringify(springFarm.X.F.inv)===stats&&wallet===springFarm.X.F.coins,'Spent shared items');
      console.log('TEST routes, props, seated drinks, switch, new windows and 3 floors');
      window.cleanHome=JSON.stringify(snapshot());
    });
    await page.evaluate(async()=>{
      const {check,swap,click}=tests;
      for(const location of ['friend_home','autumn_test','front','beach','park','mall','disco','bar','airport_test','orbit_test','winter_test','spring_test','summer_test']){
        restore(JSON.parse(cleanHome));speed=0;closeGuide();closePicker();closeRing();
        sim.mode='idle';sim.act=null;sim.windup=null;sim.player=false;sim.t=1200;sim.forced=false;
        if(location==='spring_test')springFarm.X.F.phase='done';
        if(location==='autumn_test'){
          Object.assign(liweiStory.progress,{done:['S00','S01','S02','S03'],enrolled:true});
          seasonMapTest.state.autumn.state.quest=6;
        }
        if(location==='friend_home'){
          sim.t=720;const friend=socialState.contacts.find(c=>!c.family&&c.id!=='autumn_jian');
          enterFriendHome({id:friend.id,houseId:friendHomeFor(friend).houseId,phase:'departing'});
        }else throughDoor(location);
        check(sim.place===location,'Could not enter '+location);
        if(location==='bar'){barClick(null,285,8);check(sim.route.at(-1)[0]===285,'Above bar');}
        if(location==='mall'){
          const dest=mallS.x+275-MALL.at;outsideClick(null,275,5);check(mallS.goal?.ground,'No mall goal');
          speed=1;mallStep(45);speed=0;check(Math.abs(mallS.x-dest)<1&&!mallS.stop,'Mall triggered shop');
        }
        if(location==='front'){
          card={hold:true};swap('p1');card=null;check(sim.place==='front'&&household.activeId==='p0','Swapped during card');
        }
        if(location==='winter_test'){
          const c=seasonMapTest.ctl();c.pick(535,0);
          check(c.state.target&&Math.abs(c.state.target.x-535)<10,'Snow projection');
        }
        if(location==='autumn_test'){
          const c=seasonMapTest.ctl();c.pick(c.state.x+70,0);
          check(c.state.target||c.state.route?.length,'Town projection');
        }
        swap('p1');
        if(sim.windup?.act==='go_home'){realClock+=2;step(0,0);}
        if(wiping){
          const start=performance.now();
          while(wiping&&performance.now()-start<18000)await new Promise(requestAnimationFrame);
        }
        household.settleReturn();
        check(sim.place==='home'&&household.activeId==='p1','Did not return from '+location);
        check(household.members[0].needs!==sim.needs,'Needs leaked on return');
        console.log('TEST '+location);
      }
    });
    assert.deepEqual(errors,[]);
    console.log('PASS: daily routines, projected walks, individual saves and switching home');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
