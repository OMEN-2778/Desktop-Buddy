// A world's people keep their identity; only acquaintances appear in the HUD.
function makeSocialWorld(){
  let seed=2778;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),take=a=>a[Math.floor(random()*a.length)];
  const names=new Set(LEGACY_CONTACT_SEEDS.map(c=>c.name)),looks=new Set(),world=LEGACY_CONTACT_SEEDS.filter(c=>!c.family).map(c=>({id:c.id,name:c.name,look:doll.normalize(c.look),child:false}));
  const displayed=new Set(names);
  for(let i=world.length;i<200;i++){
    const gender=i%2?'m':'f',pool=doll.NAMES[gender].filter(n=>!names.has(n)),raw=doll.drawName(pool,random);
    names.add(raw);
    // A pair of different characters may have identical pinyin. Keep the same
    // seeded draw count so changing the locale never rerolls outfits or IDs.
    let name=doll.rolledName(raw);
    if(displayed.has(name))name=pool.map(doll.rolledName).find(v=>!displayed.has(v))||name;
    displayed.add(name);
    let lk,key;do{const colors=D.doll.swatches,options=D.doll.options;
      lk=doll.normalize({...doll.PRESETS[gender],name,gender,style:take(options.style.filter(o=>D.doll.shortStyles.includes(o[0])===(gender==='m')))[0],eyes:take(options.eyes)[0],topStyle:take(options.top)[0],bottomStyle:take(options.bottom)[0],socks:take(options.socks)[0],acc:random()<.35?[take(options.acc)[0]]:[],hair:take(colors.hair)[1],skin:take(colors.skin)[1],top:take(colors.cloth)[1],bottom:take(colors.cloth)[1],eye:take(colors.eye)[1]});
      key=JSON.stringify({...lk,name:undefined});
    }while(looks.has(key));looks.add(key);world.push({id:'person_'+i,name,look:lk,child:i%9===0});
  }for(const p of world)p.personality=seededPersonality(p.id);return world;
}
socialState.world=makeSocialWorld();socialState.archive={};socialState.decayDay=Math.floor(sim.t/1440);socialState.nextVisit=sim.t+1440;socialState.guest=null;
const socialSheet=document.createElement('section');socialSheet.className='social-sheet';socialSheet.hidden=true;socialSheet.setAttribute('role','dialog');socialSheet.setAttribute('aria-modal','true');socialSheet.setAttribute('aria-labelledby','socialSheetTitle');document.getElementById('widget').append(socialSheet);
let sheetReturnFocus=null;
const visitOffer={id:null,reason:null,deadline:0,timer:0,frame:0};
function cancelVisitOffer(){clearTimeout(visitOffer.timer);cancelAnimationFrame(visitOffer.frame);Object.assign(visitOffer,{id:null,reason:null,deadline:0,timer:0,frame:0});}
function fitSocialSheet(){socialSheet.classList.toggle('friend-stay-tiny',view.offsetHeight<100);overHouse(socialSheet);socialSheet.style.setProperty('--cs',Math.max(.35,Math.min(1.35,view.offsetHeight/280,view.offsetWidth/500)));}
function socialDialogHolds(){
  // A resolved visit offer may still be fading out as the game schedules the guest.
  return !socialSheet.hidden&&(!!visitOffer.id||!socialSheet.matches('.visit-offer.ios-out'));
}
function closeSocialSheet(){cancelVisitOffer();socialSheet.hidden=true;if(sheetReturnFocus?.isConnected&&!sheetReturnFocus.closest('[inert]'))sheetReturnFocus.focus({preventScroll:true});}
function openSocialSheet(title){
  cancelVisitOffer();socialSheet.className='social-sheet';fitSocialSheet();
  if(socialSheet.hidden || !socialSheet.contains(document.activeElement))sheetReturnFocus=document.activeElement;setContactsOpen(false);closeRing();closePicker();setDiaryOpen(false);setSettingsOpen(false);socialSheet.replaceChildren();
  const heading=document.createElement('h3');heading.id='socialSheetTitle';heading.textContent=title;socialSheet.append(heading);
  const close=document.createElement('button');close.type='button';close.className='social-sheet-close';close.textContent=uiLabel('关闭');close.onclick=closeSocialSheet;socialSheet.append(close);socialSheet.hidden=false;window.popFrom?.(socialSheet);close.focus({preventScroll:true});return socialSheet;
}
socialSheet.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();if(!visitOffer.id&&!socialSheet.classList.contains('overnight-sheet'))closeSocialSheet();}if(e.key==='Tab'){const buttons=[...socialSheet.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);if(e.shiftKey&&i===0){e.preventDefault();buttons.at(-1).focus();}else if(!e.shiftKey&&i===buttons.length-1){e.preventDefault();buttons[0].focus();}}});
function socialContent(sheet){const content=document.createElement('div');content.className='social-sheet-content';sheet.append(content);return content;}
function memoryLines(said){
  if(!Array.isArray(said))return;
  return said.filter(line=>Array.isArray(line)&&typeof line[1]==='string')
    .slice(-30).map(([who,text])=>[!!who,text.slice(0,500)]);
}
function addSocialMemory(c,title,text,said){
  if(!c)return;
  const dialogue=memoryLines(said);
  c.memories||=[];const last=c.memories.at(-1);if(!dialogue?.length&&last&&last.title===title&&Math.abs(last.t-sim.t)<60)return;
  c.memories.push({t:sim.t,title,text,dialogue});
}
const socialOfferText=(key,vars,lang)=>buddyI18n.text('chatOffer.'+key,vars,lang);
function showSocialMemories(id){
  const c=socialState.contacts.find(c=>c.id===id);if(!c)return;
  const sheet=openSocialSheet(hudText("memories",{name:displayContact(c)})),list=document.createElement('ol'),content=socialContent(sheet);list.className='social-memories';
  const profile=document.createElement('button');profile.type='button';profile.textContent=uiLabel('性格');profile.title=uiLabel('性格');profile.className='social-heading-action';profile.onclick=()=>showPersonality(c.id);sheet.classList.add('with-heading-action');sheet.append(profile);
  const summary=document.createElement('p');summary.textContent=c.family?personalityTraits(c).map(uiLabel).join(' · '):c.personalitySeen?.length?PERSONALITY_AXES.filter(a=>c.personalitySeen.includes(a[0])).map(a=>personalityLabel(a,personalityOf(c)[a[0]])).map(uiLabel).join(' · '):uiLabel('还不太了解：聊聊天，慢慢认识彼此。');content.append(summary);
  if(!c.memories?.length){const p=document.createElement('p');p.textContent=uiLabel('共同的故事还没写下。下一次认真聊天，或者一起度过一段时光，就从这里开始。');content.append(p);}
  for(const memory of [...(c.memories||[])].reverse()){
    const row=document.createElement('li'),time=document.createElement('time'),title=document.createElement('strong'),text=document.createElement('p');
    const stamp=`${String(Math.floor(memory.t/60)%24).padStart(2,'0')}:${String(Math.floor(memory.t)%60).padStart(2,'0')}`;
    time.textContent=socialOfferText('archive',{day:Math.floor(memory.t/1440)+1,time:displayTime(stamp)});
    title.textContent=memory.title;text.textContent=memory.text;row.append(time,title,text);list.append(row);
  }content.append(list);
}
function worldNpcIdentity(role){
  if(role==='bartender'&&!window.household?.resident('person_10')&&friendOutingState?.id!=='person_10')return socialState.world.find(c=>c.id==='person_10');
  const occupied=new Set((life.npcs||[]).map(n=>n.personId));if(typeof barScene!=='undefined'&&barScene){for(const n of [barScene.bartender,...(barScene.guests||[])])if(n)occupied.add(n.personId);}
  if(friendOutingState)occupied.add(friendOutingState.id);
  const pool=socialState.world.filter(c=>c.child===(role==='kid')&&!window.household?.resident(c.id)&&!occupied.has(c.id)&&!(c.look.style===look.style&&c.look.hair===look.hair));return pick(pool.length?pool:socialState.world.filter(c=>!window.household?.resident(c.id)));
}
function meetWorldNpc(n){
  if(window.household?.resident(n.personId))return null;
  const person=socialState.world.find(c=>c.id===n.personId);if(!person)return null;
  let c=socialState.contacts.find(c=>c.id===person.id);
  if(!c){c={...person,family:null,affinity:8,lastContact:sim.t,lastSeen:sim.t,metAt:sim.t,byPlayer:!!(life.talkQ?.manual&&life.talkQ.n===n),memories:[...(socialState.archive[person.id]?.memories||[])]};const returning=!!socialState.archive[person.id];socialState.contacts.push(c);delete socialState.archive[person.id];
    const text=`在${({park:'公园',bar:'酒吧',mall:'商场',front:'街边',beach:'码头',summer_test:'草帽湾',spring_test:'茵菲谷'})[sim.place]||'路上'}和${c.name}聊了几句，${returning?'重新':'第一次'}交换了联系方式。`;log(text);addSocialMemory(c,returning?'再次遇见':'第一次认识',text);discoverPersonality(c);
  }else{c.lastSeen=sim.t;c.forgotten=false;finishContactTalk(c.id,'meet');}
  contactsSig='';return c;
}
function socialLevel(c){return c.affinity>90?'best':c.affinity>=60?'close':c.affinity>=20?'friend':'familiar';}
function socialTalkPool(kind,c){
  if(!c.family&&(c.affinity<20||c.affinity<45&&(c.contactCounts?.[kind]||0)<2)&&SOCIAL_DIALOGUE.early[kind])return SOCIAL_DIALOGUE.early[kind].map((t,i)=>({...t,early:true,id:'social_early_'+kind+'_'+i}));
  const level=socialLevel(c),entries=SOCIAL_TEXT.conversations[level];
  const conversations=entries.map(([title,...lines],i)=>({title,lines:[...lines],id:'social_'+level+'_'+i}));
  if(level!=='familiar')conversations.push(...(CHATS[kind]?.friend?.talks||[]));
  if(level!=='familiar')conversations.push(...personalityConversationPool(c,kind));
  return [...new Map(conversations.map(t=>[t.title,t])).values()];
}
for(const [level,entries] of Object.entries(SOCIAL_TEXT.conversations))entries.forEach((entry,i)=>{ML['social_'+level+'_'+i]={name:{familiar:'慢慢熟悉',friend:'聊得来',close:'有人懂我',best:'一直在身边'}[level],emo:'happy',pts:level==='best'?3:2,min:150};});
SOCIAL_TEXT.visitEvents.forEach(([name,text,say,emo],i)=>{ML['home_guest_event_'+i]={name,emo,pts:2,min:120};});
function socialRejected(c,reason){
  if(!c||c.family)return;
  const day=Math.floor(sim.t/1440);if(c.rejectDay!==day){c.rejectDay=day;c.rejectLoss=0;}
  const loss=Math.min(1,2-(c.rejectLoss||0));if(loss<=0)return;c.rejectLoss=(c.rejectLoss||0)+loss;
  c.affinity=Math.max(0,c.affinity-loss);contactsSig='';
  log(`${contactName(c)}${reason}，这次没聊上。`);
  if(c.affinity<=0)removeSocialContact(c,'好久没联系了。');
}
function removeSocialContact(c,reason){
  if(c.kin){c.affinity=Math.max(1,c.affinity);return;}
  if(c.family)return;if(socialState.guest?.id===c.id)endHomeVisit('改天再来坐坐。',false);
  addSocialMemory(c,'暂时走散',reason);socialState.archive[c.id]={...c,affinity:0};socialState.contacts=socialState.contacts.filter(p=>p.id!==c.id);contactsSig='';
  if(selectedContact===c.id)closeContactActions();log(`和${contactName(c)}渐渐失去了联系。`);if(moodrow.classList.contains('contacts-open'))fillContacts();
}
function tickSocialDecay(){
  const day=Math.floor(sim.t/1440);if(day<=socialState.decayDay)return;
  const previous=socialState.decayDay;socialState.decayDay=day;
  for(const c of [...socialState.contacts]){
    if(c.family||c.kin||window.loveBook?.status(c)==='dating')continue;
    const lastDay=Math.floor((c.lastContact??c.metAt??sim.t)/1440),days=Math.max(0,day-Math.max(previous,lastDay+4));
    if(!days)continue;const old=contactRelation(c);c.affinity=Math.max(0,c.affinity-days*personalityDecay(c));contactsSig='';
    if(c.affinity<10&&sim.t-(c.lastSeen??c.metAt??sim.t)>7*1440)c.forgotten=true;
    if(c.affinity<=5&&!c.farewellTried){c.farewellTried=true;if(Math.random()<.12)c.farewellPending=true;}
    if(c.farewellPending&&c.affinity<=0)c.affinity=1;
    if(c.affinity<=0)removeSocialContact(c,'许多天没再说上话，这段联系慢慢淡了。');
    else if(old!==contactRelation(c)){const text=`这些天没和${c.name}联系，从${old}慢慢变成了${contactRelation(c)}。`;log(text);addSocialMemory(c,'关系渐渐疏远',text);}
  }if(moodrow.classList.contains('contacts-open'))fillContacts();
}
function socialCallDue(c){const gap=c.family?1440:c.affinity>90?600:c.affinity>=60?1080:c.affinity>=20?1800:3600;return sim.t-(c.lastIncoming??-Infinity)>=gap*personalityCallFactor(c);}
function socialLifeSnapshot(){return {homeSeed:friendHomeSeed,homes:friendHomes,friendVisit:friendVisitSnapshot(),friendOuting:friendOutingSnapshot(),heroPersonality:{...heroPersonality},heroPersonalityChosen,namePoolVersion:2,worldStyleVersion:2,world:socialState.world,archive:socialState.archive,decayDay:socialState.decayDay,nextVisit:socialState.nextVisit,guest:socialState.guest?{...socialState.guest,npc:undefined}:null};}
function restoreSocialLife(data){
  restoreFriendHomes(data);
  socialState.world=makeSocialWorld();
  const worldData=new Map((Array.isArray(data?.world)?data.world:[]).filter(p=>p&&typeof p.id==='string'&&typeof p.name==='string').map(p=>[p.id,p]));
  // Existing friends and archived memories keep their identities; only unmet people
  // receive the revised pool once when an older save is opened.
  const known=new Map([...Object.values(data?.archive||{}),...socialState.contacts].map(c=>[c.id,c]));
  const used=new Set([...known.values()].map(c=>c.name));
  for(const p of socialState.world){
    const saved=worldData.get(p.id)||known.get(p.id),keep=data?.namePoolVersion===2||known.has(p.id);
    if(saved){const fresh=p.look;p.look=doll.normalize(saved.look);
      if(data?.worldStyleVersion!==2&&!known.has(p.id))p.look=doll.normalize({...p.look,style:fresh.style,acc:fresh.acc});
    }
    if(keep&&saved){p.name=doll.cleanName(known.get(p.id)?.name||saved.name)||p.name;used.add(p.name);}
  }
  for(const p of socialState.world){if(data?.namePoolVersion===2||known.has(p.id))continue;
    const pool=doll.NAMES[p.look.gender].map(doll.rolledName).filter(n=>!used.has(n));
    if(!pool.includes(p.name))p.name=pool[0]||p.name;
    used.add(p.name);p.look.name=p.name;
  }
  // A character created with the editor can belong to a background member.
  // Keep the shared NPC even if the foreground member hasn't met them yet.
  const ids=new Set(socialState.world.map(p=>p.id));
  for(const [id,v] of worldData)if(/^kin_[a-z0-9]+$/.test(id)&&!ids.has(id)&&v.name.trim()){
    socialState.world.push({id,name:v.name.slice(0,24),look:doll.normalize(v.look),child:false});
  }
  restoreContactHistory(data);
  restorePersonalities(data);window.peopleBook?.syncWorld();restoreFriendOuting(data?.friendOuting,false);closeSocialSheet();
}

// Switching people restores only relationship state. The world, NPC homes,
// travel state and shared quest flags belong to the desktop save.
function restoreContactHistory(data){
  const memories=value=>Array.isArray(value)?value.filter(m=>m&&Number.isFinite(m.t)&&typeof m.title==='string'&&typeof m.text==='string').map(m=>({t:m.t,title:m.title.slice(0,100),text:m.text.slice(0,2000),dialogue:memoryLines(m.dialogue)})):[];
  socialState.archive={};for(const [id,c]of Object.entries(data?.archive||{})){if(!socialState.world.some(p=>p.id===id)||!c||typeof c!=='object')continue;socialState.archive[id]={id,name:socialState.world.find(p=>p.id===id).name,memories:memories(c.memories)};}
  for(const c of socialState.contacts){const saved=(Array.isArray(data?.contacts)?data.contacts:[]).find(p=>p&&p.id===c.id)||{};if(window.peopleBook)peopleBook.loadContact(c,saved);
    if(typeof saved.lastTopic==='string')c.lastTopic=saved.lastTopic.slice(0,256);
    c.memories=memories(saved.memories);for(const key of ['metAt','lastSeen','lastIncoming','rejectDay','rejectLoss','lastVisitOffer'])c[key]=Number.isFinite(saved[key])?saved[key]:key==='rejectLoss'?0:null;
    c.contactCounts={};for(const key of SOCIAL_CHANNELS)c.contactCounts[key]=Number.isFinite(saved.contactCounts?.[key])?Math.max(0,Math.min(10000,Math.floor(saved.contactCounts[key]))):0;
    c.parentVisitRoll=saved.parentVisitRoll&&Number.isInteger(saved.parentVisitRoll.period)?{period:saved.parentVisitRoll.period,available:saved.parentVisitRoll.available===true}:null;c.parentLastVisit=Number.isFinite(saved.parentLastVisit)?saved.parentLastVisit:null;c.bedTalkSeen=Array.isArray(saved.bedTalkSeen)?saved.bedTalkSeen.filter(t=>typeof t==='string').slice(-100):[];
    c.child=!!socialState.world.find(p=>p.id===c.id)?.child;c.forgotten=!c.family&&!!saved.forgotten;c.farewellTried=!!saved.farewellTried;c.farewellPending=!!saved.farewellPending;c.byPlayer=!!saved.byPlayer;window.loveBook?.restore(c,saved);
  }
  socialState.decayDay=Number.isInteger(data?.decayDay)?data.decayDay:null;
  socialState.nextVisit=Number.isFinite(data?.nextVisit)?data.nextVisit:null;socialState.guest=null;
  const guest=data?.guest;if(guest&&socialState.contacts.some(c=>c.id===guest.id)&&Number.isFinite(guest.until)){
    socialState.guest={id:guest.id,phase:['scheduled','entering','visiting','leaving'].includes(guest.phase)?guest.phase:'scheduled',at:Number.isFinite(guest.at)?guest.at:sim.t,until:guest.until,s:Number.isFinite(guest.s)?guest.s:0,next:0,said:[],count:0,activity:guest.activity||'chat'};
      restoreHomeVisitProgress(socialState.guest,guest);
  }
}
D.spots.host=[D.spots.sofa[0],D.spots.sofa[1]-6,'sit'];
ACTS.host={spot:'host',label:'招待朋友',emote:'chat',dur:45,log:null};EFFECT.host={social:.3,fun:.2};D.seatLifts.host=4;
const guestBubble=makeNpcPill(document.getElementById('widget'));guestBubble.hidden=true;
function homeVisitActive(){return sim.place==='home'&&socialState.guest?.phase==='visiting';}
function homeGuestPresent(){const g=socialState.guest;return sim.place==='home'&&((!!g&&['entering','visiting','leaving'].includes(g.phase))||(g?.phase==='scheduled'&&g.at-sim.t<=180)||friendOutingWaiting());}   // a visit booked for tomorrow doesn't keep her in all evening
function visitNotice(title,text){
  const sheet=openSocialSheet(title),p=document.createElement('p');p.textContent=text;socialContent(sheet).append(p);return sheet;
}
function inviteHome(id,proactive=false){
  const c=socialState.contacts.find(c=>c.id===id);if(!c){visitNotice(socialOfferText('busy'),socialOfferText('unavailable'));return false;}
  if(declineJianVisit(c))return false;
  if(friendVisit&&!atFriendHome()){visitNotice(socialOfferText('visiting'),socialOfferText('visitingHint'));return false;}
  if(friendOutingState){visitNotice(socialOfferText('plans'),socialOfferText('plansHint'));return false;}
  let reason='',other;
  if(sim.mode==='down')reason='down';
  else if(asleep())reason='asleep';
  else if(socialState.guest){
    other=socialState.contacts.find(p=>p.id===socialState.guest.id);
    reason=socialState.guest.phase==='scheduled'?'scheduled':'present';
  }else if(socialBusy(false,!proactive))reason='chatting';
  else if(wiping||cardHolds())reason='task';
  else if(sim.needs.energy<20||sim.needs.hunger<20)reason='needs';
  else if(!c.family&&c.affinity<20)reason='unfamiliar';
  if(reason){
    const visitorName=reason==='unfamiliar'?c.name:null;
    // Preserve the original diary entry, including names saved by the player.
    log(socialOfferText(reason,{name:visitorName??(other?contactName(other):'另一位客人')},'zh-CN'));
    visitNotice(socialOfferText('busy'),socialOfferText(reason,{name:visitorName??(other?displayContact(other):socialOfferText('guest'))}));
    return false;
  }
  if(!c.family&&(hour()<8||hour()>=21)){
    const period=hour()>=5&&hour()<8?'early':'late',text=pick(HOME_VISIT_TEXT.inviteRest[period]);
    showSay(text,contactName(c)+'：',c);log(`约${contactName(c)}来家里坐坐，对方这会儿不方便，改天再约。`,null,[[contactName(c)+'：',text]]);return false;
  }
  const trip=c.family?parentVisitPlan(c,proactive):null;if(c.family&&!trip)return false;
  const minutes=trip?trip.minutes:personalityOf(c).care>25?18:12+Math.floor(Math.random()*14),at=sim.t+minutes;
  socialState.guest={id,phase:'scheduled',at,until:at+150,s:0,next:0,said:[],count:0,usedTalks:[],usedEvents:[],activity:'chat',proactive,familyTrip:!!trip};
  socialState.nextVisit=sim.t+1440;log(`${contactName(c)}答应来家里坐坐，预计 ${minutes} 分钟后到达。`);showSay(trip?trip.reply:socialOfferText('eta',{minutes}),displayContact(c)+'：',c);
  if(sim.place!=='home'&&minutes<=180){
    log('约了朋友来家里，先动身回家等对方。');
    if(atFriendHome())leaveFriendHome('和朋友说好到自己家坐坐，先回家准备。');
    else{stopNpcTalk('',false);sim.dest=null;sim.queue=[];command('go_home');}
  }
  if(!speed){const sheet=visitNotice(socialOfferText('paused'),socialOfferText('waiting',{name:displayContact(c),minutes})),resume=document.createElement('button');resume.type='button';resume.textContent=socialOfferText('resume');resume.onclick=()=>{closeSocialSheet();speed=3;syncUI();};sheet.append(resume);}
  return true;
}
function endHomeVisit(reason='今天聊得很开心，下次再来。',completed=true){
  const g=socialState.guest;if(!g)return;const c=socialState.contacts.find(c=>c.id===g.id);
  if(g.phase==='scheduled'){const text=`和${c?contactName(c):'朋友'}约好了改天再来。`;log(text);showSay(text);socialState.guest=null;return;}
  if(g.phase==='leaving')return;
  if(c){const text=`${contactName(c)}来家里做客，${g.count?`一起聊起了${g.count}件小事，`:''}${reason}`;log(text,null,g.said?.length?g.said:undefined);addSocialMemory(c,'来家里做客',text);if(completed)finishContactTalk(c.id,'visit');}
  const from=homeGuestPoint(g);g.exitRoute=planRoute(from.x,from.y,D.spots.front_door[1],FLOOR_Y[D.spots.front_door[0]]);g.exitS=0;g.exitLength=routeLength(g.exitRoute);
  g.phase='leaving';g.talk=null;g.sleeping=false;g.bedTalk=null;guestBubble.hidden=true;
  if(sim.act==='host'){sim.act=null;sim.mode='idle';sim.idleUntil=sim.t+1;sim.queue=[];}
}
function homeGuestSay(text,c){guestBubble.hidden=true;showSay(text,contactName(c)+'：',c);}
function guestNpc(g){const c=socialState.contacts.find(c=>c.id===g.id);if(!c)return null;
  if(!g.npc||g.npc.look!==c.look)g.npc={look:c.look,ramps:doll.rampsOf(c.look),cache:new Map(),kid:!!c.child};return g.npc;}
function homeGuestPoint(g){if(g.phase==='leaving'&&g.exitRoute)return routePos(g.exitRoute,g.exitS);if(g.phase==='visiting'&&g.position)return g.position;const from=D.spots.front_door[1],to=D.spots.sofa[1]+13;return {x:from+(to-from)*g.s,y:FLOOR_Y[0]};}
function drawHomeGuest(ctx){
  const g=socialState.guest;if(!g||g.phase==='scheduled'||sim.place!=='home')return;const n=guestNpc(g);if(!n)return;
  if(drawSleepingGuest(ctx,g,cForGuest(g)))return;
  const p=homeGuestPoint(g),moving=g.phase!=='visiting'||g.walkS<g.walkLength;
  const sit=!g.petVisit&&!moving&&(workshop?.active()?workshop.seatAt(p):['living','kitchen'].includes(roomAt(p))||roomAt(p)==='study'&&Math.abs(p.x-D.spots.guest_study[1])<2),fr={expr:sit?'happy':'neutral',look:p.dy?0:Math.sign(here().x-p.x),bob:moving?Math.floor(realClock*5)%2:0,sway:Math.floor(realClock*3)%2,wave:null};
  if(sit&&!workshop?.active()&&roomAt(p)==='kitchen'){
    // A second seat at the table, drawn behind the guest's seated lower body.
    const x=Math.round(p.x),y=Math.round(p.y);ctx.fillStyle='#5d3831';ctx.fillRect(x-6,y-7,2,8);ctx.fillRect(x+4,y-7,2,8);
    ctx.fillStyle='#87573e';ctx.fillRect(x-7,y-9,14,3);ctx.fillStyle='#b0674f';ctx.fillRect(x-6,y-9,12,1);
  }
  if(g.petVisit?.started){fr.expr='happy';fr.wave=Math.floor(realClock*2)%2;}
  const pose=g.petVisit?.started?'sit':sit?'sit':moving?['walkL','stand','walkR','stand'][Math.floor(realClock*6)%4]:'stand';
  ctx.drawImage(npcCanvas(n,fr,pose,!!(moving&&p.dy<0)),Math.round(p.x-DW/2),Math.round(p.y-DH+1-(sit?4:0)));
  if(!guestBubble.hidden)positionNpcPill(guestBubble,p.x,p.y-DH-8);
}
function nextGuestText(pool,seen){
  let fresh=pool.filter(row=>!seen.includes(row[0]));
  if(!fresh.length){
    const titles=new Set(pool.map(row=>row[0])),recent=seen.filter(title=>titles.has(title)).slice(-Math.min(3,pool.length-1));
    // Recycling a small seasonal pool must not erase the larger everyday history.
    for(let i=seen.length-1;i>=0;i--)if(titles.has(seen[i])&&!recent.includes(seen[i]))seen.splice(i,1);
    fresh=pool.filter(row=>!seen.includes(row[0]));
  }
  const row=pick(fresh.length?fresh:pool);seen.push(row[0]);return row;
}

function tickHomeVisit(dt){
  const g=socialState.guest;if(!g)return;const c=socialState.contacts.find(c=>c.id===g.id);if(!c){socialState.guest=null;guestBubble.hidden=true;return;}
  if(!guestBubble.hidden&&realClock>Number(guestBubble.dataset.until))guestBubble.hidden=true;
  if(g.phase==='scheduled'){
    if(sim.t<g.at)return;
    if(sim.place!=='home'||asleep()||sim.mode==='down'||sim.needs.energy<20||sim.needs.hunger<10){if(sim.t>g.until)endHomeVisit('改天再来。',false);return;}
    gameAudio.sound('bell',.35);gameAudio.sound('door',.18,{spatial:{x:D.spots.front_door[1],y:FLOOR_Y[0],room:'living'}});
    setTimeout(()=>gameAudio.sound('fabric',.12,{spatial:{x:D.spots.front_door[1],y:FLOOR_Y[0],room:'living'},valid:()=>sim.place==='home'&&socialState.guest?.id===g.id}),700);
    g.phase='entering';g.s=0;g.until=sim.t+(g.familyTrip?300:150);g.arrivedAt=sim.t;if(g.familyTrip)c.parentLastVisit=sim.t;c.lastSeen=sim.t;c.forgotten=false;contactsSig='';log(`${contactName(c)}到了，换好鞋走进客厅。`);showSay(`你来啦，进来坐！`);
  }
  if(g.phase==='entering'||g.phase==='leaving'){
    if(sim.place!=='home'){socialState.guest=null;guestBubble.hidden=true;return;}
    if(g.phase==='leaving'&&g.exitRoute){g.exitS=Math.min(g.exitLength,g.exitS+WALK*Math.min(speed,4)*dt);if(g.exitS>=g.exitLength){socialState.guest=null;guestBubble.hidden=true;}return;}
    const distance=Math.max(1,Math.abs(D.spots.front_door[1]-D.spots.sofa[1]-13)),direction=g.phase==='entering'?1:-1;
    g.s=Math.max(0,Math.min(1,g.s+direction*WALK*Math.min(speed,4)*dt/distance));
    if(g.phase==='leaving'&&g.s<=0){socialState.guest=null;guestBubble.hidden=true;return;}
    if(g.phase==='entering'&&g.s>=1){g.phase='visiting';g.next=realClock+3;if(sim.mode==='idle'&&!sim.windup)command('host');}return;
  }
  if(tickOvernightVisit(g,c,dt))return;
  if(sim.place!=='home'||(!g.overnight?.accepted&&(asleep()||sim.needs.energy<20||sim.needs.hunger<12||hour()>=22))||sim.mode==='down'){endHomeVisit(sim.place!=='home'?'主角要出门，约好下次再聚。':'先好好照顾自己，我们下次再聊。');return;}
  if(sim.t>=g.until){endHomeVisit();return;}
  moveHomeGuest(g,dt);
  tickGuestPet(g,c);
  if(sim.act==='host'&&sim.needs.hunger<35){sim.player=false;startAct('cook');}
  else if(sim.act==='host'&&sim.needs.hygiene<20){sim.player=false;startAct('bath');}
  if(!homeGuestCanTalk(g)){if(g.talk)g.talk.wait=Math.max(.5,g.talk.wait);return;}
  if(g.talk){const tk=g.talk;tk.wait-=dt;if(tk.wait>0)return;
    if(tk.i>=tk.lines.length){g.count++;finishContactTalk(c.id,'visit-chat');log(`和${contactName(c)}在家聊起「${tk.title}」。`,null,tk.said);addSocialMemory(c,tk.title,`${contactName(c)}来家里时，${tk.said.map(([,s])=>s).join(' ')}`,tk.said);g.talk=null;g.next=realClock+4+Math.random()*6;return;}
    const raw=tk.lines[tk.i++],other=raw.startsWith('>'),text=fill(raw.replace(/^>/,''),{主角:nameOf(),朋友:contactName(c)});if(other)homeGuestSay(text,c);else showSay(text);tk.said.push([other?contactName(c)+'：':'',text]);g.said.push([other?contactName(c)+'：':'',text]);tk.wait=3+text.length*.04;return;
  }
  if(realClock<g.next)return;g.usedTalks||=[];g.usedEvents||=[];
  if(Math.random()<.35){const [title,text,say,emo]=nextGuestText(SOCIAL_TEXT.visitEvents.filter(socialTalkFits),g.usedEvents),vars={朋友:contactName(c)};log(fill(text,vars));showSay(say);addMood('home_guest_event_'+SOCIAL_TEXT.visitEvents.findIndex(row=>row[0]===title),{diary:false,words:false});addSocialMemory(c,title,fill(text,vars));g.next=realClock+14;}
  else {
    let talk=window.peopleBook?.visitExchange(c)||window.liweiStory?.visitExchange(c);
    if(!talk){
      const [title,...lines]=nextGuestText(homeGuestTalkPool(g,c),g.usedTalks);
      talk={title,lines:personalityTalk(lines,c,'visit')};
    }
    g.talk={...talk,i:0,wait:.4,said:[]};
  }
}
// owner 2026-11-11: left idle for days, friendships must not all fade. Wherever she is, when free she
// phones the friend she hasn't talked to longest (≥2.5 days, before the 4-day decay starts). Such a call
// only keeps things as they are: friends she met by herself wobble (-1/0/+1), friends the player
// introduced her to (byPlayer) creep up +1. A call the player starts from 人脉 gives more (finishContactTalk).
let keepNext=0;
function tickKeepInTouch(){
  if(sim.t<keepNext)return;keepNext=sim.t+45;
  const h=hour();if(h<9||h>=22||remoteSocial||phoneCall.phase!=='idle'||!canReceiveCall()||['bath','toilet','sleep','season_shower'].includes(sim.act))return;
  const since=c=>sim.t-(c.lastContact??c.metAt??sim.t);
  const due=socialState.contacts.filter(c=>!c.family&&c.id!=='preview_friend'&&since(c)>=3600&&!contactWithHero(c.id)).sort((a,b)=>since(b)-since(a));
  if(!due.length)return;
  const kid=due.find(c=>c.child);if(kid){kid.lastContact=sim.t;contactsSig='';return;}   // no phone calls to children: she says hi next time she sees them
  const c=due[0],kind=weighted([['text',3],['call',2],['video',1]]);
  keepCallId=c.id;try{if(startContactTalk(c.id,kind))keepNext=sim.t+120;}finally{keepCallId=null;}
}
function tickSocialLife(dt){
  if(socialDialogHolds()||phoneHolds()||!speed||cardHolds()||wiping)return;
  const day=Math.floor(sim.t/1440);if(socialState.decayDay===null){socialState.decayDay=day;for(const c of socialState.contacts){c.metAt??=sim.t;c.lastSeen??=sim.t;}}
  tickSocialDecay();tickKeepInTouch();tickHomeVisit(dt);
  if(!Number.isFinite(socialState.nextVisit))socialState.nextVisit=sim.t+1440;
  if(friendVisit||friendOutingState||sim.t<socialState.nextVisit||socialState.guest||!canReceiveCall()||sim.place!=='home'||hour()<10||hour()>=20)return;
  socialState.nextVisit=sim.t+720+Math.random()*720;
  const eligible=sortedContacts().filter(c=>c.id!=="autumn_jian"&&(c.family?familyMayOfferVisit(c):c.affinity>=20)&&sim.t-(c.lastVisitOffer??-Infinity)>2*1440*personalityCallFactor(c));
  if(eligible.length&&Math.random()<.4){const c=pick(eligible);c.lastVisitOffer=sim.t;requestIncomingCall(c.id,'visit');}
}
function resolveVisitOffer(action,automatic=false){
  if(!visitOffer.id)return;
  const c=socialState.contacts.find(p=>p.id===visitOffer.id),reason=visitOffer.reason;
  cancelVisitOffer();closeSocialSheet();if(!c)return;
  if(action==='accept'){
    log(`${automatic?'稍想了一下，':'回应了'}${contactName(c)}「${reason[0]}」的来访请求：${reason[2]}。`);inviteHome(c.id,true);
  }else if(action==='decline'){
    log(`${automatic?'稍想了一下，礼貌婉拒了':'礼貌婉拒了'}${contactName(c)}「${reason[0]}」的来访请求：${reason[3]}。`);
    showSay(socialOfferText('later'),displayContact(c)+'：',c);
  }else if(action==='ignore'&&!automatic){
    log(`暂时没有回应${contactName(c)}「${reason[0]}」的来访请求。`);
    if(!c.family&&Math.random()<.3)socialRejected(c,'的来访请求一直没有得到回应');
  }
}
// Display only. Timers and diary entries use the unmodified reason array.
function visitOfferLines(reason){
  if(buddyI18n.locale==='zh-CN')return reason;
  const i=SOCIAL_TEXT.visitReasons.indexOf(reason);
  const key=i>=0?'reason'+i:['family','thoughtful','balanced','nearby'].find(k=>socialOfferText(k+'.title',{},'zh-CN')===reason[0]);
  if(!key)return reason;
  return ['title','ask','accept','decline'].map((field,j)=>{
    const id=key+'.'+field;
    return socialOfferText(id,{},'zh-CN')===reason[j]?socialOfferText(id):reason[j];
  });
}
function showVisitOffer(c,reason=null,byPhone=false){
  if(declineJianVisit(c))return;
  // Most visits are simply about company, with a smaller variety of funny excuses.
  if(c.family&&!reason)reason=['想坐车来看看你','这阵子能挪出半天，想坐车去看看你。你今天在家吗？','好呀，我在家等你','这次有点不巧，咱们另约一天'];
  reason||=Math.random()<.45?personalityVisitReason(c):Math.random()<.72?SOCIAL_TEXT.visitReasons[0]:pick(SOCIAL_TEXT.visitReasons.slice(1));
  const [title,ask,yes,no]=visitOfferLines(reason),name=displayContact(c);
  const sheet=openSocialSheet(`${name} · ${title}`);sheet.classList.add('visit-offer');sheet.querySelector('.social-sheet-close').remove();
  const heading=sheet.querySelector('h3'),copy=document.createElement('div'),portrait=document.createElement('canvas'),p=document.createElement('p'),ignore=document.createElement('button'),actions=document.createElement('div'),clock=document.createElement('i');
  copy.className='visit-copy';p.textContent=(buddyI18n.locale==='en'?'':'：')+ask;copy.append(heading);
  if(byPhone){sheet.classList.add('phone-offer');showPeerSay(ask,name+'：',c,{channel:'call',choice:true});}
  else copy.append(p);
  portrait.width=portrait.height=40;portrait.className='visit-portrait';portrait.setAttribute('aria-label',socialOfferText('portrait',{name}));drawContactAvatar(portrait,c);
  ignore.type='button';ignore.className='visit-ignore';ignore.textContent=socialOfferText('skip');ignore.onclick=()=>resolveVisitOffer('ignore');
  actions.className='visit-actions';
  for(const [label,action]of [[yes,'accept'],[no,'decline']]){const button=document.createElement('button');button.type='button';button.className='visit-'+action;button.textContent=label;button.onclick=()=>resolveVisitOffer(action);actions.append(button);}
  clock.className='visit-clock';clock.setAttribute('aria-hidden','true');sheet.append(portrait,copy,ignore,actions,clock);
  Object.assign(visitOffer,{id:c.id,reason,deadline:performance.now()+6000});sheet.style.setProperty('--visit-remaining',1);
  const progress=()=>{if(!visitOffer.id)return;sheet.style.setProperty('--visit-remaining',Math.max(0,(visitOffer.deadline-performance.now())/6000));visitOffer.frame=requestAnimationFrame(progress);};progress();
  visitOffer.timer=setTimeout(()=>resolveVisitOffer(Math.random()<.6?'accept':'decline',true),6000);
  actions.querySelector('button').focus({preventScroll:true});
}
function showFarewellOffer(c){
  const sheet=openSocialSheet(`${displayContact(c)} · ${socialOfferText('farewell')}`);
  sheet.classList.add('phone-offer');
  showPeerSay(socialOfferText('drifting'),displayContact(c)+'：',c,{channel:'call',choice:true});
  const choices=document.createElement('div');choices.className='social-choices';sheet.append(choices);
  for(const [label,keep]of [[socialOfferText('stay'),true],[socialOfferText('leave'),false]]){const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=()=>{closeSocialSheet();if(keep){c.affinity=Math.max(8,c.affinity+5);c.lastContact=sim.t;c.farewellPending=false;contactsSig='';const text=`和${contactName(c)}通了电话，把之前没说清的事讲开，约好以后有空再联系。`;log(text);addSocialMemory(c,'差一点走散',text);}else removeSocialContact(c,'通完告别电话，两个人没有再约下次。');};choices.append(button);}
}
for(const c of socialState.contacts){c.metAt??=sim.t;c.lastSeen??=sim.t;c.memories||=[];}

restorePersonalities(null);
