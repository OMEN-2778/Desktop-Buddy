window.idleDesk=(()=>{
 const options=[['cards','机会卡'],['choices','二选一'],['calls','来电']];
 const state=prefs.idle={cards:false,choices:false,calls:false,mode:0,off:[],levels:[0,0,0,0],records:[],special:[],unseen:[]};
 const orders=['顺序播放','随机播放','单曲循环'];
 let mode='',index=0;
 function restore(data){
  for(const [key] of options)state[key]=data[key]===true;
  state.mode=[0,1,2].includes(data.mode)?data.mode:0;
  state.off=idleAlbums.filter(a=>Array.isArray(data.off)&&data.off.includes(a.key)).map(a=>a.key);
  state.levels=[0,1,2,3].map(i=>Number.isInteger(data.levels?.[i])?Math.max(0,Math.min(100,data.levels[i])):0);
  for(const k of ["records","special","unseen"])state[k]=idlePressings.map(p=>p.id).filter(id=>Array.isArray(data[k])&&data[k].includes(id)&&(k==="records"||state.records.includes(id)));
  state.musicLevel=Number.isInteger(data.musicLevel)?Math.max(0,Math.min(100,data.musicLevel)):undefined;
  state.timer=data.timer;timer.restore(data.timer);refreshClock();
 }
 SETTINGS.splice(SETTINGS.findIndex(row=>row.id==='bgm'),0,{id:'idle',role:'group',items:()=>options.map(([key])=>pill(settingText(key),{
  title:settingText(key+'Hint'),pressed:state[key],onClick:b=>{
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
  b.title=uiLabel(name);b.setAttribute('aria-label',b.title);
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
  questBoard.close();about.querySelector('small').textContent=appVersion||uiLabel('网页版');
  if(TAURI)TAURI.core.invoke('app_version').then(v=>about.querySelector('small').textContent=v||uiLabel('测试版')).catch(()=>{});
  about.showModal();
 };
 Object.assign(patterns,{
  exit:['110000011','111000111','011101110','001111100','000111000','001111100','011101110','111000111','110000011'],
  speaker:['0000011000100','0000111000010','0001111010001','1111111001001','1111111001001','1111111001001','1111111001001','0001111010001','0000111000010','0000011000100'],
  muted:['0000011000000','0000111000000','0001111010001','1111111001010','1111111000100','1111111000100','1111111001010','0001111010001','0000111000000','0000011000000'],
  mix:['00000100000','00000100000','01001110010','11101110111','11101110111','11101110111','01001110010','00000100000','00000100000'],
  tomato:['000001000000','000111011000','011011110110','111111111111','113311111111','113111111111','111111111111','111111111111','011111111110','001111111100'],
  disc:['00011111000','00111111100','01133111110','11331111111','11310001111','11110101111','11110001031','11111110331','01111113310','00111111100','00011111000'],
  lock:['001111100','011000110','011000110','111111111','111101111','111101111','111111111','011111110'],
  rain:['000111100000','001111110000','011111111110','111111111111','111111111111','000000000000','001001001000','010010010000','000000000000','000100100000'],
  fire:['0001100000','0001110000','0001111001','1011111011','1111111111','1111131111','1111331111','1113333111','0113333110','0011111100'],
  sea:['000001111000','000111111100','001111000110','011110000000','111100001100','110000111110','000011110011','111111000000'],
  keys:['1111111111111','1331331331331','1111111111111','1331331331331','1111111111111','1331333331331','1111111111111'],
 });
 const glyph=(k,c)=>'<img draggable="false" alt="" src="'+icon(k,c)+'">';
 const stage=document.createElement('section');
 stage.id='idleStage';stage.hidden=true;stage.setAttribute("aria-label","音乐与专注");
 stage.innerHTML=`<button id="idleExit"></button><button id="idleSpeaker"></button>
 <div id="idlePlayer">
  <div id="idleFace">
   <button id="idleCover" aria-label="打开歌单" title="打开歌单"><canvas></canvas></button>
   <div id="idleDeck">
    <div class="idle-meta"><strong aria-live="polite"></strong><small></small><time></time></div>
    <input aria-label="播放进度" type="range" min="0" max="1000" value="0">
    <div class="idle-transport"><button id="idlePrev"></button><button id="idlePlay"></button><button id="idleNext"></button>
     <button id="idleOrder"></button>
     <button id="idleMore" aria-label="更多工具" title="环境音、专注和唱片" aria-expanded="false"><i></i><i></i><i></i></button>
    </div>
   </div>
   <time id="idleMini"></time>
   <div class="idle-tabs" inert>
     <button id="idleMix">${glyph('mix','#499fb5')}环境音</button>
     <button id="idleFocus">${glyph('tomato','#f16e75')}<span>专注</span></button>
     <button id="idleRecords">${glyph('disc','#9086ce')}唱片</button>
    </div>
  </div>
  <output aria-live="polite" hidden></output>
 </div>
 <div id="idleDrawer" role="region" aria-labelledby="idleSection" inert>
   <header><button id="idleFold">${glyph('back','#67778d')}收起</button><strong id="idleSection"></strong><small></small></header>
   <section id="idleSheet" class="idle-scroll"></section>
   <section id="idleMixer" hidden>
    <label id="idleVolume">${glyph('music','#e87081')}音乐<input type="range" min="0" max="100"><small></small></label>
   </section>
   <section id="idleTimer" hidden>
    <div class="idle-count"><b></b><time></time><progress aria-label="本轮进度" max="1"></progress></div>
    <div><div id="idleMinutes"></div><div class="idle-run"><button id="idleGo"></button><button id="idleReset">重置</button></div></div>
   </section>
   <section id="idleShelf" class="idle-scroll" hidden></section>
 </div>`;
 document.body.append(stage);
 const find=s=>stage.querySelector(s),cover=find('#idleCover canvas'),audio=new Audio(),progress=find('#idleDeck input');
 const sheet=find('#idleDrawer'),list=find('#idleSheet'),play=find('#idlePlay'),order=find('#idleOrder');
 const badge=find('header small'),mix=idleSoundscape(),timer=idlePomodoro(state,refreshClock);
 const enabled=i=>!state.off.includes(idleAlbums[i].key);
 const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 const panels={idleSheet:'我的歌单',idleMixer:'音量与环境音',idleTimer:'番茄钟',idleShelf:'唱片收藏'};
 let panel='',noticeId;
 function notice(text){
  if(mode!=='music')return;
  const toast=find('output');toast.textContent=text;toast.hidden=false;
  clearTimeout(noticeId);noticeId=setTimeout(()=>toast.hidden=true,2100);
 }
 function tools(open){
  if(!open&&panel&&panel!=='idleSheet')expand();
  stage.classList.toggle('tools',open);
  find('.idle-tabs').inert=!open;
  find('#idleMore').setAttribute('aria-expanded',open);place();
 }
 find('#idleMore').onclick=()=>tools(!stage.classList.contains('tools'));
 function expand(id=''){
  if(id&&panel===id)id='';
  if(panel==='idleTimer'&&id!==panel)focusControls.cancel();
  panel=id;
  find('output').hidden=true;
  sheet.inert=!id;
  for(const [key,target] of Object.entries({idleFocus:'idleTimer',idleRecords:'idleShelf',idleMix:'idleMixer',idleSpeaker:'idleMixer',idleCover:'idleSheet'}))
   find('#'+key).setAttribute('aria-expanded',target===id);
  place();
  sheet.classList.toggle('expanded',!!id);
  if(!id)return;
  for(const key in panels)find('#'+key).hidden=key!==id;
  find('header strong').textContent=uiLabel(panels[id]);
  if(id==='idleSheet'){
   syncList();list.scrollTop=rows[index].offsetTop-rows[0].offsetTop;
  }else if(id==='idleMixer')syncMix();
  else if(id==='idleTimer')refreshClock();
  else showRecords();
 }
 const sleeve=i=>idlePressings.find(p=>p.track===i&&state.special.includes(p.id))?.tile??i;
 const trackText=(a,field)=>buddyI18n.text('music.'+a.key+'.'+field);
 const rows=idleAlbums.map((a,i)=>{
  const row=document.createElement('div');
  row.innerHTML='<input type="checkbox"><button><canvas></canvas><strong></strong><small></small></button>';
  const [check,button]=row.children;
  check.setAttribute('aria-label','加入歌单 · '+a.title);
  button.children[1].textContent=a.title;button.lastChild.textContent=a.scene;
  check.onchange=()=>{
   state.off=check.checked?state.off.filter(k=>k!==a.key):state.off.concat(a.key);
   saveSettings();
   if(check.checked&&!audio.getAttribute('src'))select(i,true);
   else if(!enabled(index))step(1,!audio.paused);
   syncList();
  };
  button.onclick=()=>listen(i);
  list.append(row);return row;
 });
 function listen(i){
  if(!enabled(i)){state.off=state.off.filter(k=>k!==idleAlbums[i].key);saveSettings();}
  select(i,true);expand();
 }
 function syncList(){
  rows.forEach((r,i)=>{
   r.firstChild.checked=enabled(i);r.classList.toggle('current',index===i&&enabled(i));
   const c=r.querySelector('canvas'),tile=sleeve(i);
   if(+c.dataset.tile!==tile){c.dataset.tile=tile;paintSleeve(c,tile);}
  });
  if(panel==='idleSheet')badge.textContent=(rows.length-state.off.length)+' / '+rows.length;
 }
 function updateOrder(){label(order,orders[state.mode],'order'+state.mode,'#798ba4');}
 order.onclick=()=>{state.mode=(state.mode+1)%3;updateOrder();notice(orders[state.mode]);saveSettings();};
 function updatePlay(){stage.classList.toggle('spinning',!audio.paused);label(play,audio.paused?uiLabel('播放'):uiLabel('暂停'),audio.paused?'play':'pause','#ffffff');}
 function seek(){
  progress.value=audio.duration?1000*audio.currentTime/audio.duration:0;
  progress.setAttribute('aria-valuetext',fmt(audio.currentTime||0)+' / '+fmt(Number.isFinite(audio.duration)?audio.duration:0));
  progress.style.setProperty('--played',progress.value/10+'%');
  find('#idleDeck time').textContent=fmt(audio.currentTime||0)+' / '+fmt(Number.isFinite(audio.duration)?audio.duration:0);
 }
 function failed(){if(mode==='music'&&audio.getAttribute('src'))find('#idleDeck small').textContent=uiLabel('播放失败，试试下一首');}
 function start(){
  if(mode==='music'&&audio.getAttribute('src'))audio.play().catch(e=>{if(e.name!=='AbortError')failed();});
 }
 // A single color tween drives both panes, including the pixel clock.
 // Interruptions start from the last painted frame, not the previous target.
 let colors=null,themeFrame=0;
 function trackTheme(i){
  cancelAnimationFrame(themeFrame);
  const [,tint,ink]=albumPalettes[albumMotifs[i][0]];
  const rgb=hex=>hex.slice(1).match(/../g).map(pair=>parseInt(pair,16));
  const target=[...rgb(ink),...rgb(tint)],from=colors;
  const started=performance.now();
  const instant=!from||target.every((v,j)=>v===from[j])||matchMedia('(prefers-reduced-motion:reduce)').matches;
  function paint(now){
   const t=instant?1:Math.min(1,Math.max(0,(now-started)/760)),mix=t*t*(3-2*t);
   colors=t===1?target:target.map((v,j)=>Math.round(from[j]+(v-from[j])*mix));
   const css=values=>'rgb('+values.join(',')+')';
   const accent=colors.slice(0,3),light=colors.slice(3);
   const ink=css(accent.map(v=>Math.round(22+v*.49)));
   const shade=css(accent.map((v,j)=>Math.round(v*.48+light[j]*.24+67)));
   stage.style.setProperty('--song',css(accent));
   stage.style.setProperty('--bloom',css(light));
   stage.style.setProperty('--song-ink',ink);
   focusControls.tint(ink,shade,css(accent));
   themeFrame=t<1?requestAnimationFrame(paint):0;
  }
  paint(started);
 }
 function select(i,autoplay){
  audio.pause();index=i;
  const a=idleAlbums[i],ok=enabled(i);
  paintSleeve(cover,sleeve(i),true);
  trackTheme(i);
  const title=find('#idleDeck strong');title.title=title.textContent=ok?trackText(a,'title'):uiLabel('歌单空了');
  find('#idleDeck small').title=find('#idleDeck small').textContent=ok?trackText(a,'scene'):uiLabel('点封面选歌');
  if(ok)audio.src=new URL('audio/BGM/'+a.key+'.mp3?v='+GAME_AUDIO_VERSION,document.baseURI).href;
  else{audio.removeAttribute('src');audio.load();}
  seek();syncList();if(autoplay)start();
 }
 function step(dir,autoplay=true){
  const pool=idleAlbums.map((_,j)=>(index+dir*(j+1)+rows.length)%rows.length).filter(enabled);
  if(state.mode===1&&pool.length>1&&pool.at(-1)===index)pool.pop();
  select((state.mode===1?pool[Math.floor(Math.random()*pool.length)]:pool[0])??index,autoplay);
 }
 audio.onwaiting=()=>{if(!audio.paused&&enabled(index))find('#idleDeck small').textContent=uiLabel('加载中…');};
 audio.onplaying=()=>{if(enabled(index))find('#idleDeck small').textContent=trackText(idleAlbums[index],'scene');};
 audio.onplay=audio.onpause=updatePlay;audio.onloadedmetadata=audio.ontimeupdate=seek;audio.onerror=failed;
 audio.onended=()=>{if(mode==='music')state.mode===2?select(index,true):step(1);};
 progress.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=progress.value*audio.duration/1000;seek();};
 play.onclick=()=>!enabled(index)?expand('idleSheet'):audio.paused?start():audio.pause();
 label(find('#idlePrev'),'上一首','prev','#596880');label(find('#idleNext'),'下一首','next','#596880');
 find('#idlePrev').onclick=()=>step(-1);find('#idleNext').onclick=()=>step(1);
 find('#idleCover').onclick=()=>expand('idleSheet');find('#idleFold').onclick=()=>expand();
 find('#idleMix').onclick=()=>expand('idleMixer');find('#idleFocus').onclick=()=>expand('idleTimer');
 find('#idleRecords').onclick=()=>expand('idleShelf');
 find('#idleSpeaker').onclick=()=>expand('idleMixer');
 const volume=find('#idleVolume input');volume.setAttribute('aria-label','音乐音量');
 function setVolume(n){
  label(find('#idleSpeaker'),settingText('bgmVolume')+' '+n+'%',n?'speaker':'muted',n?'#586983':'#be4659');
  volume.value=n;volume.setAttribute('aria-valuetext',n+'%');audio.volume=n/100;
  volume.style.setProperty('--played',n+'%');volume.nextSibling.textContent=n+'%';
 }
 volume.oninput=()=>setVolume(state.musicLevel=+volume.value);
 volume.onchange=saveSettings;
 const channels=[['细雨','rain','#669ed6'],['壁炉','fire','#ef9267'],['海浪','sea','#45a9ae'],['键盘','keys','#9887ca']];
 const sliders=channels.map(([name,key,color],i)=>{
  const row=document.createElement('label');
  row.style.setProperty('--accent',color);
  row.innerHTML=glyph(key,color)+name+'<input type="range" min="0" max="100"><small></small>';
  const input=row.querySelector('input');input.setAttribute('aria-label',name+'音量');
  input.oninput=()=>{state.levels[i]=+input.value;mix.set(i,+input.value);syncMix();};
  input.onchange=saveSettings;
  find('#idleMixer').append(row);
  return input;
 });
 function syncMix(){
  if(!badge.querySelector('button')){
   const mute=document.createElement('button');mute.textContent=uiLabel('关环境音');mute.title=uiLabel('关闭四路环境音');
   mute.onclick=()=>{state.levels.fill(0);state.levels.forEach((v,i)=>mix.set(i,v));syncMix();saveSettings();};
   badge.replaceChildren(mute);
  }
  sliders.forEach((el,i)=>{
   el.value=state.levels[i];el.setAttribute('aria-valuetext',el.value+'%');el.style.setProperty('--played',el.value+'%');el.nextSibling.textContent=el.value+'%';
  });
  find('#idleMix').classList.toggle('active',state.levels.some(Boolean));
 }

 const focusControls=idleFocusControls(find('#idleTimer'),timer);
 function refreshClock(){
  const t=timer.read(),active=t.running||t.paused;
  const label=t.rest?uiLabel('休息'):uiLabel('专注');
  stage.dataset.clock=t.paused?'paused':t.rest?'break':t.running?'focus':'idle';
  find('#idleFocus').setAttribute('aria-label',uiLabel('番茄钟')+' · '+(t.paused?uiLabel('已暂停'):label)+' '+fmt(t.seconds));
  find('#idleFocus span').textContent=active?fmt(t.seconds):uiLabel('专注');
  find('#idleFocus').classList.toggle('active',active);
  document.getElementById('idleMusic').title=active?label+' · '+fmt(t.seconds):uiLabel('音乐播放器');
  find('#idleMini').textContent=active?(t.paused?'Ⅱ ':label+' ')+fmt(t.seconds):'';
  if(panel!=='idleTimer')return;
  badge.textContent=hudText('rounds',{n:t.rounds});
  focusControls.render(t,fmt(t.seconds).padStart(5,'0'));
 }

 function localizePlayer(){
  if(panel)find('header strong').textContent=uiLabel(panels[panel]);
  if(panel==='idleShelf')showRecords();
  if(mode==='music'){
   const ok=enabled(index),a=idleAlbums[index];
   const title=find('#idleDeck strong'),scene=find('#idleDeck small');
   title.title=title.textContent=ok?trackText(a,'title'):uiLabel('歌单空了');
   scene.title=scene.textContent=ok?trackText(a,'scene'):uiLabel('点封面选歌');
   updateOrder();updatePlay();
  }
  for(const [id,key] of Object.entries({idleHide:'隐藏所有 UI',idleMusic:'音乐播放器',idleInfo:'游戏信息',idlePrev:'上一首',idleNext:'下一首',idleCover:'打开歌单',idleMore:'更多工具'})){
   const b=document.getElementById(id);b.title=b.ariaLabel=uiLabel(key);
  }
  about.querySelector('strong').textContent=uiLabel('游戏信息');
  about.querySelector('button').ariaLabel=uiLabel('关闭');
  about.querySelector('p').textContent=hudText('about');
  about.querySelector('p:last-child').textContent=hudText('author');
  stage.ariaLabel=uiLabel('音乐与专注');progress.ariaLabel=uiLabel('播放进度');
  find('progress').ariaLabel=uiLabel('本轮进度');
  for(const [id,key] of Object.entries({idleMix:'环境音',idleRecords:'唱片',idleFold:'收起'})) find('#'+id).lastChild.nodeValue=uiLabel(key);
  volume.previousSibling.nodeValue=uiLabel('音乐');volume.ariaLabel=settingText('bgmVolume');
  sliders.forEach((el,i)=>{
   const name=uiLabel(channels[i][0]);
   el.previousSibling.nodeValue=name;el.ariaLabel=hudText('volume',{name});
  });
  focusControls.localize();
  rows.forEach((row,i)=>{
   const [check,button]=row.children,a=idleAlbums[i],title=trackText(a,'title');
   check.ariaLabel=uiLabel('加入歌单')+' · '+title;
   button.children[1].textContent=title;button.lastChild.textContent=trackText(a,'scene');
  });
  refreshClock();
 }
 window.addEventListener('buddy:language',localizePlayer);
 localizePlayer();
 function award(id){
  if(state.records.includes(id))return;
  state.records.push(id);state.unseen.push(id);saveSettings();
  find('#idleRecords').classList.add('fresh');
  if(panel==='idleShelf')showRecords();
 }
 function showRecords(){
  const shelf=find('#idleShelf');
  shelf.replaceChildren();badge.textContent=state.records.length+' / '+idlePressings.length;
  for(const {id,name,track,tile} of idlePressings){
   const b=document.createElement('button'),owned=state.records.includes(id),on=state.special.includes(id);
   const hint=id==='focus'?uiLabel('完成一轮专注'):hudText('unlock',{name:uiLabel(name)});
   b.innerHTML='<canvas></canvas><strong></strong><small></small>';
   paintSleeve(b.firstChild,tile);
   b.children[1].textContent=uiLabel(name);
   b.lastChild.textContent=owned?(on?uiLabel('换回原版'):uiLabel('启用封面')):hint;
   b.title=owned?trackText(idleAlbums[track],'title'):hint;
   b.setAttribute('aria-label',uiLabel(name)+' · '+b.title+' · '+b.lastChild.textContent);
   b.classList.toggle('locked',!owned);b.setAttribute('aria-pressed',on);
   if(!owned)b.insertAdjacentHTML('beforeend',glyph('lock','#8290a5'));
   b.onclick=()=>{
    if(!owned){notice(hudText('record',{hint}));return;}
    state.special=on?state.special.filter(k=>k!==id):state.special.concat(id);saveSettings();
    if(index===track&&enabled(track)){paintSleeve(cover,sleeve(track),true);syncList();expand();}
    else listen(track);
   };
   shelf.append(b);
  }
  if(state.unseen.length){
   find('#idleRecords').title=uiLabel('唱片收藏');
   const first=shelf.children[idlePressings.findIndex(p=>state.unseen.includes(p.id))];
   shelf.scrollTop=first.offsetTop-shelf.firstChild.offsetTop;
   state.unseen=[];find('#idleRecords').classList.remove('fresh');saveSettings();
  }
 }
 setInterval(()=>{
  if(!booted)return;
  const event=timer.tick(),msg=event&&buddyI18n.text('focus.'+event.id,event);
  if(msg){
   if(mode==='music')notice(msg);
   else if(!mode&&!wiping&&!ringOf&&ringEl.hidden&&!guideOn&&!card&&!phoneHolds())showHint(msg);
  }
  if(msg||timer.read().running)refreshClock();
  if(timer.read().rounds)award('focus');
  if(!wiping&&idlePressings.some(p=>p.id===sim.place))award(sim.place);
 },500);

 // On desktop the existing window drag bridge owns the pointer. On web move
 // just the player, relative to the original grab point. Do not steal sliders.
 let grab=null,offset=null;
 function place(){
  if(!mode)return;
  const r=view.getBoundingClientRect(),music=mode==='music';
  if(!music){
   Object.assign(stage.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});return;
  }
  const safe=getComputedStyle(stage),inset=side=>parseFloat(safe.getPropertyValue('--safe-'+side))||0;
  const sw=innerWidth-inset('left')-inset('right'),sh=innerHeight-inset('top')-inset('bottom');
  const width=Math.min(r.width,sw);
  // Fit the entire stack in the native window. Keep a generous touch target
  // at the smallest scale, and give surplus height to the artwork.
  const show=stage.classList.contains('tools');
  const factor=parseFloat(getComputedStyle(document.documentElement).fontSize)/16;
  const gameFont=prefs.fontSize==='auto'?1:prefs.fontSize;
  const u=Math.min(width/342,Math.max(.75,sh/412));
  const text=Math.min(1.28,Math.max(.94,gameFont*factor,1/u));
  const row=Math.ceil(44*u),extra=show?row+12*u:0;
  const height=Math.round(Math.max(144*u+extra+32*u*(text-1),Math.min(width*118/342,sh-200*u,156*u+extra)));
  const gap=Math.round(12*u);
  const card=Math.max(0,Math.min(sh-height-gap,Math.round(188*u)));
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const x=offset?offset.x:r.left+(r.width-width)/2,y=offset?offset.bottom-height:r.bottom-height;
  const left=clamp(x,inset('left'),sw+inset('left')-width);
  const top=clamp(y,inset('top')+(panel?card+gap:0),inset('top')+sh-height);
  Object.assign(stage.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
  stage.style.setProperty('--unit',u+'px');
  stage.style.setProperty('--text-scale',text);
  stage.style.setProperty('--extra',extra+'px');
  stage.style.setProperty('--card',card+'px');
  stage.style.setProperty('--gap',gap+'px');
 }
 stage.addEventListener('dragstart',e=>e.preventDefault());
 stage.addEventListener('pointerdown',e=>{
  if(mode!=='music'||e.button!==0||!e.isPrimary||e.target.closest('input,.idle-scroll'))return;
  const r=stage.getBoundingClientRect();
  grab={x:e.clientX,y:e.clientY,left:r.left,bottom:r.bottom,id:e.pointerId};
 });
 window.addEventListener('pointermove',e=>{
  if(!grab||e.pointerId!==grab.id||!(e.buttons&1))return;
  const dx=e.clientX-grab.x,dy=e.clientY-grab.y;
  if(!grab.moved&&Math.hypot(dx,dy)<=4)return;
  grab.moved=true;stage.classList.add('dragging');
  if(!TAURI){
   if(!stage.hasPointerCapture(e.pointerId))stage.setPointerCapture(e.pointerId);
   offset={x:grab.left+dx,bottom:grab.bottom+dy};place();
  }
 });
 function release(){grab=null;stage.classList.remove('dragging');}
 for(const event of ['pointerup','pointercancel','blur','buddy-drag-ended'])window.addEventListener(event,release);
 const geometry=new ResizeObserver(place);
 geometry.observe(view);geometry.observe(document.querySelector('.desk'));
 window.addEventListener('resize',place);window.addEventListener('scroll',place);
 function enter(next){
  if(mode||card||phoneHolds()||homeLayout.editing||guideOn||storySpeechOpen()||wiping||socialDialogHolds())return;
  setContactsOpen(false);setNeedsOpen(false);showMoodTip(false);setDiaryOpen(false);setSettingsOpen(false);
  closeRing();closePicker();questBoard.close();moodrow.classList.remove('network-ready','quest-ready');
  mode=next;
  const music=mode==='music';
  label(find('#idleExit'),music?'退出播放器':'恢复界面',music?'exit':'hide','#6c819a');
  document.body.classList.add('idle-mode','idle-'+next);stage.hidden=false;place();
  if(music){
   gameAudio.isolatePlayer(true);mix.open(state.levels);syncMix();refreshClock();
   find('#idleRecords').classList.toggle('fresh',!!state.unseen.length);
   find('#idleRecords').title=state.unseen.length?uiLabel('有新唱片，点击查看'):uiLabel('唱片收藏');
   setVolume(state.musicLevel??(prefs.bgmVolume||45));
   updateOrder();updatePlay();enabled(index)?select(index,true):step(1);
  }
 }
 function exit(){
  if(mode==='music'){cancelAnimationFrame(themeFrame);colors=null;stopSleeve(cover);audio.pause();mix.close();release();offset=null;gameAudio.isolatePlayer(false);expand();tools(false);}
  document.body.classList.remove('idle-mode','idle-'+mode);stage.hidden=true;mode='';
 }
 find('#idleExit').onclick=exit;
 document.addEventListener('keydown',e=>{
  if(!mode)return;
  if(panel==='idleTimer'&&focusControls.keyDown(e)){e.stopImmediatePropagation();return;}
  if(e.key==='Escape'){if(panel)expand();else if(stage.classList.contains('tools'))tools(false);else exit();}
  e.stopImmediatePropagation();
 },true);
 return {restore,blocks:key=>!!mode||state[key],get playing(){return mode==='music';}};
})();
