// No DOM required. A missing corner is a collision, not a valid desktop.
const assert=require('node:assert/strict');
const createBody=require('../prototype/map-test/orbit/physics');
const b=createBody(),r=41;
const layouts=[
  [[0,0,1366,728]],
  [[0,0,1366,728],[-1280,-140,0,700]],
  [[0,0,1536,824],[1536,310,2450,1310],[290,-860,1090,0]],
  [[0,0,1024,728],[1160,0,2280,700]],
  [[-1300,-860,0,0],[0,0,1000,850]],
  [[0,0,320,240]],
];
function check(rects){
  for(const dx of [-r,0,r])for(const dy of [-r,0,r]){
    assert(rects.some(([l,t,x,y])=>l<=b.x+dx&&b.x+dx<=x&&t<=b.y+dy&&b.y+dy<=y),
      'off the work area '+JSON.stringify([b.x,b.y,dx,dy,rects]));
  }
}
let seed=1234;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const modes=['super','reverse','track','boost','left','right','drift','loop','brake'];
b.layout(layouts[0],r);
for(const [mode,duration] of [['boost',2.2],['super',3.2],['reverse',2.6]]){
  b.recall();b.vx=b.vy=b.angle=0;b.fire(mode);
  for(let i=0;i<30;i++)b.step(1/60);
  assert(mode==='reverse'?b.vy>0:b.vy<0);
  for(let i=30;i<duration*60-1;i++)b.step(1/60);
  assert.equal(b.mode,mode);
  b.step(.04);assert.equal(b.mode,'drift');
}
b.recall();b.fire('track');
for(let i=0;i<230;i++)b.step(1/60,{x:1030,y:210});
const gap=Math.hypot(b.x-1030,b.y-210);
assert(gap>=r&&gap<r+24,'follow without covering the cursor');
b.recall();b.toss(3000,0);
assert.equal(b.vx,1650);assert.equal(b.angle,Math.PI/2);
for(let i=0;i<12;i++)b.step(1/60);
assert(b.tilt>0&&b.tilt<=.37);
let crossed=false;
b.fire('drift');b.vx=0;
for(let i=0;i<120;i++){b.step(1/60);if(b.tilt<0)crossed=true;}
assert(crossed&&Math.abs(b.tilt)<.002,'saucer should overshoot and settle');
const rates=[.55,1,1.6,2.2,3];
let hits=0;
for(const rects of layouts){
  b.layout(rects,r);check(rects);
  b.recall();
  for(let i=0;i<20000;i++){
    if(i%300===0)b.rate=rates[Math.floor(i/300)%rates.length];
    if(i%135===0)b.fire(modes[(random()*modes.length)|0]);
    if(i%549===0)b.toss(random()*4800-2400,random()*4800-2400);
    if(i%873===0)b.move(random()*4600-1800,random()*3000-1500);
    if(b.step(i%97===0?2:random()*.052,{x:840+960*Math.cos(i/60),y:250+500*Math.sin(i/90)})>0)hits++;
    check(rects);
  }
  b.move(NaN,Infinity);check(rects);
}
assert(hits>50);
const travel=rates.map(rate=>{
  b.layout(layouts[0],r);b.recall();b.rate=rate;
  const from=b.x;
  b.step(.1);
  return b.x-from;
});
assert(travel.every((v,i)=>Math.abs(v-travel[1]*rates[i])<.001));
b.rate=1;
b.layout(layouts[1],r);b.move(100,260);b.vx=-330;b.vy=0;
for(let i=0;i<55;i++)b.step(.016);
assert(b.x<0,'must cross a shared edge into the left display');
b.layout(layouts[0],r);check(layouts[0]);
b.move(r,r);b.vx=b.vy=-200;b.step(.1);
assert(b.vx>0&&b.vy>0,'reflect both axes at a corner');
b.recall();b.fire('loop');
for(let i=0;i<300;i++)b.step(1/60);
assert.equal(b.mode,'drift');
console.log('PASS 120000 integration steps, '+hits+' contacts, 6 screen layouts, unplug, fling, fault recovery');
