// Local stereo soundscapes. Cache the short loops lazily and stop all sources
// when the player closes. No timers are needed to keep the sounds in sync.
function idleSoundscape(){
 const loops=new Map(),buffers=[];
 let ctx,master,active=false;
 function noise(kind){
  const hz=24000,seconds=[13,17,19,23][kind],length=hz*seconds;
  const buf=ctx.createBuffer(2,length,hz),random=()=>Math.random()*2-1;
  for(let channel=0;channel<2;channel++){
   const data=buf.getChannelData(channel);
   let low=0,mid=0;
   for(let i=0;i<length;i++){
    const n=random(),t=i/length*Math.PI*2;
    low+=.026*(n-low);mid+=.32*(n-mid);
    // Both channels share tidal motion but have independent foam.
    const wave=(1+Math.cos(3*t+.62*Math.sin(t)+channel*.22))/2;
    data[i]=kind===0?(.35*mid+.075*n+.32*low)*(.85+.13*Math.sin(t*2)):
      kind===1?.58*low+.042*mid:kind===2?low*(.36+wave)+mid*.21*wave**2:.014*low;
   }
  }
  // Raindrops, wood popping and irregular bursts of key presses. Use short
  // resonances and a second, softer return impact for each key.
  const hit=(pos,dur,amp,freq,p)=>{
   for(let ch=0;ch<2;ch++){
    const a=buf.getChannelData(ch),gain=amp*(ch?p:1-p);
    for(let j=0;j<hz*dur;j++){
     const x=j/hz;
     a[(pos+j)%length]+=gain*Math.min(1,j/7)*Math.exp(-7*x/dur)*
       (.7*random()+.5*Math.sin(2*Math.PI*x*freq)+.26*Math.sin(9.4*x*freq));
    }
   }
  };
  if(kind!==2)for(let t=.1;t<seconds;){
   const at=Math.floor(t*hz),pan=.5+random()*.32;
   if(kind===3){
    hit(at,.073,.44,255+random()*58,pan);
    hit(at+1360,.032,.27,820+random()*160,pan);
    t+=.085+Math.random()*.17+(Math.random()<.17?1+Math.random()*2:0);
   }else if(kind===1){
    hit(at,.02+.075*Math.random(),.11+.31*Math.random(),390+random()*210,pan);
    t+=.012+Math.random()**3*.63;
   }else{
    hit(at,.041,.17,1350+random()*640,pan);
    t+=.01+Math.random()*.065;
   }
  }
  // A very short ramp prevents clicks on the wrap.
  for(let c=0;c<2;c++){
   const data=buf.getChannelData(c);
   for(let i=0;i<150;i++){data[i]*=i/150;data[length-i-1]*=i/150;}
  }
  return buf;
 }
 function wake(){
  if(!ctx){
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)return false;
   ctx=new AC();master=ctx.createGain();master.gain.value=.65;master.connect(ctx.destination);
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  return true;
 }
 function set(i,volume){
  if(!active||(!volume&&!loops.has(i))||!wake())return;
  if(!loops.has(i)){
   const source=ctx.createBufferSource(),gain=ctx.createGain();
   source.buffer=buffers[i]??(buffers[i]=noise(i));source.loop=true;
   source.connect(gain);gain.gain.value=0;gain.connect(master);source.start();
   loops.set(i,{source,gain});
  }
  const {gain,source}=loops.get(i);
  gain.gain.setTargetAtTime(volume/100,ctx.currentTime,.04);
  if(!volume){source.stop(ctx.currentTime+.22);loops.delete(i);}
 }
 return {
  open(levels){active=true;levels.forEach((v,i)=>set(i,v));},
  set,
  close(){for(const i of loops.keys())set(i,0);active=false;},
  get size(){return loops.size;}
 };
}

// Deadlines use wall time. They continue across a collapsed sheet, suspended
// animation frames and game pauses. A finished break never starts another round.
function idlePomodoro(prefs,changed){
 const presets=[15,25,45,60],limit=99*60+59;
 let until=0,paused=0,rest=false,rounds=0,focus=1500,span=0,revision=0;
 const duration=()=>1000*(rest?(rounds%4===0?900:300):focus);
 const left=now=>until?Math.max(0,until-now):paused||duration();
 const valid=s=>Number.isInteger(s)&&s>=1&&s<=limit;
 function commit(){
  revision++;
  prefs.timer={minutes:focus/60,focus,span,rounds,rest,paused,until};
  saveSettings();changed();
 }
 function tick(now=Date.now()){
  if(!until||now<until)return;
  const wasRest=rest,deadline=until;
  until=paused=span=0;
  if(!rest){
   rounds++;rest=true;until=deadline+duration();
   if(until<=now){rest=false;until=0;}
  }else rest=false;
  commit();
  return wasRest||!rest?{id:'restDone'}:{id:'focusDone',minutes:duration()/60000};
 }
 return {
  presets,
  restore(t){
   revision++;until=paused=rounds=span=0;rest=false;focus=1500;
   if(!t)return;
   if(valid(t.focus))focus=t.focus;
   else if(presets.includes(t.minutes))focus=t.minutes*60;
   if(Number.isSafeInteger(t.rounds)&&t.rounds>=0)rounds=t.rounds;
   rest=!!t.rest&&rounds>0;
   // Older saves have no span. Only an explicitly edited round can exceed its preset.
   const edited=Number.isSafeInteger(t.span)&&t.span>0;
   const max=edited?Math.min(t.span,limit*1000):duration();
   if(Number.isFinite(t.until)&&t.until>0&&t.until<=Date.now()+max)until=t.until;
   else if(Number.isFinite(t.paused)&&t.paused>0&&t.paused<=max)paused=t.paused;
   if(!until&&!paused)rest=false;
   else if(edited)span=t.span;
  },
  preset(n){
   if(until||paused||!presets.includes(n))return;
   focus=n*60;commit();
  },
  // A draft never stops the clock. A stale editor cannot extend the next phase.
  adjust(seconds,expected){
   const now=Date.now();
   if(!valid(seconds)||expected!==revision||until&&until<=now)return false;
   if(until||paused){
    const elapsed=Math.max(0,(span||duration())-left(now));
    span=elapsed+seconds*1000;
    if(until)until=now+seconds*1000;
    else paused=seconds*1000;
   }else focus=seconds;
   commit();return true;
  },
  toggle(){
   const now=Date.now();
   if(tick(now))return;
   if(until){paused=left(now);until=0;}else{until=now+left(now);paused=0;}
   commit();
  },
  reset(){rest=false;until=paused=span=0;commit();},
  tick,
  read(){
   const remaining=left(Date.now());
   return {running:!!until,paused:!!paused,rest,rounds,minutes:focus/60,revision,
    seconds:Math.ceil(remaining/1000),fraction:Math.max(0,1-remaining/(span||duration()))};
  }
 };
}

// Six-pixel-wide, double-weight numerals. Only redraw digits that actually change.
function idleNumeral(canvas,digit,tones,retint=false){
 const changed=canvas.textContent!==digit;
 if(!digit||(!changed&&!retint))return;
 const masks=[
  [30,63,51,51,51,51,51,63,30], [12,28,60,12,12,12,12,63,63],
  [30,63,51,3,14,28,48,63,63], [62,63,3,30,30,3,3,63,62],
  [6,14,30,54,54,63,63,6,6],  [63,63,48,62,63,3,3,63,62],
  [15,31,48,62,63,51,51,63,30], [63,63,3,6,6,12,12,24,24],
  [30,63,51,30,63,51,51,63,30], [30,63,51,51,63,31,3,62,60]
 ];
 const cells=digit===':'?[0,0,3,3,0,0,3,3,0]:masks[Number(digit)];
 const g=canvas.getContext('2d'),width=digit===':'?2:6;
 if(changed)canvas.textContent=digit;
 if(canvas.width!==width||canvas.height!==10){canvas.width=width;canvas.height=10;}
 else g.clearRect(0,0,width,10);
 for(const offset of [1,0]){
  g.fillStyle=tones[offset?1:digit===':'?2:0];
  cells.forEach((bits,y)=>{
   for(let x=0;x<width;x++)if(bits&(1<<x))g.fillRect(width-1-x,y+offset,1,1);
  });
 }
 if(changed&&digit!==':'&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
  canvas.animate?.([{transform:'translateY(-7%) scaleY(.9)'},{transform:'translateY(3%)'},{transform:'none'}],{duration:230,easing:'ease-out'});
}

function idleFocusControls(root,timer){
 const get=s=>root.querySelector(s),text=k=>buddyI18n.text('focus.'+k);
 const card=get('.idle-count'),clock=get('time'),bar=get('progress'),phase=get('b');
 const go=get('#idleGo'),reset=get('#idleReset'),run=get('.idle-run');
 const edit=document.createElement('button');
 edit.id='idleAdjust';
 edit.innerHTML=`<span class="focus-head"><i>
  <svg aria-hidden="true" shape-rendering="crispEdges" viewBox="0 0 18 16">
   <path fill="#814755" d="M4 3h10v1h2v2h1v1h1v5h-1v2h-2v1h-2v1H5v-1H3v-1H1v-2H0V7h1V6h1V4h2z"/>
   <path fill="#e37070" d="M4 4h10v1h2v2h1v5h-1v1h-2v1h-1v1H5v-1H4v-1H2v-1H1V7h1V5h2z"/>
   <path fill="#ff9891" d="M4 4h10v1h1v2h1v4h-2v2H4v-1H2V7h1V5h1z"/>
   <path fill="#4b7961" d="M8 0h3v2h3v2h-3v2H8V4H5V2h3z"/>
   <path fill="#96c985" d="M9 0h1v3h3v1H9zM6 2h2v1H6z"/>
   <path fill="#fff9db" d="M4 5h2v1H4v1H3V6h1z"/>
   <path fill="#53374d" d="M5 8h1v2H5zM12 8h1v2h-1zM7 10h1v1h2v-1h1v1h-1v1H8v-1H7z"/>
  </svg></i><em></em></span>`;
 edit.firstChild.firstChild.append(phase);
 edit.append(clock);card.prepend(edit);
 let tones=['#493e57','#c6898b','#e37c7c'];
 function tint(...next){
  tones=next;
  digits.forEach(node=>idleNumeral(node,node.textContent,tones,true));
 }
 const digits=Array.from('00:00',()=>document.createElement('canvas'));
 clock.replaceChildren(...digits);
 const editor=document.createElement('div');
 editor.id='idleEdit';editor.hidden=true;
 editor.innerHTML='<strong></strong><div class="focus-fields"></div><span role="status"></span>';
 card.append(editor);
 const presets=timer.presets.map(n=>{
  const b=document.createElement('button');
  b.onclick=()=>{
   const t=timer.read();
   if(t.running||t.paused)begin(n*60);
   else timer.preset(n);
  };
  get('#idleMinutes').append(b);return b;
 });
 const buttons=document.createElement('div');
 buttons.hidden=true;buttons.className='focus-confirm';
 buttons.innerHTML='<button id="idleApply"></button><button id="idleCancel"></button>';
 run.after(buttons);
 const apply=get('#idleApply'),cancelButton=get('#idleCancel'),status=get('[role=status]');
 let draft=null;
 const fields=['Minutes','Seconds'].map((unit,i)=>{
  const group=document.createElement('div');
  group.innerHTML='<button>+</button><input type="text" inputmode="numeric" maxlength="2" autocomplete="off"><button>−</button>';
  const [up,input,down]=group.children;
  input.id='idleSet'+unit;
  input.onfocus=()=>input.select();
  input.oninput=validate;
  input.onblur=()=>{if(/^\d$/.test(input.value))input.value='0'+input.value;};
  up.onclick=()=>step(i,1);
  down.onclick=()=>step(i,-1);
  if(i)get('.focus-fields').append(':');
  get('.focus-fields').append(group);
  return {unit,up,input,down};
 });
 function values(){
  return fields.map(({input})=>/^\d{1,2}$/.test(input.value)?Number(input.value):NaN);
 }
 function validate(){
  const [m,s]=values(),total=m*60+s,valid=Number.isFinite(total)&&s<60;
  apply.disabled=!valid||!total;
  const message=text(!valid?'invalid':total?'range':'zero');
  if(status.textContent!==message)status.textContent=message;
  editor.classList.toggle('invalid',apply.disabled);
  fields.forEach(({input,up,down},i)=>{
   input.setAttribute('aria-invalid',String(!valid||!total));
   up.disabled=!valid||total+(i?1:60)>5999;
   down.disabled=!valid||total-(i?1:60)<1;
  });
 }
 function write(seconds){
  fields[0].input.value=String(Math.floor(seconds/60)).padStart(2,'0');
  fields[1].input.value=String(seconds%60).padStart(2,'0');
  validate();
 }
 function step(i,direction){
  const [m,s]=values(),next=m*60+s+direction*(i?1:60);
  if(s<60&&next>=1&&next<=5999)write(next);
 }
 function editing(value){
  root.classList.toggle('editing',value);
  edit.hidden=bar.hidden=run.hidden=get('#idleMinutes').hidden=value;
  editor.hidden=buttons.hidden=!value;
 }
 function begin(seconds){
  const t=timer.read();
  if(!t.seconds)return;
  draft=t;editing(true);write(seconds??t.seconds);
  get('#idleEdit strong').textContent=text(t.running||t.paused?'remaining':'default');
  fields[0].input.focus({preventScroll:true});fields[0].input.select();
 }
 function cancel(focus=false){
  if(!draft)return;
  draft=null;editing(false);
  if(focus)edit.focus({preventScroll:true});
 }
 function save(){
  if(!draft||apply.disabled)return;
  const [m,s]=values(),before=draft;
  cancel(true);
  // Opening and confirming the same value must not add the time spent editing.
  if(m*60+s!==before.seconds)timer.adjust(m*60+s,before.revision);
 }
 edit.onclick=()=>begin();apply.onclick=save;cancelButton.onclick=()=>cancel(true);
 go.onclick=timer.toggle;reset.onclick=timer.reset;
 function keyDown(e){
  if(!draft||e.isComposing)return false;
  const i=fields.findIndex(f=>f.input===e.target);
  if(e.key==='Escape')cancel(true);
  else if(i<0)return false;
  else if(e.key==='Enter')save();
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   step(i,e.key==='ArrowUp'?1:-1);e.target.select();
  }else return false;
  e.preventDefault();return true;
 }
 function localize(){
  presets.forEach((b,i)=>b.textContent=hudText('minutes',{n:timer.presets[i]}));
  fields.forEach(({unit,input,up,down})=>{
   input.ariaLabel=text(unit.toLowerCase());up.ariaLabel=text('add'+unit);down.ariaLabel=text('less'+unit);
  });
  apply.textContent=text('save');cancelButton.textContent=text('cancel');
  get('.focus-head em').textContent=text('edit');
  if(draft){get('#idleEdit strong').textContent=text(draft.running||draft.paused?'remaining':'default');validate();}
 }
 function render(t,formatted){
  if(draft&&draft.revision!==t.revision)cancel(root.contains(document.activeElement));
  root.dataset.phase=t.rest?'rest':'focus';
  phase.textContent=t.paused?text(t.rest?'pausedRest':'pausedFocus'):t.rest?text('rest'):uiLabel(t.running?'专注中':'专注时间');
  edit.title=text(t.running||t.paused?'remaining':'default');
  edit.ariaLabel=phase.textContent+' · '+formatted+' · '+edit.title;
  if(!draft)digits.forEach((node,i)=>idleNumeral(node,formatted[i],tones));
  card.style.setProperty('--rounds',((t.rounds%4||(t.rounds?4:0))*25)+'%');
  bar.value=t.fraction;
  go.textContent=uiLabel(t.running?'暂停':t.paused?'继续':'开始专注');
  reset.textContent=uiLabel(t.rest?'结束休息':'重置');
  presets.forEach((b,i)=>b.setAttribute('aria-pressed',String(!t.rest&&timer.presets[i]===t.minutes)));
 }
 return {render,localize,cancel,keyDown,tint};
}
