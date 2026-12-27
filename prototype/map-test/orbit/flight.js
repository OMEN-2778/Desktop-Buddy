// Orbital flight uses the real game window. Web reviews stay inside the tab.
function createOrbitFlight(art,onLand){
  const stage=document.createElement('section');
  stage.id='orbitStage';
  stage.hidden=true;
  stage.innerHTML=`<div id="orbitDock">
    <button type="button" data-recall>归位</button><button type="button" data-land>返航</button>
    </div><button id="orbitPod" type="button" aria-label="太空舱互动"><canvas width="80" height="80"></canvas></button>
    <div id="orbitMenu" role="group" aria-label="飞行互动" hidden></div>`;
  document.body.append(stage);
  const $=s=>stage.querySelector(s), pod=$('#orbitPod'),canvas=pod.firstChild,g=canvas.getContext('2d');
  const menu=$('#orbitMenu'),bubble=makeNpcPill(stage),dock=$('#orbitDock'),body=createOrbitBody();
  const trail=createOrbitTrail(stage);
  bubble.id='orbitBubble';bubble.hidden=true;
  bubble.setAttribute('role','status');bubble.setAttribute('aria-live','polite');
  // The stage is outside #widget, where the normal NPC pill inherits its clips.
  bubble.style.setProperty('--clip-btn',roundClip(8,2));
  bubble.style.setProperty('--clip-btn-in',roundClip(7,2));
  const invoke=(cmd,data={})=>TAURI.core.invoke(cmd,data);
  let flying=false,changing=false,ending=false,across=false,drag=null,bounds=null,areas=[],scale=2,rad=58,anchor;
  let time=0,nextAction=0,nextSay=0,sayEnd=0,radio=null,cool=0,alarm=false,flash=0;
  let revision=0,refresh=0,geometry='',cursor=null,following=false;
  let hudPress=null,hudX=0,hudY=0,dockOffset=null,skipClick=false;
  function pointer(x,y){
    if(flying&&Number.isFinite(x+y))cursor={x,y};
  }
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const reduce=()=>reduceMotionUI;
  function say(text,other='',seconds=3.4){
    bubble.replaceChildren();
    if(other){
      const name=document.createElement('b');name.textContent=other+'  ';
      bubble.append(name);
    }
    bubble.append(document.createTextNode(text));
    bubble.classList.toggle('reply',!!other);
    bubble.hidden=false;
    sayEnd=time+seconds;
    nextSay=sayEnd+7+Math.random()*6;
    if(!reduce())bubble.animate([{scale:'.3',opacity:0},{scale:'1',opacity:1}],{duration:320,easing:'cubic-bezier(.3,1.6,.5,1)'});
  }
  const line=key=>say(orbitLine(key));
  function layout(force=false){
    if(!flying)return;
    const dpi=devicePixelRatio||1,w=innerWidth,h=innerHeight;
    const key=JSON.stringify([bounds,w,h,dpi,devPx]);
    if(!force&&geometry===key)return;
    geometry=key;
    const screens=bounds?.screens?.map(r=>r.map((v,i)=>clamp(v/dpi,0,i%2?h:w)));
    areas=(screens||[]).filter(([l,t,r,d])=>r-l>=180&&d-t>=140);
    if(!areas.length)areas=[[0,0,w,h]];
    const minSide=Math.min(...areas.map(([x,y,u,v])=>Math.min(u-x,v-y)));
    scale=Math.min(minSide/152, Math.max(1.4,Math.min(3,devPx/dpi)));
    rad=39*scale;
    body.layout(areas,rad);
    trail.clear();
    const origin=bounds?.origin||[0,0];
    placeDock((origin[0]+anchor.x+(dockOffset?.[0]||0))/dpi,
              (origin[1]+anchor.y+(dockOffset?.[1]||0))/dpi);
    pod.style.width=pod.style.height=scale*54+'px';
    canvas.style.width=canvas.style.height=scale*80+'px';
    menu.style.maxHeight=(minSide-12)+'px';
  }
  function placeDock(px,py){
    // Stay on the nearest usable edge while crossing gaps between monitors.
    let nearest=areas[0],distance=Infinity;
    for(const rect of areas){
      const [l,t,r,d]=rect;
      const delta=(clamp(px,l,r)-px)**2+(clamp(py,t,d)-py)**2;
      if(delta<distance){nearest=rect;distance=delta;}
    }
    const [l,t,r,d]=nearest;
    const x=hudX=clamp(px,l+8,r-120);
    const y=hudY=clamp(py,t+4,Math.max(t+4,d-174));
    if(dockOffset){
      const dpi=devicePixelRatio||1,origin=bounds?.origin||[0,0];
      dockOffset=[x*dpi-origin[0]-anchor.x,y*dpi-origin[1]-anchor.y];
    }
    const row=document.body.style;
    row.setProperty('--ox',x+'px');row.setProperty('--oy',y+'px');
    const diaryW=Math.min(r-l-16,Math.max(260,Math.min(view.clientWidth,r-x-10)));
    row.setProperty('--ow',diaryW+'px');
    row.setProperty('--oopen',Math.min(x,r-diaryW-8)+'px');
    row.setProperty('--ogear',x-l>=62?x-55+'px':x+74+'px');
    row.setProperty('--ogear-y',x-l>=62?y+'px':y+58+'px');
    row.setProperty('--opop-x',Math.max(l+5,Math.min(r-458,x))+'px');
    row.setProperty('--opop-w',Math.min(445,r-l-12)+'px');
    row.setProperty('--opop-y',t+8+'px');
    row.setProperty('--opop-h',d-t-16+'px');
    row.setProperty('--olist',Math.max(70,(y-t>200?y-t:d-y-64)-16)+'px');
    diaryEl.classList.toggle('orbit-down',y-t<=200);
    dock.style.left=x+'px';dock.style.top=(y+Math.min(68,diaryBox.offsetHeight+8))+'px';
  }
  // The native window spans the monitors. Drag the HUD within that space
  // and hand the displacement back to the regular window on landing.
  window.addEventListener('pointerdown',e=>{
    if(!flying||ending||e.button!==0)return;
    pointer(e.clientX,e.clientY);
    skipClick=false;
    if(e.target.closest('#orbitPod,.audio-volume,input,textarea,select,[contenteditable]'))return;
    if(e.target.scrollHeight>e.target.clientHeight&&e.offsetX>=e.target.clientWidth)return;
    hudPress={id:e.pointerId,x:e.clientX,y:e.clientY,left:hudX,top:hudY};
  },true);
  window.addEventListener('dragstart',e=>{if(hudPress)e.preventDefault();},true);
  window.addEventListener('pointermove',e=>{
    if(!flying)return;
    pointer(e.clientX,e.clientY);
    if(hudPress?.id!==e.pointerId||!(e.buttons&1))return;
    const dx=e.clientX-hudPress.x,dy=e.clientY-hudPress.y;
    if(!skipClick){
      if(Math.hypot(dx,dy)<=4)return;
      skipClick=true;
      stage.setPointerCapture(e.pointerId);
      close();setDiaryOpen(false);setSettingsOpen(false);
    }
    dockOffset??=[0,0];
    placeDock(hudPress.left+dx,hudPress.top+dy);
  },true);
  for(const event of ['pointerup','pointercancel'])window.addEventListener(event,()=>{hudPress=null;},true);
  // A button losing focus during the next press must not cancel that drag.
  window.addEventListener('blur',()=>{hudPress=null;drag=null;});
  window.addEventListener('click',e=>{
    if(flying&&skipClick&&e.detail){skipClick=false;e.stopImmediatePropagation();e.preventDefault();}
  },true);
  async function syncBounds(){
    if(!TAURI||changing||ending)return;
    const rev=revision;
    changing=true;
    try{
      const area=await invoke('orbit_bounds',{across});
      if(rev===revision){bounds=area;layout();}
    }finally{if(rev===revision)changing=false;}
  }
  async function begin(rate=1){
    if(flying)return;
    cursor=hudPress=dockOffset=null;following=skipClick=false;
    body.rate=rate;
    const r=diaryBox.getBoundingClientRect(),dpi=devicePixelRatio||1;
    anchor={x:r.left*dpi,y:r.top*dpi};
    flying=true;ending=false;changing=false;geometry='';revision++;
    time=0;cool=0;nextAction=5;alarm=false;flash=0;radio=null;drag=null;
    try{across=localStorage.getItem('buddy-orbit-across')==='yes';}catch{across=false;}
    try{
      await syncBounds();
      if(!flying||ending)return;
      setDiaryOpen(false);setSettingsOpen(false);
      document.body.classList.add('orbiting');
      if(!TAURI)document.body.classList.add('orbit-web');
      stage.hidden=false;
      layout(true);body.recall();
      if(TAURI)refresh=setInterval(()=>syncBounds().catch(()=>finish()),1600);
      orbitHistory().flights++;
      orbitSound('release');line('lift');
      if(!reduce())pod.animate([{translate:'0 36px',opacity:0},{translate:'0',opacity:1}],{duration:420,easing:'ease-out'});
      frame(0);
    }catch(error){
      console.warn('航天中心窗口初始化失败',error);
      await finish(true);
    }
  }
  async function finish(abort=false){
    if(!flying||ending)return;
    ending=true;revision++;clearInterval(refresh);
    radio=null;drag=null;menu.hidden=bubble.hidden=true;
    if(!abort)orbitSound('entry');
    if(!abort&&!reduce()&&!stage.hidden){
      await pod.animate([{scale:'1',opacity:1},{scale:'.2',opacity:0}],{duration:360,easing:'ease-in'}).finished.catch(()=>{});
    }
    if(TAURI){
      try{await invoke('orbit_end',{offset:abort?null:dockOffset});}
      catch{
        // Keep a usable return control even if the OS refused a resize.
        ending=false;changing=false;stage.hidden=false;
        document.body.classList.add('orbiting');layout(true);body.recall();
        say('窗口还没恢复，再点一下返航');return;
      }
    }
    setDiaryOpen(false);setSettingsOpen(false);
    trail.clear();hudPress=null;following=false;
    stage.hidden=true;flying=false;bounds=null;
    diaryEl.classList.remove('orbit-down');
    document.body.classList.remove('orbiting','orbit-web');
    lastWin='';ending=false;changing=false;
    onLand(abort);
    fit();requestAnimationFrame(()=>fit());
  }
  function close(){menu.hidden=true;menu.replaceChildren();}
  function toggleTracking(){
    following=!following;
    if(following)act('track');
    else {close();body.fire('drift');line('free');nextAction=time+7;}
  }
  function act(mode){
    close();radio=null;
    if(reduce()&&mode==='loop')mode='right';
    body.fire(mode);alarm=mode==='loop';orbitSound(mode==='left'||mode==='right'?'turn':mode);
    line(mode);nextAction=time+7+Math.random()*6;
  }
  function button(label,fn){
    const b=document.createElement('button');b.type='button';b.textContent=label;
    b.onclick=e=>{e.stopPropagation();fn();};menu.append(b);
  }
  function open(){
    menu.replaceChildren();menu.hidden=false;bubble.hidden=true;
    radio=null;
  }
  function contacts(){
    open();
    const available=sortedContacts().filter(c=>!c.forgotten&&!c.child&&!c.love?.fight);
    button('地面台',()=>{close();orbitSound('ping');line('station');});
    for(const c of available)button(contactName(c),()=>{
      close();orbitSound('ping');
      radio={...orbitRadio(c),c,next:time+.28,index:0,said:[]};
    });
    button('返回',actions);
  }
  function nextLine(){
    const r=radio,other=r.index%2,text=r.lines[r.index++];
    const who=other?contactName(r.c):'';
    const duration=clamp(1+text.length*.16,2.35,4.8);
    say(text,who,duration);r.said.push([who?who+'：':'',text]);
    if(other)orbitSound('reply');
    r.next=time+duration+.18;
    if(r.index===r.lines.length){
      orbitRemember(r.record);log('在太空和'+contactName(r.c)+'通了话。',null,r.said);radio=null;
    }
  }
  function snap(){
    close();orbitSound('snap');flash=time+.25;
    const shot=document.createElement('canvas');shot.width=96;shot.height=66;
    const c=shot.getContext('2d');c.imageSmoothingEnabled=false;
    c.fillStyle='#212043';c.fillRect(0,0,96,66);
    for(let i=0;i<58;i++){c.fillStyle=i%3?'#a5d7ec':'#fff5db';c.fillRect(Math.random()*96|0,Math.random()*65|0,1,1);}
    for(const [y,color] of [[165,'#ffe8b0'],[167,'#71d3da'],[171,'#5982b6']]){
      c.fillStyle=color;
      for(let x=0;x<96;x++)c.fillRect(x,y-Math.round(Math.sqrt(120**2-(x-45)**2)),1,65);
    }
    c.drawImage(canvas,0,0,80,80,12,-5,72,72);
    line('snap');bubble.prepend(shot);
    const h=orbitHistory();h.photos++;h.photo=shot.toDataURL();
    sayEnd=time+5;
  }
  function actions(){
    open();
    for(const [id,label] of [['left','左转'],['right','右转'],['boost','喷射'],['brake','制动'],['super','超级喷射'],['reverse','超级倒车'],['loop','打个转']])
      if(!(reduce()&&id==='loop'))button(label,()=>act(id));
    button(following?'取消追踪':'鼠标追踪',toggleTracking);
    button('拍张照',snap);button('无线电',contacts);
    if(bounds?.count>1)button(across?'仅本屏':'跨屏飞行',async()=>{
      if(changing)return;
      across=!across;
      try{localStorage.setItem('buddy-orbit-across',across?'yes':'no');}catch{}
      close();
      try{await syncBounds();say(across?'可以飞到隔壁啦':'就在这块屏幕玩');}catch{finish();}
    });
    button('收起',close);
  }
  function position(el){
    const [l,t,r,d]=areas.find(([l,t,r,d])=>body.x>=l&&body.y>=t&&body.x<=r&&body.y<=d)||areas[0];
    // At the centre of a screen keep the current side until the other
    // side has significantly more room. Avoid rapid flips during a loop.
    const rightSpace=r-body.x,leftSpace=body.x-l;
    const right=Math.abs(rightSpace-leftSpace)<72&&Math.min(rightSpace,leftSpace)>rad+182
      ?!el.classList.contains('on-left'):rightSpace>=leftSpace;
    const space=(right?r-body.x:body.x-l)-rad-5;
    el.style.maxWidth=Math.min(230,Math.max(88,space))+'px';
    el.classList.toggle('on-left',!right);
    const w=el.offsetWidth,h=el.offsetHeight;
    const x=clamp(right?body.x+rad:body.x-rad-w,l+4,r-w-4);
    let y=clamp(body.y-h/2,t+5,d-h-5);
    const controls=dock.getBoundingClientRect(), book=diaryBox.getBoundingClientRect();
    if(x+w>controls.x-5&&x<Math.max(book.right,controls.right)+5&&y+h>book.y-4&&y<controls.bottom+5){
      const below=controls.bottom+6;
      if(below+h<d)y=below;
      else if(book.top-h>t+6)y=book.top-h-6;
    }
    el.style.left=Math.round(x)+'px';el.style.top=Math.round(y)+'px';

  }
  function draw(){
    g.imageSmoothingEnabled=false;g.clearRect(0,0,80,80);
    g.save();g.translate(40,40);g.rotate(body.angle);
    const reverse=body.mode==='reverse'||body.mode==='brake';
    const hot=body.mode!=='drift'&&(body.mode!=='track'||Math.hypot(body.vx,body.vy)>55);
    const n=reduce()?0:Math.floor(time*15)%4;
    if(hot){
      if(reverse)g.rotate(Math.PI);
      orbitExhaust(g,0,25,n);
      if(reverse)g.rotate(Math.PI);
      if(body.mode==='left'||body.mode==='right'||body.mode==='loop'){
        const side=body.mode==='left'?1:-1;
        g.fillStyle='#6fd7e5';g.fillRect(side*16,-7,side*(6+n),4);
        g.fillStyle='#fff7dd';g.fillRect(side*17,-6,side*(8+n),2);
      }
    }
    g.drawImage(art.pod,-23,-26);
    g.beginPath();g.arc(-1,-1,11.5,0,Math.PI*2);g.clip();
    g.drawImage(dollCanvas({look:body.vx<0?-1:1,expr:alarm?'surprise':time%4<.14?'blink':'happy',bob:0,sway:0,wave:null},'sit'),-10,-12+n%2);
    g.fillStyle='#dcffffa3';g.fillRect(-9,-8,2,5);g.fillRect(-7,-9,4,1);
    g.restore();
    if(alarm&&Math.floor(time*5)%2){
      g.fillStyle='#ffc451';g.fillRect(60,15,3,8);g.fillRect(60,25,3,3);
    }
    if(flash>time){g.fillStyle='#fff6cb';g.fillRect(62,9,2,12);g.fillRect(57,14,12,2);}
    pod.style.transform='translate('+Math.round(body.x-scale*27)+'px,'+Math.round(body.y-scale*27)+'px)';
    if(!menu.hidden)position(menu);else if(!bubble.hidden)position(bubble);
  }
  function frame(dt){
    if(stage.hidden||ending)return;
    layout();
    const held=drag||!menu.hidden||diaryOn||!setPop.hidden;
    if(!held&&dt>0){
      time+=dt;
      const x=body.x,y=body.y;
      if(following&&body.mode==='drift')body.fire('track');
      if(following&&body.mode==='track')body.left=5;
      const impact=body.step(dt*(reduce()?.38:1),cursor);
      if(reduce())trail.clear();else trail.update(dt,body,scale,x,y);
      if(alarm&&body.mode!=='loop'){alarm=false;if(!radio)line('fixed');}
      if(impact>42&&time>cool){
        cool=time+1;orbitSound('bump');
        if(time>sayEnd&&!radio&&Math.random()<.48)line('bump');
      }
      if(radio&&time>=radio.next)nextLine();
      if(!following&&!radio&&time>nextAction&&time>sayEnd&&body.mode==='drift'){
        if(Math.random()<.18){
          line('drift');nextAction=time+8;
        }else act(pick(['boost','boost','left','right','loop','brake','super','reverse',...(cursor?['track']:[])]));
      }else if(!radio&&time>nextSay)line('drift');
      if(time>sayEnd)bubble.hidden=true;
    }
    draw();
  }
  pod.onpointerdown=e=>{
    if(e.button!==0||ending)return;
    pod.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,dx:body.x-e.clientX,dy:body.y-e.clientY,moved:false};
  };
  pod.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<5)return;
    if(!drag.moved)trail.clear();
    drag.moved=true;close();body.fire('drift');alarm=false;
    body.move(e.clientX+drag.dx,e.clientY+drag.dy);
    const k=1000/Math.max(8,e.timeStamp-drag.t);
    body.vx=clamp(dx*k,-310,310);body.vy=clamp(dy*k,-310,310);
    Object.assign(drag,{x:e.clientX,y:e.clientY,t:e.timeStamp});draw();
  };
  pod.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const click=!drag.moved;
    if(!click&&e.timeStamp-drag.t>100)body.vx=body.vy=0;
    drag=null;
    if(click){menu.hidden?actions():close();draw();}
  };
  pod.onlostpointercapture=pod.onpointercancel=()=>{drag=null;};
  pod.onclick=e=>{if(!e.detail)menu.hidden?actions():close();};
  $('[data-recall]').onclick=()=>{
    close();radio=null;drag=null;alarm=false;following=false;trail.clear();body.recall();orbitSound('home');line('recall');draw();
  };
  $('[data-land]').onclick=()=>finish();
  window.addEventListener('keydown',e=>{
    if(!stage.hidden&&e.key==='Escape'){
      if(!menu.hidden)close();
      else if(!diaryOn&&setPop.hidden)finish();
    }
  },true);
  window.addEventListener('pointerdown',e=>{if(!stage.hidden&&!stage.contains(e.target))close();},true);
  // Opening a second full-size editor, resetting or replacing the save needs
  // a regular window. Keep the native controls and their handlers intact.
  setPop.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!flying||!b||!['教程','重生！','导入','调整房屋'].includes(b.textContent.trim()))return;
    e.stopImmediatePropagation();e.preventDefault();
    setSettingsOpen(false);say('先点返航，落地再打开这个吧');
  },true);
  // The original iterative padding solver grows roomTop forever under a fixed HUD.
  const oldRoom=makeRoom;
  makeRoom=function(){if(!flying)return oldRoom.apply(this,arguments);};
  const oldFit=fitWindow;
  fitWindow=function(){if(!flying)return oldFit.apply(this,arguments);};
  const oldDrag=dragWindow;
  dragWindow=function(){if(!flying)return oldDrag.apply(this,arguments);};
  return {begin,finish,frame,body,pointer,get active(){return flying;},get areas(){return areas;}};
}
