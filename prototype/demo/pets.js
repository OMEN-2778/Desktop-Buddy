// Adoption UI and pet actor. Rules, activities and toolbar live in separate modules.
let petState=PetRules.fresh(),petPanelPage=null,petSelection=null,petHover=null;
const petImages=new Map(),petFurnitureImages={},petClips=new Map(D.pets.breeds.map(b=>[b.id,new Map(b.clips.map(c=>[c.id+':'+c.direction,c]))]));
const petBreed=id=>D.pets.breeds.find(b=>b.id===id);
// Multiple pets: petState.pet is the one in focus. Each pet's routine, drawing and lines
// run with the focus moved onto it (withPet), and the focus comes back afterwards.
function withPet(p,fn){const s=petState,i=s.pets.indexOf(p);if(i<0)return;const old=s.pet;s.sel=i;try{return fn(p);}finally{const j=s.pets.indexOf(old);s.sel=j>=0?j:Math.min(s.sel,Math.max(0,s.pets.length-1));}}
function eachPet(fn){for(const p of [...petState.pets])withPet(p,fn);}
const somePet=fn=>petState.pets.some(p=>withPet(p,fn));
function focusPet(p){const i=petState.pets.indexOf(p);if(i>=0)petState.sel=i;}
// the feeder stays where it was; the mats sit right of it, the second one on the left of the first (user)
const petLivingX = x => {
  const feeder=workshop?.active() && workshop.petItem("feeder");
  return feeder && [85,91,103,119].includes(x) ? feeder.x+x-91 : homeLayout.point("living",x,0).x;
};
const petLivingY = (kind="mat") => (workshop?.active() && workshop.petPoint(kind)?.y) || FLOOR_Y[D.spots.sofa[0]];
function petMatXs(){
 const count=PetRules.activeCount(petState);
 return (count<=1?[142]:[145,117,58,30].slice(0,count)).map(petLivingX);
}
const petBedX=(p=petState.pet)=>{if(workshop?.active()&&workshop.petItem("mat"))return workshop.petPoint("mat",p).x;const xs=petMatXs();return xs[Math.min(xs.length-1,Math.max(0,petState.pets.filter(q=>q.status!=='lost').indexOf(p)))]+13;};
const petLabel=(key,params)=>buddyI18n.text('pet.'+key,params);
const petBreedLabel=id=>petLabel('breed_'+id);
const petName=()=>petState.pet?.name||petLabel('buddy');
// Draw each line once before the next lap, even after a save/load.
// Store indices only, keeping pet and household names out of the deck.
function petLineIndex(key,n,roll){
 if(n<2)return 0;
 const history=petState.recentText||={};
 const recent=Array.isArray(history[key])?history[key].filter(i=>Number.isInteger(i)&&i>=0&&i<n):[];
 let available=Array.from({length:n},(_,i)=>i).filter(i=>!recent.includes(i));
 if(!available.length){
   const last=recent.at(-1);recent.length=0;
   available=Array.from({length:n},(_,i)=>i).filter(i=>i!==last);
 }
 const index=available[Math.floor(roll*available.length)];
 recent.push(index);history[key]=recent;
 return index;
}
// English pools include both shared and species-specific quips. Keep the
// original random draw count so switching languages doesn't reroll pet events.
function petLocaleLine(groups,vars,roll){
 const ids=[];
 for(const group of groups){
  const prefix='petLines.'+group+'_';
  for(let i=0;buddyI18n.has(prefix+i);i++)ids.push(prefix+i);
 }
 return ids.length?buddyI18n.text(ids[petLineIndex(buddyI18n.locale+'.'+groups.join('.'),ids.length,roll)],vars):'';
}
function petText(key,pet=petState.pet){
 const species=pet?petBreed(pet.breed).species:'';
 const name=pet?.name||petLabel('buddy');
 const roll=PetRules.random(petState);
 if(buddyI18n.locale==='en'){
  const groups=key==='train'?['train','trick_'+species]:key==='hero_train'?['hero_train','hero_trick']:
   [PET_TEXT[key+'_'+species]?key+'_'+species:key];
  const line=petLocaleLine(groups,{pet:name,owner:nameOf(),them:'them'},roll);
  if(line)return line;
 }
 const list=PET_TEXT[key+'_'+species]||PET_TEXT[key]||[''];
 return list[petLineIndex('zh.'+key+'.'+species,list.length,roll)].replace(/\{(宠物|名字|她)\}/g,(_,tag)=>tag==='宠物'?name:tag==='名字'?nameOf():ta());
}
const petIsHome=()=>sim.place==='home'&&!atFriendHome()&&!friendHousePreview;
const petCanSee=()=>petState.pet?.status==='home'&&(petIsHome()||petWalkActive());
const petNearby=()=>petCanSee()&&(petWalkActive()||roomAt(here())===roomAt(petPoint()))&&!['bath','toilet'].includes(sim.act);
const petFunMultiplier=()=>sim.t<petState.sadUntil?2:1;
Object.assign(ML,{
 pet_escape:{name:'宠物走丢了',emo:'sad',pts:5,min:2880,fixedDuration:true,noCollapse:true},
 pet_company:{name:'毛茸茸的陪伴',emo:'happy',pts:2,min:120,noCollapse:true},
 pet_return:{name:'小家伙回来了',emo:'happy',pts:3,min:240,noCollapse:true}
});
const petPanel=document.createElement('section');petPanel.id='petPanel';petPanel.hidden=true;petPanel.setAttribute('role','dialog');petPanel.setAttribute('aria-modal','true');
petPanel.tabIndex=-1;
petPanel.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const nodes=[...petPanel.querySelectorAll('button,input')].filter(n=>!n.disabled),first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}});
petPanel.innerHTML='<header><h3></h3><button type="button" class="pet-close">×</button></header><div class="pet-panel-body"></div>';
function refreshPetPanelLabels(){
 petPanel.setAttribute('aria-label',petLabel('panel'));
 petPanel.querySelector('.pet-close').setAttribute('aria-label',petLabel('close'));
}
refreshPetPanelLabels();
window.addEventListener('buddy:language',refreshPetPanelLabels);
document.getElementById('widget').append(petPanel);petPanel.querySelector('.pet-close').onclick=closePetPanel;
function petNode(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function petButton(text,fn,cls){const b=petNode('button',text,cls);b.type='button';b.onclick=()=>{gameAudio.sound('ui-click',.35);fn();};return b;}
function fitPetPanel(){fitPetHud();fitPetMini();if(petPanel.hidden)return;overHouse(petPanel);petPanel.dataset.compact=String(view.offsetWidth<520);}
function closePetPanel(){petPanel.hidden=true;petPanelPage=null;petSelection=null;for(const id of petImages.keys())if(!petState.pets.some(p=>p.breed===id)){petImages.delete(id);petImageLoads.delete(id);}}
function petSheet(title,page){closePetHud();closeRing();closePicker();setContactsOpen(false);setNeedsOpen(false);petPanelPage=page;petPanel.dataset.page=page;petPanel.querySelector('h3').textContent=title;petPanel.hidden=false;const body=petPanel.querySelector('.pet-panel-body');body.replaceChildren();fitPetPanel();petPanel.focus({preventScroll:true});return body;}
function petRefusal(){const reason=PetRules.refusal(petState,sim.t);if(!reason)return false;const body=petSheet(petLabel('shelter'),'notice');const days=Math.ceil((petState.banUntil-sim.t)/1440);body.append(petNode('p',reason==='ban'?(petLabel((petState.banWhy==='abandon'?'returnedBan':'missingBan')+(days===1?'One':''),{days})):reason==='pending'?petLabel('pending'):petLabel('full')));body.append(petButton(petLabel('ok'),closePetPanel));return true;}
function openPetAdoption(){if(!booted||wiping||phoneHolds()||card||sim.mode==='down')return;if(petRefusal())return;const body=petSheet(petLabel('weekly'),'list');
 const note=petNode('p',petState.pets.some(p=>p.status!=='lost')?petLabel('room',{n:PetRules.activeCount(petState)}):petLabel('offers'),'pet-list-note');body.append(note);const grid=petNode('div',undefined,'pet-grid');
 for(const offer of PetRules.weekly(petState,sim.t,D.pets.breeds).filter(o=>!petState.pets.some(p=>p.id===o.id))){const breed=petBreedLabel(offer.breed),b=petButton('',()=>petConfirm(offer),'pet-offer');b.dataset.offer=offer.id;b.setAttribute('aria-label',breed+' · '+petTraits(offer));const c=petNode('canvas');c.width=64;c.height=56;paintPetPortrait(c,offer.breed);b.append(c,petNode('strong',breed),petNode('span',petTraits(offer)));grid.append(b);}body.append(grid);autoSave();
}
function openPetNotices(message=''){
 if(!booted||wiping||phoneHolds()||card||sim.mode==='down'||!petIsHome())return;
 const body=petSheet(petLabel('notices'),'list');
 if(message)body.append(petNode('p',message,'pet-list-note'));
 if(!petState.missing.length){
  body.append(petNode('p',petLabel('empty')),petButton(petLabel('dismiss'),closePetPanel));
  return;
 }
 const grid=petNode('div',undefined,'pet-grid');
 for(const p of petState.missing){
  const status=p.replaced?petLabel('closed'):!p.searchReadyAt?petLabel('canPost'):sim.t<p.searchReadyAt?petLabel('searching'):petLabel('found');
  const b=petButton('',()=>petNoticeDetails(p.uid),'pet-offer'),c=petNode('canvas');
  c.width=64;c.height=56;paintPetPortrait(c,p.breed);
  b.setAttribute('aria-label',p.name+' · '+status);
  b.append(c,petNode('strong',p.name),petNode('span',status));grid.append(b);
 }
 body.append(grid);
}
function petNoticeDetails(uid){
 const p=petState.missing.find(p=>p.uid===uid);
 if(!p){openPetNotices();return;}
 const body=petSheet(petLabel('notices'),'confirm'),row=petNode('div',undefined,'pet-options');
 body.append(petNode('p',p.name+' · '+petBreedLabel(p.breed)));
 if(p.replaced){
  body.append(petNode('p',petLabel('replaced')));
 }else if(!p.searchReadyAt){
  body.append(petNode('p',petLabel('wait')));
  row.append(petButton(petLabel('post'),()=>{
   if(PetRules.postNotice(petState,uid,sim.t)){
    log(petLabel('postLog',{name:p.name}));autoSave();
   }
   petNoticeDetails(uid);
  },'pet-positive'));
 }else if(sim.t<p.searchReadyAt){
  body.append(petNode('p',petLabel('posted')));
 }else if(PetRules.activeCount(petState)>=PetRules.MAX_PETS){
  body.append(petNode('p',petLabel('foundFull')));
 }else{
  body.append(petNode('p',petLabel('bring')));
  row.append(petButton(petLabel('reclaim'),()=>{
   if(!petIsHome()||!booted||wiping||sim.mode==='down')return;
   if(p.replaced){petNoticeDetails(uid);return;}
   if(workshop&&!workshop.roomForNewPet()){
    openPetNotices(petLabel('needKit'));return;
   }
   const pet=PetRules.reclaim(petState,uid,sim.t);
   if(!pet){petNoticeDetails(uid);return;}
   workshop?.supplyPetKit();focusPet(pet);ensurePetImage(pet.breed);
   closePetPanel();petEvent('found',pet);render();
  },'pet-positive'));
 }
 row.append(petButton(petLabel('back'),()=>openPetNotices()));
 body.append(row);
}
function petTraits(p){return (p.activity==='active'?petLabel('active'):petLabel('lazy'))+' · '+(p.attachment==='clingy'?petLabel('clingy'):petLabel('independent'));}
function petConfirm(offer){
 if(petRefusal())return;
 const body=petSheet(petLabel('confirm'),'confirm');
 petSelection=offer;
 const second=PetRules.activeCount(petState)>0;
 body.append(petNode('p',petLabel('ready')),
  petNode('p',petLabel('care')),
  petNode('p',second&&workshop?.active()?petLabel('share'):
   second?petLabel('extraBed'):
   petLabel('free')));
 if(petState.missing.some(p=>!p.replaced))body.append(petNode('p',petLabel('warning')));
 const row=petNode('div',undefined,'pet-options');
 row.append(petButton(petLabel('continue'),()=>petNaming(offer),'pet-positive'),petButton(petLabel('later'),openPetAdoption));
 body.append(row);
}
// Suggestions only. A chosen name always stays as entered, even after switching languages.
const PET_NAMES_EN='Mochi Bean Dumpling Pudding Pepper Biscuit Cocoa Boba Waffles Peanut Boots Oreo Poppy Maple Pip Nugget Snickers Moose Mango Peach Ziggy Luna Milo Lucky Bella Roo Teddy Trooper Spot June Dash Tofu Chai Bagel Scout Toast Olive Cookie Pretzel Finn Dot Clover Storm Shadow Pebble Bubbles Patches Honey Pickles Socks Marble Echo Taco Toasty Noodle Daisy Otis Ivy Blue Rocket Fern Latte Nacho Rusty Pippin Miso Chico Rocco Toby Piper Sunny Sprout Gus Penny Muffin Willow Louie Bruno Gizmo Stormy Ruby Charlie Juno Goose Basil Wren Henry Misty Chip Comet Buttons Hazel Cricket Mint Jelly Tater Toffee Nova Jax Oscar Pixel Loki Aspen Doodle Cheddar'.split(' ');
function petNaming(offer,rename=false){
 if(rename?!petState.pet:petRefusal())return;const body=petSheet(rename?petLabel('rename'):petLabel('name'),'name');petSelection=offer;
 const nameRow=petNode('div',undefined,'pet-name-row'),input=petNode('input');input.type='text';input.maxLength=16;input.setAttribute('aria-label',petLabel('petName'));input.placeholder=petLabel('max');if(rename)input.value=petName();
 const dice=petButton('',()=>{const pool=(buddyI18n.locale==='en'?PET_NAMES_EN:PET_TEXT.petNames).filter(name=>name!==input.value);input.value=pool[Math.floor(PetRules.random(petState)*pool.length)];error.hidden=true;input.focus();},'pet-die');
 dice.setAttribute('aria-label',petLabel('random'));dice.title=petLabel('random');
 dice.innerHTML=`<svg width="20" height="20" viewBox="0 0 10 10" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">${DIE.flatMap((row,y)=>[...row].map((c,x)=>c==='#'?`<rect x="${x}" y="${y}" width="1" height="1"/>`:'')).join('')}</svg>`;
 const field=petNode('label',undefined,'pet-name-field');field.append(input);nameRow.append(field,dice);const error=petNode('p','','pet-error');error.hidden=true;error.setAttribute('role','alert');body.append(nameRow,error);
 const submit=()=>{const had=petState.pets.find(p=>p.status!=='lost');if(rename){const name=[...input.value.trim()].slice(0,8).join('');if(!name){error.hidden=false;error.textContent=petLabel('required');return;}const old=petName();petState.pet.name=name;if(old!==name)log(petLabel('renamed',{old,name}));closePetPanel();autoSave();return;}if(petRefusal())return;if(workshop && !workshop.roomForNewPet()){error.hidden=false;error.textContent=petLabel('makeRoom');return;}if(!PetRules.adopt(petState,offer,input.value,sim.t)){error.hidden=false;error.textContent=petLabel('invalid');return;}workshop?.supplyPetKit();ensurePetImage(offer.breed);const fresh=petState.pets[petState.pets.length-1];log(petLabel('adopted',{name:fresh.name}));speak(had?pairLine('hero_second',had,fresh):petLabel('tidy'),true);closePetPanel();autoSave();};
 input.oninput=()=>{input.value=[...input.value].slice(0,8).join('');error.hidden=true;};input.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')submit();};body.append(petButton(petLabel('submit'),submit,'pet-positive'));requestAnimationFrame(()=>input.focus());
}
function paintPetPortrait(canvas,id){
 if(!petImages.has(id)){ensurePetImage(id).then(()=>paintPetPortrait(canvas,id));return;}const ctx=canvas.getContext('2d'),b=petBreed(id),clip=petClips.get(id)?.get('idle:right'),img=petImages.get(id);ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,canvas.width,canvas.height);if(img&&clip)ctx.drawImage(img,0,clip.row*28,32,28,0,0,canvas.width,canvas.height);}

function petPoint(){const p=petState.pet;if(!p)return {x:petBedX(),y:petLivingY()};if(p.carried){const h=buddyFeet();return {x:Math.round(h.x),y:Math.round(h.y)-4};}if(p.walk?.position)return p.walk.position;if(p.motion?.route)return routePos(p.motion.route,p.motion.s);return p.position||{x:petBedX(p),y:petLivingY()};}
function petPassingDoor(x,y){
 return petIsHome()&&somePet(p=>{
  if(p.status!=='home'||p.carried||p.walk||!p.motion)return false;
  const point=petPoint();
  return !point.dy&&Math.abs(point.y-y)<1&&Math.abs(point.x-x)<16&&
    p.motion.route.some(([end,level],i)=>{
      const start=p.motion.route[i-1];
      return start&&start[1]===level&&level===y&&Math.min(start[0],end)<=x&&x<=Math.max(start[0],end);
    });
 });
}
function petWalkTo(x,y,after='idle',duration=20){
 const p=petState.pet,from=petPoint();
 const meal=after==='eat'&&x===petLivingX(119)&&y===petLivingY('feeder');
 p.motion={meal,route:planRoute(from.x,from.y,x,y),s:0,after,duration};p.activityNow='walk';}
function petStartAction(action,duration){const p=petState.pet;p.meal=action==='eat'&&!!p.motion?.meal;p.animTime=0;p.activityNow=action;if(action==='eat')p.direction='left';p.actionUntil=sim.t+duration;p.motion=null;}
function petInteract(kind){closePetHud();if(!petCanSee()){closePetPanel();showHint(petLabel('home'));return;}const p=petState.pet;
 if(['bath','toilet','sleep'].includes(sim.act)||sim.mode==='down'){closePetPanel();showHint(petLabel('busy'));return;}
 closePetPanel();if(petWalkActive()){petOutdoorInteraction(kind);return;}if(kind==='hold'&&petState.pet.carried){dropCarriedPet();return;}if(kind!=='call'){command('pet_'+kind);return;}const h=here();petWalkTo(Math.max(20,Math.min(325,h.x+(h.x>160?-16:16))),h.y,kind==='play'?'play':kind==='pat'?'nuzzle':'happy',kind==='play'?25:12);
 p.interaction={kind,at:sim.t};autoSave();
}
function petEvent(type,p){if(type==='arrival'){p.position={x:Math.max(18,D.spots.front_door[1]-16),y:FLOOR_Y[0]};log(petText('arrival'));if(petIsHome())speak(petText('welcome'),true);}
 else if(type==='escape'){log(petText('escape'));addMood('pet_escape',{diary:false,words:false});moods.get('pet_escape').until=petState.sadUntil;if(petIsHome())speak(petText('missing'),true);autoSave();}
 else if(type==='return'||type==='found'){
  p.position={x:Math.max(18,D.spots.front_door[1]-16),y:FLOOR_Y[0]};
  log(type==='found'?petLabel('foundLog',{name:p.name}):petText('return',p));
  addMood('pet_return',{diary:false,words:false});autoSave();
 }
 else if(type==='lost'){workshop?.releasePetKit();closePetHud();closePetMini();log(petText('lost',p)+' '+petLabel('lostHint'));autoSave();}
 else if(type.startsWith('warning:')){log(petText(type.replace('warning:','warning_')));}
}
// Prefer a familiar family member, even while the player controls someone else.
function petCompanionSpot(p,h){
 const y=FLOOR_Y[storeyOfY(h.y)],used=[];
 for(const q of petState.pets){
   if(q===p||q.status!=='home'||q.walk||q.carried)continue;
   const dest=q.motion?.route?.at(-1);
   const pt=dest?{x:dest[0],y:dest[1]}:q.position;
   if(pt&&Math.abs(pt.y-y)<5)used.push(pt);
 }
 return petGroupSpot(h,used);
}
function petVisitFavorite(p,to){
 const family=window.household;
 if(!petIsHome()||!(family?.members?.length>1)||to<(p.favoriteNext||0)||p.needs.hunger<50||p.needs.energy<35)return false;
 p.favoriteNext=to+150+PetRules.random(petState)*120;
 const loved=family.members.filter(m=>m.id!==petOwnerId());
 // Rotate visits so a shared bond doesn't make one person the perpetual favorite.
 const offset=Math.floor(PetRules.random(petState)*loved.length);
 loved.push(...loved.splice(0,offset));
 for(const m of loved){
   const at=family.point?.(m.id);
   if(!at||at.dy||['bath','stairs'].includes(roomAt(at)))continue;
   const spot=petCompanionSpot(p,at);
   if(!spot||roomAt(spot)!==roomAt(at))continue;
   petWalkTo(spot.x,spot.y,'lie_down',36);
   p.motion.friend=m.id;
   return true;
 }
 return false;
}
function petMeetFavorite(id){
 const m=window.household?.members?.find(m=>m.id===id),point=m&&window.household.point?.(id);
 const p=petState.pet;
 if(!point||!petIsHome()||Math.hypot(point.x-p.position.x,point.y-p.position.y)>38)return;
 p.needs.company=clamp(p.needs.company+12);
 p.direction=point.x<p.position.x?'left':'right';
 gainPetAffinity(1,'favorite');petHearts(2);
 log(petLocaleLine(['favorite'],{pet:p.name,owner:m.name},Math.random()));
}
function tickPets(from,to){if(!(to>from)||friendHousePreview||visitSleepPreview)return;const p=petState.pet;if(!p)return;
 tickPetActivities(from,to);
 const point=petPoint(),near=petNearby(),atFeeder=p.meal&&Math.hypot(point.x-petLivingX(119),point.y-petLivingY("feeder"))<4;
 PetRules.tick(petState,from,to,{nearby:near,atFeeder,pal:petState.pets.some(q=>q!==p&&q.status==='home'),rescue:q=>typeof petRescue==='function'&&petRescue(q),slow:typeof petAwaySlow==='function'?petAwaySlow():1,lowHelp:(q,k)=>typeof petLowHelp==='function'&&petLowHelp(q,k)},petEvent);
 if(p.status!=='home')return;
 p.animTime=(p.animTime||0)+(to-from);
 if(p.walk||p.carried){/* Walking/carrying owns the actor, needs still advance above. */}
 else if(p.motion){const m=p.motion,old=petPoint();m.s=Math.min(routeLength(m.route),m.s+(to-from)*(p.activity==='active'?8:5));const now=petPoint();p.direction=Math.abs(now.y-old.y)>.01?(now.y<old.y?'back':'front'):now.x<old.x?'left':'right';
  if(m.s>=routeLength(m.route)){p.position={x:now.x,y:now.y};petStartAction(m.after,m.duration);if(m.groupPlay)startPetPlay();if(m.friend)petMeetFavorite(m.friend);if(p.interaction){p.needs.company=clamp(p.needs.company+(p.interaction.kind==='play'?30:18));sim.needs.social=clamp(sim.needs.social+4);sim.needs.fun=clamp(sim.needs.fun+3);log(petText(p.interaction.kind));speak(petText('hero_'+p.interaction.kind));addMood('pet_company',{diary:false,words:false});p.interaction=null;}}
 }else if(p.reservedUntil>to){/* Let a person approach without chasing a moving target. */}
 else if(p.activityNow==='eat'&&p.meal&&(p.needs.hunger>=97||petState.feeder<=0))petStartAction('groom',8);
 else if(p.activityNow==='eat'&&p.meal&&atFeeder){p.actionUntil=to+10;}
 else if(p.activityNow==='sleep'&&p.needs.energy<90){p.actionUntil=to+10;}
 else if(p.needs.hunger<60&&petState.feeder>0&&!petFeederTaken(p))petWalkTo(petLivingX(119),petLivingY('feeder'),'eat',30);
 else if(p.needs.energy<25&&!['sleep','rest'].includes(p.activityNow)){
   const mat=workshop?.active()?workshop.freeMat(p):{x:petBedX(p),y:petLivingY()};
   if(mat)petWalkTo(mat.x,mat.y,'sleep',300);else petStartAction('rest',15);
 }
 else if(!p.motion&&(!p.actionUntil||to>=p.actionUntil)){
  if(petVisitFavorite(p,to))return;
  if(p.attachment==='clingy'&&petIsHome()&&!['bath','toilet'].includes(sim.act)&&PetRules.random(petState)<(near?.60:.35)){
    const spot=petCompanionSpot(p,here());
    if(spot)petWalkTo(spot.x,spot.y,near?'sit':'nuzzle',25);else petStartAction('sit',12);
  }
  else{const active=p.activity==='active',roll=PetRules.random(petState);if(roll<(active?.35:.16)){if(workshop?.active()){const spot=workshop.petRoamPoint();petWalkTo(spot.x,spot.y,'sniff',15);}
     else{const level=PetRules.random(petState)<.25?1:0;const xs=level?[30,85,125,260,300]:[28,90,112,155,255,300];petWalkTo(xs[Math.floor(PetRules.random(petState)*xs.length)],FLOOR_Y[level],'sniff',15);}}
   else if(roll<(active?.72:.85)){const rest=PetRules.random(petState)<(active?.35:.8);petStartAction(rest?'rest':'sit',(rest?45:30)+PetRules.random(petState)*(rest?55:35));}
   else{const a=petBreed(p.breed).species==='cat'?['curious','content','drowsy','surprised','blink','look','groom','scratch','stretch','play','knead','pounce','roll']:['curious','content','drowsy','surprised','blink','look','groom','scratch','stretch','play','wag','pant','bark','shake'];petStartAction(a[Math.floor(PetRules.random(petState)*a.length)],15+PetRules.random(petState)*25);}}
 }
 if(to>=p.nextEvent){p.nextEvent=to+(120+PetRules.random(petState)*150)*Math.max(1,PetRules.activeCount(petState)/2);if(petIsHome()){log(petText(p.activityNow==='sleep'?'sleep':p.needs.hunger<20?'hungry':p.needs.company<25?'lonely':petBreed(p.breed).species+'_daily'));if(near&&!asleep()&&PetRules.random(petState)<.5)speak(petText('hero_daily'));}}
}
// Shared feeder: a pet enjoying a treat elsewhere does not block dinner.
const petFeederTaken=p=>petState.pets.some(o=>o!==p&&o.status==='home'&&!o.walk&&!o.carried&&
 (o.motion?.after==='eat'&&o.motion.meal || o.activityNow==='eat'&&o.meal));
function petClip(){const p=petState.pet;if(!p)return null;const id=p.activityNow||'idle',direction=p.direction||'right';return petClips.get(p.breed)?.get(id+':'+direction)||petClips.get(p.breed)?.get('idle:right');}
function petSpriteFrame(){const c=petClip(),p=petState.pet;return c?Math.floor((p?.animTime||0)*1000/c.ms)%c.frames:0;}
function drawPetKit(ctx){if(!petState.installed||!petIsHome())return;const mat=petMatImage(),feeder=petFurnitureImages.pet_feeder;if(mat)for(const x of petMatXs())ctx.drawImage(mat,x,petLivingY()-5);if(feeder)ctx.drawImage(feeder,petLivingX(91),petLivingY()-21);if(petHover==='feeder'&&feeder)drawObjectHover(ctx,feeder,petLivingX(91),petLivingY()-21);if(petHover==='mat'&&mat)for(const x of petMatXs())drawObjectHover(ctx,mat,x,petLivingY()-5);}
const petFrameCache=new Map();
function petFrameCanvas(){const p=petState.pet,c=petClip(),img=p&&petImages.get(p.breed);if(!c||!img)return null;const frame=petSpriteFrame(),key=p.breed+':'+c.row+':'+frame;let canvas=petFrameCache.get(key);if(!canvas){canvas=document.createElement('canvas');canvas.width=32;canvas.height=28;canvas.getContext('2d').drawImage(img,frame*32,c.row*28,32,28,0,0,32,28);petFrameCache.set(key,canvas);if(petFrameCache.size>96)petFrameCache.delete(petFrameCache.keys().next().value);}return canvas;}
function drawHoldingHands(ctx,point){   // her two hands cradling it from below (user: 抱的姿势要体面)
 const left=Math.round(point.x-DW/2),d=dollCanvas({expr:'neutral',look:0,bob:0,sway:0,wave:null}).getContext('2d').getImageData(4,21,1,1).data;
 const skin=d[3]?`rgb(${d[0]},${d[1]},${d[2]})`:'#f2c6a0';
 for(const hx of [left+4,left+14]){ctx.fillStyle='#8a5a4a';ctx.fillRect(hx,point.y-2,2,3);ctx.fillStyle=skin;ctx.fillRect(hx,point.y-2,2,2);}
}
function drawPetActor(ctx,held=false){if(!petCanSee()||!!petState.pet.carried!==held)return;const img=petFrameCanvas(),point=petPoint();if(!img)return;if(!held)drawPetToy(ctx);const x=Math.round(point.x-16),y=Math.round(point.y-25);ctx.drawImage(img,x,y);if(held)drawHoldingHands(ctx,point);drawPetHearts(ctx,point);if(petHover==='pet'&&petHoverPet===petState.pet)drawObjectHover(ctx,img,x,y);}
let petHoverPet=null;   // which pet the pointer is on (petHit), so a click focuses that one
function petHit(x,y){const shapes=[];for(const q of [...petState.pets].reverse())withPet(q,()=>{if(!petIsHome()&&!petWalkActive()||!petCanSee())return;const p=petPoint();shapes.push(['pet',petFrameCanvas(),Math.round(p.x-16),Math.round(p.y-25),q]);});if(petState.installed&&petIsHome()&&!workshop?.active()){shapes.push(['feeder',petFurnitureImages.pet_feeder,petLivingX(91),petLivingY()-21]);for(const mx of petMatXs())shapes.push(['mat',petMatImage(),mx,petLivingY()-5]);}for(const [id,img,ox,oy,q]of shapes)if(img){if(!outlineCache.has(img))outlineCache.set(img,outlineShape(img));if(outlineCache.get(img).near.has(Math.floor(x-ox)+','+Math.floor(y-oy))){petHoverPet=q||null;return id;}}petHoverPet=null;return null;}

const petImageLoads=new Map();
function ensurePetImage(id){if(petImages.has(id))return Promise.resolve(petImages.get(id));if(!petImageLoads.has(id))petImageLoads.set(id,loadImg(petBreed(id).image).then(img=>{petImages.set(id,img);return img;}));return petImageLoads.get(id);}
async function loadPets(){await Promise.all(petState.pets.map(p=>ensurePetImage(p.breed)));await Promise.all(Object.entries(D.pets.furniture).map(async([id,src])=>petFurnitureImages[id]=await loadImg(src)));}
function petSnapshot(){const data=JSON.parse(JSON.stringify(petState));data.pets.forEach((d,i)=>withPet(petState.pets[i],()=>{const p=petPoint();d.position={x:p.x,y:p.y};d.motion=null;d.interaction=null;d.reservedUntil=0;delete d.pair;if(d.walk)d.walk={dest:d.walk.dest,phase:d.walk.phase,startedAt:d.walk.startedAt,until:d.walk.until};}));return data;}
function restorePets(raw){petPairNext=0;petBondNext=0;petActFor=null;petGroup=null;petMenuGroup=null;petState=PetRules.restore(raw,D.pets.breeds);for(const p of petState.pets){if(p.position){p.position.x=Math.max(18,Math.min(324,p.position.x));p.position.y=FLOOR_Y[storeyOfY(p.position.y)];}p.actionUntil=0;ensurePetImage(p.breed);}closePetHud();closePetPanel();closePetMini();petHover=null;petHoverPet=null;}
RINGS.phone.splice(RINGS.phone.length-1,0,['pet_adopt','领养宠物']);
window.addEventListener('resize',fitPetPanel);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!petPanel.hidden){e.preventDefault();closePetPanel();}});

// Human-side pet actions use the normal walking/action scheduler, so urgent
// needs can interrupt them exactly like reading or TV. They never block a call.
for(const [id,label,dur] of [['pat','摸摸宠物',10],['play','陪宠物玩',20],['groom','给宠物梳毛',16],['train','和宠物练个小动作',15],['talk','跟宠物说说话',10],['feed','检查并添粮',8],['hold','抱起宠物',12],['treat','给宠物喂零食',8],['belly','挠挠宠物的肚皮',10],['kiss','亲亲宠物',6],['photo','给宠物拍照',8],['toy','和宠物玩玩具',18]]){
 ACTS['pet_'+id]={spot:'pet_interact',label,emote:'heart',dur,log:null};EFFECT['pet_'+id]={fun:.25,social:.25};
}
D.spots.pet_interact=[0,112];
function petChoiceScores(score){const p=petState.pet;if(!petCanSee()||p.activityNow==='sleep'||p.interaction||p.reservedUntil>sim.t||sim.t<(p.nextHero??0)||hour()<7||hour()>=22||remoteSocial||sim.talk||Object.values(sim.needs).some(n=>n<40))return;
 const hungry=p.needs.hunger<35&&petState.feeder<10;
 if(hungry)score.pet_feed=130;
 else{const id=['pet_pat','pet_play','pet_groom','pet_train','pet_talk'][Math.floor(PetRules.random(petState)*5)];score[id]=p.needs.company<50?90:sim.t>(p.nextHero??0)+60?62:32;}
}
function preparePetHumanAction(act){if(act==='pet_feed'&&petState.installed){
 // Refilling belongs to the bowl. It must still work if the selected pet is asleep, perched, or in transit.
 D.spots.pet_interact=[storeyOfY(petLivingY('feeder')),petLivingX(85)];return true;
 }const p=petState.pet;if(!petCanSee()||p.activityNow==='sleep')return false;const point=petPoint();if(point.dy)return false;
 if(p.carried)dropCarriedPet();
 D.spots.pet_interact=[storeyOfY(point.y),Math.max(21,Math.min(320,point.x+(point.x>160?-17:17)))];
 p.position={x:point.x,y:point.y};p.playUntil=0;p.toyUntil=0;petStartAction('look',40);p.reservedUntil=sim.t+80;p.interaction=null;return true;
}
function onPetHumanArrive(act){const p=petState.pet;if(act==='pet_feed'){
   if(!petState.installed)return;
   petState.feeder=900;log(petText('refill'));if(petCanSee())speak(petText('hero_feed'));
   autoSave();return;
 }if(!petCanSee())return;const kind=act.slice(4);
 if(kind==='hold'){petHearts(2);p.carried=true;p.direction=(sim.facing||1)>0?'right':'left';p.motion=null;petStartAction('rest',1e6);p.needs.company=clamp(p.needs.company+12);gainPetAffinity(3,'hold');log(petText('hold'));speak(petText('hero_hold'));return;}
 if(kind==='treat'){servePetTreat(p.pendingTreat);delete p.pendingTreat;return;}p.nextHero=sim.t+75+PetRules.random(petState)*75;p.reservedUntil=sim.t+(ACTS[act]?.dur||15);
 if(kind==='play')startPetPlay();petStartAction(({pat:'nuzzle',play:petPlayAction(),groom:'sit',train:petBreed(p.breed).species==='dog'?'wag':'pounce',talk:'look',belly:'roll',kiss:'content',photo:'curious',toy:petBreed(p.breed).species==='cat'?'pounce':'run'})[kind]||'happy',ACTS[act].dur);petHearts(kind==='photo'?0:2.5);if(kind==='photo')petFlash=realClock;if(kind==='toy')startPetPlay();p.needs.company=clamp(p.needs.company+(kind==='play'?30:20));gainPetAffinity(kind==='play'?4:2,kind);log(petText(kind));speak(petText('hero_'+kind));addMood('pet_company',{diary:false,words:false});
}
function tickGuestPet(g,c){const p=petState.pet;if(!petCanSee()||g.sleeping||asleep()||sim.mode==='down'||remoteSocial||sim.talk||['bath','toilet'].includes(sim.act)){g.petVisit=null;return;}
 const visit=g.petVisit;
 if(visit){if(sim.t>=visit.until||p.status!=='home'){g.petVisit=null;return;}const gp=homeGuestPoint(g);if(!visit.started&&Math.hypot(gp.x-visit.target.x,gp.y-visit.target.y)<2){
   visit.started=true;p.reservedUntil=visit.until;petStartAction(visit.action,25);p.needs.company=clamp(p.needs.company+22);gainPetAffinity(1,'guest');
   const pool=PET_TEXT.guestTalks.map((row,i)=>row.map((t,j)=>buddyI18n.text('petLines.guest_'+i+'_'+j,{pet:p.name}))),row=nextGuestText(pool,g.usedPetTalks||(g.usedPetTalks=[]));
   g.talk={title:row[0],lines:row.slice(1),i:0,wait:.2,said:[]};log(petLabel('guest',{friend:contactName(c),name:p.name}));g.next=realClock+25;
  }return;
 }
 g.petNext??=sim.t+12+PetRules.random(petState)*15;
 if(sim.t<g.petNext||g.talk||g.walkS<g.walkLength||p.motion||p.reservedUntil>sim.t||['sleep','eat'].includes(p.activityNow))return;
 const point=petPoint(),gp=homeGuestPoint(g);if(point.dy||roomAt(point)!==roomAt(gp)||['stairs','bath'].includes(roomAt(point)))return;
 g.petNext=sim.t+40+PetRules.random(petState)*40;g.petVisit={target:{x:Math.max(23,Math.min(318,point.x+(point.x>160?-18:18))),y:point.y},until:sim.t+40,action:PetRules.random(petState)<.5?'nuzzle':'play',started:false};
 p.position={x:point.x,y:point.y};p.playUntil=0;p.toyUntil=0;petStartAction('look',40);p.reservedUntil=sim.t+40;
}

// Small object popovers carry only the task at hand; personality is shown
// in the adoption list only. In daily life it is expressed by the actor.
const petMini=petNode('section',undefined,'pet-mini');petMini.id='petMini';petMini.hidden=true;petMini.setAttribute('role','dialog');document.getElementById('widget').append(petMini);
const petMatImage=()=>petFurnitureImages['pet_mat_'+petState.matColor]||petFurnitureImages.pet_mat;
function feederDescription(amount){return petLabel(amount>600?'foodPlenty':amount>=400?'foodSome':amount>=100?'foodLow':amount>=10?'foodLast':'foodBits');}
function closePetMini(){if(petMini.hidden||petMini.classList.contains('out'))return;petMini.classList.remove('in');petMini.classList.add('out');clearTimeout(petMini._t);petMini._t=setTimeout(()=>{petMini.hidden=true;petMini.classList.remove('out');},reduceMotionUI?0:220);}
function openPetMini(kind,label){closePetHud();closePetPanel();closeRing();clearTimeout(petMini._t);petMini.classList.remove('out','in');petMini.dataset.kind=kind;petMini.setAttribute('aria-label',label);petMini.replaceChildren();petMini.hidden=false;void petMini.offsetWidth;petMini.classList.add('in');return petMini;}
function openPetFeeder(){if(!petState.installed||!petIsHome())return;const panel=openPetMini('feeder',petLabel('feeder'));panel.append(petNode('span',feederDescription(petState.feeder)),petButton(petLabel('refill'),()=>{closePetMini();if(petState.feeder>=880){speak(petLabel('alreadyFull'));return;}command('pet_feed');},'pet-refill'));fitPetMini();}
function openPetMatColors(){if(!petState.installed||!petIsHome())return;const panel=openPetMini('mat',petLabel('mat'));panel.append(petNode('strong',petLabel('mat')));const colors=petNode('div',undefined,'pet-mat-colors');for(const color of D.pets.matColors){const b=petButton('',()=>{petState.matColor=color.id;workshop?.dyeMat(color.id);for(const button of colors.children)button.setAttribute('aria-pressed',String(button.dataset.color===color.id));autoSave();render();});b.dataset.color=color.id;b.setAttribute('aria-label',petLabel('mat_'+color.id));b.setAttribute('aria-pressed',String(petState.matColor===color.id));const swatch=petNode('i');swatch.style.backgroundColor=color.color;swatch.setAttribute('aria-hidden','true');b.append(swatch,petNode('span',petLabel('mat_'+color.id)));colors.append(b);}panel.append(colors);fitPetMini();}
function fitPetMini(){if(petMini.hidden)return;if(petMini.dataset.kind==='feeder'){const h=petMini.offsetHeight,b=petMini.querySelector('.pet-refill');if(h&&h!==petMini._h){petMini._h=h;const n=Math.max(4,Math.floor(h/4)),pad=6;petMini.style.setProperty('--pm-o',roundClip(n,2));petMini.style.setProperty('--pm-o-in',roundClip(n-1,2));petMini.style.setProperty('--pm-i',roundClip(Math.max(3,n-pad/2),2));petMini.style.setProperty('--pm-i-in',roundClip(Math.max(2,n-pad/2-1),2));}}if(!petIsHome()){closePetMini();return;}if(petMini.dataset.kind==='feeder'){const label=petMini.querySelector('span'),text=feederDescription(petState.feeder);if(label.textContent!==text)label.textContent=text;}
 const mat=petMini.dataset.kind==='mat',anchor=workshop?.active()&&(mat?workshop.selectedMatPoint():workshop.petPoint('feeder')),x=anchor?anchor.x:mat?petBedX(petState.pets[0]):petLivingX(103),padding=4,w=view.offsetWidth;petMini.style.maxWidth=Math.max(0,w-padding*2)+'px';const pw=petMini.offsetWidth,ph=petMini.offsetHeight;
 petMini.style.left=view.offsetLeft+Math.max(padding,Math.min(w-pw-padding,x*scale-pw/2))+'px';petMini.style.top=view.offsetTop+Math.max(padding,Math.min(view.offsetHeight-ph-padding,((anchor?.y??petLivingY(mat?'mat':'feeder'))-28)*scale-ph))+'px';
}
function openPetInteractions(){openPetHud();}
document.addEventListener('pointerdown',e=>{if(!petMini.hidden&&!petMini.contains(e.target))closePetMini();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePetMini();});
