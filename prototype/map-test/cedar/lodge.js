// One native workshop storey at the bottom of the scene. Never install this
// plan as the player's house. Only the painter and catalogue are shared.
function cedarLodge(s,art,drawHero){
 const {m,paint,catalog}=workshop.interiors;
 const plan={version:2,floors:1,stairs:[],walls:[{floor:0,x:60}],items:[],paper:[[
  'tile|tile','tile|tile','warm|yule_hearts','warm|yule_hearts','pine|yule_pine',
  'wine|yule_flake','wine|yule_flake','wine|yule_flake']]};
 const offset=196-m.height(plan),floor=offset+m.feet(plan,0),room=[];
 function put(kind,x,lift=1,key,name,color=''){
  const a=catalog[kind],item={kind,id:key||'inn'+plan.items.length,x,lift,floor:0,color};
  plan.items.push(item);
  if(key)room.push({id:key,name,x:m.center(item),y:offset+m.top(plan,item)+a.h,w:a.w,h:a.h});
 }
 put('bathtub',12,1,'bath','泡澡');put('toilet',45,1,'toilet','如厕');put('towel',46,23);
 put('fridge',65,1,'fridge','找点吃的');put('stove',82,1,'stove','做饭','clay');
 put('yule_lights',88,33);put('yule_table',139,1,'table','吃饭');
 put('yule_star',145,28);put('yule_door',171,1,'door','出门');
 put('yule_sofa',206,1,'sofa','坐下看书');put('win_living',210,18);
 put('yule_fir',249,1,'fir','看看树上的彩灯');put('yule_bed',284,1,'bed','睡觉');
 put('yule_rug',205,-3);put('yule_print',292,24);put('yule_stocking',266,28);
 put('yule_boxes',255,-3);
 // Presents lie in front of the tree like a low coffee table.
 room.push({id:'phone',name:'打给前台',x:199,y:166,w:10,h:13});
 const door=room.find(o=>o.id==='door').x;
 const windowItem=plan.items.find(i=>i.kind==='win_living');
 const windowSky=paint.canvas(342,m.height(plan));
 function draw(g,d,kind,snowfall,hover,label,nightImage){
  const t=reduceMotionUI?0:s.time,night=outdoorNightness(hour());
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
  g.drawImage(art[d.mode==='bloom'?'summerGround':'winterGround'],770,0,342,196,0,0,342,196);
  for(let i=0;i<7;i++){
   const tree=art[d.mode+'fir'+(i%3)],y=127-i%3*8;
   g.drawImage(tree,i*58-13,y-tree.height);
  }
  if(night)r(0,0,342,196,'rgba(28,32,72,'+night*.68+')');
  for(let i=0;i<5;i++){
   const age=(t*.28+i/5)%1;
   g.globalAlpha=(1-age)*.67;
   r(222+age*15+Math.sin(t+age*7)*4,72-42*age,5+i,4,'#fff9ea');
  }
  g.globalAlpha=1;
  const roof=art[d.mode+'roof'];
  g.drawImage(roof,0,offset-64);
  if(night){g.save();g.globalAlpha=night;g.drawImage(nightImage(roof),0,offset-64);g.restore();}
  snowfall(g,kind,t);
  const pane=windowSky.getContext('2d');
  pane.drawImage(g.canvas,0,32,342,62,0,0,342,62);
  g.save();g.translate(0,offset);
  const open=s.walk&&Math.abs(s.x-62)<14;
  paint.shell(g,plan,open?plan.walls:[]);
  for(const item of m.ordered(plan)){
   paint.furniture(g,plan,item);paint.twinkle(g,plan,item,t);
   if(item===windowItem)paint.windowView(g,plan,item,windowSky,0);
  }
  // Wall telephone, including cord and dial.
  r(195,20,8,11,'#503744');r(196,21,6,9,'#d56a55');r(197,24,4,4,'#ffe2a5');
  r(198,25,2,2,'#6b454b');r(194,19,10,3,'#483748');r(194,22,2,2,'#67484b');r(193,23,1,9,'#553747');
  r(194,32,5,1,'#553747');r(195,20,8,1,'#a57260');
  if(night)r(6,4,330,53,'rgba(43,31,68,'+night*.26+')');
  for(const x of [105,153,263,305]){
   const glow=g.createRadialGradient(x,15,1,x,15,26);
   glow.addColorStop(0,'#ffcf7260');glow.addColorStop(1,'#ffc56c00');
   r(x-24,5,48,45,glow);
  }
  seasonHouse.cookFx(g,110,12);seasonHouse.meal(g,149,23);
  if(seasonHouse.running('sleep')){
   g.save();g.translate(313,40);g.rotate(-Math.PI/2);g.drawImage(dollCanvas({expr:'sleepy',look:1,bob:0,sway:0},'stand'),-10,-28);g.restore();
   const breath=Math.round(Math.sin(t*2)*.55);
   g.drawImage(paint.images.yule_bed,12,8,30,9,296,35+breath,30,14-breath);
   seasonHouse.sleepFx(g,283,22);
  }else{
   drawHero(g,Math.round(s.x),Math.round(s.y)-offset,s,null);
   if(seasonHouse.running('bath')){
    r(13,40,28,3,'#91ceeb');g.drawImage(paint.images.bathtub,0,22,30,10,12,42,30,10);
    for(let i=0;i<12;i++)r(13+i*2.3,40+Math.sin(i+t*3),2,2,'#f8fcff');
   }
   if(seasonHouse.running('eat')){
    g.drawImage(paint.images.yule_table,139,37);seasonHouse.meal(g,149,23);
   }
  }
  g.restore();
  if(hover?.name)label(hover.x,Math.max(20,hover.y-hover.h-17),cedarSpot(hover),true);
 }
 return {plan,room,floor,door,draw};
}
