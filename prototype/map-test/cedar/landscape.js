// Shared by the town and the downhill ski run, farthest to nearest.
const cedarPlanes=[['Sky',.1],['Peaks',.22],['Foothills',.42],['Woods',.64],['Pines',.8],['Foreground',1]];

// The six non-quest villagers keep separate errands. Coordinates are feet,
// never from the player's current position or the current camera bounds.
function cedarErrands(path){
 const jobs=[
  // Sam checks the reindeer pen and warms up at the fire.
  [16.5,1.8,[[300,156,6,'feed'],[342,210,1.6,'wave'],[336,282,4,'basket'],[426,312,7,'warm'],[360,252,1.5,'look']]],
  // Yinyin takes a loaf and a note from the inn to the workshop.
  [19,6,[[456,144,5,'basket'],[396,138,7,'wave'],[354,180,4,'letter'],[420,186,3,'basket'],[468,174,1,'look']]],
  // Pat has a market stall to visit before heading to the plaza.
  [14,4,[[510,234,8,'basket'],[462,228,3,'look'],[450,198,0,''],[552,186,5,'photo'],[558,246,4,'letter']]],
  // Qing picks up the mail and always stops for cocoa on the way back.
  [18,9,[[630,144,7,'letter'],[636,192,2,'wave'],[672,234,9,'sip'],[714,186,1.8,'look'],[690,144,3,'letter']]],
  // Roy walks from the visitor center to the bakery and the market.
  [22,2,[[816,144,4,'look'],[750,138,7,'basket'],[738,180,2,'wave'],[756,216,6,'letter'],[822,186,5,'photo']]],
  // Kiki takes pictures of skiers from the shore, then checks the trail map.
  [15.5,12,[[960,228,7,'photo'],[1002,180,4,'map'],[1098,174,5,'wave'],[1134,240,7,'photo'],[984,240,5,'map']]]
 ];
 return jobs.map(([speed,offset,stops])=>{
  const snapped=stops.map(([x,y,wait,action])=>{
   const p=path(x,y,{x,y}).at(-1);
   return [p.x,p.y,wait,action];
  });
  const sample=residentWalk(snapped,(from,x,y)=>path(x,y,from),speed);
  return t=>sample(t+offset);
 });
}

// All positions are feet in a continuous 1800 × 374 world. The same list drives drawing,
// occlusion, walkable cells, pointer hits and the travel map.
function cedarLandscape({canvas,s,art,drawHero,date,harvested,mark,visit,people,path,hovered,inn,owned}){
 const ctx=canvas.getContext('2d'),west=-516,wide=1284-west,high=374;
 // Pixel scenery and dolls stay at the game's logical resolution. Type gets
 // another pass at the current screen scale, to keep small CJK glyphs legible.
 const output=document.createElement('canvas'),hud=output.getContext('2d'),labels=[];
 function setResolution(k){
  if(output.width===Math.round(342*k))return;
  output.width=Math.round(342*k);output.height=Math.round(196*k);
  hud.imageSmoothingEnabled=false;hud.setTransform(k,0,0,k,0,0);
 }
 const ground=document.createElement('canvas');ground.width=wide;ground.height=high;
 let cacheKey='',weatherKind='clear';
 const round=Math.round,cos=Math.cos,sin=Math.sin,ink='#453c54',light='#fff9dd',red='#c3464e',gold='#ffbd52';
 const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h));};
 function oval(g,x,y,w,h,c){
  for(let i=-h;i<=h;i++){const a=round(w*Math.sqrt(1-i*i/(h*h)));box(g,x-a,y+i,a*2+1,1,c);}
 }
 function line(g,x,y,X,Y,c,r=1){
  const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
  for(let j=0;j<=n;j++)box(g,x+(X-x)*j/n,y+(Y-y)*j/n,r,r,c);
 }
 function gradient(g,y,h,a,b){const col=g.createLinearGradient(0,y,0,y+h);col.addColorStop(0,a);col.addColorStop(1,b);return col;}
 function sparkle(g,x,y,c){box(g,x-2,y,5,1,c);box(g,x,y-2,1,5,c);box(g,x,y,1,1,'white');}
 const objects=[],targets=[];
 function sprite(img,o,x,y){
  const target={img,x,y,o};
  targets.push(target);
  if(hovered()===o&&!cardHolds())drawObjectHover(ctx,img,x,y);
 }
 function add(id,name,x,y,pic,w,h,r=0){objects.push({id,name,x,y,pic,w,h,r});}
 add('beacon','西岬灯塔',-464,170,'beacon',66,102,26);
 add('quay','老栈桥 · 钓鱼',-412,271,'quay',92,56);
 add('inn','红莓旅店',477,133,'house0',82,77,42);
 add('work','木匠工坊',393,127,'house1',67,67,34);
 add('tower','钟楼门上的日历',568,124,'house2',75,92,38);
 add('post','海湾邮局',651,130,'house3',64,64,33);
 add('bakery','肉桂面包房',733,127,'house4',78,69,39);
 add('guide','问路小屋',818,134,'house5',68,78,34);
 add('tree','广场雪松',601,193,'fir3',65,94,10);
 add('fish','湖边小屋 · 垂钓',749,281,'house6',67,67,35);
 add('ski','北坡 · 滑雪场',1152,164,'gate',65,42,0);
 add('ice','月牙湖',887,291,'lake',198,86);
 add('market','松果集市 · 出售',514,224,'stall0',48,43,24);
 add('cafe','热饮车',686,219,'stall1',48,43,24);
 add('fair','钟楼广场',764,204,'stall2',48,43,24);
 add('meadow','山脚花圃',321,299,'meadow',68,35);
 add('wood','雪松林 · 捡松果',167,193,'fir3',65,94,10);
 add('field','白桦雪原',98,300,'scope',35,36,8);
 add('rock','采石坡',1053,222,'rock',45,23,13);
 add('sled','驯鹿围场',281,148,'deer0',48,42,14);
 add('camp','篝火营地',439,304,'fire',45,38,12);
 add('view','极光台',1220,308,'scope',35,36,8);
 for(const [i,[id,x,y]] of [['pine',190,224],['deer',250,174],['ella',506,159],['tom',366,151],
  ['noa',661,157],['ing',797,231],['lin',728,299],['bo',939,234],['leif',1116,188],['jo',411,325],
  ['sia',299,315],['kai',1220,325]].entries())add(id,people[i].name,x,y,'npc',20,29,7);
 let n=0;
 // Watch for clearings on both sides of the main road.
 for(const [x,y] of [[17,129],[47,154],[79,130],[121,135],[185,119],[235,114],[320,134],[352,126],[865,128],[902,141],[996,136],[1242,141],[1270,159],
  [18,241],[59,213],[104,245],[233,252],[274,240],[349,237],[378,250],[965,200],[1035,311],[1058,332],[1272,276],
  [31,358],[67,373],[183,354],[211,372],[257,375],[366,370],[540,338],[575,352],[642,343],[696,371],[786,374],[1001,367],[1051,371],[1260,366]]){
  const k=(n*7+1)%4;
  add('fir'+n++,'',x,y,'fir'+k,[29,43,55,65][k],[48,65,82,94][k],8);
 }
 // Keep the previous ids, including the indices of collected wild plants.
 let coast=0;
 for(const [x,y] of [[-511,128],[-383,132],[-360,138],[-336,147],[-311,124],[-284,153],[-244,137],[-222,122],[-110,132],[-16,132],
  [-55,222],[-93,230],[-27,262],[-12,282],[-91,350],[-56,365],[-24,374],[-276,222],[-140,293]]){
  const k=coast%4;add('coastFir'+coast++,'',x,y,'fir'+k,[29,43,55,65][k],[48,65,82,94][k],8);
 }
 for(const [x,y] of [[329,183],[436,163],[533,151],[703,159],[859,176],[476,248],[633,263],[813,243],[986,265],[1062,299],[131,321],[388,351]])
  add('lamp'+n++,'',x,y,'lamp',12,34,4);
 for(const [x,y] of [[122,200],[220,290],[50,315],[302,204],[378,282],[489,318],[593,280],[666,305],[923,186],[1010,248],[1094,238],[1219,213],[1226,342],[153,326],[844,352],[72,164],[228,156],[954,345]])
  add('wild'+n++,'野外采集',x,y,'wild',24,17);
 for(const [x,y] of [[-432,157],[-315,203],[-147,170],[-45,309]])add('buoy'+coast++,'',x,y,'lamp',12,34,4);
 for(const [x,y] of [[-414,193],[-264,199],[-120,203],[-61,278]])add('wildCoast'+coast++,'沿岸采集',x,y,'wild',24,17);
 add('find_print','石缝里有个金球',-443,191,'ornament',14,14);
 add('find_globe','雪里透着一线光',994,319,'ornament',14,14);
 add('find_bells','沾了雪的铃铛',1101,338,'ornament',14,14);
 const sites=Object.fromEntries(objects.map(o=>[o.id,o]));
 const fences=[[-437,142,43],[-265,167,43],[-135,317,36],[11,265,76],[146,278,80],[382,202,62],[490,270,68],[692,341,72],[835,211,65],[995,166,86],[1024,270,42],[1225,284,47]];
 const fence=(x,y)=>fences.some(([l,t,w])=>Math.abs(y-t)<=4&&x>=l-5&&x<=l+w+5);
 // The collision map uses world space. Old saves stay to the east of x=0.
 const shore=x=>180+(x-west)*.38+9*sin((x-west)*.037)+5*cos((x-west)*.10);
 const pier=(x,y)=>x>=-428&&x<=-333&&Math.abs(y-(279-(x+428)*.5))<=9;
 const atSea=(x,y)=>x<0&&y>=shore(x)-5&&!pier(x,y);
 function lake(x,y){
  const a=(x-887)/98,b=(y-291)/42,q=Math.atan2(b,a);
  return Math.hypot(a,b)<1+.04*sin(q*6)+.018*cos(q*15)+.018*sin(x*.3)-.18*Math.exp(-(((x-953)/31)**2+((y-262)/18)**2));
 }
 function sky(mode){
  const g=ground.getContext('2d'),green=mode==='bloom',fest=mode==='noel';
  g.drawImage(art[green?'summerGround':'winterGround'],0,0);
  g.save();g.translate(-west,0);
  for(const [x,y,len] of fences){
   for(const k of [4,9]){
    box(g,x,y-k,len,3,'#6a4752');box(g,x,y-k,len,1,'#c4896b');
    if(k===9&&!green)box(g,x,y-10,len,2,'#fffdf6');
   }
   for(let i=x;i<=x+len;i+=12){
    oval(g,i+4,y,6,2,'#45557938');
    box(g,i,y-12,4,14,ink);box(g,i,y-12,3,12,'#b57962');box(g,i,y-12,1,12,'#edbb83');
    box(g,i-1,y-13,6,3,ink);box(g,i-1,y-13,6,2,green?'#de9a6c':'#b8cce4');box(g,i,y-14,4,2,green?'#ffe099':'#fffdf6');
    if(fest){box(g,i-1,y-8,6,3,red);box(g,i+1,y-8,2,2,gold);}
   }
  }
  g.restore();cacheKey=mode;
 }
 // Tiny clothes and hand props are painted in the same 20 × 28 space as the dolls.
 // Each strip uses its own outline, middle tone and highlight. Keep the face clear.
 const stitch=(x,y,rows,colors)=>{
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
   const c=rows[j][i];if(c!==' ')box(ctx,x+i,y+j,1,1,colors[c]);
  }
 };
 const wool=[
  ['#823d4a','#cb5960','#ffac82'],['#335f68','#54a599','#caedcc'],
  ['#724146','#c57a47','#ffe092'],['#574868','#9987ba','#f6d8e8']
 ];
 const white=['#835869','#f7e9ce','#fffdf1','#d9676a'];
 const blue=['#343754','#3c6491','#77b1c2','#ffe187'];
 const leather=['#603b42','#ad6040','#eba65c','#ffe699'];
 const ski=['#3e3a59','#368e9c','#8bdae0','#fff8e4'];
 const steel=['#433956','#746b85','#b1bfd8','#ecf8fc'];
 function clothes(id,i,x,y,bob,fest,summer,phase){
  const h=y+bob;
  if(id==='ella'){
   if(!fest)stitch(x-7,h-25,['  0000000000  ',' 022222222210 ','02212121212110','  3333333333  '],white);
   stitch(x-5,y-12,[' 01    10 ',' 02222210 ',' 01333310 ',' 01122110 ',' 01211210 ',' 12121211 ','0131313130'],white);
  }else if(id==='tom'){
   if(!fest)stitch(x-8,h-25,['    00000000    ','   0222211110   ',' 0211111111110  ',' 00000000000000 ',' 21111111111110 '],wool[1]);
   stitch(x-5,y-12,['01     10 ','03     30 ','011111110 ','011022210 ','011011110 ','011100010 ','011111110 ',' 0000000  '],leather);
  }else if(id==='noa'){
   if(!fest)stitch(x-8,h-26,['   000000000    ','  02211111110   ',' 0111113311110  ',' 0111113311110  ',' 00000000000000 ','   122222222110 '],blue);
   stitch(x-5,y-12,[' 12222221 ',' 01333310 ','  111111  ','  113111  ','  111111  ','  113111  '],blue);
   for(let k=0;k<7;k++)box(ctx,x+4-k,y-12+k,2,1,leather[0]);
   stitch(x-8,y-9,[' 000000 ','02222210','01133110','01033010','01111110',' 000000 '],leather);
  }else if(id==='leif'){
   if(!fest)stitch(x-7,h-28,['     333      ','     303      ','   0000000    ','  022221110   ',' 02121121110  ','0111111111110 '],ski);
   stitch(x-8,h-22,['0000000000000000','1003220000322001','1002210000221001','  00000  00000  '],ski);
   stitch(x-5,y-12,['0222222220',' 01111110 ','  231131  ','  123321  ','  211112  '],ski);
   line(ctx,x+5,y-8,x+9,y,steel[0]);box(ctx,x+6,y-1,5,1,steel[1]);
   box(ctx,x+5,y-10,3,4,ski[0]);box(ctx,x+6,y-10,2,3,ski[2]);
   if(phase<.5)sparkle(ctx,x+3,h-21,light);
  }else if(!summer){
   const scarf=wool[i%wool.length];
   stitch(x-5,y-13,['0112222110',' 01111110 ','  12      ','  11      ','  22      '],scarf);
  }
 }
 function gesture(action,x,y,dir,t){
  if(!action)return;
  const side=dir<0?-1:1,beat=sin(3*t),lift=round(Math.max(0,beat)*3);
  const hand=x+side*6;
  if(action==='sip'){
   const v=y-9-lift;
   stitch(hand-3,v-2,['000000  ','02222000','032330 0','03333000',' 0000   '],white);
   if(!reduceMotionUI)for(let k=0;k<2;k++){
    const f=(t*.8+k/2)%1;
    box(ctx,hand+side*(1+sin(f*5)),v-3-5*f,2,1,'#fffaf0e0');
   }
  }else if(action==='letter'||action==='map'){
   const v=y-10+round(beat);
   stitch(x-3,v,action==='letter'?['00000000','02122210','02211220','02233220','01111110','00000000']:
    ['0000 000','02220220','02122210','02211220','02121220','000 0000'],white);
  }else if(action==='carve'){
   const a=sin(t*4),v=y-9-round(3*a);
   box(ctx,x-11,y-4,7,2,leather[0]);box(ctx,x-10,y-8,5,4,leather[1]);
   box(ctx,x-10,y-8,5,1,leather[2]);
   line(ctx,x-5,y-7,x-9,v,leather[0],2);line(ctx,x-5,y-7,x-9,v,leather[2]);
   stitch(x-11,v-2,['00000','02210',' 000 '],steel);
   if(a<-.82&&!reduceMotionUI){box(ctx,x-13,y-8,2,1,leather[2]);box(ctx,x-15,y-6,1,1,leather[1]);}
  }else if(action==='photo'){
   const v=y-11-round(Math.max(0,sin(t*2.3))*5);
   stitch(x-5,v,['  00000   ','0022111000','0211000110','0110232010','0110121010','0000000000'],steel);
   if(t>0&&sin(t*2.3)>.987)sparkle(ctx,x-3,v+1,light);
  }else if(action==='basket'){
   stitch(hand-4,y-9,['   000   ','  0   0  ',' 0332303 ','022222220',' 0112110 ',' 0212120 ','  00000  '],leather);
  }else if(action==='feed'){
   line(ctx,x-6,y-7,x-12,y-6-lift,leather[0],2);
   box(ctx,x-12,y-6-lift,5,1,'#ffab63');box(ctx,x-9,y-7-lift,2,1,'#5aa36b');
  }else if(action==='warm'){
   for(const d of [-1,1]){box(ctx,x+d*3-1,y-10+round(beat*d),3,3,wool[0][0]);box(ctx,x+d*3-1,y-10+round(beat*d),2,2,wool[0][1]);}
  }
 }
 const signature={ella:'sip',tom:'carve',noa:'letter',leif:'look'};
 function person(i,x,y,dir,moving,sport,fest,o,step){
  const a=people[i],u=reduceMotionUI?0:step?step.elapsed:s.time+i*1.35;
  const id=o?.id,action=step?.action||signature[id],p=step?Math.floor(step.distance/3)%4:Math.floor(s.time*6+i)%4;
  const bob=moving?p%2:idleBreath.bob(i),wave=action==='wave'?Number(sin(u*8)>0):null;
  const look=!moving&&action==='look'?Math.sign(round(sin(u*2))):dir;
  const pose=moving&&!sport?(p===1?'walkL':p===3?'walkR':'stand'):'stand';
  oval(ctx,x,y,9,2,'#45619648');
  const pic=npcCanvas(a,{expr:idleBreath.blink(i)?'blink':wave!=null||i%3===0?'happy':'neutral',look,bob,sway:0,wave},pose,false);
  ctx.drawImage(pic,x-10,y-28);
  if(o)sprite(pic,o,x-10,y-28);
  if(!sport)clothes(id,i,x,y,bob,fest,cacheKey==='bloom',u%6);
  if(fest){box(ctx,x-6,y-25,12,3,red);box(ctx,x-4,y-28,7,4,red);box(ctx,x-7,y-23,14,2,light);box(ctx,x+3,y-29,3,3,light);}
  // A resident periodically takes a sip, checks mail, or works the wood.
  gesture(action,x,y,id==='ella'?1:dir,step?u:Math.min(u%6,Math.PI));
  if(sport){
   for(const u of [-4,4])box(ctx,x+u-(sport==='ski'?9:3),y+1,sport==='ski'?18:6,1,ink);
   if(sport==='ski')line(ctx,x,y-10,x-dir*13,y,ink);
   if(!reduceMotionUI)for(let j=0;j<6;j++){
    const f=(s.time*2.8+j/6)%1;
    box(ctx,x-dir*(7+j+f*8),y-12*f*(1-f),1,1,light);
   }
  }
 }
 // Tint the opaque pixels of each sprite before depth compositing. Warm
 // window panes, wicks and tree lights retain their own shape through dusk.
 const nights=new WeakMap();
 function nightImage(img){
  if(nights.has(img))return nights.get(img);
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
  const g=c.getContext('2d');g.drawImage(img,0,0);
  const m=g.getImageData(0,0,c.width,c.height),p=m.data;
  for(let j=0;j<p.length;j+=4){
   if(p[j]>=244&&p[j+1]>136&&p[j+2]<196){p[j]=255;p[j+1]=Math.min(252,p[j+1]+20);continue;}
   p[j]=p[j]*.55+9;p[j+1]=p[j+1]*.58+15;p[j+2]=p[j+2]*.69+34;
  }
  g.putImageData(m,0,0);nights.set(img,c);return c;
 }
 function prop(o,mode,dark,wind){
  const {x,y,pic,w,h,id}=o,fest=mode==='noel',green=mode==='bloom',t=s.time;
  if(pic==='lake'||pic==='quay')return;
  if(pic==='ornament'){
   if(owned(id.slice(5)))return;
   const u=x,v=y-5;
   oval(ctx,u+2,y,6,1,'#44628679');
   box(ctx,u-1,v-6,3,3,ink);oval(ctx,u,v,4,4,'#85473c');oval(ctx,u,v,3,3,gold);
   box(ctx,u-2,v-2,2,2,light);box(ctx,u-3,v+1,7,1,red);
   if(!reduceMotionUI&&sin(t*3+x)>.24)sparkle(ctx,u+4,v-5,light);
   return;
  }
  if(pic==='npc'){person(people.findIndex(a=>a.name===o.name),x,y,x<s.x?1:-1,false,null,fest,o);return;}
  const sway=reduceMotionUI?0:round(.70*sin(t*wind+x*.013)+.36*sin(t*2.4+y*.053));
  let img=art[mode+pic];
  if(pic.startsWith('fir')&&sway)img=art[mode+pic+'_'+sway];
  if(id==='sled')img=art[mode+'deer'+deerPose(t,x,y)];
  if(pic==='wild'&&harvested(id))return;
  if(pic.startsWith('house')){
   for(let j=0;j<14;j++)box(ctx,x-(w>>1)+8+j*2,y-j+1,w-16,1,'#41589435');
  }else{
   oval(ctx,x+5,y-1,Math.max(4,round(w*.44)),4,'#41589424');
   oval(ctx,x+2,y,Math.max(3,round(w*.3)),2,'#41589442');
  }
  if(img){
   const a=x-(w>>1),b=y-h;
   if(dark<1)ctx.drawImage(img,a,b);
   if(dark){
    ctx.save();ctx.globalAlpha*=dark;ctx.drawImage(nightImage(img),a,b);ctx.restore();
   }
   if(id==='beacon'&&dark>.1){
    const sweep=reduceMotionUI ? .48 :sin(t*.96),u=x-2,v=y-82;
    const cone=ctx.createLinearGradient(u,v,u+130*sweep,v+8);
    cone.addColorStop(0,'#ffe692a0');cone.addColorStop(1,'#ffeb9600');
    ctx.save();ctx.globalAlpha*=dark;ctx.fillStyle=cone;
    ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u+130*sweep,v-11);ctx.lineTo(u+130*sweep,v+24);
    ctx.closePath();ctx.fill();ctx.restore();sparkle(ctx,u,v,light);
   }
   if(o.name)sprite(img,o,x-(w>>1),y-h);
   if(id==='tower'){
    const a=hour()*Math.PI/6,b=hour()*Math.PI*2,v=y-h+23;
    const u=x-10;
    line(ctx,u,v,u+sin(a)*3,v-cos(a)*3,ink);
    line(ctx,u,v,u+sin(b)*5,v-cos(b)*5,ink);
    box(ctx,u,v,1,1,red);
   }
   if(pic.startsWith('house')&&id!=='tower')for(let i=0;i<3;i++){
    const k=(t*.42+i/3+x*.7)%1;
    ctx.save();ctx.globalAlpha*=1-k;oval(ctx,x+w/2-12+sin(t+k*3)*3+k*8,y-h+4-k*25,round(2+k*3),2,'#fffcf5be');ctx.restore();
   }
   if(fest&&pic.startsWith('fir')){
    for(let i=0;i<3;i++){
     const u=x+round(sin(i*13+x)*w*.22),v=y-round(h*(.32+i*.16));
     sparkle(ctx,u,v,[gold,light,'#ef7660'][i]);
    }
   }
   if(id==='tree'||(fest&&pic.startsWith('fir'))){
    for(let i=0;i<7;i++)if((Math.floor(t*3)+x+i)%4===0)sparkle(ctx,x+sin(i*8)*w*.24,y-h*.35-i*h*.069,i%2?gold:light);
   }
   if(pic==='fire'&&!reduceMotionUI){
    for(let j=-1;j<2;j++){
     const h=round(7+4*sin(t*6+j*4)),u=x+j*4;
     for(let i=0;i<h;i++)box(ctx,u+sin(t*5+i*.31)*i*.25,y-13-i,1+round((h-i)*.35),1,i<4?light:gold);
    }
   }
   if(pic==='fire')for(let i=0;i<7;i++){
    const k=(t*.85+i/7)%1;
    box(ctx,x+sin(t*4+i)*7,y-16-k*24,2,2,k<.5?gold:'#f59c52');
   }
   if(['wild','meadow','rock'].includes(pic)&&!harvested(id)&&Math.floor(t*3+x)%6<2)sparkle(ctx,x+6,y-15,light);
   if(id==='tree'&&fest)for(let j=0;j<4;j++){
    const a=x-21+j*12,b=y-10+j%2*3;
    box(ctx,a,b,11,10,ink);box(ctx,a+1,b+1,9,8,j%2?red:'#397879');
    box(ctx,a,b,11,3,j%2?'#fc7562':'#6cc3ab');box(ctx,a+5,b-1,2,10,gold);
    box(ctx,a+3,b-2,2,2,gold);box(ctx,a+7,b-2,2,2,gold);
   }
  }
 }

 function label(...args){labels.push(args);}
 function paintLabel(x,y,str,hot=false){
  hud.font='bold 10px sans-serif';const w=Math.ceil(hud.measureText(str).width)+10;
  x=Math.max(2,Math.min(340-w,round(x-w/2)));y=Math.max(1,round(y));
  box(hud,x+2,y,w-4,16,ink);box(hud,x,y+2,w,12,ink);
  box(hud,x+1,y+2,w-2,12,hot?'#ffdf83':'#fff7df');box(hud,x+2,y+1,w-4,14,hot?'#ffdf83':'#fff7df');
  hud.fillStyle=ink;hud.fillText(str,x+5,y+12);
 }
 // Wildlife has no collision box. The animal at the stable keeps its normal
 // clickable silhouette and destination, including while it is eating.
 function deerPose(t,x,y){
  if(reduceMotionUI)return 0;
  const phase=(t+Math.abs(x)*.27)%15,near=Math.hypot(x-s.x,y-s.y)<47;
  if(near||phase<6)return phase%3<.2?1:0;
  return [2,3,4,4,3,4,4,3,2,0][Math.min(9,Math.floor((phase-6)*1.1))];
 }
 function coastLife(nodes,near,dark,d){
  const t=reduceMotionUI?0:s.time,summer=d.mode==='bloom',X=s.camX,Y=s.camY;
  function animal(pic,x,y,dir=1,lift=0){
   x=round(x);y=round(y);
   const img=art[pic],w=img.width,h=img.height;
   if(!near({x,y,w,h:h+lift}))return;
   nodes.push({x,y,paint:()=>{
    ctx.save();ctx.translate(x,y);ctx.scale(dir,1);
    if(lift<10)oval(ctx,1,0,Math.max(3,w>>2),2,'#36548344');
    if(dark<1)ctx.drawImage(img,-(w>>1),-h-lift);
    if(dark){ctx.globalAlpha=dark;ctx.drawImage(nightImage(img),-(w>>1),-h-lift);}
    ctx.restore();
   }});
  }
  if(X<0){
   for(let i=0;i<120;i++){
    const x=west+((i*277+t*4)%430),y=222+(i*47)%150;
    if(y<shore(x)+26||pier(x,y))continue;
    box(ctx,x,y,4+sin(i+t*2)*3,1,dark>.5?'#8eabce70':'#defafaad');
   }
   const bob=round(1.4*sin(t*1.6)),bx=-392+round(sin(t*.8)*2);
   line(ctx,-402,282,bx-18,302+bob,'#69566b');
   oval(ctx,bx,312,23,4,'#2141635e');
   animal('boat',bx,310+bob);
   for(let i=0;i<4;i++)box(ctx,bx-16+i*8,313+sin(i+t)*2,5,1,'#cae3ed');
   // The two deer take turns crossing the glade. Their feet stay on land.
   for(let j=0;j<2;j++){
    const q=(t+j*21)%42,walking=q<8||q>=21&&q<29;
    const x=-237+j*22+Math.min(8,q,Math.max(0,29-q))*8,y=216+j*21;
    const pose=walking&&!reduceMotionUI?5+Math.floor(t*6)%4:deerPose(t+j*4,x,y);
    animal(d.mode+'deer'+pose,x,y,q<21?1:-1);
   }
  }
  for(const [i,x,y] of [[0,141,273],[1,333,167],[2,958,180],[3,-98,272],[4,640,320]]){
   const a=(t+i*4)%20,k=a%10;
   const x0=x+Math.min(k,2.4)*20*(a<10?1:-1)+(a<10?0:48);
   const hop=k<2.4?Math.abs(sin(k*Math.PI/.6)):0;
   animal('hare'+(summer?0:1)+(hop>.1?2:k>6?0:1),x0,y,a<10?1:-1,round(hop*7));
  }
  for(const [x,y] of [[27,252],[205,265],[852,198],[-405,129],[713,328],[1009,153]]){
   const q=(t+Math.abs(x)*.19)%21,flight=q<5;
   const u=x+(flight?sin(q*1.257)*39:round(sin(q*3))*2);
   if(flight){
    const v=y-12-round(sin(q*.628)*29);
    if(near({x:u,y:v,w:16,h:13}))ctx.drawImage(art['finch'+[0,1,2,1][Math.floor(t*13)%4]],round(u)-7,v);
   }else animal('finch0',u,y,q<12?1:-1,round(Math.max(0,sin(q*4))*2));
  }
  if(!reduceMotionUI){
   for(const o of nodes){
    if(!o.pic?.startsWith('fir'))continue;
    const f=(t*.37+Math.abs(o.x)*.025)%5;
    if(f<1)for(let n=0;n<5;n++){
     const x=o.x+sin(n*4)*o.w*.28+f*8,y=o.y-o.h*.52+(n+o.h*.5)*f;
     box(ctx,x,y,2,1,summer?'#d5ed83':'#fffdf6');
    }
   }
   if(summer)for(let i=0;i<17;i++){
    const x=814+i*9+sin(t+i)*3,y=272+i*17%42;
    if(lake(x,y))box(ctx,x,y,7,1,'#caf4e8a3');
   }
   if(Y<65)for(let i=0;i<5;i++){
    const u=west+round((t*23+913+i*12)%(wide+95))-60;
    if(u<X-10||u>X+350)continue;
    const v=round(25+9*sin(t*.52)+Math.abs(i-2)*4),flap=round(2*sin(t*5+i));
    line(ctx,u-4,v-flap,u,v,'#425278');line(ctx,u,v,u+4,v-flap,'#425278');
   }
  }
 }
 // A second, local forecast over the mountain. Do not turn snow or wind
 // on in other maps. The time slot is deterministic across save / restore.
 function forecast(){
  const d=date(),src=weatherKind;
  if(d.i===1)return ['rain','storm','heavy'].includes(src)?'rain':'clear';
  if(src==='blizzard'||src==='storm')return 'blizzard';
  if(src==='heavy'||src==='heavySnow'||src==='rain')return 'heavy';
  if(src==='snow')return 'snow';
  const slot=Math.floor(sim.t/180);
  return ['snow','heavy','snow','snow','heavy','blizzard','snow','heavy','snow','snow','heavy'][slot%11];
 }
 function snowfall(g,kind,t,X=0,Y=0){
  if(kind==='clear')return;
  const storm=kind==='blizzard',rain=kind==='rain',heavy=kind==='heavy'||storm;
  if(reduceMotionUI)t=0;
  if(!rain){
   box(g,0,0,342,196,gradient(g,0,196,storm?'#adbdde89':heavy?'#849ac331':'#aec6dc10',storm?'#93b2d345':'#dfeffc0c'));
   if(storm)for(let i=0;i<3;i++){
    const y=round(26+i*70+14*sin(i+t*.85));
    box(g,0,y-29,342,30,gradient(g,y-29,30,'#d9efff00','#e3f5ff45'));
    box(g,0,y,342,30,gradient(g,y,30,'#e3f5ff45','#d9efff00'));
   }
  }
  const n=(storm?428:heavy?222:rain?114:94)*(reduceMotionUI?.48:1);
  const drift=storm?t*76+sin(t*1.8)*13:heavy?t*16:rain?t*6:t*3;
  for(let i=0;i<n;i++){
   const z=[.3,.48,.7,1][i%4],a=(drift*z+sin(i+t*(.55+z))*8);
   const u=round(((i*196.75+a-X*z+1800)%364)-11);
   const v=round(((i*41.97+(i%13)*19+t*(rain?90:heavy?34:18)*(.66+z)-Y*z+400)%210)-7);
   if(rain){box(g,u,v,1,5,'#d6eeffab');continue;}
   const c=z<.5?'#ffffffba':'#fffefa';
   if(storm){
    const w=i%7===0?8:3;
    box(g,u-w,v-1,w,1,'#f1fbff85');box(g,u-w*2,v-2,w,1,'#deedfa59');
   }
   if(z===1||i%11===0){
    box(g,u,v+1,2,2,'#779cc48a');box(g,u,v,2,2,c);
    if(i%7===0){box(g,u-1,v,4,1,c);box(g,u,v-1,1,4,c);}
   }else box(g,u,v,1,1,c);
  }
 }
 // The unbroken mountain and forest strips extend to both map boundaries. A
 // common pivot keeps the authored view over the plaza; no repeats or scaling.
 const glow=document.createElement('canvas');glow.width=342;glow.height=58;
 const skyFX=glow.getContext('2d');
 function nightSky(u,v,t){
  const g=skyFX;
  g.clearRect(0,0,342,58);g.save();g.translate(-u,-v);
  if(reduceMotionUI)t=0;
  for(let i=u-u%2;i<u+342;i+=2){
   const y=round(27+sin(i*.023+t*.34)*8+cos(i*.045+t*.45)*5);
   const h=round(16+9*sin(i*.08+t*.32)+3*cos(i*.45));
   const ribbon=gradient(g,y-h,h+5,'#43f5e600','rgba(97,230,222,'+(.18+.16*sin(i*.037+t*.24))+')');
   box(g,i,y-h,2,h+5,ribbon);
  }
  for(let i=0;i<112;i++){
   const x=(i*367+(i%13)*37)%wide,y=1+((i*2781+41)%317)%31;
   if(i%17===0)sparkle(g,x,y,light);else box(g,x,y,1,1,'#fff8ddbd');
  }
  g.restore();
 }
 function horizon(X,Y,green,t,dark){
  if(Y>=112)return;
  const season=green?'summer':'winter',width=342,height=112-Y;
  const luminous=dark&&!green&&Y<58;
  for(const [name,rate] of cedarPlanes){
   const depth=reduceMotionUI?1:rate;
   const u=round(900+(X-west-900)*depth);
   // Keep the bases of all silhouettes below the snow line while panning downhill.
   const v=Y-round(Math.min(Y,height)*.25*(1-depth));
   const strip=art[season+name];
   ctx.drawImage(strip,u,v,width,height,0,0,width,height);
   if(!luminous)continue;
   // The aurora emits its own light, but never shines through solid scenery.
   if(name==='Sky'){
    nightSky(u,v,t);
    skyFX.globalCompositeOperation='destination-out';
   }else skyFX.drawImage(strip,u,v,width,height,0,0,width,height);
  }
  if(luminous)skyFX.globalCompositeOperation='source-over';
  return luminous;
 }

 // Brass hangers are measured in each building's sprite space (chimney cap or
 // clock cornice), not screen coordinates. The clock has one hook on each side.
 function hook(id,dx,dy,rise){
  const o=sites[id],x=o.x-(o.w>>1)+dx,foot=o.y-o.h+dy;
  return {x,foot,y:foot-rise};
 }
 const clockL=hook('tower',15,14,1),clockR=hook('tower',39,14,1);
 const garlands=[
  [hook('work',49,7,15),hook('inn',63,7,16),clockL],
  [clockR,hook('post',47,7,17),hook('bakery',59,7,14),hook('guide',52,7,15)]
 ];
 const bulbs=['#ff7869','#ffe08a','#80e7c5','#ffc3a8'];
 function strand(a,b,fest,dark,t,small=false){
  const length=b.x-a.x,drop=small?2:Math.min(10,length*.115);
  const hang=f=>round(a.y+(b.y-a.y)*f+drop*4*f*(1-f));
  for(let k=0;k<=length;k++)box(ctx,a.x+k,hang(k/length),1,small?1:2,'#344058');
  const steps=Math.max(2,round(length/(small?7:10)));
  for(let i=1;i<steps;i++){
   const x=a.x+round(length*i/steps),y=hang(i/steps),c=bulbs[(Math.abs(a.x)+i)%4];
   if(!fest){
    const size=small?2:3;
    for(let j=0;j<2*size;j++)box(ctx,x-size+(j>>1),y+1+j,2*(size-(j>>1)),1,c);
   }else{
    const v=y+(small?1:3);
    if(dark)oval(ctx,x,v+1,small?3:5,small?3:5,c+'2e');
    box(ctx,x,y,1,v-y+1,ink);box(ctx,x-1,v,3,small?2:4,c);box(ctx,x,v,1,small?1:2,light);
    if(!small&&!reduceMotionUI&&(Math.floor(t*3)+i+a.x)%11===0)sparkle(ctx,x,v+2,light);
   }
  }
 }
 function roofLights(X,fest,dark,t){
  for(const row of garlands){
   for(let i=1;i<row.length;i++){
    const a=row[i-1],b=row[i];if(a.x<X+342&&b.x>=X)strand(a,b,fest,dark,t);
   }
   for(const {x,foot,y} of row){
    if(x<X-5||x>X+346)continue;
    if(foot-y>1){
     box(ctx,x-1,y,3,foot-y+2,ink);box(ctx,x,y,1,foot-y,'#c08c58');
     box(ctx,x-2,foot-1,5,4,ink);box(ctx,x-1,foot,3,2,'#b97440');
     box(ctx,x-1,foot,1,1,'#ffe699');
    }
    box(ctx,x-2,y-2,5,5,ink);box(ctx,x-1,y-1,3,3,gold);box(ctx,x,y,1,1,ink);
   }
  }
 }
 let errands;
 function outside(d){
  const t=s.time,mode=d.mode,fest=mode==='noel',green=mode==='bloom',X=s.camX,Y=s.camY;
  const weather=forecast(),wind=weather==='blizzard'?2.8:1.3;
  if(cacheKey!==mode)sky(mode);
  ctx.drawImage(ground,X-west,Y,342,196,0,0,342,196);
  const dark=outdoorNightness(hour());
  const luminous=horizon(X,Y,green,t,dark);
  ctx.save();ctx.translate(-X,-Y);
  if(dark){
   box(ctx,X,Y,342,196,'rgba(23,34,87,'+dark*.54+')');
   box(ctx,X,0,342,104,gradient(ctx,0,104,'rgba(12,26,77,'+dark*.78+')','#535ba100'));
   if(luminous){ctx.save();ctx.globalAlpha=dark;ctx.drawImage(glow,X,Y);ctx.restore();}
  }
  if(fest||d.event)for(const [x,y,len] of fences){
   if(x>X+342||x+len<X||y<Y||y>Y+210)continue;
   const end=x+12*Math.floor(len/12);
   for(let post=x;post<end;post+=36){
    strand({x:post+1,y:y-11},{x:Math.min(end,post+36)+1,y:y-11},fest,dark,t,true);
   }
  }
  if(!reduceMotionUI&&d.fest&&d.day===9&&s.sleigh?.day===Math.floor(sim.t/1440)&&s.sleigh.flight!=null&&Y<45){
   const a=s.sleigh.flight,u=X+round(-86+a*41),v=Y+round(5+4*sin(a*1.35));
   ctx.drawImage(art['sleigh'+[0,1,2,1][Math.floor(a*6)%4]],u,v);
   for(let i=1;i<=6;i++)if(i%2===Math.floor(a*4)%2)sparkle(ctx,u-i*6,v+19+sin(a*4+i)*3,gold);
  }
  for(let j=0;j<3;j++){
   const x=round(1015+(j*95+t*14)%285),y=round(54-(x-1016)/6);
   const c=j===1&&!fest?'#377889':red;
   box(ctx,x-1,y,2,8,ink);box(ctx,x-4,y-1,9,2,ink);
   box(ctx,x-9,y+5,19,16,ink);box(ctx,x-11,y+7,23,12,ink);box(ctx,x-10,y+7,21,11,c);
   box(ctx,x-8,y+17,17,3,c);box(ctx,x-9,y+15,19,1,'#ffcc7e');
   for(let i=-1;i<=1;i++){
    box(ctx,x+i*6-3,y+8,6,7,ink);box(ctx,x+i*6-2,y+8,5,6,light);
    box(ctx,x+i*6-2,y+9,4,4,'#b4e1e8');box(ctx,x+i*6-1,y+10,1,2,'white');
   }
   box(ctx,x-10,y+5,21,2,'#d3edff');box(ctx,x-8,y+4,16,2,'white');
  }
  const near=o=>o.x>X-o.w/2-4&&o.x<X+346+o.w/2&&o.y>Y-3&&o.y<Y+196+o.h+24;
  const nodes=objects.filter(near);
  coastLife(nodes,near,dark,d);
  if((fest||d.event)&&Y<86)nodes.push({y:135,paint:()=>roofLights(X,fest,dark,t)});
  for(let i=0;i<3;i++){
   const skiing=i<2,skating=i===2;
   if(skiing&&((t+i*9)%19)>13||skating&&(green||t%26>19))continue;
   const k=(t+i*9)%19;
   const x=round(skiing?1136+sin((k*21+16)*.043)*16+sin(k*1.8)*21:887+70*sin(t*.85));
   let y=round(skiing?113+k*21:290+24*sin(t*1.7));
   const dir=(skiing?cos(k*1.8):cos(t*.85))>0?1:-1;
   const gap=Math.hypot(x-s.x,y-s.y);
   if(gap<32)y+=round((1-gap/32)*24);
   if(near({x,y,w:35,h:31}))nodes.push({x,y,paint:()=>person(i+12,x,y,dir,true,skiing?'ski':'ice',fest)});
  }
  // Compile lazily: the walk mask is ready only after the town has been created.
  errands??=cedarErrands(path);
  errands.forEach((sample,i)=>{
   const step=sample(t),{x,y,moving,dir}=step;
   if(!near({x,y,w:36,h:35}))return;
   nodes.push({x,y,paint:()=>{
    // Never push a walker through a wall to avoid the player.
    ctx.save();
    if(y>s.y&&y-s.y<21&&Math.abs(x-s.x)<15)ctx.globalAlpha=.46;
    person(15+i,x,y,dir,moving,null,fest,null,step);
    ctx.restore();
   }});
  });
  nodes.push({x:s.x,y:s.y,paint:()=>{
   oval(ctx,s.x,s.y,9,2,'#38548455');drawHero(ctx,round(s.x),round(s.y),s,null);
  }});
  if(s.target){const {x,y}=s.target;oval(ctx,x,y,6,3,'#d59441');oval(ctx,x,y,4,2,light);}
  for(const o of nodes.sort((a,b)=>a.y-b.y)){
   if(o.paint){o.paint();continue;}
   ctx.save();
   if(o.pic!=='npc'&&o.pic!=='gate'&&o.r&&o.y>s.y&&o.y-s.y<o.h-5&&Math.abs(s.x-o.x)<o.w*.5+7)ctx.globalAlpha=.39;
   prop(o,mode,dark,wind);ctx.restore();
  }
  const dusk=Math.max(0,1-Math.abs(hour()-17.7)/1.7);
  if(dusk)box(ctx,X,Y,342,196,'rgba(255,138,89,'+dusk*.22+')');
  for(const o of nodes){
   const {x,y,pic}=o;if(!pic)continue;
   const house=pic.startsWith('house'),lit=pic==='lamp'||pic==='fire'||house||pic.startsWith('stall')||fest&&pic.startsWith('fir');
   if(lit&&(dark||pic==='fire'||fest)){
    const a=pic==='fire'?y-16:y-(house?21:27),r=pic==='fire'?30+sin(t*6)*2:house?35:21;
    const halo=ctx.createRadialGradient(x,a,1,x,a,r);
    halo.addColorStop(0,'rgba(255,177,54,'+(.035+dark*.25)+')');halo.addColorStop(1,'#ffc44a00');
    ctx.save();ctx.globalCompositeOperation='screen';box(ctx,x-r,a-r,r*2,r*2,halo);
    ctx.restore();
   }
   if(fest&&pic==='lake')for(let j=0;j<22;j++){
    const a=j*Math.PI/11;box(ctx,x+97*cos(a),y+42*sin(a)-2,4,4,[gold,red,light][j%3]);
   }
  }
  ctx.restore();
  snowfall(ctx,weather,t,X,Y);
  for(const o of nodes){
   const m=mark(o.id);
   if(m&&o.y-Y>63)drawQuestMarker(ctx,o.x-X,o.y-Y-28,m,()=>visit(o.id));
  }
  if(hovered()?.name){const o=hovered();label(o.x-X,Math.max(24,o.y-Y-o.h-(mark(o.id)?34:17)),cedarSpot(o),true);}
 }
 function render(){
  const d=date();labels.length=0;targets.length=0;
  if(s.inside)inn.draw(ctx,d,forecast(),snowfall,hovered(),label,nightImage);else outside(d);
  hud.drawImage(canvas,0,0);
  for(const args of labels)paintLabel(...args);
 }
 return {output,setResolution,forecast,sites,objects,render,west,wide,high,lake,fence,atSea,pier,hit:(x,y)=>sceneTargetAt(targets,x,y)?.o,setWeather:k=>weatherKind=k,overview(g,mode){
   if(cacheKey!==mode)sky(mode);
   g.drawImage(ground,0,0,g.canvas.width,g.canvas.height);
  }};
}
