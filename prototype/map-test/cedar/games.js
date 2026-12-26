// Short, real-time rounds. A game only owns its sheet while its canvas is attached.
// Closing, changing maps or starting another round cancels the input and animation loop.
function cedarRound(kind,{best,panel,button,art,mode,sfx,finish}){
 const spec={
  ski:['北坡 · 旗门赛','向右滑行，点雪道或按 ↑ ↓ 换道，穿过旗门。'],
  ice:['月牙湖 · 追星','按住拖动或点冰面滑行，收集金星。也可用方向键。'],
  fish:['月牙湖 · 垂钓','浮漂进入绿色区时点收线！三次机会。'],
  gift:['圣诞市集 · 包礼物','记住礼盒亮起的顺序，轮到你时依次点选。']
 }[kind];
 const body=panel(...spec),cn=document.createElement('canvas'),g=cn.getContext('2d');
 cn.width=280;cn.height=124;g.imageSmoothingEnabled=false;cn.className='cedar-game';body.append(cn);
 const note=document.createElement('strong');body.append(note);
 let started=false;
 const start=button(body,'开始',()=>{started=true;start.remove();body.firstChild.hidden=true;resize();sfx(kind==='fish'?'reel':'gate');});
 body.classList.add('cedar-round');
 // Reserve the controls' height even at the smallest widget scale.
 const resize=()=>{
  cn.style.width=Math.min(body.clientWidth-8,Math.max(56,body.clientHeight-body.firstChild.offsetHeight-(started?40:78))*280/124)+'px';
 };
 resize();
 const observer=new ResizeObserver(resize);observer.observe(body);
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
 function end(){if(done)return;done=true;cleanup();finish(kind,score);}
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
   if(Math.abs(bob()-zone)<27){score++;report('钓到了！','catch');}else report('溜了…','miss');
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
   hero(px,y,1);
   caption='通过 '+score+' / 12';if(turn===12&&t>until)return end();
  }else if(kind==='ice'){
   for(let i=0;i<25;i++){
    const u=i*73%274,v=i*37%124;
    r(u,v,19,1,'#b1d6eb');
    if(i%2)for(let j=0;j<6;j++)r(u+j*2,v-j-2,12,1,'#edf9ff');
   }
   for(let i=0;i<2;i++)for(let j=0;j<10;j++){
    const u=i*260-5,v=j*14;
    r(u,v,28,14,'#9cbfdb');r(u,v-2,26,13,'#c1dced');r(u+2,v-1,22,8,'#fffdf7');
   }

   if(keys.size){tx=x+60*(keys.has('ArrowRight')-keys.has('ArrowLeft'));ty=y+60*(keys.has('ArrowDown')-keys.has('ArrowUp'));}
   const f=Math.max(1,Math.hypot(tx-x,ty-y)/43);
   vx+=(3.4*(tx-x)/f-vx)*(1-Math.exp(-dt*7));vy+=(3.4*(ty-y)/f-vy)*(1-Math.exp(-dt*7));
   x=Math.max(21,Math.min(259,x+vx*dt));y=Math.max(26,Math.min(117,y+vy*dt));
   trail.push([x,y]);if(trail.length>30)trail.shift();
   for(const [a,b] of trail){r(a-3,b,2,2,'white');r(a+3,b,2,2,'white');}
   if(Math.hypot(x-sx,y-sy)<17){score++;sx=x<140?157+rnd(91):27+rnd(96);sy=32+rnd(73);sfx('gate');}
   star(sx,sy+Math.sin(t*7)*2);hero(x,y,vx<0?-1:1);
   caption='星星 '+score+'    剩余 '+Math.ceil(18-t)+' 秒';if(t>=18)return end();
  }else if(kind==='fish'){
   // Same lakeside skyline and catches as the town and tablet.
   if(art.winterGround)g.drawImage(art[mode==='bloom'?'summerGround':'winterGround'],690,0,400,112,0,0,280,34);
   r(0,34,280,90,'#679ec3');r(0,60,280,64,'#427098');
   for(let i=0;i<16;i++)r((i*81+t*9)%300-25,40+i*29%82,18,2,'#90c7db');
   for(const u of [3,244])g.drawImage(art[mode+'fir0'],u,-12);
   r(14,41,252,22,ink);r(16,43,248,18,'#f5e5bc');r(zone-26,43,52,18,mint);
   r(bob()-3,32,7,34,ink);r(bob()-2,33,5,31,light);r(bob()-2,33,5,12,red);
   if(turn<3){r(bob(),67,1,22,light);g.drawImage(art['cedar_'+(12+turn)],round(bob())-16,74,32,32);}
   g.fillStyle=light;g.font='bold 12px sans-serif';g.fillText('点这里收线',108,116);
   caption='收线 '+turn+' / 3    钓到 '+score+' 尾';if(turn===3&&t>=flash)return end();
  }else{
   r(0,0,280,124,'#323451');r(0,95,280,29,'#eaf3f9');
   for(const u of [-31,243])g.drawImage(art.noelfir3,u,7);
   const beat=(t-showAt)/.79,id=flash>t?track:beat>=0&&beat%1<.71?pattern[Math.floor(beat)]:-1;
   for(let j=0;j<3;j++){
    const u=lane(j),v=id===j?51:62;
    if(j===id){r(u-24,v-4,48,44,gold);star(u,v-19);}
    r(u-21,v,42,38,ink);r(u-19,v+2,38,34,swatches[j]);
    r(u-19,v+10,38,4,'#35283b52');r(u-19,v+33,38,3,'#35283b36');
    r(u-16,v+2,3,31,'#fff2dc48');r(u-2,v,5,36,gold);
    for(const k of [-1,1]){
     r(u+9*k-6,v-5,12,8,ink);r(u+9*k-4,v-4,8,5,gold);r(u+9*k-2,v-3,4,2,light);
    }
    r(u-22,v+2,44,8,ink);r(u-21,v+3,42,6,swatches[j]);r(u-21,v+6,42,3,gold);
    for(let k=0;k<=j;k++)r(u-2-j*6+k*12,v+19,5,6,light);
   }
   caption='第 '+Math.min(3,turn+1)+' 轮    '+(t<showAt?'准备':showing()?'看仔细哦':'轮到你了 '+progress+' / '+pattern.length);
   if(turn===3&&t>until)return end();
  }
  note.textContent=!started&&best?'个人纪录  '+best:caption+(t<until?'   '+text:'');
  requestAnimationFrame(draw);
 }
 requestAnimationFrame(draw);
}
