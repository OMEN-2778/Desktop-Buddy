// Synthesized effects use the game's unlocked WebAudio bus, volume and mute gate.
// A cue layers brief oscillator glides and filtered engine/nozzle noise.
function orbitSound(name){
  const cues={
    board:[[550,960,.09],[820,1220,.12,.1]],
    radar:[[1420,920,.36],[1420,920,.22,.31,.35]],
    lock:[[440,440,.11],[880,880,.22,.13]],
    count:[[570,540,.17],[0,400,.08,0,.25]],
    ignite:[[88,38,2.4,0,1],[0,390,2.9,0,2],[0,1100,1.8,.6,.65],[110,280,1.7,.3,.4]],
    release:[[0,1850,.16],[260,65,.19],[680,1500,.35,.13]],
    boost:[[0,790,2.2,0,1.1],[105,220,.75,0,.5]],
    super:[[0,1200,3.2,0,1.2],[90,350,1,0,.52],[0,520,2.3,.24,.7]],
    reverse:[[220,83,.76],[0,670,2.6,0,1.2],[640,540,.1,.1,.35],[640,540,.1,.54,.3]],
    track:[[660,880,.11],[830,1120,.12,.1]],
    turn:[[0,1830,.31],[0,1020,.4,.24]],
    brake:[[0,830,.7],[280,99,.6]],
    loop:[[480,180,.35],[480,180,.35,.42],[0,900,1.4,.1,.8]],
    bump:[[200,55,.18],[0,440,.13]],
    ping:[[970,1250,.14],[1350,1040,.17,.16]],
    reply:[[0,2900,.12,0,.32],[680,880,.07]],
    snap:[[0,1720,.08],[180,130,.1],[0,1250,.14,.12]],
    home:[[990,510,.14],[660,270,.2,.09]],
    entry:[[0,460,1.35,0,1.4],[220,65,1.3,.06,.6]],
    land:[[0,320,.46,0,1.6],[99,44,.24],[510,770,.2,.31]],
  };
  gameAudio.orbitBus?.((ctx,bus)=>{
    for(const [start,end,len,delay=0,amp=.7] of cues[name]||[]){
      const t=ctx.currentTime+delay,g=ctx.createGain();
      let source;
      if(start){
        source=ctx.createOscillator();source.type='triangle';
        source.frequency.setValueAtTime(start,t);source.frequency.exponentialRampToValueAtTime(end,t+len);
        source.connect(g);
      }else{
        source=ctx.createBufferSource();
        source.buffer=ctx.createBuffer(1,Math.ceil(len*ctx.sampleRate),ctx.sampleRate);
        const data=source.buffer.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
        const filter=ctx.createBiquadFilter();
        filter.frequency.setValueAtTime(end,t);filter.frequency.exponentialRampToValueAtTime(end*.4,t+len);
        source.connect(filter);filter.connect(g);
      }
      g.connect(bus);
      g.gain.setValueAtTime(.0001,t);
      g.gain.linearRampToValueAtTime(amp*(start?.11:.38),t+Math.min(.14,len*.14));
      g.gain.linearRampToValueAtTime(.0001,t+len);
      source.start(t);source.stop(t+len+.01);
    }
  });
}
