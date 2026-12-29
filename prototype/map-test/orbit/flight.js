// Orbital flight uses the real game window. Web reviews stay inside the tab.
function createOrbitFlight(art,onLand){
  const stage=document.createElement('section');
  stage.id='orbitStage';
  stage.hidden=true;
  stage.innerHTML=`<div id="orbitDock">
    <button type="button" data-passthrough aria-pressed="false"></button>
    <button type="button" data-recall></button><button type="button" data-land></button>
    </div><button id="orbitPod" type="button"><canvas width="240" height="240"></canvas></button>
    <div id="orbitMenu" role="group" hidden></div>`;
  document.body.append(stage);
  const $=s=>stage.querySelector(s), pod=$('#orbitPod'),canvas=pod.firstChild,g=canvas.getContext('2d');
  const menu=$('#orbitMenu'),bubble=makeNpcPill(stage),dock=$('#orbitDock'),body=createOrbitBody();
  const trail=createOrbitTrail(stage),passthroughButton=$('[data-passthrough]');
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
    scale=Math.min(minSide/152, Math.round(Math.max(1.4,Math.min(3,devPx/dpi))*dpi)/dpi);
    rad=39*scale;
    body.layout(areas,rad);
    trail.clear();
    const origin=bounds?.origin||[0,0];
    placeDock((origin[0]+anchor.x+(dockOffset?.[0]||0))/dpi,
              (origin[1]+anchor.y+(dockOffset?.[1]||0))/dpi);
    pod.style.width=pod.style.height=scale*64+'px';
    // Rotate directly into the output pixels. Rescaling an already rotated
    // 3x sprite to (say) 2x produced uneven outlines on diagonal edges.
    canvas.width=canvas.height=Math.round(scale*80*dpi);
    canvas.style.width=canvas.style.height=scale*80+'px';
    canvas.style.top=canvas.style.left=-8*scale+'px';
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
    const x=hudX=clamp(px,l+8,Math.max(l+8,r-dock.offsetWidth-8));
    const y=hudY=clamp(py,t+56,Math.max(t+56,d-Math.min(68,diaryBox.offsetHeight+8)-dock.offsetHeight-8));
    if(dockOffset){
      const dpi=devicePixelRatio||1,origin=bounds?.origin||[0,0];
      dockOffset=[x*dpi-origin[0]-anchor.x,y*dpi-origin[1]-anchor.y];
    }
    const row=document.body.style;
    row.setProperty('--ox',x+'px');row.setProperty('--oy',y+'px');
    const diaryW=Math.min(r-l-16,Math.max(260,Math.min(view.clientWidth,r-x-10)));
    row.setProperty('--ow',diaryW+'px');
    row.setProperty('--oopen',Math.min(x,r-diaryW-8)+'px');
    row.setProperty('--ogear',x+'px');
    row.setProperty('--ogear-y',(y-50)+'px');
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
  let exitMap=null;
  function handoff(map,r,dpi,cy){
    const origin=bounds?.origin||[0,0],ratio=dpi/(devicePixelRatio||1);
    const x=origin[0]/devicePixelRatio+r.left*ratio,y=origin[1]/devicePixelRatio+r.top*ratio;
    const w=r.width*ratio,h=r.height*ratio;
    const startX=x+w*245/342,startY=y+h*cy/152;
    body.move(startX,startY-105);
    Object.assign(body,{angle:0,omega:0,vx:0,vy:-85});
    if(reduce())return;
    // Transfer the last ship-free map into the expanded window. Both positions
    // are in CSS pixels, including the old window offset on a second display.
    const layer=exitMap=document.createElement('canvas');
    layer.width=342;layer.height=152;layer.getContext('2d').drawImage(map,0,0);
    Object.assign(layer.style,{position:'absolute',left:x+'px',top:y+'px',width:w+'px',height:h+'px',imageRendering:'pixelated'});
    stage.prepend(layer);
    layer.animate([{transform:'translateY(0)',opacity:1},{offset:.7,opacity:.92},{transform:'translateY('+Math.ceil(innerHeight-y+10)+'px)',opacity:0}],
      {duration:720,easing:'cubic-bezier(.35,.02,.55,1)'}).finished.catch(()=>{}).then(()=>{layer.remove();if(exitMap===layer)exitMap=null;});
    const dx=startX-body.x,dy=startY-body.y;
    pod.animate([{translate:dx+'px '+dy+'px',scale:String(w/342/scale)},{translate:'0px 0px',scale:'1'}],
      {duration:560,easing:'cubic-bezier(.2,.55,.35,1)'});
    dock.animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:420,easing:'ease-out'});
  }
  async function begin(rate=1,map=null,cy=24){
    if(flying)return;
    setPassthrough(false);
    cursor=hudPress=dockOffset=null;following=skipClick=false;
    body.rate=rate;
    const r=diaryBox.getBoundingClientRect(),mapRect=view.getBoundingClientRect(),dpi=devicePixelRatio||1;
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
      orbitSound('release');
      if(map)handoff(map,mapRect,dpi,cy);
      bubble.hidden=true;sayEnd=0;nextSay=Infinity;
      frame(0);
    }catch(error){
      console.warn('航天中心窗口初始化失败',error);
      await finish(true);
    }
  }
  async function finish(abort=false){
    if(!flying||ending)return;
    ending=true;revision++;clearInterval(refresh);exitMap?.remove();exitMap=null;
    for(const a of pod.getAnimations())a.cancel();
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
        say(travelText('landFail'));return;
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
  // Two-tone pixel glyphs retain the text labels for assistive technology.
  const symbols={
    'recall':'0001000/0011100/0110110/1100011/0100010/0102010/0111110',
    'land':'0001000/0001000/0101010/0011100/0001000/2000002/2222222',
    'left':'0010000/0111110/1110001/0100001/0000001/0000022/0000000',
    'right':'0000100/0111110/1000111/1000010/1000000/2200000/0000000',
    'boost':'0001000/0011100/0111110/1101011/0001000/0002000/0002000',
    'brake':'0000000/0110110/0110110/0110110/0110110/0220220/0000000',
    'super':'0001000/0011100/0110110/1001001/0022200/0220220/2200022',
    'reverse':'2200022/0220220/0022200/1001001/0110110/0011100/0001000',
    'loop':'0011100/0100010/0100001/1110201/0100001/0000010/0011100',
    'track':'1000000/1100000/1110000/1111000/1122200/1002200/0000220',
    'untrack':'1000000/1100000/1110000/1111000/1100202/1000020/0000202',
    'across':'1111100/1000100/1011111/1010101/1111101/0010001/0011111',
    'oneScreen':'1111111/1000001/1002001/1000001/1111111/0001000/0111110',
    'back':'0010000/0110000/1111110/0110001/0010001/0000020/0000000',
    'close':'0000000/0100010/0010100/0001000/0010100/0100010/0000000',
    'ground':'0001000/0101010/0001000/0011100/0100010/1111111/1002001',
    'snap':'0011100/1111111/1002001/1022201/1002001/1111111/0000000',
    'radio':'0001000/0101010/1002001/0101010/0011100/0010100/0100010'
  };
  function icon(b,key){
    const pixels=symbols[key];
    if(!pixels)return;
    const c=document.createElement('canvas');c.width=c.height=7;
    c.setAttribute('aria-hidden','true');
    const pen=c.getContext('2d');
    pixels.split('/').forEach((row,y)=>[...row].forEach((v,x)=>{
      if(v==='0')return;
      pen.fillStyle=v==='1'?'#445574':'#bf6841';
      pen.fillRect(x,y,1,1);
    }));
    b.prepend(c);
  }
  function localizeButton(b,key){
    b.textContent=travelText(key);
    if(key==='track')b.title=travelText('trackTip');
    icon(b,key);
  }
  function refreshLabels(){
    pod.setAttribute('aria-label',travelText('pod'));
    menu.setAttribute('aria-label',travelText('menu'));
    for(const key of ['passthrough','recall','land'])localizeButton($('[data-'+key+']'),key);
    for(const b of menu.children){
      if(b.dataset.key)localizeButton(b,b.dataset.key);
      else if(b.contact)b.textContent=displayContact(b.contact);
    }
    if(radio)radio.lines=orbitChats[radio.record.group][radio.record.i][0].split('|');
  }
  refreshLabels();
  window.addEventListener('buddy:language',refreshLabels);
  function button(key,fn){
    const b=document.createElement('button');b.type='button';
    b.onclick=e=>{e.stopPropagation();fn();};menu.append(b);
    if(typeof key==='string'){
      b.dataset.key=key;localizeButton(b,key);
    }else{
      b.contact=key;b.textContent=displayContact(key);
    }
  }
  function open(){
    menu.replaceChildren();menu.hidden=false;bubble.hidden=true;
    radio=null;
  }
  function contacts(){
    open();
    const available=sortedContacts().filter(c=>!c.forgotten&&!c.child&&!c.love?.fight);
    button('ground',()=>{close();orbitSound('ping');line('station');});
    for(const c of available)button(c,()=>{
      close();orbitSound('ping');
      radio={...orbitRadio(c),c,next:time+.28,index:0,said:[]};
    });
    button('back',actions);
  }
  function nextLine(){
    const r=radio,other=r.index%2,text=r.lines[r.index++];
    const who=other?displayContact(r.c):'';
    const duration=clamp(1+text.length*(buddyI18n.locale==='en'?.075:.16),2.35,4.8);
    say(text,who,duration);r.said.push([who?travelText('speaker',{name:who}):'',text]);
    if(other)orbitSound('reply');
    r.next=time+duration+.18;
    if(r.index===r.lines.length){
      orbitRemember(r.record);log(travelText('radioLog',{name:displayContact(r.c)}),null,r.said);radio=null;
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
    c.drawImage(canvas,12,-5,72,72);
    line('snap');bubble.prepend(shot);
    const h=orbitHistory();h.photos++;h.photo=shot.toDataURL();
    sayEnd=time+5;
  }
  function actions(){
    open();
    for(const id of ['left','right','boost','brake','super','reverse','loop'])
      if(!(reduce()&&id==='loop'))button(id,()=>act(id));
    button(following?'untrack':'track',toggleTracking);
    button('snap',snap);button('radio',contacts);
    if(bounds?.count>1)button(across?'oneScreen':'across',async()=>{
      if(changing)return;
      across=!across;
      try{localStorage.setItem('buddy-orbit-across',across?'yes':'no');}catch{}
      close();
      try{await syncBounds();say(travelText(across?'acrossOn':'acrossOff'));}catch{finish();}
    });
    button('close',close);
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
    const pixels=canvas.width/80;
    g.setTransform(pixels,0,0,pixels,0,0);g.imageSmoothingEnabled=false;g.clearRect(0,0,80,80);
    const reverse=body.mode==='reverse'||body.mode==='brake';
    const hot=body.fling>0||body.mode!=='drift'&&(body.mode!=='track'||Math.hypot(body.vx,body.vy)>55);
    const angle=art.saucer?(reduce()?0:body.tilt):body.angle;
    orbitCraft(g,art,40,40,time,angle,true,hot,alarm,reverse);
    if(alarm&&Math.floor(time*5)%2){
      g.fillStyle='#ffc451';g.fillRect(60,15,3,8);g.fillRect(60,25,3,3);
    }
    if(flash>time){g.fillStyle='#fff6cb';g.fillRect(62,9,2,12);g.fillRect(57,14,12,2);}
    pod.style.transform='translate('+Math.round(body.x-scale*32)+'px,'+Math.round(body.y-scale*32)+'px)';
    if(!menu.hidden)position(menu);else if(!bubble.hidden)position(bubble);
  }
  function frame(dt){
    if(stage.hidden||ending)return;
    layout();
    const held=drag||!menu.hidden||diaryOn||!setPop.hidden;
    if(!held&&dt>0){
      if(time<.75&&time+dt>=.75&&nextSay===Infinity&&!radio)line('lift');
      time+=dt;
      const x=body.x,y=body.y;
      if(following&&body.mode==='drift')body.fire('track');
      if(following&&body.mode==='track')body.left=5;
      const impact=body.step(dt*(reduce()?.38:1),cursor);
      if(reduce()||exitMap)trail.clear();else trail.update(dt,body,scale,x,y,art.saucer);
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
  // Keep the hit centre and the painted pivot identical. Measure velocity over
  // a short history, not just the last pointermove (often a duplicate on up).
  pod.onpointerdown=e=>{
    if(e.button!==0||ending||drag)return;
    e.preventDefault();
    const r=pod.getBoundingClientRect();
    for(const anim of pod.getAnimations())anim.cancel();
    body.move(r.left+r.width/2,r.top+r.height/2);
    pod.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,points:[e]};
    draw();
  };
  function followHand(e){
    if(drag?.id!==e.pointerId)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return;
    if(!drag.moved){
      drag.moved=true;close();trail.clear();following=alarm=false;
      body.fire('drift');body.vx=body.vy=0;
    }
    const pts=drag.points;
    while(pts.length>1&&pts[1].timeStamp<e.timeStamp-75)pts.shift();
    const prev=pts.at(-1);
    if(prev.clientX!==e.clientX||prev.clientY!==e.clientY)pts.push(e);
    const a=pts[0],dx=e.clientX-a.clientX,dy=e.clientY-a.clientY;
    if(Math.hypot(dx,dy)>3){
      body.angle=Math.atan2(dx,-dy);body.tilt=clamp(dx*.005,-.3,.3);body.roll=0;
    }
    body.move(e.clientX,e.clientY);draw();
  }
  pod.onpointermove=followHand;
  pod.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    followHand(e);
    const {moved,points}=drag;drag=null;
    if(!moved){menu.hidden?actions():close();draw();return;}
    const a=points[0],b=points.at(-1);
    const k=e.timeStamp-b.timeStamp>85?0:1000/clamp(e.timeStamp-a.timeStamp,12,75);
    body.toss((b.clientX-a.clientX)*k,(b.clientY-a.clientY)*k);
    nextAction=time+6;draw();
  };
  pod.onlostpointercapture=pod.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null;};
  pod.onclick=e=>{if(!e.detail)menu.hidden?actions():close();};
  function setPassthrough(enabled){
    passthroughButton.setAttribute('aria-pressed',String(enabled));
    stage.classList.toggle('pass-through',enabled);
    pod.disabled=enabled;
    if(enabled){
      if(drag&&pod.hasPointerCapture(drag.id))pod.releasePointerCapture(drag.id);
      drag=null;
      close();
    }
  }
  passthroughButton.onclick=()=>setPassthrough(!pod.disabled);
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
    if(!flying||!b||!['guide','reset','import','edit'].includes(b.dataset.action))return;
    e.stopImmediatePropagation();e.preventDefault();
    setSettingsOpen(false);say(settingText('landFirst'));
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
