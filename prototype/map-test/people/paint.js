window.paintBuddy=function(part,person,apply){
  const parts={hair:'发型',face:'五官',top:'上装',bottom:'下装',socks:'袜子',acc:'饰品'};
  const text=(key,vars)=>fateText('draw.'+key,vars);
  const ink=structuredClone(person.ink||{});
  let piece=ink[part]||={};
  const accessory=part==='acc';
  const modal=document.createElement('dialog');
  modal.className='kin ink';
  modal.innerHTML=`<header><b>${text('title',{part:uiLabel(parts[part])})}</b><button data-act="exit">${uiLabel('取消')}</button><button class="mint" data-act="save">${text('wear')}</button></header>
  <section class="ink-body"><div><nav><button data-view="front">${text('front')}</button><button data-view="back">${text('back')}</button><button data-view="sit">${text('sit')}</button></nav>
  <canvas class="ink-grid" aria-label="${text('grid')}"></canvas></div>
  <aside><div class="ink-mirror"><canvas width="20" height="28"></canvas><canvas width="20" height="28"></canvas></div>
  ${accessory?`<div class="ink-tools"><button data-anchor="acc">${text('head')}</button><button data-anchor="pin">${text('body')}</button></div>`:''}
  <div class="ink-tools ink-brush"></div><div class="ink-colors"></div>
  <label>${text('color')} <input type="color" value="#a94e54"></label>
  <label><input type="checkbox" data-toggle="mirror"> ${text('mirror')}</label>
  <label><input type="checkbox" data-toggle="base"> ${text('base')}</label>
  <label><input type="checkbox" data-toggle="replace"> ${text('hide')}</label>
  <div class="ink-tools"><button data-act="undo">${text('undo')}</button><button data-act="redo">${text('redo')}</button><button data-act="clear">${text('clear')}</button><button data-act="copy">${text('copy')}</button></div>
  <small>20 × 28　·　${text(accessory?'acc':part==='face'?'face':'pose')}</small></aside></section>`;
  document.body.append(modal);
  const $=q=>modal.querySelector(q),grid=$('.ink-grid'),ctx=grid.getContext('2d');
  grid.width=320;grid.height=448;
  const previews=modal.querySelectorAll('.ink-mirror canvas');
  const color=$('[type=color]'),undo=[],redo=[];
  let pose='front',tool='画笔',last=null,strokeStart=null,pen=null;
  const dots=()=>piece[pose]||={};
  const current=()=>[part,pose,structuredClone(piece)];
  const signature=()=>JSON.stringify(Object.fromEntries(Object.entries(ink).filter(([,v])=>v.front||v.back||v.sit)));
  const original=signature();
  function record(before){
    if(JSON.stringify(before[2])===JSON.stringify(piece))return;
    undo.push(before);if(undo.length>80)undo.shift();redo.length=0;
  }
  function history(from,to){
    if(!from.length)return;
    const [slot,view,data]=from.pop();
    selectSlot(slot);pose=view;to.push(current());
    ink[part]=piece=data;replace.checked=!!piece.replace;last=null;
  }
  const bare=doll.normalize({...person,ink:null,acc:[],top:'#e8ded2',bottom:'#afbbc9',socks:'none'});
  function mannequin(){
    const pixels=new Uint8ClampedArray(20*28*4);
    const rows=['7:6','5:10','4:12','3:14','3:14','2:16','2:16','2:16','2:16','2:16','3:14','3:14','4:12','5:10','7:6','5:10','4:12','4:12','4:12','4:12','4:12','5:10','6:8','6:8','6:8','6:8','5:10','5:10'];
    rows.forEach((row,y)=>{
      const [x,w]=row.split(':').map(Number);
      for(let i=x;i<x+w;i++){
        if(y>=23&&i>=9&&i<=10)continue;
        const edge=i===x||i===x+w-1||y===0||y===27||y>22&&(i===8||i===11);
        const shade=edge?[93,85,94]:i>=x+w-3?[187,166,156]:y<15?[244,221,192]:[219,213,204];
        pixels.set([...shade,255],(20*y+i)*4);
      }
    });
    if(pose!=='back')for(const k of doll.layerKeys(bare,{expr:'neutral',look:0,bob:0,sway:0,wave:null}))
      if(k.startsWith('face/'))doll.paintLayer(pixels,20,28,D.doll.layers[k],0,0,doll.rampsOf(bare));
    return pose==='sit'?doll.sitPixels(pixels,bare):pixels;
  }
  function frame(l,v,bob=0){
    const buf=v==='back'?doll.pixelsBack(l,{bob}):doll.pixels(l,{bob,sitting:v==='sit'});
    return v==='sit'?doll.sitPixels(buf,l,undefined,bob):buf;
  }
  let breath=0;
  function mirror(){
    const l={...person,ink};
    previews.forEach((cv,i)=>{
      const view=i?pose==='front'?'back':'front':pose;
      cv.getContext('2d').putImageData(new ImageData(frame(l,view,breath),20,28),0,0);
    });
  }
  function selectSlot(slot){
    part=slot;piece=ink[part]||={};replace.checked=!!piece.replace;
  }
  function redraw(){
    const l={...person,ink};
    const ground=$('[data-toggle=base]').checked?mannequin():frame({...l,ink:{...ink,[part]:piece.replace?{replace:true,[pose]:{}}:undefined}},pose);
    for(let i=0;i<560;i++){
      const x=i%20,y=Math.floor(i/20),p=i*4;
      ctx.fillStyle=(x+y)%2?'#e5dfd5':'#f6f1e5';ctx.fillRect(16*x,16*y,16,16);
      if(ground[p+3]){ctx.fillStyle='rgba('+ground.slice(p,p+3).join(',')+',.55)';ctx.fillRect(16*x,16*y,16,16);}
      if(piece[pose]?.[i]){ctx.fillStyle=piece[pose][i];ctx.fillRect(16*x,16*y,16,16);}
      ctx.strokeStyle='#57455a25';ctx.strokeRect(16*x+.5,16*y+.5,16,16);
    }
    mirror();
    for(const b of modal.querySelectorAll('[data-view],[data-tool],[data-color],[data-anchor]'))
      b.setAttribute('aria-pressed',String(b.dataset.anchor===part||b.dataset.view===pose||b.dataset.tool===tool||b.dataset.color===color.value));
    $('[data-act=undo]').disabled=!undo.length;$('[data-act=redo]').disabled=!redo.length;
    $('[data-act=copy]').disabled=pose==='front';
  }
  for(const [name,key] of Object.entries({画笔:'pen',橡皮:'erase',填色:'fill',吸色:'pick'})){
    const b=document.createElement('button');b.textContent=text(key);b.dataset.tool=name;$('.ink-brush').append(b);
  }
  for(const hex of ['#413648','#79555d','#a94e54','#ed8670','#ffc686','#fff5d9','#96c698','#428179','#3e557e','#719cc6','#b7cdef','#a583b6','#e9acc0','#ded9cf','#908992','#58545d']){
    const b=document.createElement('button');b.style.background=hex;b.dataset.color=hex;b.ariaLabel=text('paint',{hex});$('.ink-colors').append(b);
  }
  const replace=$('[data-toggle=replace]');replace.checked=!!piece.replace;
  replace.parentElement.hidden=part==='face';
  modal.oninput=()=>{
    if(!!piece.replace!==replace.checked){
      const before=current();
      if(replace.checked)piece.replace=true;else delete piece.replace;
      record(before);
    }
    redraw();
  };
  modal.onkeydown=e=>e.stopPropagation();
  function close(){clearInterval(previewClock);kinDismiss(modal);gameAudio.sound('ui-close',.4);}
  async function exit(){if(signature()===original||await kinAsk(text('stop'),text('warning'),text('discard'),true))close();}
  modal.oncancel=e=>{e.preventDefault();exit();};
  modal.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    const {view,act,color:hex,tool:mode}=b.dataset;
    if(view)pose=view;
    if(b.dataset.anchor)selectSlot(b.dataset.anchor);
    if(mode)tool=mode;
    if(hex){color.value=hex;if(tool!=='填色')tool='画笔';}
    if(act==='undo')history(undo,redo);
    if(act==='redo')history(redo,undo);
    if(act==='clear'||act==='copy'){
      const before=current();
      if(act==='copy'&&piece.front)piece[pose]={...piece.front};else delete piece[pose];
      record(before);
    }
    if(act==='save'){
      for(const [key,layer] of Object.entries(ink)){
        for(const v of ['front','back','sit'])if(!Object.keys(layer[v]||{}).length)delete layer[v];
        if(!layer.front&&!layer.back&&!layer.sit)delete ink[key];
      }
      apply(Object.keys(ink).length?ink:null);close();return;
    }
    if(act==='exit')return exit();
    redraw();
  };
  function write(i){
    if(tool==='橡皮'){
      if(!piece[pose]?.[i])return;
      delete piece[pose][i];
      if(!Object.keys(piece[pose]).length)delete piece[pose];
    }else dots()[i]=color.value;
  }
  function draw(x,y){
    const i=y*20+x;
    if(tool==='吸色'){
      const rgb=frame({...person,ink},pose).slice(4*i,4*i+4);
      if(!rgb[3])return;
      color.value='#'+[...rgb.slice(0,3)].map(n=>n.toString(16).padStart(2,'0')).join('');tool='画笔';return;
    }
    if(tool==='填色'){
      const before=dots()[i],stack=[i];if(before===color.value)return;
      // A blank ink layer still has the original garment as a flood boundary.
      const source=before?null:new Uint32Array(frame({...person,ink},pose).buffer);
      const flood=[];while(stack.length){
        const n=stack.pop();if(n<0||n>=560||dots()[n]!==before||source&&source[n]!==source[i])continue;
        flood.push(n);write(n);stack.push(n-20,n+20);if(n%20)stack.push(n-1);if(n%20!==19)stack.push(n+1);
      }
      if($('[data-toggle=mirror]').checked)for(const n of flood)write(n+19-2*(n%20));
      return;
    }else write(i);
    if($('[data-toggle=mirror]').checked)write(y*20+19-x);
  }
  function stroke(e){
    const r=grid.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)*20/r.width),y=Math.floor((e.clientY-r.top)*28/r.height);
    if(x<0||y<0||x>=20||y>=28){last=null;return;}
    const [a,b]=last||[x,y],n=Math.max(1,Math.abs(x-a),Math.abs(y-b));
    for(let j=1;j<=n;j++)draw(Math.round(a+(x-a)*j/n),Math.round(b+(y-b)*j/n));
    if(strokeStart&&JSON.stringify(strokeStart[2])!==JSON.stringify(piece)){
      record(strokeStart);strokeStart=null;
    }
    last=[x,y];redraw();
  }
  grid.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||pen!==null)return;
    last=null;strokeStart=tool==='吸色'?null:current();
    if(['画笔','橡皮'].includes(tool)){pen=e.pointerId;grid.setPointerCapture(pen);}
    stroke(e);
  };
  grid.onlostpointercapture=grid.onpointercancel=e=>{if(e.pointerId===pen)pen=last=strokeStart=null;};
  grid.onpointermove=e=>{if(e.pointerId===pen&&grid.hasPointerCapture(pen))stroke(e);};
  const previewClock=reduceMotionUI?null:setInterval(()=>{
    const next=window.idleBreath?.bob()??(1-breath);
    if(breath!==next){breath=next;mirror();}
  },160);
  modal.showModal();redraw();gameAudio.sound('ui-open',.4);
};
