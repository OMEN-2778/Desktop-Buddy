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
 add('fish','湖边小屋 · 垂钓',749,281,'house6',67,67,35);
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
 for(const [x,y] of [[329,183],[436,163],[533,151],[703,159],[859,176],[476,248],[633,263],[813,243],[986,265],[1062,299],[131,321],[388,351]])
  add('lamp'+n++,'',x,y,'lamp',12,34,4);
 for(const [x,y] of [[122,200],[220,290],[50,315],[302,204],[378,282],[489,318],[593,280],[666,305],[923,186],[1010,248],[1094,238],[1219,213],[1226,342],[153,326],[844,352],[72,164],[228,156],[954,345]])
  add('wild'+n++,'野外采集',x,y,'wild',24,17);
 const sites=Object.fromEntries(objects.map(o=>[o.id,o]));
 const fences=[[11,265,76],[146,278,80],[382,202,62],[490,270,68],[692,341,72],[835,211,65],[995,166,86],[1024,270,42],[1225,284,47]];
 const fence=(x,y)=>fences.some(([l,t,w])=>Math.abs(y-t)<=4&&x>=l-5&&x<=l+w+5);
 function lake(x,y){
  const a=(x-887)/98,b=(y-291)/42,q=Math.atan2(b,a);
  return Math.hypot(a,b)<1+.04*sin(q*6)+.018*cos(q*15)+.018*sin(x*.3)-.18*Math.exp(-(((x-953)/31)**2+((y-262)/18)**2));
 }
 function sky(mode){
  const g=ground.getContext('2d'),green=mode==='bloom',fest=mode==='noel';
  g.drawImage(art[green?'summerGround':'winterGround'],0,0);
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
 function prop(o,mode,dark){
  const {x,y,pic,w,h,id}=o,fest=mode==='noel',green=mode==='bloom',t=s.time;
  if(pic==='lake')return;
  if(pic==='npc'){person(people.findIndex(a=>a.name===o.name),x,y,x<s.x?1:-1,false,null,fest,o);return;}
  const img=art[mode+pic];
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
 function outside(d){
  const t=s.time,mode=d.mode,fest=mode==='noel',green=mode==='bloom',X=s.camX,Y=s.camY;
  if(cacheKey!==mode)sky(mode);
  ctx.drawImage(ground,X,Y,342,196,0,0,342,196);
  ctx.save();ctx.translate(-X,-Y);
  const dark=outdoorNightness(hour());
  if(dark){
   box(ctx,X,Y,342,196,'rgba(23,34,87,'+dark*.54+')');
   box(ctx,X,0,342,104,gradient(ctx,0,104,'rgba(12,26,77,'+dark*.78+')','#535ba100'));
   if(!green&&Y<58){
    for(let i=X;i<X+342;i+=2){
     const y=round(27+sin(i*.023+t*.34)*8+cos(i*.045+t*.45)*5);
     const h=round(16+9*sin(i*.08+t*.32)+3*cos(i*.45));
     const ribbon=gradient(ctx,y-h,h+5,'#43f5e600','rgba(97,230,222,'+(.18+.18*sin(i*.037+t*.24))*dark+')');
     box(ctx,i,y-h,2,h+5,ribbon);
    }
    for(let i=0;i<112;i++){
     const x=(i*367+(i%13)*37)%1284,y=1+((i*2781+41)%317)%31;
     if(i%17===0)sparkle(ctx,x,y,light);else box(ctx,x,y,1,1,'#fff8ddbd');
    }
   }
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
  for(let i=0;i<9;i++){
   const skiing=i<2,skating=i===2,travel=sin(t*.24+i*7);
   if(skiing&&((t+i*9)%19)>13||skating&&(green||t%26>19))continue;
   const k=(t+i*9)%19;
   const x=round(skiing?1136+sin((k*21+16)*.043)*16+sin(k*1.8)*21:skating?887+70*sin(t*.85):[305,463,572,715,833,1037][i-3]+travel*46);
   let y=round(skiing?113+k*21:skating?290+24*sin(t*1.7):182+7*sin(i*2));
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
   if(o.pic!=='npc'&&o.pic!=='gate'&&o.r&&o.y>s.y&&o.y-s.y<o.h-5&&Math.abs(s.x-o.x)<o.w*.5+7)ctx.globalAlpha=.39;
   prop(o,mode,dark);ctx.restore();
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
    // Light strings span the market. Snow remains blue in shade, the bulbs stay bright.
  const bulbs=['#ff7066','#ffe283','#85efce','#ffc4a8'];
  if(fest||d.event){
   for(const [a,b,h] of [[-10,134,70],[135,287,69],[304,412,29],[412,541,24],[602,696,29],[696,840,26],[856,1015,80],[1025,1160,68],[1160,1286,60]]){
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

 }
 function render(){
  const d=date();labels.length=0;targets.length=0;
  if(s.inside)interior(d.mode);else outside(d);
  hud.drawImage(canvas,0,0);
  for(const args of labels)paintLabel(...args);
 }
 return {output,setResolution,sites,objects,render,wide,high,lake,fence,hit:(x,y)=>sceneTargetAt(targets,x,y)?.o,setWeather:k=>weatherKind=k,overview(g,mode){
   if(cacheKey!==mode)sky(mode);
   g.drawImage(ground,0,0,g.canvas.width,g.canvas.height);
  }};
}
