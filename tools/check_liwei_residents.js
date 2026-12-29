// Run after tools/make_season_game_test.py. Optional arguments: test HTML (or
// its local URL) and a PNG file for the six in-game action close-ups.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const pageFile = process.argv[2] || 'desktop/dist/map-test/index.html';
const output = process.argv[3];
const lines = require('../prototype/demo/locales/liweiPeople.json');

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox']});
  try {
    const page = await browser.newPage({viewport:{width:1400,height:1000}, reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror',err=>errors.push(err.message));
    page.setDefaultTimeout(60000);
    let url = pageFile;
    if (!/^https?:/.test(url)) {
      url = 'http://residents.test/';
      const html = fs.readFileSync(pageFile);
      await page.route('http://residents.test/**',r=>r.request().isNavigationRequest()
        ? r.fulfill({contentType:'text/html; charset=utf-8',body:html}) : r.abort());
    }
    await page.goto(url+(url.includes('?')?'&':'?')+'liwei=6',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.liweiStory && booted && seasonMapTest.state.autumn.state.loaded);
    await page.evaluate(async()=>{
      prefs.guided=true;
      prefs.autosave=false;
      closeGuide();
      setScale(50);
      setSettingsOpen(false);
      card=null;
      socialState.nextCall=socialState.nextVisit=Infinity;
      yieldAmbientSpeech();
      // The first landing is reserved for the detective's guided chapter.
      Object.assign(liweiStory.progress,{done:['S00','S01','S02','S03'],enrolled:true,
        metContacts:{autumn_mechanic:true,autumn_child:true,autumn_worker:true,autumn_neighbor:true}});
      if (sim.place!=='autumn_test') throughDoor('autumn_test');
    });
    await page.waitForFunction(()=>sim.place==='autumn_test' && !wiping);
    await page.evaluate(()=>{
      speed=0;
      const city=seasonMapTest.state.autumn,s=city.state;
      Object.assign(s,{inside:false,stage:4,paused:false,mapOpen:false,autoAt:Infinity});
      city.clearRoute();city.close();city.draw();
    });
    await page.waitForFunction(()=>{
      const c=seasonMapTest.state.autumn;
      c.draw();
      return c.drawnTown()===c.townVariant();
    });
    const result = await page.evaluate(({lines,preview})=>{
      const check=(ok,why)=>{if(!ok) throw Error(why);};
      const city=seasonMapTest.state.autumn,s=city.state,data=city.DATA;
      yieldAmbientSpeech();
      s.paused=false;  // step the scene explicitly, keeping the outer clock paused
      const nav=autumnTownNavigation(data,data.town);
      const streets=data.residentRoutes||data.routes.filter(([name])=>['山顶街','矿业街','中城街','工人街','河岸街'].includes(name));
      const ids=[...Array(40).keys(),44,45,46,47];
      const signatures={1:'photo',12:'read',20:'basket',28:'snack',33:'photo',44:'sketch'};
      const paths=liweiOutings(streets,nav);
      check(paths.size===ids.length&&ids.every(i=>paths.has(i)),'Expected 40 street and 4 park routes');
      const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
      let samples=0,maxStep=0;
      // Cover two or more laps, checking the actual compiled paths instead of
      // a duplicate set of the waypoints. Include the transition at the seam.
      for(const [id,at] of paths){
        let previous=at(0),stops=0,laps=0;
        const actions=new Set();
        for(let k=1;k<=6000 && (k<=2400 || laps<2);k++){
          const p=at(k/10),step=distance(previous,p);
          maxStep=Math.max(step,maxStep);samples++;
          check(step<=3,'Jump '+id+' @ '+k/10+' s, '+step+'px');
          check(nav.nearest(p.x,p.y).d<=Math.SQRT2*2,'Off the road '+id+' @ '+k/10);
          if(p.distance<previous.distance)laps++;
          if(!p.moving){
            actions.add(p.action);
            if(previous.moving)stops++;
          }
          previous=p;
        }
        check(laps>=2&&stops>=6&&actions.size>1,'Stuck resident '+id+' laps '+laps+' stops '+stops);
        if(signatures[id])check(actions.has(signatures[id]),'Missing signature action '+id);
      }
      const render=autumnPedestrians(data);
      let actors=city.npcRows();
      const visible=(state=s)=>render(state,city.canvas.height,
        actors.filter(n=>Math.abs(n.x-state.x)<=240&&Math.abs(n.y-state.y)<=190),nav);
      // The plotted routes are adjusted again around quest actors. In
      // particular, crossing a character's Y must not flip the detour.
      check(actors.length===9,'Fixture did not activate the full story cast');
      let maxDetourStep=0;
      for(const [x,y] of [[319,982],[573,982],[498,1150]]){
        const probe={...s,x,y,camX:x-171,camY:y-76};
        let last=new Map();
        for(let k=0;k<=900;k++){
          probe.streetTime=k/10;
          const frame=new Map();
          for(const {npc:p} of visible(probe)){
            if(!p)continue;
            const prev=last.get(p.local);
            frame.set(p.local,p);
            if(!prev)continue;
            const step=distance(p,prev);
            maxDetourStep=Math.max(maxDetourStep,step);
            check(step<5,'Detour jump '+p.local+' @ '+probe.streetTime+'s, '+step+'px');
            check(nav.nearest(p.x,p.y).d<=3,'Detour off road '+p.local+' @ '+probe.streetTime+'s');
          }
          last=frame;
        }
      }
      // Relocation leaves two residents on each street and two in the park.
      // Pan across the city to count identities only once at camera seams.
      const population=()=>{
        const seen=new Set();
        for(let camX=0;camX<data.width;camX+=320){
          for(const {npc} of render({...s,camX,camY:0},data.height,[],nav)){
            if(npc)seen.add(npc.local);
          }
        }
        return seen;
      };
      check(population().size===44,'Residents missing before relocation');
      liweiStory.progress.done.push('S12B');
      const remaining=population();
      liweiStory.progress.done.pop();
      check(remaining.size===12&&[1,4,9,12,17,20,25,28,33,36,44,45].every(i=>remaining.has(i)),
        'Changed residents after relocation');
      let turns=0,visits=0;
      const spoken=[],show=city.speech.show;
      city.speech.show=(name,text,opts)=>{
        spoken.push({name,text,...opts});
        return show(name,text,opts);
      };
      function find(id,action){
        const at=paths.get(id);
        for(let k=0;k<800;k++){
          const time=k/5,p=at(time+id*7.71);
          if(action==='walk'? !p.moving : action!==p.action)continue;
          const start=nav.nearest(p.x-30,p.y);
          Object.assign(s,{x:start.x,y:start.y,streetTime:time,autoAt:Infinity});
          s.paused=false;
          city.snapCamera();
          const sprites=visible(),person=sprites.find(layer=>layer.npc?.local===id)?.npc;
          if(!person)continue;
          if(sprites.some(layer=>layer.npc?.local!==id&&Math.abs(layer.x+10-person.x)<19&&Math.abs(layer.depth-person.y)<20))continue;
          city.draw();
          for(const dy of [17,14,20,10,24]){
            const x=person.x,y=person.y-dy;
            if(city.hit(x,y)?.local===id)return {x,y};
          }
        }
        throw Error('No visible click target for '+id+' '+action);
      }
      for(const lang of ['zh-CN','en']){
        chooseLanguage(lang);
        setSettingsOpen(false);
        const t=k=>lines[k][lang];
        for(const id of ids)for(const action of signatures[id]?[signatures[id],'walk']:['walk']){
          const {x,y}=find(id,action);
          const clock=s.streetTime;
          const name=t('name'+id);
          check(city.hover(x,y)?.local===id&&city.canvas.title===name,'Wrong hover label '+id+' '+lang);
          city.hover(-1,-1);
          sim.needs.social=visits%2 ? 96 : 50;
          const before=sim.needs.social;
          city.pick(x,y);
          check(s.goal?.person?.local===id||city.speech.open,'Missed click '+id);
          for(let i=0;i<30&&!city.speech.open;i++)city.tick(.2,.2);
          check(city.speech.open&&s.streetTime===clock,'Approach failed '+id+' '+action);
          const expected=signatures[id]?[0,1,2].map(n=>t(id+'.'+action+'.'+n)):
            [t('street'+Math.min(5,Math.floor(id/8))+'.'+((id+Math.floor(clock/45))%4)),t('reply')];
          for(const [j,text] of expected.entries()){
            const row=spoken.shift();
            check(row?.name===(j===1?nameOf():name)&&row.text===text,'Wrong dialogue '+id+' '+action+' '+lang+' '+j+': '+row?.text);
            check(lang!=='en'||!/[\u3400-\u9fff]/u.test(row.text),'Untranslated dialogue '+row.text);
            check(row.asNpc===(j!==1)&&row.last===(j===expected.length-1),'Wrong turn '+id);
            row.advance();turns++;
          }
          check(!city.speech.open&&!s.goal&&!spoken.length,'Stuck dialogue '+id);
          check(sim.needs.social===Math.min(100,before+10),'Social reward '+id);
          visits++;
        }
      }
      let png=null;
      const shots=[];
      if(preview){
        // Take a clean in-world shot of each prop before extra cast members
        // move in. Draw the real camera buffer, including normal occluders.
        chooseLanguage('zh-CN');
        liweiStory.progress.metContacts={};
        actors=city.npcRows();
        const out=document.createElement('canvas');
        const w=64,h=48,gap=2,zoom=6;
        out.width=(w*3+gap*4)*zoom;
        out.height=(h*2+gap*3)*zoom;
        const ctx=out.getContext('2d');
        ctx.imageSmoothingEnabled=false;
        ctx.fillStyle='#f4f2ee';ctx.fillRect(0,0,out.width,out.height);
        for(const id of ids.filter(i=>signatures[i])){
          let best=-1,shot;
          for(let k=0;k<1100;k++){
            const time=k/5,p=paths.get(id)(time+id*7.71);
            if(p.action!==signatures[id])continue;
            if(p.action==='basket'&&p.x>600)continue;  // behind a tree
            const start=nav.nearest(p.x-68,p.y);
            Object.assign(s,{x:start.x,y:start.y,streetTime:time});
            city.snapCamera();
            const sprites=visible();
            const target=sprites.find(l=>l.npc?.local===id)?.npc;
            if(!target)continue;
            const neighbors=[...actors,...sprites.map(l=>l.npc).filter(n=>n&&n.local!==id)];
            const space=Math.min(48,...neighbors.filter(n=>Math.abs(n.y-target.y)<37).map(n=>Math.abs(n.x-target.x)));
            if(space>best){shot={start,time,target};best=space;}
            if(best===48)break;
          }
          check(shot&&best>15,'No close-up for resident '+id);
          const {start,time,target}=shot;
          Object.assign(s,{x:start.x,y:start.y,streetTime:time});
          city.snapCamera();city.draw();
          const img=city.renderCanvas,scale=img.width/342;
          const dx=gap+(shots.length%3)*(w+gap),dy=gap+Math.floor(shots.length/3)*(h+gap);
          ctx.drawImage(img,(target.x-s.camX-w/2)*scale,(target.y-s.camY-38)*scale,
            w*scale,h*scale,dx*zoom,dy*zoom,w*zoom,h*zoom);
          shots.push(id);
        }
        png=out.toDataURL().split(',')[1];
      }
      return {samples,maxStep,maxDetourStep,visits,turns,shots,png};
    },{lines,preview:!!output});
    assert.deepEqual(errors,[]);
    const {png,...report}=result;
    if(output)fs.writeFileSync(output,Buffer.from(png,'base64'));
    console.log('PASS Liwei resident routes, picking, dialogue and rewards',report);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
