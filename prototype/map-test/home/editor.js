function makeWorkshopEditor(assets,m,paint) {
  const dialog=document.createElement('dialog');
  dialog.className='workshop';dialog.setAttribute('aria-label','装修房屋');document.body.append(dialog);
  dialog.innerHTML='<header class="ws-bar"><button data-cmd="undo">撤回</button><button data-cmd="cancel">取消</button><button data-cmd="finish">完工</button></header><section class="ws-shelf"><nav aria-label="家具分类"></nav><div class="ws-cards"></div></section><div class="ws-tools"></div><div class="ws-stage"><canvas aria-label="房屋摆放区域"></canvas><div class="ws-menu" hidden></div></div><div class="ws-colors" hidden></div><output aria-live="polite"></output><section class="ws-confirm" role="alertdialog" hidden></section>';
  const $=s=>dialog.querySelector(s),cv=$('canvas'),menu=$('.ws-menu'),palette=$('.ws-colors'),prompt=$('.ws-confirm'),nav=$('nav'),cards=$('.ws-cards'),tools=$('.ws-tools');
  const groups=['桌子','椅子','沙发','床','橱柜','电器','厨卫','盆栽','挂画','灯具','宠物用品','窗户','门','杂项'];
  const brushIcons={floorDye:paint.finishIcon(false),stairDye:paint.finishIcon(true)};
  let brushes;
  const dyeMode=()=>tool==='floorDye'||tool==='stairDye';
  let paletteAnchor,drawFrame, draft,save,category,tool,selected,placing,hover,press,paper,history,uid,dragged,applyAnswer,landscape;
  const button=(name,parent,click,title=name)=>{
    const icon=parent===menu&&assets.icons[title];
    name=uiLabel(name);title=uiLabel(title);
    const b=document.createElement('button');b.type='button';b.textContent=name;b.title=title;b.setAttribute('aria-label',title);
    if(icon){
      const img=document.createElement('img');img.src=icon;img.alt='';b.replaceChildren(img);
    }
    b.onclick=click;parent.append(b);return b;
  };
  const say=text=>{$('output').textContent=uiLabel(text);};
  const id=()=>{while(draft.items.some(i=>i.id==='n'+uid))uid++;return 'n'+uid++;};
  const chosen=()=>draft.items.find(i=>i.id===selected);
  const copy=o=>structuredClone(o);
  function remember(){history.push(copy(draft));if(history.length>100)history.shift();$('button[data-cmd=undo]').disabled=false;}
  function clear(){menu.hidden=palette.hidden=true;hover=press=placing=selected=null;tool='pick';say('');}
  function close(){clear();cancelAnimationFrame(drawFrame);drawFrame=0;gameAudio.sound('ui-close',.42);dialog.close();document.body.classList.remove('home-workshop-open');draft=null;applyAnswer=null;landscape=null;}
  function confirm(text,action,ok='确定'){
    applyAnswer=action;prompt.replaceChildren();dialog.scrollTop=0;prompt.hidden=false;menu.hidden=palette.hidden=true;
    const label=document.createElement('p');label.textContent=uiLabel(text);prompt.append(label);
    for(const el of dialog.children)if(el!==prompt)el.inert=true;
    gameAudio.sound('ui-card',.4);
    const end=()=>{prompt.hidden=true;for(const el of dialog.children)el.inert=false;applyAnswer=null;};
    button('算了',prompt,()=>{end();draw();}).focus();
    button(ok,prompt,()=>{end();action();}).className='ws-yes';
  }
  function finish(){
    const missing=m.check(draft);
    const pets=PetRules.activeCount(petState);
    if(pets){
      if(!draft.items.some(i=>m.spec(i).role==='feeder'))missing.push('给宠物留一个喂食器');
      if(draft.items.filter(i=>m.spec(i).role==='mat').length<pets)missing.push('每只宠物都需要自己的窝垫');
    }
    if(missing.length){say(missing.map(line=>{
        const stairs=/^第(\d+)层还没有楼梯$/.exec(line);
        return stairs?systemText('stairs',{floor:stairs[1]}):uiLabel(line);
      }).join(' · '));return;}
    if(window.household?.needsBeds(draft)){
      window.household.assignDraft(draft,changes=>{remember();draft.familyBeds=changes;draw();});return;
    }
    confirm('就照这样布置，收工吗？',()=>{const result=copy(draft);close();save(result);},'完工');
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();if(!prompt.hidden){prompt.querySelector('button').click();return;}if(!palette.hidden){palette.hidden=true;return;}if(placing||selected||tool!=='pick'){clear();refresh();return;}askCancel();});
  function askCancel(){confirm('放下这次修改，回到家里？',close,'放弃修改');}
  $('[data-cmd=cancel]').onclick=askCancel;$('[data-cmd=finish]').onclick=finish;
  $('[data-cmd=undo]').onclick=()=>{if(history.length){draft=history.pop();clear();refresh();}};
  function toolbar(){
    tools.replaceChildren();
    const controls=[
      ['＋','加一层',()=>{if(draft.floors<4){remember();draft.floors++;draft.paper.push(Array(8).fill('warm'));clear();refresh();}}],
      ['−','减一层',()=>{if(draft.floors===1)return;
        const remove=()=>{remember();const f=--draft.floors;
          for(const room of m.floorRooms(draft,f))m.setFloorColor(draft,room.key,'');
          draft.items=draft.items.filter(i=>i.floor<f);draft.walls=draft.walls.filter(w=>w.floor<f);draft.stairs=draft.stairs.filter(s=>s.floor+1<f);draft.paper.pop();clear();refresh();};
        if(draft.items.some(i=>i.floor===draft.floors-1))confirm('该层房间还有家具，是否移除？',remove,'移除');else remove();}],
      ['┃','隔墙',()=>switchTool('wall')],['▟','楼梯',()=>switchTool('stairs')],['▧','墙纸',()=>{
        if(tool!=='paper')switchTool('paper');
        if(palette.hidden)colors(tools.children[4],true);
        else palette.hidden=true;
      }],
      ['floorDye','地板色',()=>openBrush('floorDye')],
      ['stairDye','楼梯色',()=>openBrush('stairDye')],
      ['↖','选取',()=>{clear();refresh();}]];
    function openBrush(mode){
      if(tool!==mode)switchTool(mode);
      if(!palette.hidden){palette.hidden=true;return;}
      colors(tools.querySelector('[data-brush="'+mode+'"]'));
    }
    const buttons=controls.map(([key,name,fn])=>{
      const b=button(name,tools,fn),img=document.createElement('img');
      img.src=brushIcons[key]||assets.icons[name];img.alt='';b.prepend(img);
      if(brushIcons[key]){
        b.dataset.brush=key;
        b.classList.toggle('has-dye',!!brushes[key]);
        if(brushes[key])b.style.setProperty('--brush',paint.swatches[brushes[key]]);
      }
      return b;
    });
    buttons[0].disabled=draft.floors===4;buttons[1].disabled=draft.floors===1;
    ['wall','stairs','paper','floorDye','stairDye','pick'].forEach((t,n)=>buttons[n+2].setAttribute('aria-pressed',String(tool===t)));
    function switchTool(t){const was=tool;clear();tool=was===t?'pick':t;toolbar();draw();}
  }
  function thumb(kind,host){
    const img=document.createElement('img');img.alt='';img.src=assets.catalog[kind].src;img.draggable=false;host.prepend(img);
  }
  const unlocked=k=>k.startsWith('town_')?window.townMarket?.owned(k):!k.startsWith('yule_')||!!lifeFlags.cedar?.decor?.[k];
  function stock(){
    nav.replaceChildren();cards.replaceChildren();
    const visible=Object.keys(assets.catalog).filter(unlocked);
    for(const group of ['市集','圣诞',...groups]){
      const key=visible.find(k=>assets.catalog[k].group===group);
      if(!key)continue;
      const b=button(group,nav,()=>{category=group;clear();stock();toolbar();draw();});
      thumb(key,b);b.setAttribute('aria-pressed',String(group===category));
    }
    for(const [key,a] of Object.entries(assets.catalog)){
      if(a.group!==category||!unlocked(key))continue;
      const b=button(goodsName(key,a.name,'f_'),cards,()=>{
        clear();placing={kind:key,id:id(),color:'',flip:false};tool='place';
        for(const c of cards.children)c.setAttribute('aria-pressed',String(c===b));
        colors(b);toolbar();draw();
      });
      thumb(key,b);b.dataset.kind=key;
    }
  }
  for(const scroller of [nav,cards]){
    scroller.addEventListener('wheel',e=>{if(e.ctrlKey||scroller.scrollWidth<=scroller.clientWidth)return;
      const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
      if(!d)return;
      const old=scroller.scrollLeft;
      scroller.scrollLeft+=d*(e.deltaMode===1?16:e.deltaMode===2?scroller.clientWidth:1)/2;
      if(scroller.scrollLeft!==old)e.preventDefault();},{passive:false});
    let pan=null,stopClick=false;
    scroller.addEventListener('pointerdown',e=>{pan={x:e.clientX,start:scroller.scrollLeft};stopClick=false;});
    scroller.addEventListener('pointermove',e=>{if(!pan||!(e.buttons&1))return;const dx=e.clientX-pan.x;if(Math.abs(dx)>5){scroller.setPointerCapture(e.pointerId);stopClick=true;scroller.scrollLeft=pan.start-dx;}});
    for(const ev of ['pointercancel','pointerup','lostpointercapture'])scroller.addEventListener(ev,()=>{pan=null;});
    scroller.addEventListener('click',e=>{if(stopClick){stopClick=false;e.stopImmediatePropagation();}},{capture:true});
  }
  function popup(node,anchor){
    paletteAnchor=anchor;
    const r=dialog.getBoundingClientRect(),a=anchor.getBoundingClientRect();
    node.hidden=false;
    const inset=4,center=a.left-r.left+a.width/2;
    const top=a.top-r.top-inset,bottom=a.bottom-r.top+inset;
    const spaceAbove=top-inset,spaceBelow=dialog.clientHeight-inset-bottom;
    node.style.maxHeight='';
    const above=node.offsetHeight<=spaceAbove||spaceAbove>=spaceBelow;
    const room=above?spaceAbove:spaceBelow;
    // On a short or scrolled editor use its visible area when neither side fits a row.
    node.style.maxHeight=(room>=48?room:dialog.clientHeight-2*inset)+'px';
    const left=Math.max(inset,Math.min(dialog.clientWidth-node.offsetWidth-inset,center-node.offsetWidth/2));
    node.style.left=(left+dialog.scrollLeft)+'px';
    const y=above?top-node.offsetHeight:bottom;
    const topInView=Math.max(inset,Math.min(y,dialog.clientHeight-node.offsetHeight-inset));
    node.style.top=(topInView+dialog.scrollTop)+'px';
    node.style.transformOrigin=(center-left)+'px '+(above?'bottom':'top');
    node.style.setProperty('--lift',above?'4px':'-4px');
  }
  function fitPopups(){
    if(!dialog.open)return;
    if(!menu.hidden&&chosen())positionMenu(chosen());
    if(!palette.hidden&&paletteAnchor?.isConnected)popup(palette,paletteAnchor);
  }
  dialog.addEventListener('scroll',fitPopups,{passive:true});
  cards.addEventListener('scroll',fitPopups,{passive:true});
  window.addEventListener('resize',fitPopups);
  function colors(anchor,wall=false){
    const item=chosen()||placing;palette.replaceChildren();
    palette.classList.toggle('wall-finish',wall);
    palette.classList.toggle('structure-finish',dyeMode());
    palette.scrollTop=0;
    if(dyeMode()){
      const hint=document.createElement('strong');
      hint.textContent=uiLabel(tool==='floorDye'?'选好颜色，点房间铺地板':'选好颜色，点楼梯或栏杆');
      palette.append(hint);
    }
    if(wall){
      const [color,pattern='plain']=paper.split('|');
      const row=label=>{label=uiLabel(label);const group=document.createElement('div');group.setAttribute('role','group');group.setAttribute('aria-label',label);
        const heading=document.createElement('strong');heading.textContent=label;group.append(heading);palette.append(group);return group;};
      const colorsRow=row('底色'),patternsRow=row('花纹');
      const choose=(id,group,b,isColor)=>{
        const [oldColor,oldPattern='plain']=paper.split('|');
        paper=isColor?id+'|'+oldPattern:oldColor+'|'+id;
        for(const el of group.querySelectorAll('button'))el.setAttribute('aria-pressed',String(el===b));
        if(isColor)for(const sample of patternsRow.querySelectorAll('canvas'))paint.paperSample(sample.getContext('2d'),id,sample.dataset.pattern);
        gameAudio.sound('fabric',.36);
      };
      for(const [id,[name,tint]] of Object.entries(paint.papers)){
        const b=button('',colorsRow,()=>choose(id,colorsRow,b,true),goodsName(id,name,'wall_'));
        b.className='ws-swatch';b.style.setProperty('--chip',tint);b.setAttribute('aria-pressed',String(id===color));
      }
      for(const [id,name] of Object.entries(paint.patterns)){
        if(!unlocked(id))continue;
        const b=button('',patternsRow,()=>{choose(id,patternsRow,b,false);palette.hidden=true;},goodsName(id,name,'pattern_'));
        b.className='ws-pattern';b.setAttribute('aria-pressed',String(id===pattern));
        const sample=paint.canvas(24,18);sample.dataset.pattern=id;sample.setAttribute('aria-hidden','true');
        paint.paperSample(sample.getContext('2d'),color,id);b.append(sample);
      }
      popup(palette,anchor);return;
    }
    const names={sage:'鼠尾草',clay:'陶红',oak:'蜜橡',blue:'雾蓝',rose:'烟粉',linen:'亚麻',teal:'孔雀绿',slate:'石青',walnut:'胡桃',white:'浅白',gray:'中灰',graphite:'深灰'};
    const choices=[['','原色','#f3ede3'],...Object.entries(paint.swatches).map(([k,c])=>[k,names[k],c])];
    for(const [k,name,color] of choices){
      const b=button('',palette,()=>{
        gameAudio.sound('fabric',.36);palette.hidden=true;
        if(dyeMode()){
          brushes[tool]=k;anchor.classList.toggle('has-dye',!!k);
          if(k)anchor.style.setProperty('--brush',color);else anchor.style.removeProperty('--brush');
          say('');
        }else{if(chosen())remember();item.color=k;}
        draw();
      },name);
      b.style.setProperty('--chip',color);b.className='ws-swatch';
      b.setAttribute('aria-pressed',String(k===(dyeMode()?brushes[tool]:item.color)));
      if(dyeMode()&&!k)b.classList.add('ws-original');
    }
    if(!dyeMode() && m.spec(item).role==='bed')for(const [n,name] of ['素面','斜纹','点花'].entries())
      button(name,palette,()=>{if(chosen())remember();item.pattern=n;palette.hidden=true;draw();});
    popup(palette,anchor);
  }
  function itemMenu(item){
    selected=item.id;placing=null;tool='pick';menu.replaceChildren();menu.hidden=false;
    button('◀▶',menu,()=>{gameAudio.sound('switch',.35);remember();item.flip=!item.flip;draw();},'镜像');
    const dye=button('◈',menu,()=>colors(dye),'换色');
    if(m.spec(item).role==='bed'&&window.household?.multiple){
      const label=buddyI18n.text('household.assign');
      button('⚑',menu,()=>window.household.assignDraft(draft,changes=>{remember();draft.familyBeds=changes;draw();},item.id),label).ariaLabel=label;
    }
    button('▣',menu,()=>{gameAudio.sound('page',.36);placing={...item,id:id()};selected=null;tool='place';menu.hidden=true;draw();},'复制');
    button('×',menu,()=>{
      const children=contents(item), remove=()=>{
        gameAudio.sound('drawer',.35);remember();const ids=new Set([item,...children].map(i=>i.id));
        draft.items=draft.items.filter(i=>!ids.has(i.id));clear();refresh();
      };
      if(children.length)confirm(systemText('putAway',{items:children.map(i=>goodsName(i.kind,m.spec(i).name,'f_')).join(buddyI18n.locale==='en'?', ':'、')}),remove,'一起收起');
      else remove();
    },'移除');
    positionMenu(item);draw();
  }
  function positionMenu(item){
    const x=m.center(item)*cv.clientWidth/W-menu.offsetWidth/2;
    menu.style.left=Math.max(2,Math.min(cv.clientWidth-menu.offsetWidth-2,x))+'px';
    const scale=cv.clientHeight/cv.height, top=m.top(draft,item)*scale;
    const above=top-menu.offsetHeight-3, below=top+m.spec(item).h*scale+3;
    menu.style.top=(above>=0?above:Math.min(below,cv.clientHeight-menu.offsetHeight))+'px';
    menu.style.transformOrigin=(m.center(item)*cv.clientWidth/W-menu.offsetLeft)+'px '+(above>=0?'bottom':'top');
    menu.style.setProperty('--lift',above>=0?'4px':'-4px');
  }
  const contents=item=>draft.items.filter(i=>m.layer(i)==='top' && m.support(draft,i)?.id===item.id);
  function point(e){
    const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*cv.height/r.height;
    const floor=Math.min(draft.floors-1,Math.max(0,Math.floor((cv.height-3-y)/m.pitch)));
    return {x,y,floor,bay:m.bayAt(x),above:m.feet(draft,floor)-y};
  }
  function wallX(p){
    const nearest=draft.walls.filter(w=>w.floor===p.floor && Math.abs(w.x-p.x)<8)[0];
    return nearest?.x??m.edge(Math.max(1,Math.min(7,Math.round((p.x-m.left)*8/(m.right-m.left)))));
  }
  function targetAt(p){
    if(tool==='floorDye')return m.floorRoomAt(draft,p.floor,p.x);
    if(tool==='stairDye')return m.stairAt(draft,p.x,p.y);
  }
  function applyBrush(plan,target){
    const color=brushes[tool];
    if(tool==='floorDye')m.setFloorColor(plan,target.key,color);
    else if(color)target.color=color;
    else delete target.color;
  }
  function preview(target){
    // Keep previews out of undo, saves and subsequent hover frames.
    if(!target)return draft;
    if(tool==='floorDye'){
      const plan={...draft,floorColors:{...draft.floorColors}};
      applyBrush(plan,target);return plan;
    }
    const stair={...target};applyBrush(draft,stair);
    return {...draft,stairs:draft.stairs.map(s=>s===target?stair:s)};
  }
  function structure(p){
    if(dyeMode()){
      const target=targetAt(p);
      if(!target){say(tool==='floorDye'?'点隔墙里面的房间':'点要换色的楼梯或栏杆');return;}
      say('');
      if((target.color||'')===brushes[tool])return;
      gameAudio.sound('fabric',.42);remember();applyBrush(draft,target);draw();return;
    }
    if(tool==='paper'){if(draft.paper[p.floor][p.bay]===paper)return;gameAudio.sound('fabric',.5);remember();draft.paper[p.floor][p.bay]=paper;draw();return;}
    if(tool==='wall'){
      const x=wallX(p),old=draft.walls.find(w=>w.floor===p.floor&&w.x===x);
      if(!old&&(draft.items.some(i=>i.floor===p.floor && i.x<x+4 && i.x+m.spec(i).w>x)||
        draft.stairs.some(s=>(s.floor===p.floor||s.floor+1===p.floor)&&!m.stairClear(m.stairX(s),x,4)))){say('这里有东西挡着墙');return;}
      gameAudio.sound('seat',.45);remember();m.partition(draft,p.floor,x,old);draw();return;
    }
    const floor=p.floor===draft.floors-1?p.floor-1:p.floor;
    if(floor<0){say('先加一层，再搭楼梯');return;}
    const {x,existing,blocked}=m.stairTarget(draft,floor,p.x);
    if(existing){remember();draft.stairs=draft.stairs.filter(s=>s!==existing);draw();return;}
    if(blocked){say('楼梯上下两头都要留空');return;}
    gameAudio.sound('seat',.45);remember();draft.stairs.push({floor,bay:m.bayAt(x),x});draw();
  }
  function moveSet(item,p,old=null){
    const target=m.snap(draft,{...item},old?p.x+(m.center(old)-press.point.x):p.x,p.floor,old&&m.spec(old).layer==='wall'?p.above-(press.point.above-old.lift-m.spec(old).h/2):p.above);
    const carried=old?contents(old):[];
    return [target,...carried.map(b=>({...b,x:b.x+target.x-old.x,floor:target.floor,lift:b.lift+target.lift-old.lift}))];
  }
  function invalid(items){const ids=new Set(items.map(i=>i.id));const projected={...draft,items:[...draft.items.filter(i=>!ids.has(i.id)),...items]};return items.map(i=>m.collision(projected,i,ids)).find(Boolean);}
  function draw(){
    if(!draft)return;
    const height=m.height(draft);
    if(cv.width!==W)cv.width=W;
    if(cv.height!==height)cv.height=height;
    const ctx=cv.getContext('2d');
    const target=hover&&dyeMode()&&targetAt(hover);
    ctx.clearRect(0,0,W,height);ctx.setLineDash([]);paint.shell(ctx,preview(target));
    const moving=press?.item && dragged?press.item:null, ghosts=hover&&(moving||placing)?moveSet(moving||placing,hover,moving):[];
    const hidden=new Set(ghosts.map(i=>i.id));
    if(landscape?.height!==cv.height){
      const kind=weather.kind,heavy=kind==='storm'||kind==='snow'&&weather.heavy;
      landscape=paint.outside(draft,outdoorNightness(hour()),paint.windowWeather(kind,heavy),0,weather.snowCover,duskState(sim.t,'clear'));
    }
    const drawItem=(i,alpha=1)=>{
      paint.furniture(ctx,draft,i,alpha);
      if(m.spec(i).role.startsWith('win_')){
        ctx.globalAlpha=alpha;paint.windowView(ctx,draft,i,landscape,0);ctx.globalAlpha=1;
      }
    };
    for(const i of m.ordered(draft))if(!hidden.has(i.id))drawItem(i);
    if(target){
      const floor=tool==='floorDye',x=floor?target.x:m.stairX(target)-m.stairHalf;
      const width=floor?target.end-target.x:m.stairHalf*2,feet=m.feet(draft,target.floor);
      ctx.save();ctx.strokeStyle='#48776f';ctx.setLineDash([2,2]);
      ctx.strokeRect(x-.5,feet-(floor?4.5:72.5),width+1,floor?8:74);
      ctx.restore();
    }
    if(hover && ['wall','paper','stairs'].includes(tool)){
      const p=hover,y=m.feet(draft,p.floor)-48;
      ctx.fillStyle=tool==='stairs'?'#9f865f88':'#679b9180';
      if(tool==='wall')ctx.fillRect(wallX(p),y,4,51);
      else if(tool==='paper')ctx.fillRect(m.edge(p.bay),y,m.edge(p.bay+1)-m.edge(p.bay),45);
      else if(draft.floors>1){const floor=Math.min(p.floor,draft.floors-2),target=m.stairTarget(draft,floor,p.x);
        ctx.globalAlpha=target.blocked?.25:.55;paint.flight(ctx,target.x,m.feet(draft,floor),target.existing?.color);ctx.globalAlpha=1;}
    }
    for(const g of ghosts)drawItem(g,.65);
    const sel=ghosts[0]||chosen();
    if(sel){ctx.strokeStyle=ghosts.length&&invalid(ghosts)?'#ba554a':'#48776f';ctx.setLineDash([2,2]);ctx.strokeRect(sel.x-.5,m.top(draft,sel)-.5,m.spec(sel).w+1,m.spec(sel).h+1);}
  }
  function queueDraw(){
    if(!drawFrame)drawFrame=requestAnimationFrame(()=>{drawFrame=0;draw();});
  }
  cv.onpointerdown=e=>{if(!draft||e.button!==0||!e.isPrimary||press)return;palette.hidden=menu.hidden=true;const p=point(e);
    press={id:e.pointerId,point:p,item:tool==='pick'?paint.hit(draft,p.x,p.y):null};hover=p;dragged=false;cv.setPointerCapture(e.pointerId);};
  cv.onpointermove=e=>{if(!draft||!e.isPrimary||press&&press.id!==e.pointerId||!press&&tool==='pick')return;hover=point(e);if(press&&Math.hypot(hover.x-press.point.x,hover.y-press.point.y)>2)dragged=true;queueDraw();};
  cv.onpointerup=e=>{
    if(!press||press.id!==e.pointerId)return;const p=point(e),r=cv.getBoundingClientRect();
    if(e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top&&e.clientY<r.bottom){
      if(dyeMode()||['wall','paper','stairs'].includes(tool))structure(p);
      else if(placing || (dragged && press.item)){
        const old=placing?null:press.item,group=moveSet(placing||old,p,old),error=invalid(group);
        if(error){say(error);gameAudio.sound('switch',.26);}else{gameAudio.sound('drawer',.4);remember();if(old){for(const item of group)Object.assign(draft.items.find(i=>i.id===item.id),item);}
          else draft.items.push(group[0]);clear();toolbar();itemMenu(draft.items.find(i=>i.id===group[0].id));}
      }else if(press.item)itemMenu(press.item);else clear();
    }
    hover=press=null;dragged=false;draw();
  };
  cv.onlostpointercapture=cv.onpointercancel=e=>{if(press?.id===e.pointerId){hover=press=null;dragged=false;draw();}};
  cv.onpointerleave=()=>{if(!press&&hover){hover=null;draw();}};
  function refresh(){stock();toolbar();draw();$('[data-cmd=undo]').disabled=!history.length;}
  return {get opened(){return dialog.open;},open(plan,commit){
    for(const [cmd,title] of Object.entries({undo:'撤回',cancel:'取消',finish:'完工'}))
      $('[data-cmd='+cmd+']').textContent=uiLabel(title);
    dialog.ariaLabel=uiLabel('装修房屋');nav.ariaLabel=uiLabel('家具分类');cv.ariaLabel=uiLabel('房屋摆放区域');
    draft=copy(plan);brushes={floorDye:'',stairDye:''};save=commit;category='桌子';paper='warm|plain';uid=0;history=[];clear();prompt.hidden=true;
    gameAudio.sound('ui-open',.5);document.body.classList.add('home-workshop-open');dialog.showModal();refresh();}};
}
