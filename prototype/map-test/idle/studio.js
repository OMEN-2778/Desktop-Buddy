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
 let until=0,paused=0,rest=false,minutes=25,rounds=0;
 const duration=()=>60000*(rest?(rounds%4===0?15:5):minutes);
 const left=()=>until?Math.max(0,until-Date.now()):paused||duration();
 function commit(){
  prefs.timer={minutes,rounds,rest,paused,until};saveSettings();changed();
 }
 function tick(){
  if(!until||Date.now()<until)return;
  const wasRest=rest,deadline=until;
  until=paused=0;
  if(!rest){rounds++;rest=true;until=deadline+duration();
   if(until<=Date.now()){rest=false;until=0;}}
  else rest=false;
  commit();return wasRest||!rest?'休息结束，准备好再开始吧':'这一轮完成啦，休息 '+duration()/60000+' 分钟';
 }
 return {
  restore(t){
   until=paused=rounds=0;rest=false;minutes=25;
   if(!t)return;
   if([15,25,45,60].includes(t.minutes))minutes=t.minutes;
   if(Number.isSafeInteger(t.rounds)&&t.rounds>=0)rounds=t.rounds;
   rest=!!t.rest&&rounds>0;
   if(Number.isFinite(t.until)&&t.until>0&&t.until<=Date.now()+duration())until=t.until;
   else if(t.paused>0&&Number.isFinite(t.paused)&&t.paused<=duration())paused=t.paused;
  },
  preset(n){if(until)return;minutes=n;paused=0;rest=false;commit();},
  toggle(){if(tick())return;if(until){paused=left();until=0;}else{until=Date.now()+left();paused=0;}commit();},
  reset(){rest=false;until=paused=0;commit();},
  tick,
  read(){return {running:!!until,paused:!!paused,rest,rounds,minutes,seconds:Math.ceil(left()/1000),fraction:1-left()/duration()};}
 };
}
