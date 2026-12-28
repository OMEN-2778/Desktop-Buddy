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
  const crew=[
    [36,'阿澄','buns','#da7755',['我值早班。今天日出的时候，海面全是粉的。','嘘，耳机里有人在试麦……他已经数到八十了。','测控楼在我身后。想试试接信号吗？']],
    [131,'林叔','part37','#438a8c',['看见那两台风车没？今天风是从海上来的。','望远镜借人了。你替我看看，那是艘船吧？','上次发射，我光顾着拍，一张都没存。']],
    [186,'小满','bob','#d6a343',['我要站这儿拍一张。你上去以后记得冲我挥手！','那个飞碟底下的灯，数着数着就数乱了。','我爸说在家也看得见。刚给他打电话，他还没起床。']],
    [289,'领航员','neat','#395a89',['船准备好了。今天想坐哪一艘？']]
  ].map(([x,name,style,top,lines],i)=>({x,name,style,top,lines,id:'crew'+i,index:0}));
  function drawCrew(k){
    for(const [i,n] of crew.entries()){
      if(!n.look){
        n.look=doll.normalize({...doll.PRESETS[i%2?'m':'f'],style:n.style,hair:['#543548','#514d62','#814233','#3c4059'][i],top:n.top,bottom:'#36425e',acc:[]});
        n.ramps=doll.rampsOf(n.look);n.cache=new Map();
      }
      const x=n.x,y=123+i%2*3,bob=idleBreath.bob(i);
      const img=npcCanvas(n,{look:hero.x>x?1:-1,expr:idleBreath.blink(i)?'blink':'happy',bob,sway:0},'stand',false);
      rect(x-9,y-1,18,3,'#3a426247');
      ctx.drawImage(img,x-10,y-28);
      if(state.hover===n.id&&state.phase==='idle')drawObjectHover(ctx,img,x-10,y-28);
      if(i!==3)continue;
      const hat=y-28+bob;
      rect(x-7,hat-1,14,6,'#273654');rect(x-6,hat-2,12,4,'#35578d');
      rect(x-6,hat+2,12,1,'#ffda86');rect(x-9,hat+3,16,2,'#253452');
      rect(x-1,hat,3,2,'#ffdb75');rect(x+2,y-9,3,2,'#ffdb75');
      if(state.phase==='idle'){
        const h=hat-16+(reduceMotionUI?0:Math.round(Math.sin(3*k)));
        rect(x-8,h,16,11,'#32435e');rect(x-7,h-1,14,13,'#32435e');
        rect(x-7,h+1,14,9,'#fff5d8');rect(x-2,h+11,4,2,'#32435e');
        ['#4291ea','#ea7080','#399e88'].forEach((c,j)=>rect(x-5+j*4,h+4,3,3,c));
      }
    }
  }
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
    walkTo(234,()=>{phase('lift');orbitSound('board');speak(orbitLine('board'),true);});
  }
  function advance(dt){
    const {phase:p,t}=state;
    state.t+=dt;state.clock+=dt;
    if(p==='idle')walk(dt);
    if(p==='lift'&&state.t>2.05){phase('count');orbitSound('count');}
    if(p==='count'){
      if(state.t>=3){phase('launch');orbitSound('ignite');}
      else if(Math.floor(state.t)>Math.floor(t))orbitSound('count');
    }

    if(p==='land'){
      if(t<1.55&&state.t>=1.55)orbitSound('land');
      if(state.t>=2.6){
        phase('idle');orbitHistory().landings++;
        log('从太空平安落地，这是第'+orbitHistory().landings+'次返航。');
        walkTo(158);speak(orbitLine('land'),true);
      }
    }
    if(p==='track'&&state.t>=12){
      phase('idle');speak('信号溜走了，再试一次吧',true);
    }
  }
  function plume(x,y,power){
    ctx.save();ctx.globalAlpha=power;
    for(const edge of [true,false])for(let i=0;i<20;i++){
      const a=(state.clock*1.1+i*.63)%1,r=Math.round(3+6*Math.sin(Math.PI*a))+Number(edge);
      const u=x+(i%2?1:-1)*(9+a*44),v=y+Math.sin(i*13)*a*6-a*11;
      for(let j=-r;j<=r;j++){
        const w=Math.round(Math.sqrt(r*r-j*j));
        rect(u-w,v+j,2*w+1,1,edge?'#526387':j>r*.45?'#a0b9d8':j<0?'#fffdf0':'#dae7f6');
      }
    }
    ctx.restore();
  }
  function countdown(t){
    const n=3-Math.floor(t),part=t%1;
    ctx.save();ctx.translate(149,39);
    const s=reduceMotionUI?1:1+.12*Math.sin(part*9)*Math.exp(-4*part);
    ctx.scale(s,s);
    for(const [r,c] of [[25,'#29385d'],[23,'#98e3ee'],[21,'#253359']]){
      ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
    }
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      rect(18*Math.sin(a)-1,-18*Math.cos(a)-1,2,2,i<24*(1-part)?'#ffd684':'#51638b');
    }
    const glyph=['','010110010010111','111001111100111','111001111001111'][n];
    for(let i=0;i<15;i++)if(glyph[i]==='1'){
      rect(-6+i%3*4,-9+Math.floor(i/3)*4,4,4,'#d97b56');
      rect(-6+i%3*4,-11+Math.floor(i/3)*4,4,4,'#ffe399');
    }
    ctx.restore();
  }
  function beacon(x,y,t){
    const on=(state.clock+t)%1<.5;
    rect(x-1,y-1,3,3,on?'#ea775d':'#963747');
    if(on){rect(x,y-1,1,2,'#fff0a3');rect(x-3,y,7,1,'#ffb44577');}
  }
  function paint(){
    const {phase:p,t,clock:k}=state;
    const f=night(),launch=p==='launch',landing=p==='land';
    const rise=launch?Math.max(0,t-.32):0;
    const cy=art.saucer?81:73;
    const y=Math.round(cy-(cy-18)*Math.min(1,rise/1.12)**2-(landing?70*Math.max(0,1.55-t)**2:0));
    const transfer=launch&&rise>=1.12;
    const layer=suffix=>{
      ctx.drawImage(art['day'+suffix],0,0);
      if(f>0){ctx.globalAlpha=f;ctx.drawImage(art['night'+suffix],0,0);ctx.globalAlpha=1;}
    };
    layer('Sky');
    const clouds=IMG.out?.park?.cloud;
    ctx.globalAlpha=.88-.65*f;
    for(let i=0;i<6;i++){
      const img=clouds?.[i%clouds.length]||art.cloud;
      const u=(i*153+(reduceMotionUI?0:k)*(2+i%3))%435;
      ctx.drawImage(img,Math.round(u)-85,9+i*8);
    }
    ctx.globalAlpha=1;layer('');
    // Two slow offshore turbines sit in the gap between the buildings.
    for(const [x,y,r] of [[127,66,10],[174,61,14]]){
      const c=f>.5?'#93a6bf':'#f5f6f3';
      rect(x,y,1,78-y,c);rect(x+1,y,1,78-y,'#6c90a9');
      for(let j=0;j<3;j++){
        const a=(reduceMotionUI?0:k*.85)+x+j*Math.PI*2/3;
        for(let v=1;v<r;v++)rect(x+Math.cos(a)*v,y+Math.sin(a)*v,v<r*.65?2:1,1,c);
      }
      rect(x-1,y-1,3,3,'#6d90a8');rect(x,y,1,1,'#fff');
    }
    for(let i=0;i<7;i++)rect(125+((k*5+i*13)%47),80+i%4*2,4,1,'#fffbd690');
    const sweep=reduceMotionUI?0:Math.round(3*Math.sin(k*.75));
    ctx.drawImage(art.dish,0,0,46,29,21+sweep,14,46,29);
    ctx.drawImage(art.dish,0,29,46,4,21,43,46,4);
    beacon(34+sweep,20,0);beacon(201,10,.35);beacon(218,14,.35);
    const point=k*8%28;
    rect(13+point,97-12*Math.sin(point*.084),2,2,'#fff4cb');
    const progress=Math.min(1,t/1.36),lift=progress*progress*(3-2*progress);
    const feet=Math.round(133-(133-cy-12)*lift);
    const arm=landing?Math.min(1,Math.max(0,t-1.55)):p==='count'?Math.max(0,1-t*1.75):launch?0:1;
    const dockY=cy+10;
    rect(216,dockY,Math.round(4+25*arm),4,'#3b4767');
    rect(216,dockY,Math.round(4+25*arm),2,'#eaa568');
    for(let i=0;i<3;i++)rect(217+i*7,101,4,2,launch?'#ffd583':'#87e2d4');
    if(!transfer&&(launch||landing)){
      if(art.saucer){
        for(let i=-2;i<=2;i++)rect(245+i*6,y+16,3,Math.max(0,105-y-16),i%2?'#6ac8f0ac':'#bcffffc0');
      }else plume(245,105,launch?1:Math.max(0,1-Math.abs(1.55-t)));
    }
    if(!transfer)orbitCraft(ctx,art,245,y,k,0,p==='count'||launch||landing||p==='lift'&&t>=1.81,launch||landing&&t<1.55);
    drawCrew(k);
    if(p==='count')countdown(t);
    if(['idle','lift','track','outfit'].includes(p)||landing&&t>1.9){
      const moving=hero.tx!=null,ph=Math.floor(k*8)%4;
      const pose=moving?(ph===1?'walkL':ph===3?'walkR':'stand'):'stand';
      const img=dollCanvas({expr:k%4<.12?'blink':'happy',look:hero.facing,bob:moving?ph%2:idleBreath.bob(),sway:0,wave:null},pose);
      if(p==='lift'){
        const f=Math.max(0,Math.min(1,(t-1.36)/.45));
        const deck=feet+Math.round((133-feet)*Math.max(0,(t-1.81)/.24)**2);
        const h=133-deck;
        ctx.save();ctx.translate(0,deck-feet);
        rect(224,feet,4,h,'#425272');rect(225,feet,1,h,'#daebf5');
        rect(220,feet,28,5,'#2d4262');rect(221,feet+1,26,2,'#f5bd6b');
        for(let a=222;a<246;a+=6)rect(a,feet+1,2,2,'#955847');
        for(const x of [221,246])rect(x,feet-10,2,10,'#415376');
        if(f<1){
          const h=Math.round(28-12*f);
          ctx.drawImage(img,Math.round(234+11*f)-Math.round(h*.36),feet-h-Math.round(f*5),Math.round(h*.72),h);
        }
        rect(221,feet-9,26,2,'#ffd389');ctx.restore();
      }else{
        const x=Math.round(hero.x);rect(x-9,132,18,3,'#42426666');ctx.drawImage(img,x-10,105);
      }
    }
    if(p==='idle'){
      if(state.hover==='ship')drawObjectHover(ctx,art.pod,213,cy-32);
      if(state.hover==='dish')drawObjectHover(ctx,art.dish,21+sweep,14);
    }
    rect(331,19,1,79,'#48486b');rect(330,18,3,2,'#fff2c7');
    for(let i=0;i<5;i++)rect(327-i*4,22+i*.55+Math.sin(k*3-i),4,7-i,i%2?'#fff5d8':'#d85b3f');
    if(p==='track')paintRadar();
    if(p==='outfit')outfit.preview(k);
    if(transfer){
      phase('orbit');flight.begin(outfit.rate,canvas,y);
      return;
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
  function ring(){RINGS.orbitCrew[0][1]=art.saucer?'乘飞碟':'乘火箭';openRing('orbitCrew',{x:171,y:76});}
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
    const person=crew.find(n=>Math.abs(x-n.x)<=11&&y>=(n.id==='crew3'?78:94)&&y<=128);
    if(person&&!(y>110&&Math.abs(x-hero.x)<9))return person.id;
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
    const person=crew.find(n=>n.id===spot);
    if(person){
      const side=hero.x<person.x?-1:1;
      walkTo(person.x+side*21,()=>{
        hero.facing=-side;
        speak(person.name+'：'+person.lines[person.index++%person.lines.length],true);
        if(person.id==='crew3'){phase('outfit');outfit.open();}
      });
    }
    else if(spot==='hero')ring();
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
