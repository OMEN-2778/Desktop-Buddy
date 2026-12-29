'use strict';
const DATA=/*__DATA__*/null;
const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d'),images=new Map();ctx.imageSmoothingEnabled=false;
const state={scene:0,x:80,y:103,target:null,route:[],camera:0,facing:1,time:0,paused:false,inside:false,walk:false,loaded:false,after:null};
let peopleRenderer=null;const fx=makeSeasonEffects();let wetKind='clear',weatherOverride=null;
const wxLabel=document.createElement('label');wxLabel.className='season-weather';wxLabel.innerHTML='天气 <select aria-label="地图测试天气"><option value="">跟随游戏</option><option value="clear">晴天</option><option value="rain">小雨</option><option value="storm">大雨</option><option value="snow">小雪</option><option value="blizzard">大雪</option></select>';canvas.parentElement.parentElement.querySelector('.controls').append(wxLabel);wxLabel.querySelector('select').onchange=e=>{weatherOverride=e.target.value||null;wetKind=weatherOverride||'clear';};
const keys=new Set(),maps=document.getElementById('maps'),status=document.getElementById('status');
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function load(o){if(typeof o==='string'&&o.startsWith('data:image/')){if(!images.has(o)){const im=new Image();images.set(o,im);im.src=o;}return;}if(o&&typeof o==='object')Object.values(o).forEach(load);}
function image(src){return images.get(src);}function paint(src,x=0,y=0){if(src)ctx.drawImage(image(src),Math.round(x),Math.round(y));}
function current(){return DATA.scenes[state.scene];}
function go(index,entry=80){depthView=null;state.scene=Math.max(0,Math.min(DATA.scenes.length-1,index));state.inside=false;state.door=null;state.x=entry;state.y=103;state.target=null;state.route=[];state.after=null;state.camera=Math.max(0,Math.min(current().width-342,state.x-171));updateUI();}
// The standalone art viewer has no game catalog. Never rewrite DATA or route IDs.
const signText=key=>globalThis.buddyI18n?.text('signsBayValley.'+key);
const fieldLabel=name=>typeof valleyLabel==='function'?valleyLabel(name):name;
function sceneLabel(scene){
 if(!scene)return;
 return scene.id==='farm'?(signText('garden')??scene.name):fieldLabel(scene.name);
}
function updateUI(){
 [...maps.children].forEach((b,i)=>b.setAttribute('aria-current',String(i===state.scene&&!state.inside)));
 status.textContent=state.inside?(signText('farmhouse')??'农舍内部'):current().id==='ranch'?fieldLabel(state.x<342?'果园':'牧场'):sceneLabel(current());
 document.getElementById('prev').disabled=state.inside||state.scene===0;
 document.getElementById('next').disabled=state.inside||state.scene===DATA.scenes.length-1;
 document.getElementById('enter').hidden=state.inside||current().id!=='home';
 document.getElementById('exit').hidden=!state.inside;
}
function target(x,y=103,after=null){state.route=[];state.after=after;if(state.inside&&Math.abs(y-state.y)>10)state.route=[{x:61,y:state.y},{x:61,y},{x,y}];else state.route=[{x,y}];state.target=state.route.shift();}
function enter(){target(182,103,()=>beginDoor(true));}
function leave(){if(state.inside)target(51,108,()=>beginDoor(false));}
function beginDoor(to){if(state.door)return;keys.clear();state.target=null;state.after=null;state.door={to,elapsed:0,duration:.65,mid:false};}
function advanceDoor(dt){const d=state.door;if(!d)return;d.elapsed+=dt;if(!d.mid&&d.elapsed>=d.duration/2){d.mid=true;state.inside=d.to;state.x=d.to?51:182;state.y=d.to?108:103;state.camera=0;if(!d.to)state.scene=Math.max(0,DATA.scenes.findIndex(s=>s.id==='home'));updateUI();}if(d.elapsed>=d.duration)state.door=null;}
const gameNavigation=typeof opts!=='undefined'&&!!opts.view;
function exitArrow(){if(gameNavigation)return;ctx.fillStyle='#e9eee2';ctx.fillRect(7,88,22,22);ctx.strokeStyle='#526578';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(22,93);ctx.lineTo(14,99);ctx.lineTo(22,105);ctx.stroke();}
// walking off a field's edge: the game page may cover the cut with its own transition (window.sceneEdge, the main world's wipe)
function edge(swap){if(!globalThis.sceneEdge){swap();return;}state.edge=true;globalThis.sceneEdge(()=>{state.edge=false;swap();});}
function move(dt){state.walk=false;if(state.paused||!state.loaded||state.door)return;if(state.target)state.rushWalk=1;else if(state.rushWalk||state.rush&&performance.now()-state.rush>3000){state.rush=0;state.rushWalk=0;}/* player-sent walks go 2x (owner 2026-11-05) */
 const dir=(keys.has('ArrowRight')||keys.has('d')||keys.has('D')?1:0)-(keys.has('ArrowLeft')||keys.has('a')||keys.has('A')?1:0);
 if(dir){state.after=null;state.route=[];state.target={x:state.x+dir*40,y:state.y};}
 const intentX=state.target?.x;
 if(state.target){const dx=state.target.x-state.x,dy=state.target.y-state.y,dist=Math.hypot(dx,dy),step=dt*(Math.abs(dy)>0?27:42)*(state.rush?2:1);state.walk=dist>.1;if(Math.abs(dx)>.1)state.facing=Math.sign(dx);
 if(dist<=step){state.x=state.target.x;state.y=state.target.y;state.target=state.route.shift()||null;if(!state.target&&state.after){const f=state.after;state.after=null;f();}}
 else{state.x+=dx/dist*step;state.y+=dy/dist*step;}}
 if(!state.inside){const width=current().width;if(state.edge){}else if(state.x>=width-14&&intentX>=width-14&&state.scene<DATA.scenes.length-1){edge(()=>{go(state.scene+1,0);target(35);});}else if(state.x<=14&&intentX<=14&&state.scene>0){const i=state.scene-1;edge(()=>{go(i,DATA.scenes[i].width);target(DATA.scenes[i].width-35);});}else state.x=Math.max(state.scene===0?10:-10,Math.min(width+(state.scene===DATA.scenes.length-1?-10:10),state.x));
 state.camera+= (Math.max(0,Math.min(width-342,state.x-171))-state.camera)*Math.min(1,dt*7);
 }else state.x=Math.max(37,Math.min(303,state.x));
 if(state.target&&((!state.inside&&((state.scene===0&&state.x<=10&&state.target.x<10)||(state.scene===DATA.scenes.length-1&&state.x>=current().width-10&&state.target.x>current().width-10)))||(state.inside&&((state.x<=37&&state.target.x<37)||(state.x>=303&&state.target.x>303))))){state.target=null;state.walk=false;}updateUI();}
function actor(){const frame=state.walk?Math.floor(state.time*7)%4:0;ctx.save();ctx.translate(Math.round(state.x),Math.round(state.y));ctx.scale(state.facing,1);ctx.drawImage(image(DATA.hero),frame*20,0,20,28,-10,-28,20,28);ctx.restore();}
// Depth is visual only. Farm fixtures, doorway hits, actors and the near
// bank all stay in the unmodified world coordinate system.
let depthView=null;
function landscape(scene,t){
 const {depth,width}=scene;
 const frame=scene.wind?Math.floor(t/.04)%72:0;
 const bottom=image(scene.wind||scene.bg);
 if(!depth || reduced || (typeof reduceMotionUI!=='undefined'&&reduceMotionUI)){
  depthView=null;
  if(!scene.wind){paint(scene.bg);return;}
  ctx.drawImage(bottom,frame*342,58,342,60,0,58,342,60);
  ctx.drawImage(image(scene.bg),0,0,342,58,0,0,342,58);
  return;
 }
 if(depthView?.scene!==scene){
  depthView={scene,origin:state.x,camera:state.camera,time:t,far:0,mid:0};
 }
 const d=depthView;
 const pan=state.camera-d.camera;
 // On a single screen, walk past the landscape. In the two-screen
 // pasture, compensate for part of the camera pan to keep hills farther away.
 const stride=state.x-d.origin-pan;
 const ease=1-Math.exp(-Math.min(.1,Math.max(0,t-d.time))*7);
 d.time=t;
 d.far+=(Math.max(-15,Math.min(15,pan*.044-stride*.014))-d.far)*ease;
 d.mid+=(Math.max(-12,Math.min(12,pan*.022-stride*.034))-d.mid)*ease;
 const edge=image(depth.fixed),h=edge.height;
 for(const [src,dx] of [[depth.hills,d.far],[depth.grove,d.mid]]){
  const layer=image(src);
  ctx.drawImage(layer,(layer.width-width)/2-Math.round(dx),0,width,h,0,0,width,h);
 }
 ctx.drawImage(edge,0,0);
 ctx.drawImage(bottom,frame*342,h,width,118-h,0,h,width,118-h);
}
function draw(){ctx.clearRect(0,0,342,120);ctx.fillStyle='#eee8dd';ctx.fillRect(0,0,342,120);if(!state.loaded)return;
 if(state.inside){const lodging=globalThis.workshop?.interiors?.season('spring',image(DATA.inside))||image(DATA.inside);ctx.drawImage(lodging,27,0);actor();exitArrow();fx.transition(ctx,state.door,342,120);return;}
 const s=current(),t=reduced?0:state.time,w=s.width;ctx.save();ctx.translate(-state.camera,0);
 paint(s.sky);
 // Sky -> drifting clouds -> mountains/fields -> trees/buildings -> people.
 for(const offset of [0,-w,w])paint(s.clouds,(t*1.5)%w+offset,0);
 landscape(s,t);
 if(s.id==='tulip'){const f=Math.floor(t/.04)%144;ctx.drawImage(image(DATA.sails),f*50,0,50,50,211,2,50,50);}
 if(s.id==='home'&&!state.noHerd)for(const [x,y,f,r]of DATA.coop)paint(DATA.chickens[(r?2:0)+(Math.floor(t*3+f)%2)],x+Math.sin(t*.6+x)*2,y-11);
 if(s.id==='ranch'&&!state.noHerd)for(const [kind,x,y,f]of DATA.herd){const im=DATA.animals[kind][Math.floor(t*1.4+f)%4];paint(im,342+x+Math.sin(t*.5+x)*2,y-image(im).height);}
 if(s.id==='tulip'&&!reduced){const a=Math.max(0,Math.sin((t%18)/18*Math.PI*2))**12;if(a>.01){ctx.globalAlpha=a*.12;paint(DATA.beam,90+(t%18)*6,0);ctx.globalAlpha=1;}}
 paint(s.trees[reduced?0:Math.sin(t*1.1)>0?1:0]);
 for(let i=0;i<(w>342?4:3);i++){const x=((70+i*116+t*(5+i))%(w+30))-15,y=12+i%3*6+Math.sin(t*.8+i)*2;paint(DATA.birds[Math.floor(t*6+i)%3],x,y);}
 if(state.season!=='winter')for(let i=0;i<(w>342?5:3);i++)paint(DATA.butterflies[(i%2)*2+Math.floor(t*7+i)%2],65+i*100+Math.sin(t+i)*9,78+Math.sin(t*1.5+i)*4);
 paint(s.front);peopleRenderer?.(ctx,{region:state.scene,inside:state.inside,time:t});actor();ctx.restore();fx.weather(ctx,wetKind,t,342,120);drawTravelArrows();fx.transition(ctx,state.door,342,120);}
function drawTravelArrows(){if(gameNavigation||state.inside)return;for(const [x,d,allowed]of [[12,-1,state.scene>0],[330,1,state.scene<5]]){if(!allowed)continue;ctx.fillStyle='rgba(247,246,251,.9)';ctx.fillRect(x-8,87,16,18);ctx.fillStyle='#5d6176';for(let i=0;i<5;i++){ctx.fillRect(x+d*(i-2),90+i,2,2);ctx.fillRect(x+d*(i-2),98-i,2,2);}}}
function directionLabel(dir){return state.inside?(dir<0?fieldLabel('农舍院子'):null):sceneLabel(DATA.scenes[state.scene+dir]);}
function travel(dir){
 if(!directionLabel(dir))return;
 if(state.inside)leave();else target(dir<0?0:current().width);
}
for(const [i,s]of DATA.scenes.entries()){const b=document.createElement('button');b.textContent=s.name;b.onclick=()=>{go(i);canvas.focus();};maps.append(b);}
function refreshSigns(){
 maps.setAttribute('aria-label',signText('areas'));
 [...maps.children].forEach((b,i)=>b.textContent=sceneLabel(DATA.scenes[i]));
 for(const [id,key]of [['prev','left'],['next','right'],['enter','enter'],['exit','exit']])document.getElementById(id).textContent=signText(key);
 updateUI();
}
// The embedded viewer filters input events by active map. Language also changes at home.
if(globalThis.buddyI18n){
 // The shared location catalog is initialized just after both embedded viewers.
 queueMicrotask(refreshSigns);
 globalThis.addEventListener('buddy:language',refreshSigns);
}
document.getElementById('prev').onclick=()=>{target(-12);canvas.focus();};document.getElementById('next').onclick=()=>{target(current().width+12);canvas.focus();};document.getElementById('enter').onclick=enter;document.getElementById('exit').onclick=leave;
document.getElementById('pause').onclick=e=>{state.paused=!state.paused;e.target.textContent=state.paused?'继续':'暂停';e.target.setAttribute('aria-pressed',String(state.paused));};
function pickScene(sx,y){canvas.focus();const x=sx+(state.inside?0:state.camera);if(state.door)return;if(!gameNavigation&&!state.inside&&y>83&&y<110&&(sx<25||sx>317)){travel(sx<25?-1:1);return;}if(state.inside){if(x<50&&y>64)return leave();target(Math.max(39,Math.min(300,x)),y<65?50:108);return;}if(current().id==='home'&&(gameNavigation?opts.farmhouseDoorAt(x,y):Math.abs(x-182)<14&&y>62&&y<102)){enter();return;}target(Math.max(-12,Math.min(current().width+12,x)));}
canvas.addEventListener('pointerdown',e=>{ const r=canvas.getBoundingClientRect();pickScene((e.clientX-r.left)*342/r.width,(e.clientY-r.top)*120/r.height);});
window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','a','d','A','D'].includes(e.key)&&!['BUTTON','INPUT'].includes(document.activeElement.tagName)){e.preventDefault();keys.add(e.key);}});window.addEventListener('keyup',e=>keys.delete(e.key));window.addEventListener('blur',()=>keys.clear());document.addEventListener('visibilitychange',()=>{if(document.hidden)keys.clear();});
load(DATA);Promise.all([...images.values()].map(im=>im.decode())).then(()=>{state.loaded=true;updateUI();let last=performance.now();function frame(now){const dt=document.hidden?0:Math.min(.05,(now-last)/1000);last=now;if(!state.paused)state.time+=dt;advanceDoor(dt);move(dt);draw();requestAnimationFrame(frame);}requestAnimationFrame(frame);}).catch(e=>{const el=document.getElementById('error');el.hidden=false;el.textContent='地图加载失败，请刷新重试';console.error(e);});
const springScenes=DATA.scenes;function setSeason(k){const next=(DATA.seasons&&DATA.seasons[k])||springScenes;if(DATA.scenes!==next){DATA.scenes=next;load(next);}state.season=k;}   // 茵菲谷 in other seasons (game-shell test passes DATA.seasons)
window.springPreview={current,sceneIndex:id=>DATA.scenes.findIndex(scene=>scene.id===id),setSeason,state,go,target,enter,leave,draw,move,directionLabel,travel,pickScene,advanceDoor,fx,setWeather:kind=>wetKind=weatherOverride||kind,getWeather:()=>wetKind,setPeopleRenderer:fn=>peopleRenderer=fn};
