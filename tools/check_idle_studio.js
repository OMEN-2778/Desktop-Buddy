// Deterministic wall-clock and Web Audio tests. No sleep or audio hardware.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
let now = 1800000000000, writes = 0;
const sources = [];
class Mixer {
  createBuffer(channels, length, rate) {
    const data = Array.from({length: channels}, () => new Float32Array(length));
    return {data, rate, getChannelData(i) { return data[i]; }};
  }
  createGain() { return {connect() {}, gain: {setTargetAtTime() {}}}; }
  createBufferSource() {
    const source = {connect() {}, start() {this.active = true;}, stop() {this.active = false;}};
    sources.push(source);
    return source;
  }
}
const scope = {Date:{now:()=>now}, window:{AudioContext:Mixer}, saveSettings:()=>writes++};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../prototype/map-test/idle/studio.js'),'utf8'),scope);
const data = {};
function reopen() {
  const clock = scope.idlePomodoro(data,()=>{});
  clock.restore(data.timer);
  return clock;
}
let clock = reopen();
assert.equal(clock.read().minutes,25);
for (const minutes of [15,25,45,60]) {
  clock.preset(minutes);
  clock.toggle();
  now += 1234;
  clock.toggle();
  clock = reopen();
  assert(clock.read().paused);
  now += 3600000;
  assert.equal(clock.read().seconds,minutes*60-1);
  clock.toggle();
  clock.preset(minutes+1);
  assert.equal(clock.read().minutes,minutes);
  now += minutes*60000-1234;
  clock = reopen();
  assert(clock.tick());
  assert(clock.read().rest);
  const rest = minutes===60?900:300;
  assert.equal(clock.read().seconds,rest);
  now += rest*1000;
  assert(clock.tick());
  assert(!clock.read().running&&!clock.read().rest);
  assert(!clock.tick());
}
assert.equal(clock.read().rounds,4);
clock.toggle();
now += 86400000;
clock = reopen();
clock.tick();
assert.equal(clock.read().rounds,5);
assert(!clock.read().rest&&!clock.read().running);
clock.reset();
assert(writes>0);
const mix = scope.idleSoundscape();
mix.open([0,0,0,0]);
assert.equal(mix.size,0);
for(let i=0;i<4;i++)mix.set(i,80);
assert.equal(mix.size,4);
for(const source of sources){
  const {data:[l,r],rate} = source.buffer;
  assert(source.loop&&source.active&&l.length>10*rate&&l.length===r.length);
  let peak=0,diff=0,power=0;
  for(let i=0;i<l.length;i++){
    peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
    power+=l[i]**2+r[i]**2;
    diff+=Math.abs(l[i]-r[i]);
  }
  assert(peak<1&&power>1&&diff>1);
  assert.equal(Math.abs(l[0])+Math.abs(r.at(-1)),0);
}
mix.set(0,0);
assert.equal(mix.size,3);
mix.close();
assert(!sources.some(s=>s.active));
mix.open([15,0,0,0]);
assert.equal(sources.at(-1).buffer,sources[0].buffer);
mix.close();
console.log('PASS four lengths, pause/reload, 4th long break, overnight resume, stereo loops, mute, close and reopen');
