window.idleDesk=(()=>{
 const options=[['cards','机会卡'],['choices','二选一'],['calls','来电']];
 const state=prefs.idle={cards:false,choices:false,calls:false,mode:0,off:[]};
 const orders=['顺序播放','随机播放','单曲循环'];
 let mode='',index=0;
 function restore(data){
  for(const [key] of options)state[key]=data[key]===true;
  state.mode=[0,1,2].includes(data.mode)?data.mode:0;
  state.off=idleAlbums.filter(a=>Array.isArray(data.off)&&data.off.includes(a.key)).map(a=>a.key);
 }
 SETTINGS.splice(3,0,{label:'挂机禁用',role:'group',items:()=>options.map(([key,label])=>pill(label,{
  title:'禁用'+label,pressed:state[key],onClick:b=>{
   state[key]=!state[key];b.setAttribute('aria-pressed',String(state[key]));saveSettings();
  }}))});
 const patterns={
  hide:['1111111111111','1222222222221','1111111111111','1333333333331','1333133313331','1333313133331','1333331333331','1333313133331','1333133313331','1333333333331','1111111111111'],
  music:['000111111111','000122222221','000111111121','000120000121','000120000121','000120000121','011120011121','122210122221','122210122221','122210011110','011100000000'],
  info:['01110','01110','00000','11110','00110','00110','00110','00110','00110','11111'],
  back:['00001000000','00011000000','00111000000','01111111110','11111111111','01111111111','00111000011','00011000011','00001000110','00000011100'],
  play:['11000000','11110000','11111100','11111111','11111111','11111100','11110000','11000000'],
  pause:Array(8).fill('11100111'),
  next:['1000000011','1110000011','1111100011','1111111011','1111111011','1111100011','1110000011','1000000011'],
  order0:['00000001000','01111111100','11000001000','10000000000','00000000001','00010000011','00111111110','00010000000'],
  order1:['00000000100','11100001110','00110011000','00011110000','00001100000','00011110000','00110011000','11100001110','00000000100'],
  order2:['00000000100','01111111110','11000100100','10001100000','10000100001','00000100001','00101110011','01111111110','00100000000']
 };
 patterns.prev=patterns.next.map(r=>r.split('').reverse().join(''));
 function icon(key,color='#403850'){
  const c=document.createElement('canvas'),ctx=c.getContext('2d'),rows=patterns[key];
  c.width=c.height=16;
  rows.forEach((r,y)=>[...r].forEach((n,x)=>{
   if(n==='0')return;
   ctx.fillStyle=[null,color,key==='music'?'#eb8ca0':'#75bde5','#fffaf0'][+n];
   ctx.fillRect(x+Math.floor((16-r.length)/2),y+Math.floor((16-rows.length)/2),1,1);
  }));
  return c.toDataURL();
 }
 function label(b,name,key,color){
  b.title=name;b.setAttribute('aria-label',name);
  if(!b.firstChild)b.innerHTML='<img alt="">';
  b.firstChild.src=icon(key,color);
 }
 function shortcut(id,name,key,offset,action){
  const b=document.createElement('button');
  b.id=id;b.className='network-trigger';b.style.marginTop=offset+'px';label(b,name,key);
  b.onpointerenter=b.onfocus=()=>{setContactsOpen(false);revealNetwork();};
  b.onpointerleave=b.onblur=queueNetworkClose;b.onclick=action;moodrow.append(b);
 }
 shortcut('idleHide','隐藏所有 UI','hide',54,()=>enter('hide'));
 shortcut('idleMusic','音乐播放器','music',108,()=>enter('music'));

 const info=document.createElement('button'),about=document.createElement('dialog');
 info.id='idleInfo';info.className='quest-trigger';label(info,'游戏信息','info','#36537e');
 moodrow.append(info);
 const align=()=>{info.style.left=questBoard.trigger.style.left;info.style.top=questBoard.trigger.style.top;};
 new MutationObserver(align).observe(questBoard.trigger,{attributes:true,attributeFilter:['style']});align();
 about.id='idleAbout';
 about.innerHTML='<form method="dialog"><button aria-label="关闭">×</button></form><strong>游戏信息</strong> <small></small><p>这次加了纯净模式和音乐播放器，挂机时也能安静听歌啦～</p><div>小红书：图拉耳朵<br>Taptap：OMEN</div><p>作者的话：没想好写什么~</p>';
 document.body.append(about);
 about.onclose=()=>info.blur();
 info.onclick=()=>{
  questBoard.close();about.querySelector('small').textContent=appVersion||'网页版';
  if(TAURI)TAURI.core.invoke('app_version').then(v=>about.querySelector('small').textContent=v||'测试版').catch(()=>{});
  about.showModal();
 };
 const stage=document.createElement('section');
 stage.id='idleStage';stage.hidden=true;
 stage.innerHTML=`<button id="idleExit"></button>
 <div id="idlePlayer">
  <button id="idleCover" aria-label="打开歌单"><canvas></canvas><span>≡</span></button>
  <div id="idleDeck"><strong></strong><small></small>
   <input aria-label="播放进度" type="range" min="0" max="1000" value="0">
   <div><button id="idlePrev"></button><button id="idlePlay"></button><button id="idleNext"></button><button id="idleOrder"></button></div>
  </div>
  <div id="idleSheet" inert><button id="idleFold">收起歌单</button><div></div></div>
 </div>`;
 document.body.append(stage);
 const find=s=>stage.querySelector(s), cover=find('canvas'),audio=new Audio(),progress=find('input');
 const sheet=find('#idleSheet'),list=find('#idleSheet div'),play=find('#idlePlay'),order=find('#idleOrder');
 const enabled=i=>!state.off.includes(idleAlbums[i].key);
 const rows=idleAlbums.map((a,i)=>{
  const row=document.createElement('label');
  row.innerHTML='<input type="checkbox"><strong></strong><small></small>';
  row.children[1].textContent=a.title;row.lastChild.textContent=a.scene;
  row.firstChild.onchange=e=>{
   state.off=e.target.checked?state.off.filter(k=>k!==a.key):state.off.concat(a.key);
   saveSettings();
   if(e.target.checked&&!audio.getAttribute('src'))select(i,true);
   else if(!enabled(index))step(1,!audio.paused);
   syncList();
  };
  list.append(row);return row;
 });
 function syncList(){
  rows.forEach((r,i)=>{r.firstChild.checked=enabled(i);r.classList.toggle('current',index===i&&enabled(i));});
  find('#idleFold').textContent='歌单  '+(rows.length-state.off.length)+' / '+rows.length+'     ﹀';
 }
 function expand(open){
  sheet.inert=!open;sheet.classList.toggle('expanded',open);
  if(open){syncList();list.scrollTop=rows[index].offsetTop-list.offsetTop;}
 }
 function updateOrder(){label(order,orders[state.mode],'order'+state.mode);}
 order.onclick=()=>{state.mode=(state.mode+1)%3;updateOrder();saveSettings();};
 function updatePlay(){stage.classList.toggle('spinning',!audio.paused);label(play,audio.paused?'播放':'暂停',audio.paused?'play':'pause','#fffdf2');}
 function seek(){
  progress.value=audio.duration?1000*audio.currentTime/audio.duration:0;
  progress.style.setProperty('--played',progress.value/10+'%');
 }
 function failed(){if(mode==='music'&&audio.getAttribute('src'))find('#idleDeck small').textContent='播放失败，试试下一首';}
 function start(){
  if(mode==='music'&&audio.getAttribute('src'))audio.play().catch(e=>{if(e.name!=='AbortError')failed();});
 }
 function select(i,autoplay){
  audio.pause();index=i;
  const a=idleAlbums[i],ok=enabled(i);
  paintSleeve(cover,a);
  cover.animate?.([{opacity:.45,transform:'translateY(5%)'},{opacity:1,transform:'none'}],matchMedia('(prefers-reduced-motion: reduce)').matches?0:240);
  find('#idleDeck strong').textContent=ok?a.title:'歌单空了';
  find('#idleDeck small').textContent=ok?a.scene:'点封面选歌';
  if(ok)audio.src=new URL('audio/BGM/'+a.key+'.mp3?v='+GAME_AUDIO_VERSION,document.baseURI).href;
  else{audio.removeAttribute('src');audio.load();}
  seek();syncList();if(autoplay)start();
 }
 function step(dir,autoplay=true){
  const pool=idleAlbums.map((_,j)=>(index+dir*(j+1)+rows.length)%rows.length).filter(enabled);
  if(state.mode===1&&pool.length>1&&pool.at(-1)===index)pool.pop();
  select((state.mode===1?pool[Math.floor(Math.random()*pool.length)]:pool[0])??index,autoplay);
 }
 audio.onplay=audio.onpause=updatePlay;audio.ontimeupdate=seek;audio.onerror=failed;
 audio.onended=()=>{if(mode==='music')state.mode===2?select(index,true):step(1);};
 progress.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=progress.value*audio.duration/1000;seek();};
 play.onclick=()=>!enabled(index)?expand(true):audio.paused?start():audio.pause();
 label(find('#idlePrev'),'上一首','prev');label(find('#idleNext'),'下一首','next');
 find('#idlePrev').onclick=()=>step(-1);find('#idleNext').onclick=()=>step(1);
 find('#idleCover').onclick=()=>expand(true);find('#idleFold').onclick=()=>expand(false);
 function place(){
  if(!mode)return;
  const r=view.getBoundingClientRect(),height=mode==='music'?r.width*118/342:r.height;
  Object.assign(stage.style,{left:r.left+'px',top:r.bottom-height+'px',width:r.width+'px',height:height+'px'});
 }
 const geometry=new ResizeObserver(place);
 geometry.observe(view);geometry.observe(document.querySelector('.desk'));
 window.addEventListener('resize',place);window.addEventListener('scroll',place);
 function enter(next){
  if(mode||card||phoneHolds()||homeLayout.editing||guideOn||storySpeechOpen()||wiping||socialDialogHolds())return;
  setContactsOpen(false);setNeedsOpen(false);showMoodTip(false);setDiaryOpen(false);setSettingsOpen(false);
  closeRing();closePicker();questBoard.close();moodrow.classList.remove('network-ready','quest-ready');
  mode=next;
  const music=mode==='music';
  label(find('#idleExit'),music?'退出播放器':'恢复界面',music?'back':'hide');
  document.body.classList.add('idle-mode','idle-'+next);stage.hidden=false;place();
  if(music){
   gameAudio.isolatePlayer(true);
   audio.volume=(prefs.bgmVolume||45)/100;
   updateOrder();updatePlay();enabled(index)?select(index,true):step(1);
  }
 }
 function exit(){
  if(mode==='music'){audio.pause();gameAudio.isolatePlayer(false);expand(false);}
  document.body.classList.remove('idle-mode','idle-'+mode);stage.hidden=true;mode='';
 }
 find('#idleExit').onclick=exit;
 document.addEventListener('keydown',e=>{
  if(!mode)return;
  if(e.key==='Escape'){if(!sheet.inert)expand(false);else exit();}
  e.stopImmediatePropagation();
 },true);
 return {restore,blocks:key=>!!mode||state[key],get playing(){return mode==='music';}};
})();
