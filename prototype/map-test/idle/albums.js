// Stable file keys keep playlist selections intact when titles change.
const idleAlbums = [
  ['home/spring-day','春日·白天','居家 · 春日'],
  ['home/spring-night','春日·夜晚','居家 · 春夜'],
  ['home/summer-day','夏日·白天','居家 · 夏日'],
  ['home/summer-night','夏日·夜晚','居家 · 夏夜'],
  ['home/autumn-day','秋日·白天','居家 · 秋日'],
  ['home/autumn-night','秋日·夜晚','居家 · 秋夜'],
  ['home/winter-day','冬日·白天','居家 · 冬日'],
  ['home/winter-night','冬日·夜晚','居家 · 冬夜'],
  ['park/park-spring','春日公园','公园 · 春'],
  ['park/park-summer','夏日公园','公园 · 夏'],
  ['park/park-autumn','秋日公园','公园 · 秋'],
  ['park/park-winter','冬日公园','公园 · 冬'],
  ['park/festival-streetlights','灯火游园','公园 · 节日 / 栗尾市'],
  ['mall/mall-neon-escalator','人潮高光','商场'],
  ['bar/bar-daylight-cup','杯中日光','酒吧 · 白天'],
  ['bar/bar-amber-bass','琥珀低音','酒吧 · 夜晚'],
  ['disco/disco-glitter','镜球亮起来','迪厅'],
  ['harbor/harbor-mist-return','雾港归帆','海边码头'],
  ['harbor/dragon-boat-day','龙舟竞渡','端午 · 白天'],
  ['harbor/dragon-boat-night','江上鼓声','端午 · 夜晚'],
  ['infei/infei-airport','下一班航班','机场'],
  ['infei/infei-spring','田埂上的风','茵菲谷 · 春'],
  ['infei/infei-summer','向日葵午睡','茵菲谷 · 夏'],
  ['infei/infei-autumn','麦穗弯了腰','茵菲谷 · 秋'],
  ['infei/infei-winter','屋顶积雪','茵菲谷 · 冬'],
  ['infei/infei-night','晚安，山谷','茵菲谷 · 夜晚'],
  ['seasons/summer-day','浪花来信','草帽湾 · 夏'],
  ['seasons/autumn-day','九月的海','草帽湾 · 秋'],
  ['seasons/indoor-all-seasons','住进海风里','草帽湾 · 屋内'],
  ['liwei/lake-radio-polluted','湖面杂讯','栗尾市 · 治理前'],
  ['liwei/lake-radio-clean','湖面来电','栗尾市 · 治理后'],
  ['liwei/repair-after-hours','修理铺打烊后','栗尾市 · 修理铺'],
  ['cedar/spring','融雪时分','雪松镇 · 春'],
  ['cedar/summer','鼠尾草花期','雪松镇 · 夏'],
  ['cedar/autumn','松林里的脚步','雪松镇 · 秋'],
  ['cedar/winter','邮船靠岸以前','雪松镇 · 冬'],
  ['orbit/launch-bay','发射场的海风','航天中心'],
  ['orbit/deep-orbit','没有回音的频率','太空'],
].map(([key,title,scene],tile)=>({key,title,scene,tile}));

// A second pressing unlocks a sleeve, never access to the song.
const idlePressings=[
 ['focus','专注',0],['park','公园',8],['mall','商场',13],['bar','酒吧',14],
 ['disco','迪厅',16],['beach','码头',17],['airport_test','机场',20],['spring_test','茵菲谷',21],
 ['summer_test','草帽湾',26],['autumn_test','栗尾市',30],['winter_test','雪松镇',35],['orbit_test','航天中心',37]
].map(([id,name,track],i)=>({id,name,track,tile:38+i}));

// Palette, lead and two supporting motifs, in track order. Keep the optional
// collectible prints separate from the default sleeves.
const albumMotifs=[
 '0 house flower seedling','1 moon house book','2 watermelon juice flower','3 moon note seaglass',
 '4 pumpkin house leaf','5 mug book moon','6 wool house flake','7 house moon gift',
 '0 flower basket rabbit','2 hat watermelon footprints','4 leaf mushroom apple','6 rabbit flake mug',
 '5 lantern moon gift','8 gift cake heart','4 mug orange note','5 record mug moon',
 '9 record note star','3 fish map shell','2 suona fish lantern','7 lantern suona note',
 '3 plane letter map','0 windmill seedling flower','2 corn hat basket','4 basket mushroom leaf',
 '6 house flake windmill','1 moon windmill rabbit','3 letter shell crab','8 shell_chime seaglass leaf',
 '2 coconut_water house key','5 radio lens note','3 phone note heart','7 repair key star',
 '6 seedling flake flower','0 flower strawberry hat','4 footprints leaf mushroom','6 letter flake gift',
 '8 rocket map lens','9 rocket moon star'
].map(row=>row.split(' '));
const albumPalettes=[
 ['#f9ddda','#eda6a8','#aa4c6d'],['#8175b5','#444675','#583d8a'],['#fce5a4','#edb85b','#99601e'],
 ['#a5e0df','#7ab0d2','#265d89'],['#ffdeb2','#e99266','#974532'],['#ae7188','#694469','#813757'],
 ['#daeaf8','#98b5e1','#3f6398'],['#769db9','#38537d','#31587c'],['#f9cade','#ce9fce','#8d4873'],
 ['#928cde','#4a427e','#5f4aa1']
];
const sleeveAtlas=new Image(),idleArt=new Image();
sleeveAtlas.src=IDLE_STICKERS.src;
idleArt.src=IDLE_ART;
const sleeveCache=new Map();
const sleeveLayouts=[
 [[46,48,66],[72,23,31],[24,72,36]],[[47,45,65],[71,68,38],[23,25,32]],
 [[40,50,61],[68,32,39],[67,70,31]],[[50,52,67],[20,33,34],[74,23,29]],
 [[52,42,63],[25,62,39],[71,73,29]],[[46,48,63],[70,65,44],[21,24,29]]
];
function sleeveDesign(tile){
 if(sleeveCache.has(tile))return sleeveCache.get(tile);
 const special=tile>=idleAlbums.length;
 const track=special?idlePressings.find(p=>p.tile===tile).track:tile;
 const [tone,...motifs]=albumMotifs[track];
 const [light,shade,accent]=albumPalettes[tone];
 const base=document.createElement('canvas');
 base.width=base.height=96;
 const g=base.getContext('2d');
 if(special)g.drawImage(idleArt,tile%10*96,Math.floor(tile/10)*96,96,96,0,0,96,96);
 else{
  const color=g.createLinearGradient(14,0,70,96);
  color.addColorStop(0,light);color.addColorStop(1,shade);g.fillStyle=color;g.fillRect(0,0,96,96);
  for(let y=0;y<96;y+=2)for(let x=0;x<96;x+=2){
   const a=(x+2*track)%16,b=y%16;
   const ink=[a===2&&b===2||a===10&&b===10,(x+y)%18<4,
    (a<8)!==(b<8),Math.floor(Math.hypot(x-50,y-48)/8)%2,
    a===6||b===6,(y+Math.round(3*Math.sin(x/7))+3)%12<2][track%6];
   if(ink){g.fillStyle='#ffffff29';g.fillRect(x,y,2,2);}
  }
  g.fillStyle='#fff9dc';
  for(const [x,y] of (track%2?[[16,66],[74,38],[35,13]]:[[16,38],[77,63],[56,82]])){
   g.fillRect(x-3,y,7,2);g.fillRect(x,y-3,2,8);
  }
 }
 const layers=special?[]:sleeveLayouts[track%6].map(([x,y,w],i)=>{
  const n=IDLE_STICKERS.keys.indexOf(motifs[i]);
  return {x,y,w,sx:n%8*48,sy:Math.floor(n/8)*48};
 });
 const design={base,layers,track,accent,shade};
 sleeveCache.set(tile,design);
 return design;
}
function drawStickers(g,design,progress,leaving=false){
 for(const [i,layer] of design.layers.entries()){
  const {x,y,w,sx,sy}=layer;
  const t=Math.max(0,Math.min(1,(progress-i*.11)/.78));
  const mode=(design.track+i*3)%5;
  const a=leaving?t*t*t:Math.pow(1-t,3);
  const bounce=leaving?0:Math.sin(t*Math.PI)*Math.pow(1-t,2);
  const scale=1-(mode===0?1:.55)*a+.42*bounce;
  const size=Math.round(w*scale);
  if(!size)continue;
  const dx=[0,-79,79,0,0][mode]*a,dy=[0,0,0,-79,79][mode]*a;
  g.globalAlpha=leaving?1-t*t:Math.min(1,t*4);
  g.drawImage(sleeveAtlas,sx,sy,48,48,Math.round(x+dx-size/2),Math.round(y+dy-size/2),size,size);
 }
 g.globalAlpha=1;
}
// Only the large, changing cover animates. List thumbnails are single paints.
// A new selection supersedes pending image loads and in-flight transitions.
const sleeveJobs=new WeakMap();
function stopSleeve(canvas){
 const job=sleeveJobs.get(canvas);
 if(job)cancelAnimationFrame(job.frame);
 sleeveJobs.delete(canvas);
}
function paintSleeve(canvas,tile,animate=false){
 const previous=sleeveJobs.get(canvas)?.design;
 stopSleeve(canvas);
 if(canvas.width!==96||canvas.height!==96)canvas.width=canvas.height=96;
 const job={frame:0};
 sleeveJobs.set(canvas,job);
 const art=tile>=idleAlbums.length?idleArt:sleeveAtlas;
 function paint(){
  if(sleeveJobs.get(canvas)!==job)return;
  const g=canvas.getContext('2d'),d=job.design=sleeveDesign(tile);
  g.imageSmoothingEnabled=false;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const start=performance.now();
  function step(now){
   const t=animate&&!motion.matches?Math.max(0,Math.min(1,(now-start)/780)):1;
   g.globalAlpha=1;g.drawImage(d.base,0,0);
   if(t<.46&&previous){
    g.globalAlpha=Math.pow(1-t/.46,1.5);g.drawImage(previous.base,0,0);
    drawStickers(g,previous,t/.46,true);
   }
   if(!previous||t>.2)drawStickers(g,d,previous?(t-.2)/.8:t);
   if(t<1)job.frame=requestAnimationFrame(step);
  }
  step(start);
 }
 if(art.naturalWidth)paint();else art.addEventListener('load',paint,{once:true});
}
