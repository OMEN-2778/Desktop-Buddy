// Short, real-time rounds. A game only owns its sheet while its canvas is attached.
// Closing, changing maps or starting another round cancels the input and animation loop.
function cedarRound(kind,{coast,best,panel,button,art,mode,sfx,finish}){
 const [title,tip,icon,play]={
  ski:['北坡旗门赛','点雪道或按 ↑ ↓ 换道，滑过两面红旗。',20,'开始滑雪'],
  ice:['月牙湖的星星','拖动小人或按方向键，捡起冰上的星星。',21,'开始滑冰'],
  fish:[coast?'老栈桥上的鱼竿':'湖边小屋的鱼竿','浮漂滑到绿格时，点画面或按空格收线。',12,'开始钓鱼'],
  gift:['邮车开走以前','记住亮起的顺序，再依次点礼盒或按 1 2 3。',30,'开始打包']
 }[kind];
 const body=panel(title,tip),cn=document.createElement('canvas'),g=cn.getContext('2d');
 const header=socialSheet.querySelector('h3');
 header.prepend(FarmUI.icon('cedar_'+icon));
 body.classList.add('cedar-round');
 socialSheet.classList.add('cedar-play','cedar-'+kind);
 function block(name,parent=body,tag='div'){
  const o=document.createElement(tag);o.className='cedar-'+name;parent.append(o);return o;
 }
 const stage=block('stage'),foot=block('foot'),scoreboard=block('score',foot);
 cn.width=280;cn.height=124;g.imageSmoothingEnabled=false;cn.className='cedar-game';
 cn.setAttribute('aria-label',title+'，'+tip);stage.append(cn);
 const note=block('note',scoreboard,'strong'),meter=block('meter',scoreboard);
 const fill=block('fill',meter);
 let started=false;
 const start=button(foot,play,()=>{
  started=true;start.remove();body.firstChild.hidden=true;
  last=performance.now();sfx(kind==='fish'?'reel':'gate');
 });
 // The same action area is used in the smallest widget and at full size.
 // Size the real canvas bounds, so letterboxing cannot affect pointer aim.
 const resize=()=>{
  const scale=Math.min((stage.clientWidth-8)/280,(stage.clientHeight-8)/124);
  cn.style.width=Math.max(56,scale*280)+'px';
 };
 resize();
 const observer=new ResizeObserver(resize);observer.observe(stage);
 const ink='#423c54',light='#fffae8',red='#cd494e',gold='#ffb347',mint='#559b83';
 const round=Math.round,rnd=n=>Math.floor(Math.random()*n),lane=i=>62+78*i;
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h));};
 const star=(x,y)=>{r(x-3,y-3,7,7,'#f58b38');r(x-6,y-1,13,3,gold);r(x-1,y-6,3,13,gold);r(x-1,y-1,3,3,light);};
 function hero(x,y,dir){
  const pose=Math.floor(t*7)%2;
  g.drawImage(dollCanvas({expr:'happy',look:dir,bob:pose,sway:0},'stand'),round(x)-10,round(y)-28);
  if(kind==='ski'){
   for(const j of [-1,1]){
    r(x-14,y+j,30,2,ink);r(x-12,y+j,27,1,red);r(x+15,y+j-1,3,2,ink);
    for(let i=0;i<16;i++)r(x-i-5,y-11+i*.6+j,1,2,ink);
    for(let i=0;i<8;i++){
     const age=(t*2.8+i/8)%1;r(x-12-age*23,y-15*age*(1-age)+j*i*.42,2,2,light);
    }
   }
  }else{r(x-11,y,22,2,ink);r(x-10,y+2,20,1,red);}
 }
 let t=0,last=performance.now(),done=false,score=0,flash=0,text='',until=0;
 let x=140,y=95,tx=x,ty=y,vx=0,vy=0,track=1,turn=0;
 const trail=[],keys=new Set(),gates=[],pattern=[],swatches=[red,mint,'#5565ad'];
 let previous=1;
 for(let i=0;i<12;i++){
  previous=(previous+1+rnd(2))%3;
  gates.push({id:previous,when:1.9+i*1.25-i*i*.021,passed:false});
 }
 let sx=53,sy=49,zone=60+rnd(160),progress=0,showAt=.55;
 function report(msg,audio){text=msg;until=t+.52;sfx(audio);}
 function end(){if(done)return;done=true;cleanup();finish(kind,score,cn);}
 const bob=()=>140+111*Math.sin((t+.2)*(2.45+.31*turn));
 const showing=()=>t<showAt+pattern.length*.79;
 const skiHill=u=>round(.052*(u-59)+3*Math.sin((u+t*104)*.026));
 function input(a,b){
  if(!started||done||!alive())return;
  if(kind==='ski'){
   const next=Math.min(2,Math.max(0,round((b-49-skiHill(a))/26)));
   if(next!==track){track=next;sfx('glide');}
  }
  if(kind==='ice'){tx=a;ty=b;}
  if(kind==='fish'&&t>=flash&&turn<3){
   sfx('reel');
   if(Math.abs(round(bob())-zone)<=26){score++;report('钓到了！','catch');}else report('溜了…','miss');
   turn++;zone=55+rnd(170);flash=t+.58;
  }
  if(kind==='gift'&&!showing()&&turn<3){
   const id=round((a-62)/78);
   if(id<0||id>2)return;
   flash=t+.18;track=id;
   if(id===pattern[progress]){
    sfx('gate');progress++;if(progress<pattern.length)return;
    score++;report('包好啦！','gift');
   }else report('记串了！','miss');
   progress=0;turn++;showAt=t+1.05;pattern.push(rnd(3));
  }
 }
 cn.onpointerdown=e=>{e.preventDefault();if(e.isTrusted)cn.setPointerCapture(e.pointerId);aim(e);};
 cn.onpointermove=e=>{if((kind==='ice'||kind==='ski')&&cn.hasPointerCapture(e.pointerId))aim(e);};
 function aim(e){const b=cn.getBoundingClientRect();input((e.clientX-b.left)*280/b.width,(e.clientY-b.top)*124/b.height);}
 function keyboard(e){
  if(!alive()||!started||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','1','2','3'].includes(e.key))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.type==='keyup'){keys.delete(e.key);return;}
  keys.add(e.key);if(e.repeat)return;
  if(kind==='ski'){
   const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
   const index=delta?track+delta:Number(e.key)-1;
   if(delta||index>=0)input(59,49+index*26+skiHill(59));
  }
  if(kind==='fish'&&e.key===' ')input(0,0);
  if(kind==='gift'&&Number(e.key)>0)input(lane(Number(e.key)-1),0);
 }
 const alive=()=>cn.isConnected&&!socialSheet.hidden&&!socialSheet.inert&&sim.place==='winter_test';
 const cleanup=()=>{observer.disconnect();for(const key of ['keydown','keyup'])window.removeEventListener(key,keyboard,true);};
 for(const key of ['keydown','keyup'])window.addEventListener(key,keyboard,true);
 if(kind==='gift')for(let i=0;i<3;i++)pattern.push(rnd(3));
 // Build the static stage once. The fish, float, snowfall and packages move
 // separately, without redrawing distant trees and buildings on each tick.
 function theatre(){
  const bg=document.createElement('canvas');bg.width=280;bg.height=124;
  const q=bg.getContext('2d');q.imageSmoothingEnabled=false;
  const color=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(round(x),round(y),w,h);};
  const tile=(pic,x,y,k=1)=>{
   const a=art[pic];q.drawImage(a,round(x-a.width*k/2),round(y-a.height*k),round(a.width*k),round(a.height*k));
  };
  const warm=mode==='bloom',fair=kind==='gift',lake=kind==='ice';
  if(fair){
   color(0,0,280,124,'#273458');
   for(let i=0;i<87;i++)color(i*73%280,i*53%74,1,1,'#e1e8ed');
   for(let i=0;i<16;i++)tile('noelfir'+(i%4),i*19,76,.4+(i%5)*.066);
   for(let j=0;j<4;j++)tile('noelhouse'+[3,1,2,4][j],28+j*74,73,.73);
   color(0,0,280,76,'#372f6475');
   for(let i=0;i<280;i++){
    const v=round(72+3*Math.sin(i*.052));
    color(i,v,1,56,'#adcae0');color(i,v+1,1,7,'#f3fbff');
    color(i,round(91+4*Math.cos(i*.035)),1,43,'#f0f5f8');
    const a=round(5+Math.abs(Math.sin(i*Math.PI/70))*11);
    color(i,a,1,2,ink);
    if(i%10===5){
     const c=['#ffc465','#f27b6e','#77e1c3'][((i-5)/10)%3];
     color(i-3,a+1,7,8,'#ffe48b32');color(i-2,a,5,7,ink);
     color(i-1,a+2,3,4,c);color(i-1,a+2,1,2,light);
    }
   }
   for(const u of [1,279])tile('noelfir3',u,96,1.12);
   for(let i=0;i<3;i++){
    const u=lane(i);color(u-26,99,52,5,'#bacde3');color(u-18,104,36,2,'#cfdfec');
    color(u-6,108,13,12,ink);color(u-5,109,11,10,'#fff0cd');
    const digit=['010110010010111','111001111100111','111001111001111'][i];
    for(let j=0;j<15;j++)if(digit[j]==='1')color(u-3+(j%3)*2,110+Math.floor(j/3)*1.6,2,2,ink);
   }
  }else if(lake){
   q.drawImage(art.winterGround,284,12,560,66,0,0,280,33);
   for(let i=0;i<17;i++)tile(mode+'fir'+(i%3),i*18,22,.2+.08*(i%4));
   for(let u=0;u<280;u++){
    const a=round(14+4*Math.cos(u*.036)+Math.sin(u*.31));
    color(u,a,1,12,'#b5cbde');color(u,a,1,4,'#fffafd');
    color(u,a+8,1,104,'#79a8c8');
    for(let j=0;j<4;j++)color(u,a+10+6*j+round(5*Math.sin(u*.03+j)),1,106,['#8ab9d6','#a2cde3','#b3dced','#c1e4f1'][j]);
   }
   for(let j=0;j<66;j++){
    const u=(j*97)%290-10,v=31+j*47%94;
    for(let i=0;i<5;i++)color(u+i*2,v-i,4+j%19,1,j%3?'#f4fbff4a':'#81b3d03a');
   }
   // Beneath the scratches, a few frozen air bubbles and skate loops.
   for(let i=0;i<29;i++){
    const u=i*91%273,v=33+i*13%89;
    color(u,v,2,1,'#ffffff85');color(u+3,v+2,1,1,'#5687b954');
   }
   for(let i=0;i<140;i++){
    const a=i*Math.PI/70;
    color(148+79*Math.cos(a),77+28*Math.sin(a),2,1,'#f8fcff8a');
    color(148+81*Math.cos(a),77+30*Math.sin(a),2,1,'#6494ae36');
   }
   for(let j=0;j<12;j++)for(const u of [-7,267]){
    const x=u+round(Math.sin(j)*4);
    color(x,11*j,20,14,'#7093b1');color(x,11*j,20,10,'#d9ebfa');color(x+2,11*j,16,6,'#fffaf0');
   }
   for(const u of [10,272])tile(mode+'fir3',u,37,.45);
  }else{
   q.drawImage(art[warm?'summerGround':'winterGround'],coast?0:1070,0,552,131,0,0,280,57);
   for(let i=0;i<22;i++)if(!coast||i>13)tile(mode+'fir'+(i%4),i*14,53,.32+i%5*.058);
   tile(mode+(coast?'beacon':'house6'),224,54,coast?.5:.63);
   for(let u=0;u<280;u++){
    const v=round(53+Math.sin(u*.042)*2);
    color(u,v,1,6,warm?'#c3d77f':'#edf6fa');
    color(u,v+4,1,70,coast?'#5596ac':'#7ab6cb');
    color(u,68+2*Math.sin(u*.064),1,70,coast?'#437b9d':'#548dad');
    color(u,82+Math.cos(u*.033)*4,1,70,'#315579');
   }
   for(let j=0;j<110;j++)color((j*97)%280,58+j*57%68,j%10+2,1,j%2?'#daf4ff43':'#14395939');
   if(coast)tile('boat',190,74,.65);
   for(let i=0;i<3;i++){
    color(i*31+4,75,6,15,ink);color(i*31+5,75,3,14,'#ac6753');
    color(i*31-1,91,16,1,'#95bdce');
   }
   color(0,71,76,8,'#593c4c');color(0,73,74,4,'#a9624b');
   for(let j=0;j<8;j++){color(j*9,69,8,5,'#cb8256');color(j*9,69,8,1,'#ffe5a4');}
   tile(mode+'fir0',3,71,.88);
  }
  return bg;
 }
 const background=kind==='ski'?null:theatre();
 function snow(t,count){
  for(let i=0;i<count;i++){
   const a=(i*53+Math.sin(t+i)*3)%282,b=(i*19+t*(8+i%7))%123;
   r(a,b,i%4?1:2,1,'#fafaffbb');
  }
 }
 function oval(x,y,w,h,c){
  for(let i=-h;i<=h;i++){const a=round(w*Math.sqrt(1-i*i/(h*h)));r(x-a,y+i,a*2+1,1,c);}
 }
 function draw(ms){
  if(!alive()||done){cleanup();return;}
  const dt=started&&!document.hidden?Math.min(.05,(ms-last)/1000):0;last=ms;t+=dt;
  r(0,0,280,124,'#d6eaff');
  let caption;
  if(kind==='ski'){
   // Camera travels east. All three lanes use the same elevation function for
   // drawing, hit testing and the flag crossing at the skier's feet.
   const scroll=t*104,px=59;
   const hill=skiHill;
   const altitude=(i,u)=>49+i*26+hill(u);
   const backdrop=art.winterGround;
   if(backdrop)g.drawImage(backdrop,Math.floor(scroll*.22),0,560,94,0,0,280,47);
   else{
    for(let j=0;j<2;j++)for(let a=0;a<280;a++){
     const z=a+scroll*(.1+.18*j),p=Math.abs(z%81-40);
     const top=round(4+13*j+p*.6+Math.sin(z*.5)*1.2+Math.sin(z*.085)*4);
     r(a,top,1,46-top,j?'#7492b0':'#b2c8e0');r(a,top,1,Math.max(0,10-p*.44),'#fff7ec');
    }
   }
   for(let i=0;i<13;i++){
    const tree=art[(mode==='bloom'?'snow':mode)+'fir'+(i%3)];
    const a=(i*31+403-scroll*.52%403)%403-50,b=round(tree.height*.52);
    g.drawImage(tree,round(a),44-b,round(tree.width*.52),b);
   }
   for(let a=0;a<280;a++){
    const h=hill(a);
    r(a,34+h,1,95,'#bdd5e8');
    for(let i=0;i<3;i++){
     const c=altitude(i,a);
     r(a,c-13,1,25,i===track?'#f9fdff':'#e2effa');
     for(const offset of [-4,-2,3,5])if((Math.floor(scroll)+a+i*27)%43<31)r(a,c+offset,1,1,i===track?'#dceafb':'#cedff1');
     r(a,c-13,1,1,'#ffffff');
    }
   }
   for(let j=0;j<9;j++){
    const u=round((j*42+378-scroll%378)%378)-33,v=32+hill(u);
    r(u,v-8,2,10,ink);r(u,v-8,1,4,red);r(u-1,v-9,4,2,light);
    for(let k=0;k<42;k++)r(u+k,28+hill(u+k)+Math.sin(k*Math.PI/42)*2,1,1,'#af6b65');
   }
   if(!started)y=altitude(1,px);
   y+=(altitude(track,px)-y)*(1-Math.exp(-dt*15));
   for(const o of gates){
    const u=round(px+(o.when-t)*104),v=altitude(o.id,u);
    if(!o.passed&&t>=o.when){
     o.passed=true;turn++;o.hit=Math.abs(y-altitude(o.id,px))<12;
     if(o.hit){score++;report('过门！','gate');}else report('漏了一道','miss');
    }
    if(u<-20||u>295)continue;
    const color=o.passed?(o.hit?mint:'#95879c'):red;
    r(u-1,v-11,3,23,'#749dba');r(u,v-11,1,23,light);
    for(const i of [-11,11]){
     r(u-1,v+i-14,3,15,ink);r(u,v+i-14,1,14,light);
     r(u+1,v+i-14,11,7,color);r(u+1,v+i-12,8,1,light);r(u+1,v+i-8,10,1,ink);
    }
    if(!o.passed)star(u-9,v-2);
   }
   oval(px,y+2,17,2,'#6a9db844');hero(px,y,1);snow(t,32);
   caption='通过 '+score+' / 12';if(turn===12&&t>until)return end();
  }else if(kind==='ice'){
   g.drawImage(background,0,0);
   if(keys.size){tx=x+60*(keys.has('ArrowRight')-keys.has('ArrowLeft'));ty=y+60*(keys.has('ArrowDown')-keys.has('ArrowUp'));}
   const f=Math.max(1,Math.hypot(tx-x,ty-y)/43);
   vx+=(3.4*(tx-x)/f-vx)*(1-Math.exp(-dt*7));vy+=(3.4*(ty-y)/f-vy)*(1-Math.exp(-dt*7));
   x=Math.max(21,Math.min(259,x+vx*dt));y=Math.max(26,Math.min(117,y+vy*dt));
   trail.push([x,y]);if(trail.length>30)trail.shift();
   for(const [a,b] of trail){r(a-3,b,2,2,'white');r(a+3,b,2,2,'white');}
   if(Math.hypot(x-sx,y-sy)<17){score++;sx=x<140?157+rnd(91):27+rnd(96);sy=32+rnd(73);sfx('gate');}
   oval(x,y+2,10,2,"#5886b74f");oval(sx,sy+7,6,1,"#5185b956");snow(t,30);star(sx,sy+Math.sin(t*7)*2);hero(x,y,vx<0?-1:1);
   caption='星星 '+score+'    剩余 '+Math.ceil(18-t)+' 秒';if(t>=18)return end();
  }else if(kind==='fish'){
   g.drawImage(background,0,0);
   for(let j=0;j<16;j++)r((j*81+t*9)%290-10,58+j*19%31,4+Math.sin(t*3+j)*3,1,'#b6e3e9');
   g.drawImage(dollCanvas({expr:'happy',look:1,bob:Math.floor(t*2)%2,sway:0},'stand'),40,41);
   for(let j=0;j<29;j++)r(56+j,57-j*.64,2,2,ink);
   for(let j=0;j<36;j++)r(85+j*.54,40+j,1,2,'#fff8e9');
   r(102,71,5,8,ink);r(103,70,3,7,red);r(103,74,3,3,light);
   for(let j=0;j<2;j++)r(104-8-j*4,79+j*2,16+j*8,1,'#aeebbfd9');
   if(turn<3)g.drawImage(art['cedar_'+(12+turn)],round(118+Math.cos(t*1.2)*5),round(66+Math.sin(t*3)*2),23,23);
   // Keep the visible marker and reel timing locked to the same centre.
   r(13,95,254,20,ink);r(15,97,250,16,'#f7dfb8');r(17,99,246,12,'#c6a88d');
   for(let a=20;a<265;a+=10)r(a,99,1,a%50?3:6,'#fff0d5');
   r(zone-26,97,53,16,'#31685e');r(zone-25,98,51,14,'#66bc90');r(zone-25,98,51,2,'#bbf4b2');
   for(let i=-2;i<=2;i++)r(zone+i,103+Math.abs(i),1,3,light);
   const u=round(bob());
   r(u-1,88,3,33,ink);r(u-4,93,9,22,ink);r(u-3,94,7,20,light);r(u-3,95,7,9,red);r(u-2,96,2,5,'#ffbd96');
   caption='收线 '+turn+' / 3　钓到 '+score+' 条';if(turn===3&&t>=flash)return end();
  }else{
   g.drawImage(background,0,0);snow(t,66);
   const beat=(t-showAt)/.79,id=flash>t?track:beat>=0&&beat%1<.71?pattern[Math.floor(beat)]:-1;
   for(let j=0;j<3;j++){
    const u=lane(j),v=id===j?51:62;
    if(j===id){
     oval(u,v+18,35,30,'#ffdd7655');r(u-24,v-4,48,44,gold);
     for(const side of [-1,1])star(u+side*24,v-2);
    }
    r(u-21,v,42,38,ink);r(u-19,v+2,38,34,swatches[j]);
    r(u-19,v+10,38,4,'#35283b52');r(u-19,v+33,38,3,'#35283b36');
    r(u-16,v+2,3,31,'#fff2dc48');r(u-2,v,5,36,gold);
    for(const k of [-1,1]){
     r(u+9*k-6,v-5,12,8,ink);r(u+9*k-4,v-4,8,5,gold);r(u+9*k-2,v-3,4,2,light);
    }
    r(u-22,v+2,44,8,ink);r(u-21,v+3,42,6,swatches[j]);r(u-21,v+6,42,3,gold);
    for(const side of [-1,1])for(let z=0;z<8;z++){
     r(u+side*(3+z),v+8+z,2,3,'#ffe3a3');
     r(u+side*11+(z%4)*2-4,v+18+Math.floor(z/4)*6,2,1,'#fffed961');
    }
    r(u-4,v-1,9,7,ink);r(u-3,v,7,5,gold);r(u-2,v,4,2,light);
    r(u+6,v+18,9,10,ink);r(u+6,v+18,8,9,light);
    for(let k=0;k<=j;k++)r(u+9,v+20+k*2,3,1,swatches[j]);
    if(j===id)r(u-1,v-4,3,2,gold);
   }
   caption='第 '+Math.min(3,turn+1)+' 轮    '+(t<showAt?'准备':showing()?'记住顺序':'轮到你了 '+progress+' / '+pattern.length);
   if(turn===3&&t>until)return end();
  }
  const label=!started&&best?'最好成绩　'+best:caption+(t<until?'　'+text:'');
  if(note.textContent!==label)note.textContent=label;
  const ratio=kind==='ice'?1-t/18:turn/(kind==='ski'?12:3);
  fill.style.width=Math.max(0,Math.min(100,ratio*100))+'%';
  requestAnimationFrame(draw);
 }
 requestAnimationFrame(draw);
}
