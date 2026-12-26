// Short, real-time rounds. A game only owns its sheet while its canvas is attached.
// Closing, changing maps or starting another round cancels the input and animation loop.
function cedarRound(kind,{panel,button,art,mode,sfx,finish}){
 const spec={
  ski:['北坡 · 旗门赛','点赛道切换左、中、右道，穿过旗门。也可按 ← →。'],
  ice:['月牙湖 · 追星','按住拖动或点冰面滑行，收集金星。也可用方向键。'],
  fish:['月牙湖 · 垂钓','浮漂进入绿色区时点收线！三次机会。'],
  gift:['圣诞市集 · 包礼物','记住礼盒亮起的顺序，轮到你时依次点选。']
 }[kind];
 const body=panel(...spec),cn=document.createElement('canvas'),g=cn.getContext('2d');
 cn.width=280;cn.height=124;cn.className='cedar-game';body.append(cn);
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
    r(x+j*11,y-13,1,15,ink);r(x+j*12-2,y-2,4,1,red);r(x+j*4-2,y-1,4,5,ink);r(x+j*4-1,y,2,3,red);
    for(let a=0;a<6;a++)r(x+j*(5+a),y+4+(t*32+a*5)%18,2,2,'white');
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
 function input(a,b){
  if(!started||done||!alive())return;
  if(kind==='ski'){track=Math.min(2,Math.max(0,round((a-62)/78)));sfx('glide');}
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
 cn.onpointermove=e=>{if(kind==='ice'&&cn.hasPointerCapture(e.pointerId))aim(e);};
 function aim(e){const b=cn.getBoundingClientRect();input((e.clientX-b.left)*280/b.width,(e.clientY-b.top)*124/b.height);}
 function keyboard(e){
  if(!alive()||!started||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','1','2','3'].includes(e.key))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.type==='keyup'){keys.delete(e.key);return;}
  keys.add(e.key);if(e.repeat)return;
  if(kind==='ski'&&['ArrowLeft','ArrowRight'].includes(e.key))input(lane(track+(e.key==='ArrowLeft'?-1:1)),0);
  if(kind==='fish'&&e.key===' ')input(0,0);
  if((kind==='gift'||kind==='ski')&&Number(e.key)>0)input(lane(Number(e.key)-1),0);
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
   r(26,0,228,124,'#f5fbff');
   for(let i=0;i<3;i++){
    const u=lane(i);
    r(u-34,0,69,124,track===i?'#d8f2ed':'#e3edf9');
    for(const dx of [-24,-22,20,22])r(u+dx,0,1,124,'#ffffff7a');
    for(let j=0;j<5;j++)r(u-7,(j*31+t*80)%155-10,13,2,'white');
   }
   for(let j=0;j<4;j++)for(const a of [0,251])g.drawImage(art[(mode==='bloom'?'snow':mode)+'fir0'],a,round((j*46+t*80)%184)-50);
   x+=(lane(track)-x)*(1-Math.exp(-dt*15));
   for(const o of gates){
    const dy=95+(t-o.when)*86,u=lane(o.id);
    if(!o.passed&&t>=o.when){
     o.passed=true;turn++;
     if(Math.abs(x-u)<31){score++;report('过门！','gate');}else report('漏了一道','miss');
    }
    for(const i of [-30,30]){
     r(u+i-1,dy-26,3,27,ink);r(u+i,dy-26,1,26,light);
     r(u+i-(i>0?12:0),dy-26,13,9,o.passed?mint:red);r(u+i-(i>0?12:0),dy-23,13,2,light);
    }
    r(u-29,dy,59,2,'#88b7cd');if(!o.passed)star(u,dy-11);
   }
   hero(x,95,x>lane(track)?-1:1);
   caption='通过 '+score+' / 12';if(turn===12&&t>until)return end();
  }else if(kind==='ice'){
   for(let i=0;i<25;i++)r(i*73%274,i*37%124,19,1,'#b1d6eb');
   for(const a of [0,270])r(a,0,10,124,'#85b5d4');
   if(keys.size){tx=x+60*(keys.has('ArrowRight')-keys.has('ArrowLeft'));ty=y+60*(keys.has('ArrowDown')-keys.has('ArrowUp'));}
   const f=Math.max(1,Math.hypot(tx-x,ty-y)/43);
   vx+=(3.4*(tx-x)/f-vx)*(1-Math.exp(-dt*7));vy+=(3.4*(ty-y)/f-vy)*(1-Math.exp(-dt*7));
   x=Math.max(17,Math.min(263,x+vx*dt));y=Math.max(26,Math.min(117,y+vy*dt));
   trail.push([x,y]);if(trail.length>30)trail.shift();
   for(const [a,b] of trail){r(a-3,b,2,2,'white');r(a+3,b,2,2,'white');}
   if(Math.hypot(x-sx,y-sy)<17){score++;sx=x<140?157+rnd(91):27+rnd(96);sy=32+rnd(73);sfx('gate');}
   star(sx,sy+Math.sin(t*7)*2);hero(x,y,vx<0?-1:1);
   caption='星星 '+score+'    剩余 '+Math.ceil(18-t)+' 秒';if(t>=18)return end();
  }else if(kind==='fish'){
   r(0,34,280,90,'#679ec3');r(0,60,280,64,'#427098');
   for(let i=0;i<16;i++)r((i*81+t*9)%300-25,40+i*29%82,18,2,'#90c7db');
   for(const u of [3,244])g.drawImage(art[mode+'fir0'],u,-12);
   r(14,41,252,22,ink);r(16,43,248,18,'#f5e5bc');r(zone-26,43,52,18,mint);
   r(bob()-3,32,7,34,ink);r(bob()-2,33,5,31,light);r(bob()-2,33,5,12,red);
   if(turn<3){r(bob(),67,1,22,light);r(bob()-9,88,19,8,'#ecad69');r(bob()+6,86,5,12,gold);r(bob()-6,89,2,2,ink);}
   g.fillStyle=light;g.font='bold 12px sans-serif';g.fillText('点这里收线',108,116);
   caption='收线 '+turn+' / 3    钓到 '+score+' 尾';if(turn===3&&t>=flash)return end();
  }else{
   r(0,0,280,124,'#323451');r(0,95,280,29,'#eaf3f9');
   for(const u of [-31,243])g.drawImage(art.noelfir3,u,7);
   const beat=(t-showAt)/.79,id=flash>t?track:beat>=0&&beat%1<.71?pattern[Math.floor(beat)]:-1;
   for(let j=0;j<3;j++){
    const u=lane(j),v=id===j?51:62;
    if(j===id){r(u-24,v-4,48,44,gold);star(u,v-19);}
    r(u-21,v,42,38,ink);r(u-19,v+2,38,34,swatches[j]);r(u-2,v,5,36,gold);r(u-21,v+6,42,4,gold);
    for(let k=0;k<=j;k++)r(u-2-j*6+k*12,v+19,5,6,light);
   }
   caption='第 '+Math.min(3,turn+1)+' 轮    '+(t<showAt?'准备':showing()?'看仔细哦':'轮到你了 '+progress+' / '+pattern.length);
   if(turn===3&&t>until)return end();
  }
  note.textContent=caption+(t<until?'   '+text:'');
  requestAnimationFrame(draw);
 }
 requestAnimationFrame(draw);
}
