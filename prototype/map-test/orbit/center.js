// Airport annex. This is a short outing like the airport, with its own
// real-time animation clock. The normal game clock and needs stay on hold.
window.orbitPort=(()=>{
  const id='orbit_test',active=()=>sim.place===id;
  const art={},ready=Promise.all(Object.entries(ORBIT_ART).map(async([k,url])=>art[k]=await loadImg(url)));
  const canvas=document.createElement('canvas');canvas.width=342;canvas.height=152;
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);};
  const hero={x:72,tx:null,then:null,facing:1};
  const state={phase:'idle',t:0,clock:0,hover:'',last:0,hit:0};
  const outfit=createOrbitOutfit(art,board,()=>phase('idle'));
  const flight=createOrbitFlight(art,land);
  const night=()=>nightness(hour());
  let loaded=false;
  ready.then(()=>{loaded=true;if(active())outfit.reset();});
  function phase(p){state.phase=p;state.t=0;}
  function walkTo(x,then=null){
    hero.tx=Math.max(12,Math.min(330,Math.round(x)));hero.then=then;
  }
  function walk(dt){
    if(hero.tx==null)return;
    const dx=hero.tx-hero.x,step=dt*WALK*1.6;
    if(Math.abs(dx)>step){hero.facing=Math.sign(dx);hero.x+=step*hero.facing;return;}
    hero.x=hero.tx;hero.tx=null;const fn=hero.then;hero.then=null;fn?.();
  }
  function enter(){
    seasonMapTest.root.querySelector('.airport-controls').hidden=true;
    outfit.reset();closeRing();seasonMapTest.people.cancel();life.npcs=[];clearNpcPills();
    sim.mode='idle';sim.act=null;sim.idleUntil=Infinity;
    hero.x=72;hero.tx=hero.then=null;hero.facing=1;
    state.last=0;state.clock=0;state.hover='';phase('idle');
    sim.route=[[72,133]];sim.s=sim.target=0;fit();
  }
  function land(abort){
    if(!active())return;
    if(abort){
      phase('idle');showHint('窗口暂时无法展开，已回到发射台');return;
    }
    phase('land');hero.x=244;if(!speed)state.t=2.6;
  }
  function board(){
    if(!loaded||!active()||state.phase!=='outfit')return;
    phase('idle');
    closeRing();
    walkTo(244,()=>{phase('lift');orbitSound('board');speak(orbitLine('board'),true);});
  }
  function advance(dt){
    const {phase:p,t}=state;
    state.t+=dt;state.clock+=dt;
    if(p==='idle')walk(dt);
    if(p==='lift'&&state.t>1.65){phase('count');orbitSound('count');}
    if(p==='count'){
      if(state.t>=3){phase('launch');orbitSound('ignite');}
      else if(Math.floor(state.t)>Math.floor(t))orbitSound('count');
    }
    if(p==='launch'&&state.t>2.9){phase('orbit');flight.begin(outfit.rate);}
    if(p==='land'){
      if(t<1.55&&state.t>=1.55)orbitSound('land');
      if(state.t>=2.6){
        phase('idle');orbitHistory().landings++;
        log('从太空平安落地，这是第'+orbitHistory().landings+'次返航。');
        walkTo(180);speak(orbitLine('land'),true);
      }
    }
    if(p==='track'&&state.t>=12){
      phase('idle');speak('信号溜走了，再试一次吧',true);
    }
  }
  function plume(x,y,power){
    for(let i=0;i<24;i++){
      const a=(state.clock*1.4+i*.73)%1;
      const r=Math.round(2+a*6);
      const u=x+(i%2?1:-1)*(10+a*52),v=y+Math.sin(i*13)*a*14-a*19;
      ctx.globalAlpha=Math.max(0,(1-a)*power);
      rect(u-r,v-r+2,2*r,r*2-4,'#b4b6cc');
      rect(u-r+2,v-r,2*r-4,2*r-1,'#ede9db');
    }
    ctx.globalAlpha=1;
  }
  function beacon(x,y,t){
    const on=(state.clock+t)%1<.5;
    rect(x-1,y-1,3,3,on?'#ff7845':'#963747');
    if(on){rect(x,y-1,1,2,'#fff0a3');rect(x-3,y,7,1,'#ffb44577');}
  }
  function paint(){
    const {phase:p,t,clock:k}=state;
    const f=night(),launch=p==='launch',landing=p==='land';
    const rise=launch?Math.max(0,t-.52):0;
    const y=Math.round(7-49*rise**2-(landing?72*Math.max(0,1.55-t)**2:0));
    ctx.drawImage(art.day,0,0);
    if(f>0){ctx.globalAlpha=f;ctx.drawImage(art.night,0,0);ctx.globalAlpha=1;}
    // Keep passing clouds behind the aerials and service mast.
    ctx.save();ctx.beginPath();
    for(const [x,y,w,h] of [[0,0,196,26],[0,26,7,18],[10,26,76,18],[90,26,106,18],[226,0,116,44]])
      ctx.rect(x,y,w,h);
    ctx.clip();
    for(let i=0;i<3;i++){
      ctx.globalAlpha=(1-.87*f)*.86;
      ctx.drawImage(art.cloud,Math.floor((131+i*145+k*(2+i))%405)-60,13+i*8);
    }
    ctx.restore();
    // Two slow offshore turbines sit in the gap between the buildings.
    for(const [x,y,r] of [[127,66,10],[174,61,14]]){
      const c=f>.5?'#849cdd':'#f4ffff';
      rect(x,y,1,78-y,c);rect(x+1,y,1,78-y,'#548fca');
      for(let j=0;j<3;j++){
        const a=(reduceMotionUI?0:k*.85)+x+j*Math.PI*2/3;
        for(let v=1;v<r;v++)rect(x+Math.cos(a)*v,y+Math.sin(a)*v,v<r*.65?2:1,1,c);
      }
      rect(x-1,y-1,3,3,'#4593da');rect(x,y,1,1,'#fff');
    }
    for(let i=0;i<7;i++)rect(125+((k*5+i*13)%47),80+i%4*2,4,1,'#fffbd690');
    const sweep=reduceMotionUI?0:Math.round(3*Math.sin(k*.75));
    ctx.drawImage(art.dish,0,0,46,29,21+sweep,14,46,29);
    ctx.drawImage(art.dish,0,29,46,4,21,43,46,4);
    if(!reduceMotionUI){
      const x=Math.round(k*22%480)-46;
      if(x<342){
        rect(x,145,30,2,'#47476788');
        ctx.drawImage(art.cart,x,128);
        for(const dx of [5,12,23])rect(x+dx+Math.round(Math.sin(k*13)),142,1,1,'#535b75');
        if(k%1<.45)rect(x+19,127,3,2,'#ff883e');
      }
    }
    beacon(34+sweep,20,0);beacon(201,10,.35);beacon(218,14,.35);
    const point=k*8%28;
    rect(13+point,97-12*Math.sin(point*.084),2,2,'#fff4cb');
    // The service bridge retracts as the count begins.
    const arm=landing?Math.min(1,Math.max(0,t-1.55)):p==='count'?Math.max(0,1-t):launch?0:1;
    for(const ay of [34,56]){
      rect(216,ay,4+15*arm,4,'#454866');rect(216,ay,4+15*arm,2,'#ffa860');
      rect(217,ay,2+9*arm,1,'#fff8ed');
    }
    if(launch||landing){
      for(const dx of [6,23,39]){
        const h=11+Math.round(7*Math.sin(k*42))+Math.floor(7*rise);
        rect(223+dx-4,y+95,9,h,'#fe7435');
        rect(223+dx-2,y+95,5,h+3,'#ffda65');
        rect(223+dx-1,y+95,3,h,'#fff7d6');
      }
    }
    ctx.drawImage(art.rocket,223,y);
    if(p==='count'||launch||landing){
      ctx.save();ctx.beginPath();ctx.arc(245,y+26,5.4,0,Math.PI*2);ctx.clip();
      ctx.drawImage(dollCanvas({expr:'happy',look:1,bob:0,sway:0},'stand'),240,y+20,11,15);ctx.restore();
    }
    if(launch||landing)plume(245,105,launch?Math.min(1,3-t):Math.max(0,1-Math.abs(1.55-t)));
    if(p==='count'){
      const n=3-Math.floor(t);
      rect(142,40,40,38,'#182c46');rect(144,42,36,34,'#285874');
      const glyph=['','010110010010111','111001111100111','111001111001111'][n];
      for(let i=0;i<15;i++)if(glyph[i]==='1')rect(155+i%3*5,46+Math.floor(i/3)*5,5,5,'#ffdf88');
      rect(144,74,Math.ceil((1-t%1)*36),2,'#64dfd7');
    }
    if(['idle','lift','track'].includes(p)||landing&&t>1.9){
      const x=Math.round(hero.x),moving=hero.tx!=null,ph=Math.floor(k*8)%4;
      let feet=133;
      if(p==='lift'){
        feet-=Math.round(88*Math.min(1,t/1.55)**1.5);
        rect(x-14,feet,28,4,'#393558');rect(x-13,feet,26,2,'#ffc04a');
      }else rect(x-9,feet-1,18,3,'#42426666');
      const pose=moving?(ph===1?'walkL':ph===3?'walkR':'stand'):'stand';
      ctx.drawImage(dollCanvas({expr:k%4<.12?'blink':'happy',look:hero.facing,bob:moving?ph%2:idleBreath.bob(),sway:0,wave:null},pose),x-10,feet-28);
    }
    if(p==='idle'){
      if(state.hover==='ship')drawObjectHover(ctx,art.rocket,223,y);
      if(state.hover==='dish')drawObjectHover(ctx,art.dish,21+sweep,14);
    }
    {
      // A little windsock at the edge of the pad.
      rect(331,19,1,79,'#48486b');rect(330,18,3,2,'#fff2c7');
      for(let i=0;i<5;i++)rect(327-i*4,22+i*.55+Math.sin(k*3-i),4,7-i,i%2?'#fff5d8':'#d85b3f');
    }
    if(p==='track')paintRadar();
    if(p==='outfit')outfit.preview(k);
    if(launch&&rise>1){
      // Climb through two cloud banks before stage separation.
      for(let i=0;i<12;i++){
        const v=Math.round(390*(rise-1)-62-(i%4)*35);
        ctx.drawImage(art.cloud,(i*81)%440-100,v,171,45);
      }
    }
    if(rise>1.65){
      ctx.globalAlpha=Math.min(1,(rise-1.65)*1.5);
      rect(0,0,342,152,'#242948');
      for(let i=0;i<43;i++)rect(i*79%342,(i*41+k*100)%152,1,3,'#fff3d9');
      const py=Math.round(46+(2.38-rise)*28);
      ctx.drawImage(art.pod,148,py);
      ctx.save();ctx.beginPath();ctx.arc(170,py+25,11,0,Math.PI*2);ctx.clip();
      ctx.drawImage(dollCanvas({expr:'happy',look:1,bob:0,sway:0},'sit'),160,py+14);
      ctx.restore();
      ctx.globalAlpha=1;
    }
    vctx.imageSmoothingEnabled=false;
    vctx.drawImage(canvas,0,0,view.width,view.height);
  }
  const signal=()=>150+Math.sin(state.t*2.45)*77;
  function paintRadar(){
    rect(54,30,234,86,'#273858');rect(56,32,230,82,'#fff0cd');
    rect(61,52,220,40,'#193653');
    for(let i=0;i<21;i++)rect(70+10*i,55,1,33,'#30536a');
    rect(137,54,27,36,'#268776');rect(138,54,24,2,'#94ffce');
    rect(61,70,220,1,'#64b9bb');rect(signal()-1,54,3,35,'#ffdd70');
    rect(61,106,220*(1-state.t/12),3,'#d88b44');
    ctx.fillStyle='#343150';ctx.font='bold 10px sans-serif';
    ctx.fillText('信号经过绿色区时点一下   '+state.hit+' / 3',66,46);
    ctx.fillText('结束 ×',244,46);
    ctx.fillText('深空测控  ·  ' + (state.t<state.miss?'慢一点，再来！':'接收中…'),65,103);
  }
  function radarClick(x,y){
    if(x>=238&&y<52){phase('idle');return;}
    if(y<52||state.t<state.wait)return;
    state.wait=state.t+.52;
    if(Math.abs(signal()-150)<=14){
      state.hit++;orbitSound('lock');
      if(state.hit===3){
        phase('idle');orbitHistory().locks++;log('在测控楼接到三次清晰的信号。');
        speak('听见啦！他们说一路顺风',true);
      }
    }else{state.miss=state.t+.6;orbitSound('bump');}
  }
  function renderPort(){
    if(!loaded)return;
    const now=performance.now(),dt=state.last&&speed&&!wiping?Math.min(.1,(now-state.last)/1000):0;
    state.last=now;
    if(flight.active){flight.frame(dt);return;}
    advance(dt);if(!flight.active)paint();
  }
  function ring(){openRing('orbitCrew',{x:171,y:76});}
  RINGS.orbitCrew=[['orbit:launch','乘火箭'],['orbit:radar','追踪信号'],['orbit:log','飞行记录'],['orbit:back','回机场']];
  RINGS.orbitBoard=[['orbit:go','航天中心'],['orbit:cancel','再看看']];
  RINGS.airportHero.push(['orbit:board','第二航站牌']);
  function openBoard(){
    if(!wiping&&sim.place==='airport_test'){orbitSound('board');openRing('orbitBoard');}
  }
  const oldPick=ringPick;
  ringPick=function(key){
    if(!key.startsWith('orbit:'))return oldPick.apply(this,arguments);
    closeRing();
    if(wiping||!loaded)return;
    if(key==='orbit:board'){openBoard();return;}
    if(key==='orbit:go'&&sim.place==='airport_test'){throughDoor(id);return;}
    if(!active()||state.phase!=='idle')return;
    if(key==='orbit:launch'){phase('outfit');outfit.open();}
    if(key==='orbit:radar')walkTo(60,()=>{
      phase('track');state.hit=0;state.miss=0;state.wait=.3;orbitSound('radar');
    });
    if(key==='orbit:back')walkTo(71,()=>throughDoor('airport_test'));
    if(key==='orbit:log'){
      const h=orbitHistory();
      speak('起飞 '+h.flights+' 次，返航 '+h.landings+' 次，接收信号 '+h.locks+' 组，照片 '+h.photos+' 张',true);
      if(h.photo)showPhoto(h.photo);
    }
  };
  function showPhoto(url){
    if(typeof url!=='string'||!url.startsWith('data:image/png;base64,'))return;
    const img=new Image();img.src=url;img.alt='最近的太空合照';img.className='orbit-print';
    view.parentElement.querySelector('.orbit-print')?.remove();
    view.parentElement.append(img);
    img.style.left=(view.offsetLeft+view.offsetWidth/2)+'px';
    img.style.top=(view.offsetTop+view.offsetHeight/2)+'px';
    img.onclick=()=>img.remove();setTimeout(()=>img.remove(),4500);
  }
  function xy(e){
    const r=view.getBoundingClientRect();
    return [(e.clientX-r.left)*342/r.width,(e.clientY-r.top)*sceneHouseHeight()/r.height];
  }
  function target(x,y){
    if(sim.place==='airport_test')return x>=166&&x<232&&y>=21&&y<47?'board':'';
    if(y>100&&Math.abs(x-hero.x)<13)return 'hero';
    if(x>=192&&x<272&&y<115)return 'ship';
    if(x<115&&y<110)return 'dish';
    return '';
  }
  view.addEventListener('pointerdown',e=>{if(active())e.stopImmediatePropagation();},true);
  view.addEventListener('pointermove',e=>{
    if(active()||sim.place==='airport_test')state.hover=target(...xy(e));
  },true);
  view.addEventListener('pointerleave',()=>state.hover='');
  view.addEventListener('click',e=>{
    if(!active())return;
    e.stopImmediatePropagation();e.preventDefault();
    if(wiping||flight.active)return;
    const [x,y]=xy(e);
    if(state.phase==='track'){radarClick(x,y);return;}
    if(state.phase!=='idle')return;
    closeRing();hero.tx=hero.then=null;
    const spot=target(x,y);
    if(spot==='hero')ring();
    else if(spot==='ship'||spot==='dish')walkTo(spot==='ship'?233:71,ring);
    else walkTo(x);
  },true);
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&active()&&state.phase==='outfit')outfit.cancel();
    if(e.key==='Escape'&&active()&&['lift','count','track'].includes(state.phase))phase('idle');
  });
  OUT[id]={kind:'walk',img:{},feet:133,walk:[12,330],doorX:72};
  AWAY.add(id);TRIP_ICON[id]='airport';TRIP_COL[id]='#98c2d6';TRIP_MOTIF[id]=TRIP_MOTIF.home;
  PLACE_LOG[id]=['抵达海湾边的航天中心。'];ML[id]={name:'第一次离地',emo:'happy',pts:1,min:120};
  const prevRender=renderOutside,prevHeight=sceneHouseHeight,prevHold=cardHolds,prevEnter=arriveAt,prevRestore=restore;
  renderOutside=()=>active()?renderPort():prevRender();
  sceneHouseHeight=()=>active()?152:prevHeight();
  cardHolds=()=>active()||prevHold();
  arriveAt=function(dest){
    outfit.hide();
    view.parentElement.querySelector('.orbit-print')?.remove();
    if(dest!==id)return prevEnter.apply(this,arguments);
    enter();speak(orbitLine('arrive'),true);
  };
  restore=function(save){
    outfit.hide();
    if(flight.active)flight.finish(true);
    if(!save?.flags?.orbit)delete lifeFlags.orbit;
    const result=prevRestore.apply(this,arguments);
    if(active())enter();
    return result;
  };
  installOrbitReplies();
  function drawBoard(c){
    if(!loaded)return;
    c.fillStyle='#585576';for(const x of [172,225])c.fillRect(x,15,2,7);
    c.drawImage(art.sign,166,21);
    c.fillStyle='#ffce69';c.fillRect(191+8*(Math.floor(realClock*2)%4),40,4,1);
    if(state.hover==='board')drawObjectHover(c,art.sign,166,21);
  }
  return {ready,flight,state,hero,active,renderPort,drawBoard,openBoard,isBoard:(x,y)=>target(x,y)==='board'};
})();
