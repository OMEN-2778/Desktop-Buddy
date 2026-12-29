// Test-page-only adapter. This file is injected by make_season_game_test.py,
// never imported by make_demo.py or either desktop release workflow.
const seasonalTest=(function(){
 const root=document.createElement('section');root.id='seasonGameTest';root.innerHTML='<header><strong>季节地图 · 游戏本体测试</strong><button data-dest="home">回家</button><button data-dest="spring_test">去茵菲谷</button><button data-dest="summer_test">去草帽湾</button><button data-dest="autumn_test">去栗尾市</button></header><p class="season-note">点家中大门也可出发；地图使用本体主角、需求、日记与转场。仅测试页开放。</p>';
 document.querySelector('.desk').append(root);view.tabIndex=0;
 const state={spring:null,summer:null,autumn:null,exitRequested:false,last:0,activeHeight:H,autoAt:0};
 const seasonal=id=>['spring_test','summer_test','autumn_test'].includes(id)||!!state.winter&&id==='winter_test';
 const active=()=>seasonal(sim.place);
 const ctl=()=>sim.place==='spring_test'?state.spring:sim.place==='summer_test'?state.summer:sim.place==='autumn_test'?state.autumn:sim.place==='winter_test'?state.winter:null;
 const body=document.createElement('canvas');body.width=20;body.height=28;const bodyCtx=body.getContext('2d');
 // Standing still is not frozen (owner 2026-11-14: at home she at least stretches and settles; in the season maps she
 // and 爸妈 stood like statues): the home's idle rhythm, a small rise and settle every couple of seconds and a blink
 // now and then. ph shifts the rhythm so two people side by side do not move as one.
 window.idleBreath={bob:(ph=0)=>reduceMotionUI?0:(realClock+ph)%1.9<.4?1:0,blink:(ph=0)=>!reduceMotionUI&&(realClock+ph)%4.1<.12};
 function drawHero(ctx,x,y,s,sea){
  if(s.hideHero&&!sea)return;
  const swimming=sea&&(sea.under||sea.floating)&&!s.inside,arm=Math.floor(s.time/.28)%2;
  const walking=s.walk,phase=Math.floor(s.time*7)%4,still=!walking&&!swimming&&!s.pose&&sim.mode!=='down'&&!(sea&&s.lying!==null);
  let f={expr:sim.mode==='down'?'sleepy':emotion().key==='happy'?'happy':'neutral',look:s.facing||1,bob:swimming?0:walking?phase%2:still?idleBreath.bob():0,sway:swimming?0:walking?phase%2:still?idleBreath.bob():0,wave:swimming?arm:null};
  if(window.liweiStory?.heroExpression())f.expr=liweiStory.heroExpression();
  let dc=dollCanvas(f,s.pose|| (sea&&s.lying!==null?'sit':swimming?'stand':walking?(phase===1?'walkL':phase===3?'walkR':'stand'):'stand'));
  if(still&&idleBreath.blink()&&f.expr==='neutral'){f={...f,expr:'blink'};dc=dollCanvas(f,'stand');}
  const hf=(s.inside||['phone_feed','phone_game'].includes(sim.act))&&!walking&&sim.mode!=='down'&&window.seasonHouse?.frame();   // using a season house: the home's own face, pose and bubble for that act
  if(hf){f={...f,...hf.f,look:hf.f.look===0?0:(s.facing||1)};dc=dollCanvas(f,s.pose||hf.pose);}
  if(sea&&window.__surfHero&&!s.inside){const h=window.__surfHero;let d=dc;if(h.pose){d=dollCanvas(f,h.pose);if(s.suit!=='clothes'){bodyCtx.clearRect(0,0,20,28);bodyCtx.drawImage(sea.sheet,4,14,20,14,0,14,20,14);bodyCtx.drawImage(d,0,0,20,15,0,0,20,15);d=body;}}h.args={dc:d,skin:ramps.skin,sheet:sea.sheet};return;}   // riding a wave: summer_more draws her on the board, above the water
  if(sea&&(sea.under||sea.floating)&&!s.inside){state.summer.fx.swimmer(ctx,{head:dc,skinRamp:ramps.skin,sheet:sea.sheet,x,y,time:s.time,facing:s.facing,diving:sea.under,moving:s.walk,wetsuit:s.suit==='wetsuit',waterline:116});return;}
  if(sea&&s.suit!=='clothes'){
   bodyCtx.clearRect(0,0,20,28);bodyCtx.drawImage(sea.sheet,4,14,20,14,0,14,20,14);bodyCtx.drawImage(dc,0,0,20,15,0,0,20,15);dc=body;
  }
  if(!s.inside&&!swimming&&!sea?.floating&&!sea?.under){
    window.household?.drawTrip(ctx,{x,y},true);
    window.household?.marker(ctx,false,{x,y});
  }
  ctx.save();ctx.translate(x,y+(sea?0:s.iy||0)+(sea?.floating?Math.sin(s.time*2.2)*.65:0));   // iy: raised onto a seat in the 茵菲谷 farmhouse (the lodge adds its own)
  if(sea&&(s.diveBlend||0)>.001){ctx.translate(0,-14);ctx.scale(s.facing||1,1);ctx.rotate(Math.PI/2*s.diveBlend);ctx.drawImage(dc,-10,-14);}
  else if(sim.mode==='down'){ctx.rotate(-Math.PI/2);ctx.drawImage(dc,-10,-18);}
  else ctx.drawImage(dc,-10,-DH+1);
  ctx.restore();
  if(hf?.emote)ctx.drawImage(emoteCanvas(hf.emote),Math.round(x)+3,Math.round(y)-DH-14);
  else if(!hf&&remoteSocial&&!swimming&&sim.mode!=='down'&&Math.floor(s.time/2.4)%2===0)ctx.drawImage(emoteCanvas('friend'),Math.round(x)+3,Math.round(y)-DH-14);   // on the phone: the home's chat bubble
 }
 state.spring=makeSeason_spring({view,walkSpeed:WALK,drawHero,record:text=>log(text),active:()=>sim.place==='spring_test',
  farmhouseDoorAt:(x,y)=>window.infeiFarm?.yardHit(x,y,state.spring.state.scene)?.id==='door'});
 state.summer=makeSeason_summer({view,walkSpeed:WALK,drawHero,record:text=>log(text),active:()=>sim.place==='summer_test'});
 function stallMenu(name,options){
  PICK.autumn_stall={
   title:liweiText('order',{name:liweiLabel(name)}),random:false,
   groups:()=>[{name:liweiLabel(name),items:options.map(([title,choose,look])=>({
    title:liweiLabel(title),icon:look?dishIcon({name:title,look}):FARM_UI_ART.icons.heart,item:choose
   }))}]
  };
  openPicker('autumn_stall');
 }
 const beforeStallCommand=command;
 command=function(act,item){
  if(act!=='autumn_stall')return beforeStallCommand.apply(this,arguments);
  if(sim.place==='autumn_test'&&typeof item==='function'){state.autumn.playerInput();item();}
 };
 state.autumn=makeSeason_autumn({view,menu:stallMenu,residents:autumnPedestrians(AUTUMN_MAP_DATA),light:()=>outdoorNightness(hour()),season:()=>SEASON_KEYS[seasonOf(sim.t).i],walkSpeed:WALK,drawHero,record:text=>log(text),active:()=>sim.place==='autumn_test',needs:()=>sim.needs,now:()=>sim.t,heroName:()=>nameOf(),hint:showHint,exit:()=>start('home'),get home(){return window.autumnHome||null;}},AUTUMN_MAP_DATA);
 if(typeof makeCedar==='function'){
  state.winter=window.cedarTown=makeCedar(drawHero);
  root.querySelector('header').insertAdjacentHTML('beforeend','<button data-dest="winter_test">去雪松镇</button>');
 }
 for(const c of [state.spring,state.summer,state.autumn])root.append(c.root);
 widget.append(state.summer.wardrobe);
 const oldHolds=cardHolds;cardHolds=()=>oldHolds()||active()&&(!!ctl()?.state.inCabana||!!ctl()?.modalOpen);
 const legacyActive=()=>sim.place==='spring_test'||sim.place==='summer_test';
 const people=installSeasonPeople(legacyActive,ctl),cheats=installSeasonCheats();
 state.spring.setPeopleRenderer(people.draw);state.summer.setPeopleRenderer((ctx,info)=>{window.summerLife?.draw(ctx,info);people.draw(ctx,info);});   // 草帽湾 stall, customers, bay people first (summer_life.js)
 for(const [place,c,name] of [['spring_test',state.spring,'茵菲谷'],['summer_test',state.summer,'草帽湾']]){
  sceneDirections.set(place,{
   name, available:()=>c.state.loaded&&!c.state.door&&!c.state.edge&&!c.state.inCabana&&!(c.state.changing>0),
   destination:dir=>valleyLabel(c.directionLabel(dir)),
   walk(dir){
    window.seasonAuto?.cancel();people.cancel();
    (place==='spring_test'?window.infeiHome:window.summerLodge)?.stop();
    if(place==='summer_test'){
     window.summerFloat?.endSurf();window.summerFloat?.stand();
    }
    state.autoAt=sim.t+45;c.state.rush=performance.now();view.focus();c.travel(dir);
   }
  });
 }
 const resizeRoot=()=>root.style.width=Math.max(300,view.clientWidth)+'px';window.addEventListener('resize',resizeRoot);resizeRoot();
 for(const [id,label,feet]of [['spring_test','茵菲谷',103],['summer_test','草帽湾',108],['autumn_test','栗尾市',108],...(state.winter?[['winter_test','雪松镇',108]]:[])]){
  OUT[id]={img:{},kind:'walk',doorX:80,feet,walk:[30,310]};AWAY.add(id);TRIP_ICON[id]=id==='spring_test'?'park':'dock';TRIP_COL[id]=id==='spring_test'?'#86c98a':'#4a97c9';TRIP_MOTIF[id]=TRIP_MOTIF[id==='spring_test'?'park':'beach'];
  PLACE_LOG[id]=['来到'+label+'，先四处走走。'];ML[id]={name:'出来走走',emo:'happy',pts:1,min:120};
  RINGS.door.push(['go:'+id,'去'+label]);
 }
 ACTS.season_explore={get label(){return liweiLabel(sim.place==='summer_test'?'在草帽湾':sim.place==='spring_test'?'在茵菲谷':'在季节地图探索');},spot:null,dur:Infinity,log:null};OUT_ACTS.add('season_explore');EFFECT.season_explore={fun:.08};
 const oldHeight=sceneHouseHeight;sceneHouseHeight=()=>active()?(state.activeHeight||ctl()?.canvas.height||H):oldHeight();
 // web page: keep the room the sea view grows into free above the house, so diving opens upward (the app moves its window)
 function sceneRoom(h){if(TAURI)return;const d=document.querySelector('.desk');if(true){d.style.removeProperty('--scene-room');return;}   /* the sea view no longer grows (owner 2026-11-06) */d.style.setProperty('--scene-room',(Math.max(0,236-h)*(view.getBoundingClientRect().height/h)).toFixed(1)+'px');}
 function sync(){
  const c=ctl();if(!c)return;const s=c.state;sim.route=[[s.x,s.y]];sim.s=sim.target=0;sim.crossing=[];sim.facing=s.facing;
  if(sim.mode!=='down'&&!sim.windup){sim.mode='act';sim.act='season_explore';sim.actEnd=Infinity;}
 }
 function start(dest){
  if(dest==='home'){if(sim.place==='winter_test'&&state.winter)return state.winter.leave();if(active()){if(sim.place==='spring_test'&&window.infeiHome)infeiHome.leave();else command('go_home');}return;}
  const c=dest==='winter_test'?state.winter:dest==='spring_test'?state.spring:dest==='autumn_test'?state.autumn:state.summer;
  if(!c.state.loaded){showHint(liweiLabel('地图正在准备，请稍等片刻'));return;}
  if(wiping)return;
  if(friendOutingActive()||homeGuestPresent()||petWalkActive()){showHint(liweiLabel('先结束当前同行或来访，再测试季节地图吧'));return;}
  if(sim.place==='home'){sim.dest=dest;sim.outBack=null;sim.outWhy=null;command('go_out');}
  else throughDoor(dest);
 }
 root.querySelectorAll('[data-dest]').forEach(b=>b.onclick=()=>start(b.dataset.dest));
 const originalArrive=arriveAt;arriveAt=function(place){
  state.summer.wardrobe.hidden=true;state.summer.state.inCabana=false;state.autumn.close();state.exitRequested=false;
  if(!active()){people.cancel();people.sync();state.spring.root.hidden=state.summer.root.hidden=state.autumn.root.hidden=true;state.autumn.close();const r=originalArrive(place);state.activeHeight=H;state.shownH=null;state.tween=null;sceneRoom(0);fit();return r;}
  people.cancel();life.npcs=[];life.talkQ=null;clearNpcPills();const c=ctl();
  state.spring.root.hidden=sim.place!=='spring_test';state.summer.root.hidden=sim.place!=='summer_test';state.autumn.root.hidden=sim.place!=='autumn_test';
  if(sim.place==='spring_test')c.go(0,80);
  else if(sim.place==='autumn_test'||sim.place==='winter_test')c.reset();
  else{c.state.x=120;c.state.y=c.gr(120);c.state.target=null;c.state.inside=false;c.state.lying=null;c.state.camX=c.state.camY=0;c.state.viewH=118;c.canvas.height=118;}
  c.state.door=null;c.state.inCabana=false;people.sync(true);c.state.gender=look.gender||'f';state.last=realClock;state.autoAt=sim.t+25;sync();state.activeHeight=state.shownH=sim.place==='autumn_test'&&c.DATA.town?H:c.canvas.height;state.tween=null;fit();sceneRoom(c.canvas.height);
 };
 const originalThrough=throughDoor;throughDoor=function(dest){if(seasonal(dest)&&(friendOutingActive()||homeGuestPresent()||petWalkActive())){showHint(liweiLabel('先结束当前同行或来访，再测试季节地图吧'));sim.dest=null;sim.mode='idle';sim.act=null;sim.idleUntil=sim.t+5;return;}return originalThrough(dest);};
 const originalStart=startAct;startAct=function(name,quiet){
  if(active()&&name==='stroll'){sim.mode='act';sim.act='season_explore';sim.actEnd=Infinity;return;}
  return originalStart(name,quiet);
 };
 const originalRender=renderOutside;renderOutside=function(){
  if(!active())return originalRender();
  const c=ctl();
  if(!c.state.loaded){
   if(sim.place==='autumn_test'){
    vctx.save();
    vctx.setTransform(view.width/W,0,0,view.width/W,0,0);
    const h=view.height*W/view.width;
    vctx.fillStyle='#f6f4ef';
    vctx.fillRect(0,0,W,h);
    vctx.fillStyle='#544c40';
    vctx.font='16px sans-serif';
    vctx.textAlign='center';
    vctx.textBaseline='middle';
    vctx.fillText(liweiLabel(c.loadError?'栗尾市加载失败，请重启游戏后重试。':'栗尾市正在加载…'),W/2,h/2,W-16);
    vctx.restore();
   }
   return;
  }
  const dt=Math.min(.1,Math.max(0,realClock-state.last));state.last=realClock;
  c.setWeather(sceneWeatherKind(weather.kind==='snow'&&weather.heavy?'blizzard':weather.kind));people.sync();c.setResolution(Math.max(1,view.width/W));const storyTravel=sim.place==='autumn_test'&&(c.state.goal?.storyWalk||c.state.goal?.storyChapter||
    window.liweiStory?.locked()&&(c.state.goal?.id==='exit_inside'||c.state.door));
  const run=(!!speed||storyTravel)&&!cardHolds()&&!wiping&&sim.mode!=='down';
  c.state.paused=!run;c.state.gender=look.gender||'f';
  if(run){
   if(sim.place!=='winter_test'&&!window.liweiStory?.locked()&&!life.talkQ&&!c.state.door&&!c.state.inCabana&&!c.state.target&&sim.t>=state.autoAt&&!ringOf&&!(sim.place==='summer_test'&&(window.summerFloat?.busy()||window.seasonAuto?.bayPlayerRecent()))){state.autoAt=sim.t+8+Math.random()*12;   /* owner 2026-11-10: less standing about (was 20-45 game minutes) */
    if(window.seasonAuto?.act(c)){}   /* season_auto.js: her own plans (owner 2026-11-06); a plain stroll otherwise */
    else if(sim.place==='spring_test'&&!c.state.inside)c.target(Math.max(20,Math.min((c.state.scene===5?684:342)-20,c.state.x+(Math.random()<.5?-1:1)*(30+Math.random()*70))));
    else if(sim.place==='summer_test'&&!c.state.inside&&c.state.lying===null){const nx=Math.max(50,c.state.x+(Math.random()<.5?-1:1)*45);if(!c.state.market&&c.state.y>132)c.goTo(nx,'dive',c.state.y);else c.goTo(nx);}   /* underwater she drifts at her depth: a plain walk target there left her stuck */
   }
   people.tick(dt);c.tick(life.talkQ&&!storyTravel?0:dt*Math.min(speed||(storyTravel?1:0),4),dt);if(active()&&sim.act==='season_explore')sync();
  }else{c.clearKeys();c.tick(0);}
  // diving (owner, many times): the scene opens UPWARD, smoothly. The shown height follows the scene's height over
  // ~0.4 s, cropped from the bottom, so the top edge rises (or sinks) while the ground / sea floor stays put; on the
  // web page the room above is kept free (--scene-room), so nothing below moves either.
  {const ch=c.canvas.height,red=matchMedia('(prefers-reduced-motion:reduce)').matches,now=performance.now();state.shownH??=ch;
   if(state.tween?.to!==ch)state.tween={from:state.shownH,to:ch,t0:now};   // ~0.5 s, eased, frame by frame (owner 2026-11-06)
   {const tw=state.tween,u=red?1:Math.min(1,(now-tw.t0)/500),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;state.shownH=tw.from+(tw.to-tw.from)*e;}
   const h=Math.round(state.shownH);
   if(state.activeHeight!==h){state.activeHeight=h;fit();resizeRoot();
    sceneRoom(h);}}
  window.liweiNeighborhood?.drawAway(c);
  const projection=viewport(c),R=c.renderCanvas,scaleY=view.height/projection.height;
  vctx.imageSmoothingEnabled=false;vctx.clearRect(0,0,view.width,view.height);
  if(projection.top>0)vctx.drawImage(R,0,0,R.width,1,0,0,view.width,projection.top*scaleY+1);
  vctx.drawImage(R,0,projection.top*scaleY,view.width,c.canvas.height*scaleY);
  if(sim.mode==="down"&&holding){
   const point=projection.scene(c.state.x,c.state.y+(c.state.iy||0));
   vctx.save();vctx.scale(view.width/W,scaleY);drawRevive(vctx,point);vctx.restore();
  }
  if(sim.place==='spring_test'||sim.place==='summer_test'&&c.state.inside)window.seasonNight?.draw(vctx,view.width,view.height,c,sim.place==='spring_test'?'spring':'summer');
  if(sim.place==='summer_test'){
   window.summerMore?.nightPass?.(vctx,view.width,view.height);
   window.summerHover?.draw(vctx,projection);
  }

 };
 const viewport=(c=ctl())=>mapViewport(c,state.activeHeight||c.canvas.height);
 const oldCenter=ringCenter;ringCenter=function(){if(!active())return oldCenter();const c=ctl(),s=c.state;return viewport(c).scene(s.x,s.y-13);};
 // Desktop drags can start on any scene object. Only rescue needs the
 // initial press. Commit a walk, quest or conversation on a confirmed click.
 const pickEvent=TAURI?'click':'pointerdown';
 if(TAURI)view.addEventListener('pointerdown',e=>{
  if(!active())return;
  if(sim.mode==='down')pickMap(e);
  else e.stopImmediatePropagation();
 },true);
 view.addEventListener(pickEvent,pickMap,true);
 function pickMap(e){
  if(!active())return;
  e.stopImmediatePropagation();
  if(wiping||realClock<rescueClickUntil)return;
  const c=ctl(),s=c.state,projection=viewport(c),point=projection.point(e);
  const hero=projection.scene(s.x,s.y);
  const sx=hero.x,sy=hero.y-projection.top;
  if(sim.mode==='down'){
   if(e.type!=='pointerdown')return;
   const bodyY=sy+(s.iy||0);
   if(!holding&&e.isPrimary&&e.button===0&&projection.onCanvas(point)&&Math.abs(point.x-sx)<22&&point.y>bodyY-42&&point.y<bodyY+12){
    holding={t0:realClock,pointerId:e.pointerId};
    view.setPointerCapture(e.pointerId);
    e.preventDefault();
   }
   return;
  }
  if(sim.place==='autumn_test'&&!state.autumn.modal.hidden&&!window.liweiStory?.locked())state.autumn.close();
  if(s.door||phoneHolds()||cardHolds()||wardrobeOpen)return;
  const marker=questMarkerAt(point.x,point.y+projection.top);
  if(marker?.activate&&!storyLocked()&&!s.mapOpen){
   closeRing();state.autoAt=sim.t+45;window.seasonAuto?.cancel();marker.activate();sync();return;
  }
  if(!projection.onCanvas(point))return;
  const {x,y,worldX,worldY}=point;
  if(sim.place==='autumn_test'&&s.mapOpen){c.pick(x,y);sync();return;}
  const nearHero=Math.abs(x-sx)<10&&y<sy&&y>sy-28;
  const taskNpc=nearHero&&sim.place==='autumn_test'&&c.hit(worldX,worldY);
  if(nearHero&&!(taskNpc?.npc&&(taskNpc.mark||taskNpc.local!=null))){openRing('away','buddy');return;}
  if(sim.place==='winter_test'){closeRing();view.focus();ripple(e);c.pick(worldX,worldY);return;}
  closeRing();state.autoAt=sim.t+45;window.seasonAuto?.cancel();s.rush=performance.now();if(sim.place==='autumn_test'){view.focus();ripple(e);c.pick(worldX,worldY);sync();return;}if(sim.place==='summer_test'&&window.summerLife?.click(worldX,worldY))return;if(people.click(worldX,worldY))return;people.cancel();c.pickScene(x,y);sync();
 }

 // click feedback (owner 2026-11-03): where she is sent, a yellow ring spreads out on the ground (style.css .walk-ripple)
 // pixel style (owner: "too big, smaller, pixel-art"): a small ring drawn in house pixels, 4 frames growing and fading
 const RIP=[[2,1],[4,2],[6,3],[7,3]],RIP_W=17,RIP_H=9;
 function ripFrame(g,k){g.clearRect(0,0,RIP_W,RIP_H);const [rx,ry]=RIP[k],cx=8,cy=4,seen=new Set();
  for(let a=0;a<64;a++){const t=a/64*Math.PI*2,x=Math.round(cx+Math.cos(t)*rx),y=Math.round(cy+Math.sin(t)*ry),key=x+','+y;if(seen.has(key))continue;seen.add(key);
   g.globalAlpha=[1,1,1,.55][k];g.fillStyle=y>cy?'#b07a2a':'#ffe27a';g.fillRect(x,y,1,1);}   // lit on top, shaded below: reads on light paths and on grass
  g.globalAlpha=1;}
 function ripple(e){const r=view.getBoundingClientRect(),k=r.width/W,c=document.createElement('canvas');c.width=RIP_W;c.height=RIP_H;c.className='walk-ripple';c.setAttribute('aria-hidden','true');
  c.style.width=RIP_W*k+'px';c.style.height=RIP_H*k+'px';c.style.left=(view.offsetLeft+e.clientX-r.left-8.5*k)+'px';c.style.top=(view.offsetTop+e.clientY-r.top-4.5*k)+'px';
  const g=c.getContext('2d');view.parentElement.append(c);let f=0;ripFrame(g,0);
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches,next=()=>{f++;if(f>=RIP.length){c.remove();return;}ripFrame(g,still?0:f);setTimeout(next,90);};setTimeout(next,90);}
 // any click on the map that gives her a new walk route (whoever handles it: the map, a quest, the farm) gets the ring
 view.parentElement.addEventListener(pickEvent,e=>{if(e.target!==view||!active()||sim.place==='autumn_test'||sim.place==='winter_test'||e.button!==0)return;const c=ctl(),before=c?.state.route;
  requestAnimationFrame(()=>{const s=ctl()?.state;if(s&&s.route!==before&&(s.target||s.route?.length))ripple(e);});},true);
 view.addEventListener('click',e=>{if(active())e.stopImmediatePropagation();},true);
 view.addEventListener('pointerup',e=>{if(!active())return;e.stopImmediatePropagation();if(holding&&holding.pointerId===e.pointerId){const done=realClock-holding.t0>=REVIVE_S;cancelRescue();if(done)revive();}},true);
 view.addEventListener('pointermove',e=>{
  if(!active())return;
  e.stopImmediatePropagation();
  const c=ctl(),projection=viewport(c),p=projection.point(e);
  const target=sim.place==='autumn_test'||sim.place==='winter_test'?c.hover:people.hover;
  const sprite=projection.onCanvas(p)?target(p.worldX,p.worldY):target(Infinity,Infinity);
  const over=questMarkerAt(p.x,p.y+projection.top)?.activate||sprite||
   sim.place==='spring_test'&&projection.onCanvas(p)&&window.infeiHoverApi?.hit(p.worldX,p.worldY);
  view.title=sim.place==='autumn_test'||sim.place==='winter_test'?c.canvas.title:'';
  view.style.cursor=over?'pointer':'';
 },true);
 view.addEventListener('pointerleave',()=>{
  if(!active())return;
  if(sim.place==='autumn_test'||sim.place==='winter_test')ctl().hover(Infinity,Infinity);else people.hover(Infinity,Infinity);
  view.removeAttribute('title');view.style.cursor='';
 });
 const originalSnapshot=snapshot;snapshot=function(){const save=originalSnapshot();save.testAutumn=JSON.parse(JSON.stringify(state.autumn.state));if(active())save.seasonMapTest={place:sim.place,state:JSON.parse(JSON.stringify(ctl().state,(key,value)=>value instanceof Set?[...value]:value))};return save;};
 const originalRestore=restore;restore=function(save){
  if(save?.sim?.place==='winter_test'&&!state.winter){Object.assign(save.sim,{place:'home',mode:'idle',act:null,dest:null});delete save.seasonMapTest;}
  if(seasonal(save?.sim?.place)&&!save.seasonMapTest)save.sim.place='home';
  const out=originalRestore(save);try{if(save?.testAutumn){Object.assign(state.autumn.state,save.testAutumn,{loaded:state.autumn.state.loaded,paused:false,layoutVersion:save.testAutumn.layoutVersion||1});state.autumn.restore();}if(active()&&save.seasonMapTest){const c=ctl(),saved=save.seasonMapTest.state;Object.assign(c.state,saved,{loaded:c.state.loaded,after:null,inCabana:false,door:null});if(sim.place!=='autumn_test')c.state.target=null;if(sim.place==='summer_test'){
   c.constrainLodge();
   if(c.state.inside&&sim.mode==='down')Object.assign(c.state,{hideHero:false,pose:null,iy:0});
  }people.sync();if(sim.place==='winter_test'){c.restore();state.activeHeight=state.shownH=c.canvas.height;}else if(sim.place==='autumn_test'){c.state.found=Array.from(saved.found||[]);c.state.layoutVersion=saved.layoutVersion||1;c.restore();}else if(c.state.found)c.state.found=new Set(saved.found||[]);sync();fit();}}catch(e){console.error('season restore failed',e);}return out;
 };
 const inCity=()=>sim.place==='autumn_test';
 const oldCommand=command;command=function(act,item){if(inCity()){if(window.liweiStory?.active)return;state.exitRequested=act==='go_home';state.autumn.close();if(act!=='go_home'){const need={cook:'hunger',eat:'hunger',snack:'hunger',sleep:'energy',bath:'hygiene',wash:'hygiene',toilet:'bladder',phone_text:'social',read:'fun',tv:'fun'}[act];if(need){state.autumn.playerInput();state.autumn.clearRoute();state.autumn.care(need,true);sync();return;}}}return oldCommand(act,item);};
 const oldHomeFor=homeFor;homeFor=function(k){if(inCity()){state.autumn.care(k);return;}return oldHomeFor(k);};
 const oldOutsideChoose=chooseOutside;chooseOutside=function(){if(inCity())return 'season_explore';return oldOutsideChoose();};
 const cityStart=startAct;startAct=function(name,quiet){if(inCity()&&name.startsWith('phone_')&&state.autumn.state.quest>=6)return cityStart(name,quiet);if(inCity()&&!(name==='go_home'&&state.exitRequested)){
  const need={cook:'hunger',eat:'hunger',snack:'hunger',sleep:'energy',bath:'hygiene',wash:'hygiene',toilet:'bladder'}[name]||(name==='go_home'?Object.entries(sim.needs).sort((a,b)=>a[1]-b[1])[0][0]:null);
  if(need)state.autumn.care(need);sync();return;}return cityStart(name,quiet);};
 const cityStep=step;step=function(gameDt,realDt){if(inCity()&&!cardHolds()&&!wiping){const c=state.autumn;c.stepNeeds(gameDt);const low=Object.entries(sim.needs).filter(([k,v])=>v<30&&(k!=='social'||!remoteSocial)).sort((a,b)=>a[1]-b[1])[0];if(low&&!c.state.door&&!state.exitRequested)c.care(low[0]);}return cityStep(gameDt,realDt);};
 const oldCanCall=canReceiveCall;canReceiveCall=function(){return !(inCity()&&(state.autumn.state.quest<6||['energy','hygiene','bladder'].includes(state.autumn.state.service?.need)))&&oldCanCall();};
 const oldPrivacy=contactPrivacyBreak;contactPrivacyBreak=function(){if(inCity()){const need=state.autumn.state.service?.need;if(need==='hygiene')return '洗澡';if(need==='bladder')return '上厕所';}return oldPrivacy();};
 const oldSocialTick=tickSocial;tickSocial=function(...args){if(inCity()&&state.autumn.state.quest<6&&!remoteSocial)return;return oldSocialTick(...args);};
 // Only the map test disables desktop updates. The release uses the same adapter.
 if(typeof SEASON_RELEASE==='undefined') startUpdateChecks=()=>{};
 // the formal game has only 茵菲谷: a save made on the 内测 page (or by an older build) must never leave her on the island
 if(typeof SEASON_RELEASE!=='undefined'&&typeof LIWEI_RELEASE==='undefined'){let sentAt=-1e9;setInterval(()=>{try{if(['autumn_test'].includes(sim.place)&&!wiping&&typeof booted!=='undefined'&&booted&&performance.now()-sentAt>8000){sentAt=performance.now();start('home');}}catch(e){}},1000);}
 // owner 2026-11-10: in the season maps, in/out of a house, bay⇄market and field to field use the main world's wipe
 // (bars closing in from both sides, the door sound) instead of a dark fade / a hard cut
 window.sceneEdge=swap=>{if(!active()){swap();return;}wipe(swap);};
 const doorSeen=new WeakSet();
 (function poll(){requestAnimationFrame(poll);try{if(!active())return;const c=ctl(),d=c?.state?.door;if(!d||doorSeen.has(d)||!c.advanceDoor)return;doorSeen.add(d);
  const dur=d.duration;d.duration=1e9;   // the door waits (no dark fade) until the bars are shut
  wipe(()=>{d.duration=dur;d.elapsed=dur/2;c.advanceDoor(0);d.elapsed=dur;});}catch(e){console.warn('season wipe',e);}})();

 return {start,active,ctl,state,root,sync,people,cheats,viewport,pickEvent};
})();
window.seasonMapTest=seasonalTest;
