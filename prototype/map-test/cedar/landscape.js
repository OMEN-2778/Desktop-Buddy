// All positions are feet in a continuous 1284 × 374 world. The same list drives drawing,
// occlusion, walkable cells, pointer hits and the travel map.
function cedarLandscape({canvas,s,art,drawHero,date,harvested,mark,visit,people,hovered}){
 const ctx=canvas.getContext('2d'),wide=1284,high=374;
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
 add('inn','红莓旅店',477,133,'house0',82,77,42);
 add('work','木匠工坊',393,127,'house1',67,67,34);
 add('tower','旧钟楼 · 节日历',568,124,'house2',75,92,38);
 add('post','飞雪邮局',651,130,'house3',64,64,33);
 add('bakery','桂皮面包房',733,127,'house4',78,69,39);
 add('guide','雪地向导站',818,134,'house5',68,78,34);
 add('tree','广场雪松',601,193,'fir3',65,94,10);
 add('fish','湖边小屋 · 垂钓',749,281,'house1',67,67,35);
 add('ski','北坡 · 滑雪场',1152,164,'gate',65,42,0);
 add('ice','月牙湖',887,291,'lake',198,86);
 add('market','松果集市 · 出售',514,224,'stall0',48,43,24);
 add('cafe','露天餐车',686,219,'stall1',48,43,24);
 add('fair','节日摊位',764,204,'stall2',48,43,24);
 add('meadow','苔原花圃',321,299,'meadow',68,35);
 add('wood','雪松林 · 捡松果',167,193,'fir3',65,94,10);
 add('field','雪原 · 观测点',98,300,'scope',35,36,8);
 add('rock','采石坡',1053,222,'rock',45,23,13);
 add('sled','小鹿驿站',281,148,'deer',42,38,14);
 add('camp','篝火营地',439,304,'fire',45,38,12);
 add('view','极光台',1181,308,'scope',35,36,8);
 for(const [i,[id,x,y]] of [['pine',190,224],['deer',250,174],['ella',506,159],['tom',366,151],
  ['noa',661,157],['ing',797,231],['lin',728,299],['bo',939,234],['leif',1116,188],['jo',411,325],
  ['sia',299,315],['kai',1220,325]].entries())add(id,people[i].name,x,y,'npc',20,29,7);
 let n=0;
 // Watch for clearings on both sides of the main road.
 for(const [x,y] of [[17,129],[47,154],[79,130],[121,135],[185,119],[235,114],[320,134],[352,126],[865,128],[902,141],[996,136],[1242,141],[1270,159],
  [18,241],[59,213],[104,245],[233,252],[274,240],[349,237],[378,250],[965,200],[1035,311],[1088,323],[1272,276],
  [31,358],[67,373],[183,354],[211,372],[257,375],[366,370],[540,338],[575,352],[642,343],[696,371],[786,374],[1001,367],[1144,371],[1260,366]]){
  const k=(n*7+1)%4;
  add('fir'+n++,'',x,y,'fir'+k,[29,43,55,65][k],[48,65,82,94][k],8);
 }
 for(const [x,y] of [[329,183],[436,163],[533,151],[703,159],[859,176],[476,248],[633,263],[813,243],[986,265],[1121,299],[131,321],[388,351]])
  add('lamp'+n++,'',x,y,'lamp',12,34,4);
 let seed=7451;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const [x,y] of [[122,200],[220,290],[50,315],[302,204],[378,282],[489,318],[593,280],[666,305],[923,186],[1010,248],[1124,238],[1206,213],[1201,342],[153,326],[844,352],[72,164],[228,156],[954,345]])
  add('wild'+n++,'野外采集',x,y,'wild',24,17);
 const sites=Object.fromEntries(objects.map(o=>[o.id,o]));
 const fences=[[11,265,76],[146,278,80],[382,202,62],[490,270,68],[692,341,72],[835,211,65],[995,166,86],[1050,270,60],[1196,284,76]];
 const fence=(x,y)=>fences.some(([l,t,w])=>Math.abs(y-t)<=4&&x>=l-5&&x<=l+w+5);
 const lake=(x,y)=>((x-887)/98)**2+((y-291)/42)**2<1;
 function sky(mode){
  const g=ground.getContext('2d'),green=mode==='bloom',fest=mode==='noel';seed=122;
  box(g,0,0,wide,high,gradient(g,0,102,green?'#71bbdd':'#84b3df',green?'#ffeac0':'#ffdfc7'));
  oval(g,924,40,14,14,'#fff5cd');
  for(let j=0;j<54;j++){
   const x=rnd()*wide,y=rnd()*60;box(g,x,y,15+rnd()*50,2,'#fff8ee80');box(g,x+6,y-2,rnd()*21,2,'#fff8ee80');
  }
  for(let j=0;j<2;j++){
   for(let x=-20;x<wide+90;x+=80+Math.floor(rnd()*66)){
    const top=round(16+j*25+rnd()*30)-(x>1010?13:0);
    for(let i=-95;i<=105;i++){
     const y=top+Math.floor(Math.abs(i)*(.65+(x%3)*.12)+sin(i*.32)*1.6+sin(i*.81));
     const l=i>5*sin(i*.2),a=j?l?'#8094b9':'#b0c6dd':l?'#b9c9e0':'#d4dfed';
     box(g,x+i,y,1,102,a);
     box(g,x+i,y,1,Math.max(0,20-Math.abs(i)*.51+4*sin(i*.52)+sin(i*1.7)*2),l?'#c9d8ec':'#fff8ec');
    }
   }
  }
  for(let j=0;j<3;j++)for(let x=-3;x<wide;x+=3+round(rnd()*4)){
   const h=5+round(rnd()*19),y=round(87+j*12+sin(x*.024)*7-h);
   for(let i=0;i<h;i++){const r=Math.floor((i+1)/4);box(g,x-r,y+i,2*r+1,1,(green?['#79afae','#598f89','#396e72']:['#94b2cd','#7695b3','#537895'])[j]);}
  }
  const snow=green?'#a7ce89':'#edf4ff';
  for(let x=0;x<wide;x++){
   const y=round(100+sin(x*.04)*5+cos(x*.013)*6);
   box(g,x,y,1,high-y,snow);box(g,x,y,1,7,green?'#80b67b':'#c5d9f3');
  }
  // Cobblestone paths, warm where the snow has been trodden through.
  const path=(x,y,u,v,w)=>{
   const m=Math.max(Math.abs(x-u),Math.abs(y-v));
   for(let i=0;i<=m;i+=2){
    const a=round(x+(u-x)*i/m),b=round(y+(v-y)*i/m+4*sin(i/m*Math.PI*2));
    const r=w+round(2*rnd());
    oval(g,a,b,r,round(r*.54),green?'#ebcc97':'#d5e3f5');
   }
  };
  path(62,185,1190,184,23);path(470,136,443,310,19);path(590,119,601,275,18);
  path(309,187,134,295,16);path(407,303,833,245,21);path(824,175,800,264,20);path(1154,187,1163,304,15);
  for(let j=0;j<4300;j++){
   const x=rnd()*wide,y=114+rnd()*260;
   box(g,x,y,1+rnd()*4,1,green?(j%2?'#71a665a0':'#f1eb9990'):(j%2?'#b4cce87a':'#ffffff'));
   if(j%39===0&&green)g.drawImage(art['flowers'+j%5],round(x),round(y)-14);
   if(j%93===0&&!green){oval(g,x,y,9,3,'#c4d7ef');oval(g,x-1,y-1,9,3,'white');}
  }
  for(const [x,y,len] of fences){
   box(g,x,y-9,len,3,'#976362');box(g,x,y-10,len,1,green?light:'white');
   for(let i=x;i<=x+len;i+=12){
    box(g,i,y-12,4,14,ink);box(g,i,y-12,3,13,'#b57962');box(g,i-1,y-13,6,2,fest?red:light);
    if(fest)box(g,i+1,y-8,3,4,gold);
   }
  }
  oval(g,887,291,101,45,green?'#76a794':'#aec6e4');
  oval(g,887,289,99,43,green?'#4099bd':'#97cce5');
  oval(g,887,289,94,40,green?'#5fb8cf':'#b9e4f3');
  for(let j=0;j<75;j++){
   const x=798+round(rnd()*168),y=251+round(rnd()*78);
   if(lake(x,y)&&lake(x+16,y))line(g,x,y,x+14,y-(green?0:6),'#ffffff69');
  }
  // The upper run stays open even when the lower meadows thaw.
  for(let j=0;j<168;j++){
   const x=1140+sin(j*.042)*16,w=round(38+j*.22+4*sin(j*.17));
   box(g,x-w,96+j,w*2,1,'#c7dcef');
   box(g,x-w+5,96+j,w*2-10,1,'#f2f7ff');
   for(const u of [-22,-19,18,21])box(g,x+u+sin(j*.075)*10,96+j,1,1,'#c6def4');
  }
  for(let x=1060;x<=1270;x+=98){
   box(g,x,45-(x-1060)/6,4,73,ink);box(g,x-6,44-(x-1060)/6,17,3,ink);
  }
  line(g,1016,54,1284,9,ink);
  for(let i=0;i<6;i++)for(const x of [1080,1194]){
   const X=x+sin(i*1.45)*20,Y=101+i*26;
   box(g,X,Y-15,2,16,ink);box(g,X,Y-15,10,6,fest?red:i%2?'#de5457':'#4373a5');box(g,X+1,Y-14,6,1,light);
  }
  if(fest)for(let x=0;x<wide;x+=25){
   const y=110+round(8*sin(x*.02));
   box(g,x,y,3,9,red);box(g,x,y-2,3,3,light);box(g,x-1,y+2,5,2,gold);
  }
  cacheKey=mode;
 }
 function person(i,x,y,dir,moving,sport,fest,o){
  const a=people[i],p=Math.floor(s.time*6+i)%4;
  oval(ctx,x,y,9,2,'#45619648');
  const pic=npcCanvas(a,{expr:idleBreath.blink(i)?'blink':i%3===0?'happy':'neutral',look:dir,bob:moving?p%2:idleBreath.bob(i),sway:0},moving&&!sport?(p===1?'walkL':p===3?'walkR':'stand'):'stand',false);
  ctx.drawImage(pic,x-10,y-28);
  if(o)sprite(pic,o,x-10,y-28);
  if(fest){box(ctx,x-6,y-25,12,3,red);box(ctx,x-4,y-28,7,4,red);box(ctx,x-7,y-23,14,2,light);box(ctx,x+3,y-29,3,3,light);}
  if(sport){
   for(const u of [-4,4])box(ctx,x+u-(sport==='ski'?9:3),y+1,sport==='ski'?18:6,1,ink);
   if(sport==='ski')line(ctx,x,y-10,x-dir*13,y,ink);
  }
 }
 function prop(o,mode){
  const {x,y,pic,w,h,id}=o,fest=mode==='noel',green=mode==='bloom',t=s.time;
  if(pic==='lake')return;
  if(pic==='npc'){person(people.findIndex(a=>a.name===o.name),x,y,x<s.x?1:-1,false,null,fest,o);return;}
  const img=art[mode+pic];
  if(pic==='wild'&&harvested(id))return;
  oval(ctx,x+2,y,Math.max(4,round(w*.41)),pic.startsWith('house')?5:3,'#41589435');
  if(img){
   ctx.drawImage(img,x-(w>>1),y-h);
   if(o.name)sprite(img,o,x-(w>>1),y-h);
   if(id==='tower'){
    const a=hour()*Math.PI/6,b=hour()*Math.PI*2,v=y-h+23;
    oval(ctx,x,v,5,5,'#fff5be');
    line(ctx,x,v,x+sin(a)*3,v-cos(a)*3,ink);
    line(ctx,x,v,x+sin(b)*5,v-cos(b)*5,ink);
    box(ctx,x,v,1,1,red);
   }
   if(pic.startsWith('house'))for(let i=0;i<3;i++){
    const k=(t*.42+i/3+x*.7)%1;
    ctx.globalAlpha*=1-k;oval(ctx,x+w/2-18+sin(t+k*3)*3+k*8,y-68-k*25,round(2+k*3),2,'#fffcf5be');ctx.globalAlpha=1;
   }
   if(id==='tree'||(fest&&pic.startsWith('fir'))){
    for(let i=0;i<7;i++)if((Math.floor(t*3)+x+i)%4===0)sparkle(ctx,x+sin(i*8)*w*.24,y-h*.35-i*h*.069,i%2?gold:light);
   }
   if(id==='tree'&&fest)for(let i=0;i<4;i++){const a=x-24+i*13;box(ctx,a,y-10,10,10,i%2?red:'#548574');box(ctx,a+4,y-10,2,10,gold);box(ctx,a-1,y-10,12,3,gold);}
   return;
  }
  const r=(a,b,u,v,c)=>box(ctx,x+a,y+b,u,v,c);
  if(pic==='lamp'){
   r(-2,-24,4,24,ink);r(-4,-3,8,3,ink);r(-5,-31,10,10,ink);r(-3,-29,6,7,gold);r(-2,-29,3,6,light);r(-6,-32,12,2,ink);r(-3,-34,6,2,light);
   if(fest){r(-6,-21,12,4,'#38685d');r(-3,-21,6,5,red);}
  }else if(pic==='wild'||pic==='meadow'){
   const k=pic==='meadow'?3:0;
   for(let j=-k;j<=k;j++){
    const v=(j+3)%3*4;
    if(green)ctx.drawImage(art['flowers'+(x+j)%5],x+j*9-10,y-15-v);
    else{
     for(let i=-1;i<=1;i++){
      const a=j*9+i*5,b=-v-9+i*i*2;
      r(a,b,2,9,'#37736b');r(a-2,b,5,5,'#386966');r(a-2,b-2,6,3,'white');r(a+1,b+1,3,3,fest||x%2?red:'#a85d48');
     }
    }
   }
   if(!harvested(id)&&Math.floor(t*3+x)%6<2)sparkle(ctx,x+6,y-17,light);
  }else if(pic==='rock'){
   for(const j of [-14,10,-1]){
    oval(ctx,x+j,y-7,10,7,ink);oval(ctx,x+j,y-9,10,6,'#7d819b');oval(ctx,x+j,y-12,9,4,light);
   }
   sparkle(ctx,x-7,y-7,'#8beaff');
  }else if(pic==='deer'){
   for(let i=0;i<4;i++){r(i*6-9,-11,2,11,'#72423b');r(i*6-9,-3,3,3,ink);}
   oval(ctx,x,y-13,13,7,'#b97648');r(-12,-18,9,3,light);r(6,-25,6,14,'#a46240');
   r(5,-28,11,9,'#be7750');r(10,-23,10,5,light);r(13,-26,2,2,ink);r(17,-23,4,3,fest?red:ink);
   for(const u of [3,10]){r(u,-35,2,8,'#765044');r(u-3,-32,5,2,'#765044');r(u-3,-36,2,4,'#765044');}
   if(fest)r(5,-19,8,3,red);
  }else if(pic==='scope'){
   for(const u of [-10,0,10])line(ctx,x,y-18,x+u,y,ink,2);
   line(ctx,x-12,y-18,x+7,y-26,ink,7);line(ctx,x-9,y-18,x+7,y-25,gold,4);
   r(10,-27,5,10,ink);r(12,-25,3,6,'#98daeb');
  }else if(pic==='fire'){
   oval(ctx,x,y-2,19,5,ink);oval(ctx,x,y-4,17,4,'#92645b');
   for(let i=-3;i<=3;i++)for(let j=0;j<2;j++){
    const a=round((j?11:20)-Math.abs(i)*3+sin(t*7+i)*3);
    r(i*3,-6-a,4,a,j?gold:'#e46038');
   }
   r(-5,-10,12,6,light);
  }else if(pic==='gate'){
   for(const a of [-30,27]){r(a,-39,5,39,ink);r(a+1,-39,3,39,red);for(let j=0;j<4;j++)r(a+1,-j*8-4,3,4,light);}
   r(-32,-42,65,13,ink);r(-31,-41,63,11,fest?'#38745e':red);r(-33,-43,67,3,light);
   for(let j=-2;j<=2;j++)sparkle(ctx,x+j*11,y-35,light);
  }
  if(fest&&!['wild','lamp'].includes(pic)){r(-8,-9,16,3,'#235449');r(-3,-9,6,5,red);r(-1,-8,2,2,gold);}
 }

 function label(...args){labels.push(args);}
 function paintLabel(x,y,str,hot=false){
  hud.font='bold 10px sans-serif';const w=Math.ceil(hud.measureText(str).width)+10;
  x=Math.max(2,Math.min(340-w,round(x-w/2)));y=Math.max(1,round(y));
  box(hud,x+2,y,w-4,16,ink);box(hud,x,y+2,w,12,ink);
  box(hud,x+1,y+2,w-2,12,hot?'#ffdf83':'#fff7df');box(hud,x+2,y+1,w-4,14,hot?'#ffdf83':'#fff7df');
  hud.fillStyle=ink;hud.fillText(str,x+5,y+12);
 }
 function outside(d){
  const t=s.time,mode=d.mode,fest=mode==='noel',green=mode==='bloom',X=s.camX,Y=s.camY;
  if(cacheKey!==mode)sky(mode);
  ctx.drawImage(ground,X,Y,342,196,0,0,342,196);
  ctx.save();ctx.translate(-X,-Y);
  const dark=outdoorNightness(hour());
  for(let j=0;j<3;j++){
   const x=round(1015+(j*95+t*14)%285),y=round(54-(x-1016)/6);
   box(ctx,x,y,2,8,ink);box(ctx,x-10,y+6,21,13,ink);box(ctx,x-9,y+7,19,11,j===1&&!fest?'#377889':red);
   for(let i=-1;i<=1;i++)box(ctx,x+i*6-2,y+8,5,6,light);
   box(ctx,x-10,y+5,21,2,'white');
  }
  const near=o=>o.x>X-o.w/2-4&&o.x<X+346+o.w/2&&o.y>Y-3&&o.y<Y+196+o.h+24;
  const nodes=objects.filter(near);
  for(let i=0;i<9;i++){
   const skiing=i<2,skating=i===2,travel=sin(t*.24+i*7);
   if(skiing&&((t+i*9)%19)>8||skating&&(green||t%26>19))continue;
   const k=(t+i*9)%19;
   const x=round(skiing?1140+sin(k*1.8)*34:skating?887+70*sin(t*.85):[305,463,572,715,833,1037][i-3]+travel*46);
   let y=round(skiing?113+k*18:skating?290+24*sin(t*1.7):182+7*sin(i*2));
   const dir=(skiing?cos(k*1.8):skating?cos(t*.85):cos(t*.24+i*7))>0?1:-1;
   const gap=Math.hypot(x-s.x,y-s.y);
   if(gap<32)y+=round((1-gap/32)*24);
   if(!skiing&&!skating){
    for(const o of nodes)if(o.pic==='npc'&&Math.abs(o.x-x)<18&&Math.abs(o.y-y)<17)y=o.y+19;
   }
   if(near({x,y,w:35,h:31}))nodes.push({x,y,paint:()=>person(i+12,x,y,dir,true,skiing?'ski':skating?'ice':null,fest)});
  }
  nodes.push({x:s.x,y:s.y,paint:()=>{
   oval(ctx,s.x,s.y,9,2,'#38548455');drawHero(ctx,round(s.x),round(s.y),s,null);
  }});
  if(s.target){const {x,y}=s.target;oval(ctx,x,y,6,3,'#d59441');oval(ctx,x,y,4,2,light);}
  for(const o of nodes.sort((a,b)=>a.y-b.y)){
   if(o.paint){o.paint();continue;}
   ctx.save();
   if(o.pic!=='npc'&&o.r&&o.y>s.y&&o.y-s.y<o.h+18&&Math.abs(s.x-o.x)<o.w*.5+7)ctx.globalAlpha=.39;
   prop(o,mode);ctx.restore();
  }
  const dusk=Math.max(0,1-Math.abs(hour()-17.7)/1.7);
  if(dusk)box(ctx,X,Y,342,196,'rgba(255,138,89,'+dusk*.22+')');
  if(dark){
   box(ctx,X,Y,342,196,'rgba(23,34,87,'+dark*.57+')');
   if(!green)for(let i=0;i<342;i+=2){
    const h=round(10+sin((i+X)/22+t*.6)*7+cos(i/7)*2),y=round(14+sin((i+X)/50+t*.5)*9);
    box(ctx,i+X,y,2,h,gradient(ctx,y,h,'#6afeca00','rgba(105,255,211,'+dark*.47+')'));
   }
  }
  for(const o of nodes){
   const {x,y,pic}=o;if(!pic)continue;
   const house=pic.startsWith('house'),lit=pic==='lamp'||pic==='fire'||house||pic.startsWith('stall')||fest&&pic.startsWith('fir');
   if(lit&&(dark||pic==='fire'||fest)){
    const a=pic==='fire'?y-16:y-(house?21:27),r=pic==='fire'?30+sin(t*6)*2:24;
    const halo=ctx.createRadialGradient(x,a,1,x,a,r);
    halo.addColorStop(0,'rgba(255,177,54,'+(.055+dark*.34)+')');halo.addColorStop(1,'#ffc44a00');
    ctx.save();ctx.globalCompositeOperation='screen';box(ctx,x-r,a-r,r*2,r*2,halo);
    if(dark&&house)for(const u of [x-(o.w>>1)+16,x-(o.w>>1)+o.w-34])box(ctx,u,y-29,12,14,'rgba(255,195,70,'+dark*.67+')');
    if(dark&&pic==='lamp')box(ctx,x-3,y-29,6,7,light);
    ctx.restore();
   }
   if(fest&&pic==='lake')for(let j=0;j<22;j++){
    const a=j*Math.PI/11;box(ctx,x+97*cos(a),y+42*sin(a)-2,4,4,[gold,red,light][j%3]);
   }
  }
    // Light strings span the market. Snow remains blue in shade, the bulbs stay bright.
  const bulbs=['#ff7066','#ffe283','#85efce','#ffc4a8'];
  if(fest||d.event){
   for(const [a,b,h] of [[-10,134,70],[135,287,69],[304,412,77],[412,541,74],[602,696,77],[696,840,72],[856,1015,80],[1025,1160,68],[1160,1286,60]]){
    if(a>X+342||b<X)continue;
    for(let u=a;u<=b;u++){
     const y=round(h+12*sin(Math.PI*(u-a)/(b-a))),k=u-a;
     box(ctx,u,y,1,2,'#334053');
     if(k%10)continue;
     const j=k/10,c=bulbs[j%4];
     if(!fest){for(let m=0;m<6;m++)box(ctx,u-3+(m>>1),y+1+m,6-(m>>1)*2,1,c);continue;}
     box(ctx,u,y,1,4,ink);box(ctx,u-1,y+3,3,4,c);box(ctx,u,y+3,1,2,light);
     if(dark)oval(ctx,u,y+4,5,5,c+'27');
    }
   }
   if(fest){
    for(const o of nodes){
     if(!o.pic?.startsWith('fir'))continue;
     for(let i=0;i<3;i++){
      const w=round(o.w*(.11+i*.1)),v=round(o.y-o.h*(.72-.19*i));
      for(let k=-w,j=0;k<=w;k+=5,j++){
       const u=o.x+k,y=round(v+3*cos(k*2/w)),c=bulbs[(i*3+j)%4];
       box(ctx,u-1,y-1,3,3,c);box(ctx,u,y,1,1,'white');
       if(dark)oval(ctx,u,y,4,4,c+'32');
      }
     }
     sparkle(ctx,o.x,o.y-o.h+4,gold);
    }
    if(Y<50){
     // A tiny sleigh crosses the ridge once per minute.
     const u=round((t*18+210)%1080)-60+X,v=round(38+4*sin(t*.92));
     box(ctx,u,v,17,6,red);box(ctx,u+1,v+6,18,1,gold);box(ctx,u+16,v+4,4,2,gold);
     box(ctx,u+6,v-6,5,6,light);box(ctx,u+5,v-8,7,3,red);box(ctx,u+4,v-9,3,3,light);
     for(const a of [u+21,u+36]){
      line(ctx,a-6,v+3,a,v,ink);
      box(ctx,a,v-3,10,5,'#965339');box(ctx,a+8,v-7,4,6,'#8a483c');box(ctx,a+11,v-6,2,2,red);
      for(let j=0;j<2;j++){box(ctx,a+2+j*5,v,2,4+round(2*sin(t*7+j*3)),ink);box(ctx,a+7+j*3,v-10,1,4,ink);}
     }
    }
   }
  }
  ctx.restore();
  const rain=green&&['rain','storm','heavy'].includes(weatherKind);
  if(!reduceMotionUI&&(!green||rain))for(let i=0;i<(fest||rain||weatherKind!=='clear'?94:33);i++){
   const x=(i*197.6+sin(i+t*.9)*6-X*.3+684)%342,y=(i*77.5+t*(rain?87:10+i%11)+196-Y*.33)%196;
   box(ctx,x,y,i%7||rain?1:2,rain?5:1,rain?'#d6eeffb0':'#ffffffce');
  }
  for(const o of nodes){
   const m=mark(o.id);
   if(m&&o.y-Y>63)drawQuestMarker(ctx,o.x-X,o.y-Y-28,m,()=>visit(o.id));
  }
  if(hovered()?.name){const o=hovered();label(o.x-X,Math.max(24,o.y-Y-o.h-(mark(o.id)?34:17)),o.name,true);}
 }
 function interior(mode){
  const y=40,t=s.time;
  box(ctx,0,0,342,196,gradient(ctx,0,196,'#333857','#5c5067'));
  ctx.save();ctx.translate(0,y);ctx.drawImage(art[mode+'room'],0,0);
  const night=outdoorNightness(hour());
  if(night)for(const a of [26,111,201,282])for(const u of [a,a+18])for(const v of [24,39])box(ctx,u,v,16,13,'rgba(27,40,90,'+night*.7+')');
  for(const a of [20,61,138,234,301]){
   const glow=ctx.createRadialGradient(a,18,2,a,18,28);glow.addColorStop(0,'#ffd16a67');glow.addColorStop(1,'#ffc44a00');
   box(ctx,a-28,8,56,42,glow);
  }
  seasonHouse.cookFx(ctx,102,64);seasonHouse.meal(ctx,141,71);
  if(sim.mode==='act'&&sim.act==='sleep'){
   ctx.save();ctx.translate(299,79);ctx.rotate(-Math.PI/2);ctx.drawImage(dollCanvas({expr:'sleepy',look:1,bob:0,sway:0},'stand'),-10,-28);ctx.restore();
   box(ctx,286,75,25,19,'#c2464b');box(ctx,286,75,4,19,light);
   for(let j=0;j<4;j++)box(ctx,291+5*j,76,1,17,'#fe956b');
   seasonHouse.sleepFx(ctx,273,58);
  }else{
   drawHero(ctx,round(s.x),round(s.y)-y,s,null);
   if(seasonHouse.running('bath')){
    box(ctx,12,78,35,5,'#8bdeef');box(ctx,12,83,35,14,'#b8d9e6');
    for(let i=0;i<12;i++)oval(ctx,13+i*3,78+sin(i+t*3)*2,i%2+1,1,light);
   }
   if(seasonHouse.running('eat'))box(ctx,132,84,25,3,'#e4a260');
  }
  ctx.restore();
  if(hovered()?.name){const o=hovered();label(o.x,Math.max(20,o.y-o.h-17),o.name,true);}
  label(170,168,'红莓旅店  ·  点家具使用，点门外出');
 }
 const tabs=[[2,42,'地图'],[44,44,'背包'],[90,44,'委托']];
 function render(){
  const d=date();labels.length=0;targets.length=0;
  if(s.inside)interior(d.mode);else outside(d);
  for(const [x,w,text] of tabs)label(x+w/2,4,text);
  if(!s.inside)label(284,4,d.title,!!d.fest);
  hud.drawImage(canvas,0,0);
  for(const args of labels)paintLabel(...args);
 }
 return {output,setResolution,sites,objects,render,wide,high,lake,fence,hit:(x,y)=>sceneTargetAt(targets,x,y)?.o,setWeather:k=>weatherKind=k,
  tab:(x,y)=>y>=0&&y<=24?(x>=230&&!s.inside?3:tabs.findIndex(([a,w])=>x>=a&&x<a+w)):-1};
}
