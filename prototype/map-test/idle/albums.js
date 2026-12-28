// Stable file keys keep playlist selections intact when titles change.
const idleAlbums = [
  ['home/spring-day','春日·白天','居家 · 春日','flower','f7dabc','d86668'],
  ['home/spring-night','春日·夜晚','居家 · 春夜','moon','484069','f4b7c2'],
  ['home/summer-day','夏日·白天','居家 · 夏日','fan','afdfdf','317ea1'],
  ['home/summer-night','夏日·夜晚','居家 · 夏夜','window','204260','5fb5ae'],
  ['home/autumn-day','秋日·白天','居家 · 秋日','leaf','efc183','b34b28'],
  ['home/autumn-night','秋日·夜晚','居家 · 秋夜','lamp','523041','e99756'],
  ['home/winter-day','冬日·白天','居家 · 冬日','snow','d9eef3','779ec8'],
  ['home/winter-night','冬日·夜晚','居家 · 冬夜','mug','39445d','ca494b'],
  ['park/park-spring','春日公园','公园 · 春','tree','f6ede1','df8caa'],
  ['park/park-summer','夏日公园','公园 · 夏','slice','fceebb','e35058'],
  ['park/park-autumn','秋日公园','公园 · 秋','woods','ffdf99','ce6340'],
  ['park/park-winter','冬日公园','公园 · 冬','snowman','8ab6c8','fff1d9'],
  ['park/festival-streetlights','灯火游园','公园 · 节日 / 栗尾市','lantern','642f50','f45c44'],
  ['mall/mall-neon-escalator','人潮高光','商场','stairs','ec83a4','403469'],
  ['bar/bar-daylight-cup','杯中日光','酒吧 · 白天','glass','f6c843','ed7142'],
  ['bar/bar-amber-bass','琥珀低音','酒吧 · 夜晚','disc','793b38','ffb84e'],
  ['disco/disco-glitter','镜球亮起来','迪厅','mirror','312056','d483fa'],
  ['harbor/harbor-mist-return','雾港归帆','海边码头','boat','a1cbcd','356487'],
  ['harbor/dragon-boat-day','龙舟竞渡','端午 · 白天','flag','f1ddae','be4a36'],
  ['harbor/dragon-boat-night','江上鼓声','端午 · 夜晚','drum','25384d','c44743'],
  ['infei/infei-airport','下一班航班','机场','plane','79bfe3','2361a0'],
  ['infei/infei-spring','田埂上的风','茵菲谷 · 春','sprout','c7d78a','3a7146'],
  ['infei/infei-summer','向日葵午睡','茵菲谷 · 夏','sunflower','6aa9c1','ffc349'],
  ['infei/infei-autumn','麦穗弯了腰','茵菲谷 · 秋','grain','a64433','f2c473'],
  ['infei/infei-winter','屋顶积雪','茵菲谷 · 冬','barn','b0c5d9','bc5241'],
  ['infei/infei-night','晚安，山谷','茵菲谷 · 夜晚','hills','282950','8d90da'],
  ['seasons/summer-day','浪花来信','草帽湾 · 夏','wave','ffde9e','258aa7'],
  ['seasons/autumn-day','九月的海','草帽湾 · 秋','sunset','ed9981','536182'],
  ['seasons/indoor-all-seasons','住进海风里','草帽湾 · 屋内','shell','e7c4b3','a85960'],
  ['liwei/lake-radio-polluted','湖面杂讯','栗尾市 · 治理前','noise','495666','aec17d'],
  ['liwei/lake-radio-clean','湖面来电','栗尾市 · 治理后','radio','fce6ad','42948b'],
  ['liwei/repair-after-hours','修理铺打烊后','栗尾市 · 修理铺','bolt','345883','f8ab45'],
  ['cedar/spring','融雪时分','雪松镇 · 春','rain','acd2d1','46689b'],
  ['cedar/summer','鼠尾草花期','雪松镇 · 夏','sage','e6e5ae','8660b2'],
  ['cedar/autumn','松林里的脚步','雪松镇 · 秋','pine','ffd9ac','406e5b'],
  ['cedar/winter','邮船靠岸以前','雪松镇 · 冬','globe','425980','abdcee'],
  ['orbit/launch-bay','发射场的海风','航天中心','rocket','e4edea','2070c3'],
  ['orbit/deep-orbit','没有回音的频率','太空','orbit','191c44','af9aef']
].map(([key,title,scene,design,bg,ink])=>({key,title,scene,design,bg:'#'+bg,ink:'#'+ink}));

// Each sleeve is printed on a 64 x 64 grid. Raster shapes have hard pixel edges.
function paintSleeve(canvas,album){
  canvas.width=canvas.height=64;
  const g=canvas.getContext('2d'),{design:d,bg,ink}=album;
  const paper='#fff7dc',dark='#302d43',leaf='#478160',gold='#ffca62';
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
  const disk=(x,y,r,c)=>{
    for(let j=-r;j<=r;j++){
      const span=Math.round(Math.sqrt(r*r-j*j));
      rect(x-span,y+j,span*2+1,1,c);
    }
  };
  const line=(x,y,a,b,c,w=1)=>{
    const n=Math.max(1,Math.abs(a-x),Math.abs(b-y));
    for(let i=0;i<=n;i++)rect(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c);
  };
  const star=(x,y,c=paper)=>{rect(x-2,y,5,1,c);rect(x,y-2,1,5,c);};
  const hill=(y,c)=>{for(let x=0;x<64;x++)rect(x,y+5*Math.sin(x*.09+y),1,64,c);};
  const pine=(x,y,h,c)=>{for(let j=0;j<h;j++){const r=Math.floor(j*.32);rect(x-r,y+j,r*2+1,1,c);}rect(x-1,y+h,3,3,c);};
  const label=()=>{
    for(let i=0;i<13;i++)rect(5+i*2,6,1,2+i*7%5,paper);
    for(let i=0;i<22;i++)if(i%3!==1)rect(37+i,52,1,7-i%2,paper);
  };
  rect(0,0,64,64,bg);
  for(let y=2;y<64;y+=5)for(let x=2;x<64;x+=5)rect(x,y,1,1,'#ffffff35');
  if(['flower','sunflower','fan'].includes(d)){
    rect(31,28,3,28,d==='fan'?dark:leaf);
    if(d==='fan'){disk(32,27,22,paper);disk(32,27,20,bg);rect(21,54,23,4,dark);}
    else {line(32,52,19,43,leaf,4);line(32,48,42,42,leaf,3);}
    const count=d==='fan'?3:d==='flower'?5:12;
    for(let i=0;i<count;i++){
      const a=i*6.283/count-1.57;
      disk(32+11*Math.cos(a),25+11*Math.sin(a),d==='sunflower'?6:9,paper);
      disk(32+11*Math.cos(a),25+11*Math.sin(a),d==='sunflower'?5:7,ink);
    }
    disk(32,25,7,d==='sunflower'?dark:gold);star(53,14);star(10,44);
  }else if(['woods','pine','hills','tree','barn','sunset','boat','wave'].includes(d)){
    disk(d==='boat'?14:43,19,10,paper);hill(34,ink);hill(45,dark);
    if(d==='tree'){rect(22,19,4,34,dark);disk(23,19,13,ink);disk(14,23,9,ink);disk(30,22,10,ink);rect(36,49,18,3,paper);}
    if(d==='pine'||d==='woods')for(let i=0;i<6;i++)pine(5+11*i,12+5*(i%3),33-i,dark);
    if(d==='hills'){star(8,12);star(28,19);disk(39,15,9,bg);rect(8,48,7,3,gold);}
    if(d==='barn'){rect(12,30,36,23,ink);rect(26,40,9,13,dark);for(let i=0;i<18;i++)rect(30-i,13+i,2*i+1,2,paper);rect(16,36,6,6,gold);}
    if(['boat','wave','sunset'].includes(d)){
      for(let j=0;j<21;j++)rect((j*23)%62,35+j*7%29,4+j%6,1,paper);
      if(d==='boat'){rect(34,12,2,34,dark);for(let i=0;i<24;i++)rect(33-Math.floor(i*.7),15+i,Math.floor(i*.7),1,paper);rect(17,42,31,4,ink);rect(21,46,22,3,dark);}
      if(d==='wave'){disk(19,33,20,paper);disk(22,35,18,ink);disk(30,34,12,bg);disk(21,25,6,paper);}
    }
  }else if(['moon','orbit','disc','mirror','globe','drum','slice','snowman'].includes(d)){
    disk(32,31,22,paper);disk(32,31,20,ink);
    if(d==='moon')disk(40,24,18,bg);
    if(d==='orbit'){line(4,46,59,17,gold,2);disk(49,40,4,paper);line(19,28,35,20,bg,3);}
    if(d==='disc'){for(let i=18;i>=8;i-=3){disk(32,31,i,dark);disk(32,31,i-1,ink);}disk(32,31,6,paper);disk(32,31,2,dark);label();}
    if(d==='mirror'){for(let y=-18;y<19;y+=5)for(let x=-18;x<19;x+=5)if(x*x+y*y<310)rect(30+x,29+y,4,4,Math.abs(x*y)%3?paper:'#6650ba');rect(31,0,2,10,paper);}
    if(d==='globe'){pine(32,16,23,leaf);rect(16,41,32,4,paper);rect(13,48,38,9,dark);rect(22,51,20,3,gold);}
    if(d==='drum'){rect(11,28,42,17,dark);for(let i=12;i<50;i+=9){line(i,29,i+4,43,gold,2);line(i+4,43,i+9,29,gold,2);}line(9,8,33,23,paper,3);line(54,6,33,22,paper,3);}
    if(d==='slice'){disk(32,31,22,leaf);disk(32,31,19,ink);rect(5,5,54,25,bg);for(let i=0;i<6;i++)rect(18+i*5,33+i%3*4,2,3,dark);}
    if(d==='snowman'){disk(32,31,22,bg);disk(32,40,15,paper);disk(32,22,12,paper);rect(18,12,28,3,dark);rect(22,5,20,8,dark);rect(30,39,3,3,dark);rect(30,46,3,3,dark);rect(15,31,34,4,'#be4b40');rect(26,20,2,3,dark);rect(36,20,2,3,dark);rect(31,25,6,2,'#d77438');}
    star(9,17);star(55,47);star(52,8,gold);
  }else if(['leaf','grain','sprout','sage','rain','snow'].includes(d)){
    if(d==='rain'||d==='snow'){
      for(let i=0;i<28;i++){const x=4+i*13%58,y=3+i*23%56;if(d==='rain')line(x,y,x-3,y+6,ink);else star(x,y,ink);}
      if(d==='rain'){disk(31,34,19,paper);rect(11,34,42,21,bg);line(31,34,31,50,dark,2);rect(26,50,6,2,dark);}
      else for(let i=0;i<6;i++){let a=i*Math.PI/3;line(31,31,31+18*Math.cos(a),31+18*Math.sin(a),paper,4);}
    }else{
      for(let j=0;j<(d==='sage'?3:1);j++){
        const x=d==='sage'?14+j*16:30;
        line(x,54,x+4,14,leaf,2);
        for(let k=0;k<(d==='sprout'?2:8);k++){
          const v=k%2?1:-1,y=17+3*k+Math.abs(j-1)*5;
          line(x+2,y,x+2+v*(d==='leaf'?15:8),y-6,ink,4);
          disk(x+v*8,y-5,d==='sprout'?8:3,ink);
        }
      }
      if(d==='sprout')hill(48,'#92604c');else label();
    }
  }else{
    const c=ink;
    if(['radio','noise'].includes(d)){
      line(16,22,48,4,dark,2);rect(8,19,48,32,paper);rect(10,21,44,28,c);disk(22,35,10,dark);disk(22,35,5,bg);rect(35,26,15,5,paper);disk(42,40,4,dark);
      if(d==='noise')for(let i=0;i<23;i++)rect(i*29%58,i*17%60,4+i%11,2,i%2?bg:paper);
    }
    if(d==='plane'||d==='rocket'){
      line(15,48,48,15,c,4);line(13,23,36,25,paper,5);line(37,25,39,48,paper,5);line(14,48,50,12,paper,4);
      if(d==='rocket'){
        rect(8,8,49,49,bg);
        line(22,39,43,18,paper,10);line(19,37,42,14,paper,10);
        line(18,33,30,29,c,4);line(33,46,37,34,c,4);
        line(23,37,43,17,c,6);disk(45,19,5,c);disk(37,27,5,paper);disk(37,27,3,dark);line(7,55,22,40,gold,4);star(14,10,c);}
      else {line(10,41,21,52,paper,3);rect(42,52,20,3,paper);}
    }
    if(d==='window'){rect(10,9,44,46,paper);rect(13,12,38,40,c);disk(40,23,7,gold);for(let i=0;i<6;i++)rect(13+i*6,33+i%3*4,6,11,dark);rect(13,44,38,8,dark);rect(30,9,3,44,paper);rect(11,32,41,3,paper);}
    if(d==='lamp'||d==='lantern'){
      rect(31,0,2,16,dark);disk(32,29,19,c);
      if(d==='lamp'){rect(10,30,46,22,bg);disk(32,32,5,gold);rect(21,47,22,2,gold);}
      else{rect(23,9,18,5,gold);rect(23,44,18,5,gold);rect(29,49,6,10,c);rect(29,20,6,19,gold);rect(22,26,20,6,gold);}
    }
    if(d==='mug'||d==='glass'){
      disk(46,35,9,paper);disk(46,35,5,bg);rect(13,22,31,27,paper);rect(15,25,27,22,c);rect(10,50,43,3,paper);
      if(d==='glass'){disk(42,20,8,gold);line(17,9,24,30,dark,2);}
      else{star(28,35);for(let x=20;x<40;x+=8)line(x,16,x+4,7,paper,2);}
    }
    if(d==='stairs'){for(let i=0;i<7;i++)rect(4+i*9,47-i*6,10,20+i*6,c);line(2,42,57,5,paper,3);label();}
    if(d==='flag'){rect(13,10,3,44,dark);for(let i=0;i<38;i++)rect(16+i,12+3*Math.sin(i/6),1,22,c);star(31,22);rect(0,54,64,10,'#458791');}
    if(d==='shell'){for(let i=-4;i<=4;i++){line(30,50,30+i*5,14+i*i,c,5);disk(32+i*5,15+i*i,4,paper);}rect(22,50,18,4,c);}
    if(d==='bolt'){for(let y=0;y<44;y++)rect(32-Math.floor(y*.55)+(y>=22?13:0),9+y,11,1,c);rect(21,29,26,6,c);star(13,35);star(50,21);label();}
  }
}
