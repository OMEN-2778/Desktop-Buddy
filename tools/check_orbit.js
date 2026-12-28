// Run after make_demo.py + make_season_game_test.py. Also accepts a local
// --release --orbit-test page. No outside accounts, real saves or desktop access.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const pageFile=process.argv[2]||'desktop/dist/map-test/index.html';
const screenshots=process.env.ORBIT_SHOTS;
(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox'],...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{})});
  const errors=[];
  async function open(native=false){
    const p=await browser.newPage({viewport:{width:native?1680:1220,height:800},deviceScaleFactor:native?1.25:1});
    p.setDefaultTimeout(20000);
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,520));});
    if(native)await p.addInitScript(()=>{
      const calls=window.cmds=[];
      window.__TAURI__={
        core:{invoke:async(cmd,data)=>{
          if(cmd!=='cursor_in_window')calls.push([cmd,data]);
          switch(cmd){
            case 'get_save_dir':return {path:'Preview',custom:false};
            case 'app_version':return '0.1.0';
            case 'fit_window':return [0,0];
            case 'orbit_bounds':
              if(window.failOrbit)throw Error('simulated monitor loss');
              return {count:2,origin:[30,20],screens:data.across?[[1000,0,2100,1000],[0,160,1000,880]]:[[0,0,1100,1000]]};
            case 'cursor_in_window':return window.pointer||[80,80];
            default:return null;
          }
        }},event:{listen:async()=>()=>{}},app:{getVersion:async()=>'0.1.0'},
      };
    });
    await p.route('**/*',r=>r.request().isNavigationRequest()
      ?r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(pageFile)})
      :r.request().url().includes('/audio/')?r.fulfill({path:path.join(path.dirname(pageFile),new URL(r.request().url()).pathname)}):r.abort());
    await p.goto('http://orbit.local/');
    await p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&seasonMapTest.state.spring.state.loaded);
    await p.evaluate(async()=>{
      await Promise.all([airportTravel.ready,orbitPort.ready]);
      lifeFlags.peoplePending=false;closeGuide();prefs.guided=true;prefs.autosave=false;prefs.scale=50;fit();speed=1;sim.t=720;
      socialState.nextCall=socialState.nextVisit=1e12;cardMoment=rollCard=rollEvents=()=>false;
    });
    return p;
  }
  async function shot(p,name){
    if(!screenshots)return;
    fs.mkdirSync(screenshots,{recursive:true});
    await p.screenshot({path:path.join(screenshots,name+'.png')});
  }
  try{
    const p=await open();
    const click=async(x,y)=>{
      const at=await p.evaluate(([x,y])=>{const r=view.getBoundingClientRect();return [r.x+x*r.width/342,r.y+y*r.height/sceneHouseHeight()];},[x,y]);
      await p.mouse.click(...at);
    };
    const menu=s=>p.getByRole('menuitem',{name:s,exact:true}).click();
    const playing=async path=>p.waitForFunction(path=>{
      const a=gameAudio.debug();
      return a.music===path&&a.tracks===1&&a.musicTime>.1;
    },path);
    const pod=()=>p.locator('#orbitPod').evaluate(el=>el.click());
    const action=s=>p.locator('#orbitMenu').getByText(s,{exact:true}).click();
    await p.evaluate(()=>airportTravel.enter());
    await p.waitForFunction(()=>sim.place==='airport_test'&&!wiping);
    await shot(p,'hall');
    await click(201,36);
    await menu('航天中心');
    await p.waitForFunction(()=>sim.place==='orbit_test'&&!wiping);
    await p.evaluate(()=>gameAudio.setVolume('bgm',15));
    await playing('BGM/orbit/launch-bay.mp3');
    await shot(p,'day');
    await p.evaluate(()=>sim.t=1360);
    await p.waitForTimeout(200);await shot(p,'night');
    await click(35,34);await menu('追踪信号');
    await p.waitForFunction(()=>orbitPort.state.phase==='track');
    await shot(p,'radar');
    for(let i=0;i<3;i++){
      await p.evaluate(i=>{speed=0;orbitPort.state.t=(i+1)*Math.PI/2.45;},i);
      await click(151,67);
    }
    assert.equal(await p.evaluate(()=>orbitHistory().locks),1);
    await p.evaluate(()=>{speed=1;gameAudio.setVolume('sfx',20);});
    await click(245,58);await menu('乘火箭');
    const setup=p.locator('#orbitOutfit');
    await setup.getByRole('button',{name:'樱粉'}).click();
    await setup.getByRole('button',{name:'慢速'}).click();
    await p.keyboard.press('Escape');
    assert.equal(await p.evaluate(()=>orbitHistory().rocket),undefined);
    await click(245,58);await menu('乘火箭');
    for(const scale of [25,50,75,100,50]){
      await p.evaluate(s=>{prefs.scale=s;fit();},scale);
      await p.waitForTimeout(230);
      const fits=await setup.evaluate(el=>{
        const r=view.getBoundingClientRect();
        return [...el.querySelectorAll('button,canvas')].every(b=>{
          const a=b.getBoundingClientRect();
          return a.width>0&&a.left>=r.left-1&&a.right<=r.right+1&&a.top>=r.top-1&&a.bottom<=r.bottom+1;
        });
      });
      assert(fits,'launch controls fit at '+scale);
      if(scale===25)await shot(p,'small');
    }
    assert.equal(await setup.locator('[data-paints] [aria-pressed=true]').getAttribute('aria-label'),'海蓝');
    await setup.getByRole('button',{name:'薄荷'}).click();
    await setup.getByRole('button',{name:'快速'}).click();
    await shot(p,'outfit');
    const world=()=>p.evaluate(()=>[sim.t,{...sim.needs}]);
    const before=await world();
    assert.equal(Object.keys(before[1]).length,6);
    await setup.getByRole('button',{name:'确认起飞'}).click();
    await p.waitForFunction(()=>orbitPort.state.phase==='count');
    await p.evaluate(()=>speed=0);
    const timer=await p.evaluate(()=>orbitPort.state.t);
    await p.waitForTimeout(380);assert.equal(await p.evaluate(()=>orbitPort.state.t),timer);
    await shot(p,'launch');
    await p.evaluate(()=>speed=1);
    await p.waitForFunction(()=>!document.querySelector('#orbitStage').hidden);
    await p.waitForTimeout(560);
    assert.equal(await p.evaluate(()=>gameAudio.debug().state),'running');
    await playing('BGM/orbit/deep-orbit.mp3');
    await p.evaluate(()=>gameAudio.setVolume('bgm',0));
    await p.waitForFunction(()=>gameAudio.debug().tracks===0);
    await p.evaluate(()=>gameAudio.setVolume('bgm',15));
    await playing('BGM/orbit/deep-orbit.mp3');
    await shot(p,'space');
    assert.equal(await p.evaluate(()=>orbitPort.flight.body.rate),1.6);
    assert.deepEqual(await world(),before);
    const clock=await p.evaluate(()=>{speed=8;return realClock;});
    await p.waitForTimeout(550);
    assert.equal(await p.evaluate(()=>{speed=1;return realClock;}),clock);
    assert.deepEqual(await world(),before);
    assert(await p.evaluate(()=>getComputedStyle(view).visibility==='hidden'&&!document.querySelector('#orbitStage').hidden));
    const dockBounds=await p.locator('#orbitDock button').evaluateAll(buttons=>buttons.map(b=>{
      const {width,top}=b.getBoundingClientRect();return [width,top];
    }));
    assert.equal(dockBounds.length,3);
    assert(dockBounds.every(([width])=>width===dockBounds[0][0]));
    assert(dockBounds[0][1]<dockBounds[1][1]&&dockBounds[1][1]<dockBounds[2][1]);
    const gear=await p.locator('#setGear').boundingBox(),diary=await p.locator('#diaryBox').boundingBox();
    assert(gear.y+gear.height<=diary.y+1,'gear must sit above the diary');
    await p.locator('#diaryBox').hover();await p.locator('#setGear').click();
    await p.waitForTimeout(400);
    const contained=await p.evaluate(()=>{const a=setPop.getBoundingClientRect();return a.x>=0&&a.y>=0&&a.bottom<=innerHeight&&a.right<=innerWidth;});
    assert(contained,'settings must remain on screen');await p.keyboard.press('Escape');
    await p.waitForTimeout(420);await p.locator('#diaryBox').click();
    await p.waitForFunction(()=>diaryOn);await p.keyboard.press('Escape');
    await p.locator('[data-recall]').click();
    await p.evaluate(()=>{
      speed=0;
      window.orbitTrace=[];
      for(const e of ['pointerdown','pointermove','pointerup','pointercancel']){
        window.addEventListener(e,v=>orbitTrace.push([e,v.target.id||v.target.tagName,v.target.parentNode.id,v.clientX,v.clientY]),true);
      }
    });
    const box=await p.locator('#orbitPod').boundingBox();
    await p.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await p.mouse.down();await p.mouse.move(4,4,{steps:8});await p.mouse.up();
    const dragged=await p.locator('#orbitPod').boundingBox();
    assert(dragged.x>=0&&dragged.x<50&&dragged.y>=0&&dragged.y<50,'drag clamps to work area '+JSON.stringify([box,dragged,await p.evaluate(()=>orbitTrace)]));
    await p.locator('[data-recall]').click();await p.evaluate(()=>speed=1);
    await p.evaluate(()=>{
      speed=0;
      const f=orbitPort.flight,b=f.body,el=document.querySelector('#orbitPod');
      el.dispatchEvent(new PointerEvent('pointerenter'));
      const x=b.x;f.frame(.08);
      if(b.x===x)throw Error('hover stopped the flight');
    });
    await pod();await action('超级喷射');
    await p.evaluate(()=>{
      const f=orbitPort.flight,b=f.body;
      b.angle=Math.PI/2;b.move(270,320);b.vx=b.vy=0;
      for(let i=0;i<50;i++)f.frame(1/60);
    });
    await p.waitForTimeout(360);
    assert(await p.evaluate(()=>document.querySelectorAll('.orbit-vapour:not([hidden])').length>10&&
      document.querySelector('#orbitBubble').classList.contains('npcsay')&&
      getComputedStyle(document.querySelector('#orbitBubble'),'::before').clipPath!=='none'));
    await shot(p,'super');
    await pod();await action('超级倒车');
    assert.equal(await p.evaluate(()=>orbitPort.flight.body.mode),'reverse');
    await pod();await action('鼠标追踪');
    await p.mouse.move(940,570);
    assert(await p.evaluate(()=>{
      const f=orbitPort.flight;
      for(let i=0;i<520;i++)f.frame(1/60);
      return f.body.mode==='track'&&Math.hypot(f.body.x-940,f.body.y-570)<120;
    }));
    await pod();await action('取消追踪');
    assert.equal(await p.evaluate(()=>orbitPort.flight.body.mode),'drift');
    await p.locator('[data-recall]').click();
    await p.evaluate(()=>speed=1);
    await pod();await p.waitForTimeout(80);await shot(p,'controls');await action('打个转');
    assert.equal(await p.evaluate(()=>orbitPort.flight.body.mode),'loop');
    await pod();await action('拍张照');
    assert(await p.evaluate(()=>orbitHistory().photo.startsWith('data:image/png;base64,')));
    await p.waitForTimeout(260);await shot(p,'photo');
    await pod();await action('无线电');
    await action(await p.evaluate(()=>contactName(socialState.contacts.find(c=>c.id==='mom'))));
    await p.waitForFunction(()=>orbitHistory().pending.length>0);
    await p.waitForTimeout(260);await shot(p,'radio');
    assert.deepEqual(await world(),before);
    const flightSave=await p.evaluate(()=>JSON.stringify(snapshot()));
    assert.equal(JSON.parse(flightSave).sim.place,'orbit_test');
    await p.locator('[data-land]').click();
    await p.waitForFunction(()=>orbitPort.state.phase==='idle'&&!orbitPort.flight.active);
    assert(await p.evaluate(()=>view.getBoundingClientRect().bottom<=innerHeight&&orbitHistory().landings===1));
    assert.deepEqual(await world(),before);
    await playing('BGM/orbit/launch-bay.mp3');
    await shot(p,'landed');await click(242,67);await menu('回机场');
    await p.waitForFunction(()=>sim.place==='airport_test'&&!wiping);
    await playing('BGM/infei/infei-airport.mp3');
    assert.deepEqual(await p.evaluate(()=>gameAudio.debug().stats.errors),[]);
    assert.equal(await p.evaluate(()=>chatItem('text','mom','phone','mom').talk.title),'上次的太空连线');
    assert.equal(await p.evaluate(()=>orbitHistory().pending.length),0);
    await p.evaluate(s=>restore(JSON.parse(s)),flightSave);
    assert.deepEqual(await p.evaluate(()=>[sim.place,orbitPort.flight.active,orbitHistory().photos,orbitHistory().locks,orbitHistory().pending.length]),['orbit_test',false,1,1,1]);
    assert.deepEqual(await p.evaluate(()=>orbitHistory().rocket),{paint:'薄荷',rate:1.6});
    await p.evaluate(()=>{speed=1;throughDoor('home');});
    await p.waitForFunction(()=>sim.place==='home'&&!wiping);
    const resumed=await world();
    await p.waitForTimeout(450);
    assert((await world())[0]>resumed[0],'time must resume after the trip');
    assert(await p.evaluate(()=>{
      const c={id:'pilot',name:'小溪',affinity:92,kin:'friend',love:{stage:'dating'}};
      const groups=['dating','both','crush','ex','none'].map(stage=>{c.love.stage=stage;return orbitGroup(c)});
      return groups.join(',')==='dating,both,crush,familiar,close'&&Object.values(orbitChats).flat().every(row=>row.every(s=>s.split('|').length>=3));
    }));
    // A pilot can also fit a saucer at the uniformed attendant's stand.
    await p.evaluate(()=>{
      sim.place='orbit_test';arriveAt(sim.place);fit();speed=1;sim.t=720;
    });
    await click(131,111);
    await p.waitForFunction(()=>orbitPort.hero.x===110);
    await click(289,112);
    await setup.waitFor({state:'visible'});
    await setup.getByRole('button',{name:'飞碟'}).click();
    const rates=setup.locator('[data-rates] button');
    assert.deepEqual(await rates.allTextContents(),Array(5).fill(''));
    assert.equal(await rates.nth(2).getAttribute('aria-pressed'),'true');
    await rates.last().click();
    await setup.getByRole('button',{name:'樱粉'}).click();
    await p.mouse.move(10,10);
    await p.waitForTimeout(450);await shot(p,'saucer');
    await setup.locator('[data-start]').click();
    assert.deepEqual(await p.evaluate(()=>orbitHistory().rocket),{paint:'樱粉',shape:'ufo',rate:3});
    await p.waitForFunction(()=>orbitPort.state.phase==='lift'&&orbitPort.state.t>.55);
    await shot(p,'lift');
    await p.waitForFunction(()=>orbitPort.state.phase==='count');
    await shot(p,'ufoCountdown');
    await p.waitForFunction(()=>!document.querySelector('#orbitStage').hidden);
    await p.waitForTimeout(900);
    await p.evaluate(()=>{
      speed=0;
      const f=orbitPort.flight;
      f.body.move(450,320);f.frame(0);
    });
    await p.mouse.move(450,320);await p.mouse.down();
    await p.waitForTimeout(120);
    await p.mouse.move(626,344);await p.mouse.up();
    const release=await p.evaluate(()=>{
      const r=document.querySelector('#orbitPod canvas').getBoundingClientRect(),b=orbitPort.flight.body;
      return [r.left+r.width/2,r.top+r.height/2,b.vx,b.vy,b.tilt];
    });
    assert(Math.abs(release[0]-626)<1&&Math.abs(release[1]-344)<1&&release[2]>550&&release[3]>0&&release[4]>0,JSON.stringify(release));
    await p.locator('[data-recall]').click();
    const falling=await p.evaluate(()=>{
      const f=orbitPort.flight;
      const tick=n=>{for(let i=0;i<n;i++)f.frame(1/60);};
      const icons=()=>[...document.querySelectorAll('img.orbit-vapour')];
      for(let i=0;i<440&&!icons().length;i++)tick(1);
      if(!icons().length)return false;
      const images=icons(),pos=()=>images[0].getBoundingClientRect().y;
      const a=pos();tick(30);const b=pos();tick(30);
      return b>a&&pos()-b>b-a&&images.length===3&&images.every(el=>getComputedStyle(el).pointerEvents==='none'&&+el.style.opacity<1&&+el.style.opacity>0);
    });
    assert(falling,'three noninteractive souvenirs should accelerate down and fade');
    await shot(p,'souvenirs');
    await p.evaluate(()=>{for(let i=0;i<42;i++)orbitPort.flight.frame(1/60);});
    assert.equal(await p.locator('img.orbit-vapour').count(),0);
    await p.locator('[data-land]').click();
    await p.waitForFunction(()=>orbitPort.state.phase==='idle');
    console.log('PASS attendant, five gears, saucer, pointer centre, throw and falling collectibles');
    await p.close();
    console.log('PASS cabin, radar, launch, pause, diary, actions, radio, landing, restore, chat');
    const n=await open(true);
    const dragAt=async(selector,dx,dy)=>{
      const r=await n.locator(selector).boundingBox();
      await n.mouse.move(r.x+r.width/2,r.y+r.height/2);
      await n.mouse.down();
      await n.mouse.move(r.x+r.width/2+dx,r.y+r.height/2+dy,{steps:5});await n.mouse.up();
    };
    const dragCount=()=>n.evaluate(()=>cmds.filter(([k])=>k==='start_drag').length);
    await n.evaluate(()=>{speed=0;});
    for(const place of ['home','airport_test','spring_test','summer_test','autumn_test','winter_test','orbit_test']){
      if(!await n.evaluate(place=>{
        if(place==='winter_test'&&!seasonMapTest.state.winter)return false;
        sim.place=place;arriveAt(place);fit();return true;
      },place))continue;
      await n.waitForTimeout(120);
      // Some arrivals (e.g. the bay) already have a destination.
      const intent=()=>n.evaluate(()=>[ringOf,seasonMapTest.ctl()?.state.target,airportTravel.hero.tx,orbitPort.hero.tx]);
      const before=await dragCount(),prior=await intent();
      await dragAt('#view',35,12);
      assert.equal(await dragCount(),before+1,'window drag on '+place);
      assert.deepEqual(await intent(),prior,'drag changed a scene action on '+place);
      if(place==='airport_test'){
        await n.locator('#view').click({position:{x:60,y:60}});
        assert.notEqual(await n.evaluate(()=>airportTravel.hero.tx),null,'first click after drag');
      }
    }
    await n.evaluate(async()=>{
      speed=1;
      sim.place='orbit_test';arriveAt(sim.place);fit();setOnTop(true);await orbitPort.flight.begin();
    });
    await n.waitForFunction(()=>orbitPort.flight.active);
    assert.deepEqual(await n.evaluate(()=>orbitPort.flight.areas),[[0,0,880,800]]);
    const initial=await n.locator('#orbitDock').boundingBox(),count=await dragCount();
    await dragAt('[data-land]',-56,36);
    const moved=await n.locator('#orbitDock').boundingBox();
    assert.equal(await dragCount(),count,'must not drag the full desktop window');
    assert(Math.abs(initial.x-56-moved.x)<2,'HUD did not move');
    assert(await n.evaluate(()=>orbitPort.flight.active),'drag triggered return');
    await dragAt('#diaryBox',30,-18);
    assert(!await n.evaluate(()=>diaryOn));
    assert.equal(await dragCount(),count);
    await n.evaluate(()=>document.querySelector('#orbitPod').click());
    await n.locator('#orbitMenu').getByText('跨屏飞行').click();
    await n.waitForFunction(()=>orbitPort.flight.areas.length===2);
    assert.deepEqual(await n.evaluate(()=>orbitPort.flight.areas),[[800,0,1680,800],[0,128,800,704]]);
    await n.evaluate(()=>{const b=orbitPort.flight.body;b.move(820,360);b.vx=-235;b.vy=0;});
    await n.waitForFunction(()=>orbitPort.flight.body.x<750);
    await n.evaluate(()=>{window.pointer=[10,10];});
    await n.waitForFunction(()=>cmds.some(([c,d])=>c==='set_click_through'&&d.on));
    await n.evaluate(()=>{const r=document.querySelector('[data-land]').getBoundingClientRect();window.pointer=[(r.x+10)*devicePixelRatio,(r.y+10)*devicePixelRatio];});
    await n.waitForFunction(()=>cmds.some(([c,d])=>c==='set_click_through'&&!d.on));
    for(const [width,height] of [[600,400],[375,540],[1366,768]]){
      await n.setViewportSize({width,height});await n.waitForTimeout(280);
      assert(await n.evaluate(()=>['#orbitPod','[data-land]','[data-recall]','#diaryBox'].every(s=>{
        const r=document.querySelector(s).getBoundingClientRect();
        return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;
      })), 'resize '+width);
    }
    const passthrough=n.getByRole('button',{name:'小人无法选中'});
    await n.evaluate(()=>{
      document.querySelector('#orbitPod').click();
      [...document.querySelectorAll('#orbitMenu button')].find(b=>b.textContent==='鼠标追踪').click();
    });
    await passthrough.click();
    assert.equal(await passthrough.getAttribute('aria-pressed'),'true');
    await n.evaluate(()=>{const b=orbitPort.flight.body;b.move(280,220);window.pointer=[280*devicePixelRatio,220*devicePixelRatio];});
    await n.waitForFunction(()=>{
      const pod=document.querySelector('#orbitPod'),b=orbitPort.flight.body;
      return pod.disabled&&b.mode==='track'&&getComputedStyle(pod).pointerEvents==='none'&&
        !document.elementFromPoint(b.x,b.y)?.closest('#orbitPod,#orbitBubble')&&
        cmds.filter(([c])=>c==='set_click_through').at(-1)?.[1].on;
    });
    await passthrough.click();
    assert.equal(await passthrough.getAttribute('aria-pressed'),'false');
    assert(!await n.locator('#orbitPod').isDisabled());
    await n.locator('[data-land]').click();
    await n.waitForFunction(()=>!orbitPort.flight.active&&orbitPort.state.phase==='idle');
    assert.equal(await n.evaluate(()=>cmds.filter(([k])=>k==='orbit_end').length),1);
    assert(await n.evaluate(()=>cmds.find(([k])=>k==='orbit_end')[1].offset.every(Number.isFinite)));
    assert(await n.evaluate(()=>cmds.filter(([k])=>k==='set_on_top').at(-1)[1].on&&prefs.onTop));
    await n.evaluate(async()=>{window.failOrbit=true;await orbitPort.flight.begin();});
    assert(await n.evaluate(()=>!orbitPort.flight.active&&!document.body.classList.contains('orbiting')));
    assert.deepEqual(errors,[]);
    console.log('PASS simulated Tauri IPC, display arrangement, 125% DPI, click-through, desktop recovery');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
