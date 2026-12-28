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

const idleArt=new Image();
idleArt.src=IDLE_ART;
function paintSleeve(canvas,tile){
 canvas.width=canvas.height=96;
 const paint=()=>canvas.getContext('2d').drawImage(idleArt,tile%10*96,Math.floor(tile/10)*96,96,96,0,0,96,96);
 if(idleArt.naturalWidth)paint();
 else idleArt.addEventListener('load',paint,{once:true});
}
