// Stable contacts are saved separately from transient hover / ringing state.
const LEGACY_CONTACT_SEEDS=[
  {id:'dad',name:'爸爸',family:'dad',affinity:94,look:{...doll.PRESETS.m,style:'neat',hair:'#8c8e9a',top:'#8a9dae'}},
  {id:'mom',name:'妈妈',family:'mom',affinity:96,look:{...doll.PRESETS.f,style:'buns',hair:'#706172',top:'#bb8fa4',acc:[]}},
  {id:'abu',name:'阿布',family:null,affinity:65,look:{...doll.PRESETS.m,style:'curly',hair:'#655070',top:'#7aa88a'}},
  {id:'xiaoyu',name:'小雨',family:null,affinity:60,look:{...doll.PRESETS.f,style:'bob',hair:'#5b475e',top:'#92abc6'}},
  {id:'linzhou',name:'林舟',family:null,affinity:56,look:{...doll.PRESETS.m,style:'neat',hair:'#484354',top:'#b39476'}},
  {id:'tangtang',name:'糖糖',family:null,affinity:50,look:{...doll.PRESETS.f,style:'twin',hair:'#9b6a52',top:'#cc92a3'}},
  {id:'achen',name:'阿辰',family:null,affinity:44,look:{...doll.PRESETS.m,style:'messy',hair:'#6a5551',top:'#8c9cae'}},
  {id:'xiaokui',name:'小葵',family:null,affinity:38,look:{...doll.PRESETS.f,style:'pony',hair:'#80633f',top:'#d6b77a'}},
  {id:'muzi',name:'木子',family:null,affinity:30,look:{...doll.PRESETS.f,style:'long',hair:'#413d51',top:'#91ad9a'}},
  {id:'dake',name:'大可',family:null,affinity:22,look:{...doll.PRESETS.m,style:'buzz',hair:'#675448',top:'#b59bc5'}},
  {id:'ningning',name:'宁宁',family:null,affinity:14,look:{...doll.PRESETS.f,style:'buns',hair:'#6a5063',top:'#a1bfcc'}},
  {id:'xiaoye',name:'小野',family:null,affinity:8,look:{...doll.PRESETS.m,style:'curly',hair:'#986b51',top:'#bfa27e'}}
];
const DEFAULT_CONTACTS=LEGACY_CONTACT_SEEDS.slice(0,4);
const SOCIAL_CHANNELS=['text','call','video','meet','visit','visit-chat','outing'];
const socialState={contacts:DEFAULT_CONTACTS.map(c=>({...c,look:doll.normalize(c.look)})),nextCall:null,rosterVersion:2};
const networkTrigger=document.getElementById('networkTrigger'),contactsPanel=document.getElementById('contactsPanel');
const contactsList=document.getElementById('contactsList'),contactActions=document.getElementById('contactActions');
const incomingCall=document.getElementById('incomingCall');
networkTrigger.querySelector('img').src=D.uiIcons.people;
needsEl.style.setProperty('--need-stripes',`url("${D.uiIcons.stripes}")`);
for(const [selector,key]of [['.call-answer','answer'],['.call-decline','decline']])incomingCall.querySelector(selector).style.setProperty('--hud-relief-img',`url(${D.uiRelief[key]})`);
// Share the same stepped circles and two-pixel frames as diary/settings UI.
function sizeSocialHud(){
  const style=document.getElementById('widget').style,b=skyGeo.b,small=false;
  style.setProperty('--hud-badge-img',`url(${D.uiRelief[small?'badgeSmall':'badge']})`);
  for(const [name,n,p]of [['panel',12,2],['card',8,2],['button',9,2],['call-button',7,2],['circle',small?10:12,2],['avatar',small?6:8,2],['small',5,2],['trait',2,1],['meter',2,2],['track',4,b],['caller',small?7:9,2]]){
    style.setProperty(`--hud-${name}-clip`,roundClip(n,p));
    style.setProperty(`--hud-${name}-in`,roundClip(Math.max(1,n-1),p));
  }
  // Follow the game's actual width, including desktop display scaling.
  const houseWidth=view.getBoundingClientRect().width,metrics=uiMetrics(houseWidth,view.offsetHeight),compact=metrics.contactCompact;
  contactsPanel.classList.toggle('compact',compact);
  contactsPanel.classList.toggle('two-columns',metrics.contactColumns===2);
  contactsPanel.classList.toggle('stacked',metrics.stackedContacts);
  incomingCall.classList.toggle('compact',metrics.callStacked);
  style.setProperty('--contact-avatar-clip',roundClip(compact?5:8,2));
  const phone=typeof MOBILE!=='undefined';
  style.setProperty('--needs-pane-clip',roundClip(phone?8:11,2));
  style.setProperty('--needs-fill-clip',roundClip(phone?6:7,1));
  style.setProperty('--hud-track-in',roundClip(2,b));
  style.setProperty('--hud-track-edge',2*b+'px');
}
let networkCloseT=0,contactsCloseT=0,selectedContact=null,contactsSig='',remoteSocial=null;
const INCOMING_RING_MS=10000;
const phoneCall={phase:'idle',contactId:null,kind:'call',deadline:0,timeout:0,exitTimer:0,returnFocus:null};
function phoneHolds(){return ['ringing','accepting','declining'].includes(phoneCall.phase);}
function contactName(c){return c.nickname|| (c.family==='dad'?'爸爸':c.family==='mom'?'妈妈':c.name);}
function contactRelation(c){return window.loveBook?.label(c)||window.peopleBook?.label(c)||( c.family?'家人':c.affinity>90?'最好的朋友':c.affinity>=60?'挚友':c.affinity>=20?'朋友':c.affinity>0?'面熟':'陌生');}
function sortedContacts(){const rank=c=>c.family==='dad'?0:c.family==='mom'?1:2;return [...socialState.contacts].sort((a,b)=>rank(a)-rank(b)||b.affinity-a.affinity||a.id.localeCompare(b.id));}
// Only contacts this member actually knows can appear as call targets.
function canDial(who){return socialState.contacts.some(c=>who==='friend'?!c.family:c.family===who);}
function contactFor(who,id=null){return socialState.contacts.find(c=>c.id===id)||socialState.contacts.find(c=>c.family===who)|| (who==='friend'?sortedContacts().find(c=>!c.family):null);}
function drawContactAvatar(canvas,c){
  if(c.forgotten&&!c.family){const ctx=canvas.getContext('2d');ctx.clearRect(0,0,40,40);ctx.fillStyle='#e4e1ec';ctx.fillRect(0,0,40,40);ctx.fillStyle='#666078';for(const [y,row]of ['01110','11011','00011','00110','00100','00000','00100'].entries())for(let x=0;x<row.length;x++)if(row[x]==='1')ctx.fillRect(10+x*4,6+y*4,4,4);return;}
  const lk=doll.normalize(c.look||doll.PRESETS[c.family==='mom'?'f':'m']);
  const body=doll.toCanvas(doll.pixels(lk,{expr:'neutral',look:0,bob:0,sway:0},doll.rampsOf(lk)),DW,DH);
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,40,40);
  ctx.fillStyle='#eef3f1';ctx.fillRect(0,0,40,40);ctx.drawImage(body,0,0,DW,17,0,2,40,34);
}
function displayContact(c){
  // A nickname can itself be a UI word (e.g. “妈妈”). Only localize default family titles.
  if(typeof c.nickname==='string'&&c.nickname.trim())return c.nickname;
  if(c.family==='dad'||c.family==='mom')return uiLabel(c.family==='dad'?'爸爸':'妈妈');
  return typeof c.name==='string'&&c.name.trim()?c.name:uiLabel('朋友');
}
function fillContacts(){
  const contacts=sortedContacts(),sig=JSON.stringify([buddyI18n.locale,Math.floor(sim.t/1440),contacts.map(c=>[c.id,c.name,c.family,c.affinity,c.look,!!c.forgotten,knownPersonalityTraits(c)])]);if(sig===contactsSig)return;
  contactsSig=sig;const scrollTop=contactsList.scrollTop;contactsList.replaceChildren();
  if(!contacts.length&&window.household){
    const empty=document.createElement('p');
    empty.textContent=buddyI18n.text('household.emptyContacts');
    empty.style.cssText='grid-column:1/-1;text-align:center;padding:12px;line-height:1.6;overflow-wrap:anywhere';
    contactsList.append(empty);
  }
  for(const c of contacts){
    const card=document.createElement('button');card.type='button';card.className='contact-card';card.dataset.id=c.id;
    card.setAttribute('aria-label',`${displayContact(c)} · ${uiLabel(contactRelation(c))}`);card.setAttribute('aria-expanded',String(selectedContact===c.id));
    const avatar=document.createElement('canvas');avatar.width=avatar.height=40;avatar.setAttribute('aria-hidden','true');drawContactAvatar(avatar,c);
    const copy=document.createElement('span');copy.className='contact-copy';
    copy.append(Object.assign(document.createElement('strong'),{textContent:displayContact(c),title:displayContact(c)}),Object.assign(document.createElement('small'),{textContent:uiLabel(contactRelation(c))}));
    const meter=document.createElement('span');meter.className='affinity';meter.title=uiLabel("友谊");meter.style.setProperty('--affinity',c.affinity);meter.append(document.createElement('i'));
    const traits=document.createElement('span');traits.className='contact-traits';
    for(const label of knownPersonalityTraits(c)){const chip=document.createElement('span');chip.textContent=uiLabel(label);traits.append(chip);}
    traits.hidden=!traits.childElementCount;
    card.append(avatar,copy,traits,meter);if(window.loveBook)loveBook.bars(card,meter,c);contactsList.append(card);
  }
  contactsList.scrollTop=scrollTop;
}
function revealNetwork(){clearTimeout(networkCloseT);moodrow.classList.add('network-ready');}
function queueNetworkClose(){clearTimeout(networkCloseT);networkCloseT=setTimeout(()=>{if(!moodrow.classList.contains('contacts-open'))moodrow.classList.remove('network-ready');},300);}
function setContactsOpen(open){
  clearTimeout(contactsCloseT);clearTimeout(networkCloseT);
  if(open&&phoneHolds())return;
  if(open){revealNetwork();setNeedsOpen(false);showMoodTip(false);setDiaryOpen(false);setSettingsOpen(false);placeContactsPanel();fillContacts();}
  else closeContactActions();
  moodrow.classList.toggle('contacts-open',open);contactsPanel.inert=!open;contactsPanel.setAttribute('aria-hidden',String(!open));networkTrigger.setAttribute('aria-expanded',String(open));
  if(open){document.getElementById('settings').inert=true;document.getElementById('diary').inert=true;moodFace.inert=true;moodTalk.inert=true;}
  else{document.getElementById('settings').inert=false;document.getElementById('diary').inert=peerDiaryReserved();moodFace.inert=false;moodTalk.inert=false;queueNetworkClose();}
}
// owner 2026-11-12: 人脉 fills the page like the 丢丢平板电脑 — from the diary's top-left corner to the house's bottom-right
function placeContactsPanel(){
  if(document.documentElement.classList.contains('m'))return;   // the phone page keeps its own layout
  const diary=document.getElementById('diary'),par=contactsPanel.offsetParent;if(!diary||!par)return;
  const dr=diary.getBoundingClientRect(),vr=view.getBoundingClientRect(),pr=par.getBoundingClientRect();if(!dr.width||!vr.width)return;
  const left=Math.min(dr.left,vr.left)-pr.left,top=dr.top-pr.top;
  contactsPanel.classList.add('full');
  Object.assign(contactsPanel.style,{left:left+'px',top:top+'px',right:'auto',bottom:'auto',width:(vr.right-pr.left-left)+'px',height:(vr.bottom-pr.top-top)+'px'});
}
addEventListener('resize',()=>{
  if(moodrow.classList.contains('contacts-open'))placeContactsPanel();
  if(contactActions.matches('.court-menu.on'))placeContactActions();
});
function queueContactsClose(){clearTimeout(contactsCloseT);if(!selectedContact)contactsCloseT=setTimeout(()=>setContactsOpen(false),280);}
moodFace.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')revealNetwork();});
moodFace.addEventListener('pointerleave',queueNetworkClose);moodFace.addEventListener('focus',revealNetwork);
moodFace.addEventListener('click',revealNetwork);
moodrow.addEventListener('pointerleave',e=>{if(e.pointerType==='touch')return;queueNetworkClose();queueContactsClose();});
networkTrigger.addEventListener('pointerenter',e=>{revealNetwork();if(e.pointerType==='mouse')setContactsOpen(true);});
networkTrigger.addEventListener('focus',revealNetwork);
networkTrigger.addEventListener('click',()=>setContactsOpen(!moodrow.classList.contains('contacts-open')));
contactsPanel.addEventListener('pointerenter',()=>{clearTimeout(contactsCloseT);clearTimeout(networkCloseT);});
contactsPanel.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')queueContactsClose();});
contactsPanel.addEventListener('focusout',e=>{if(!contactsPanel.contains(e.relatedTarget)&&!contactActions.contains(e.relatedTarget)&&e.relatedTarget!==networkTrigger)queueContactsClose();});
contactsList.addEventListener('scroll',()=>closeContactActions(),{passive:true});
contactsList.addEventListener('click',e=>{const card=e.target.closest('.contact-card');if(card)openContactActions(card.dataset.id);});
function closeContactActions(){selectedContact=null;contactActions.classList.remove('on');contactActions.inert=true;contactActions.setAttribute('aria-hidden','true');contactsList.querySelectorAll('button').forEach(b=>b.setAttribute('aria-expanded','false'));}
function openContactActions(id,page="root"){
  if(selectedContact===id){closeContactActions();return;}
  const c=socialState.contacts.find(c=>c.id===id);if(!c)return;closeRing();selectedContact=id;contactActions.replaceChildren();contactActions.classList.toggle('court-menu',!!window.loveBook);
  const visitLabel=socialState.guest?.id===id?(socialState.guest.phase==='scheduled'?'取消邀请':'送客'):'来我家';
  const actions=[['text','发消息'],['video','打视频'],['outing',friendOutingState?.id===id?'结束同行':'出门玩'],['visit','拜访'],['invite',visitLabel],['memories','经历'],['cancel','算了']];
  if(window.loveBook){
    if(loveBook.status(c)==='dating')actions[2][1]=friendOutingState?.id===id?'结束约会':'约会';
    actions.pop();actions.splice(0,2,['chat','聊天']);
    if(loveBook.allowed(c))actions.splice(1,0,['love','心意']);
    if(page==='root'&&loveBook.canPropose(c))actions.push(['marry-in',fateText('marryIn')]);
    if(page!=='root'){
      const sub=page==='chat'?[['text','发消息'],['video','视频通话']]:loveBook.menu(c,page);
      actions.splice(0,actions.length,...sub,['root','返回']);
    }
  }
  if(window.loveBook&&['spring_test','summer_test','autumn_test'].includes(sim.place)){
    for(let i=actions.length-1;i>=0;i--)if(['invite','visit','outing'].includes(actions[i][0]))actions.splice(i,1);
  }
  for(const [i,[action,raw]]of actions.entries()){
    const label=uiLabel(raw);
    const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.action=action;b.setAttribute('role','menuitem');
    const a=-Math.PI/2+i*2*Math.PI/(actions.length-(page!=="root"?1:0));b.style.setProperty('--x',`${Math.cos(a)*112}px`);b.style.setProperty('--y',`${Math.sin(a)*72}px`);
    if(action==='root'){b.style.setProperty('--x','0px');b.style.setProperty('--y','0px');}
    if(action==='marry-in')loveBook.marriageButton(b);
    if(action==='visit'&&c.family){
      b.classList.add('parent-visit');b.style.setProperty('--x','72px');b.setAttribute('aria-disabled','true');b.title=uiLabel('老家离这里太远了。');b.setAttribute('aria-label',`${label}：${b.title}`);
      b.append(Object.assign(document.createElement('small'),{textContent:b.title}));
    }
    if(['text','video'].includes(action)&&contactWithHero(id)){
      b.setAttribute('aria-disabled','true');b.title=uiLabel('就在身边，当面说吧');b.setAttribute('aria-label',`${label}：${b.title}`);
    }else if(['text','video'].includes(action)&&contactTalkUnavailable(true)){
      b.setAttribute('aria-disabled','true');b.title=asleep()?uiLabel('等主角醒来再联系'):sim.mode==='down'?uiLabel('先唤醒晕倒的主角'):uiLabel('正在忙，稍后再联系');b.setAttribute('aria-label',`${label}：${b.title}`);
    }
    contactActions.append(b);
  }
  contactsList.querySelectorAll('button').forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.id===id)));
  placeContactActions();contactActions.inert=false;contactActions.setAttribute('aria-hidden','false');contactActions.classList.add('on');
  contactActions.firstElementChild?.focus({preventScroll:true});
}
function placeContactActions(){
  if(!selectedContact)return;const card=[...contactsList.children].find(b=>b.dataset.id===selectedContact);if(!card){closeContactActions();return;}
  const buttons=[...contactActions.children],edgeX=Math.max(...buttons.map(b=>Math.abs(parseFloat(b.style.getPropertyValue('--x')))+b.offsetWidth/2))+8;
  const r=card.getBoundingClientRect(),viewportWidth=document.documentElement.clientWidth,x=Math.max(edgeX,Math.min(viewportWidth-edgeX,r.x+r.width/2)),y=Math.max(100,Math.min(innerHeight-100,r.y+r.height/2));
  if(contactActions.classList.contains('court-menu')){
    const bounds=view.getBoundingClientRect();
    contactActions.style.width=Math.min(408,Math.max(1,bounds.width-16),viewportWidth-16)+'px';
    const dx=contactActions.offsetWidth/2,dy=contactActions.offsetHeight/2+8;
    contactActions.style.left=Math.max(Math.max(8,bounds.left)+dx,Math.min(Math.min(viewportWidth-8,bounds.right)-dx,r.x+r.width/2))+'px';
    contactActions.style.top=Math.max(dy,Math.min(innerHeight-dy,r.y+r.height/2))+'px';
    return;
  }
  contactActions.style.left=x+'px';contactActions.style.top=y+'px';
}
const contactResize=new ResizeObserver(()=>{
  if(contactActions.matches('.court-menu.on'))placeContactActions();
});
contactResize.observe(contactActions);contactResize.observe(view);
contactActions.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.getAttribute('aria-disabled')==='true')return;
  const id=selectedContact;closeContactActions();if(b.dataset.action==='cancel')return;
  const action=b.dataset.action;
  if(['chat','love','moreLove','root'].includes(action)){openContactActions(id,action);return;}
  if(action==='marry-in'){setContactsOpen(false);window.household.propose(id);return;}
  setContactsOpen(false);if(action==='overview')loveBook.open(id);else if(action.startsWith('heart-'))loveBook.act(id,action.slice(6));else if(b.dataset.action==='memories')showSocialMemories(id);else if(b.dataset.action==='invite'){if(socialState.guest?.id===id)endHomeVisit('主角和客人道别，约好下次再聚。');else inviteHome(id);}else if(b.dataset.action==='visit')requestFriendVisit(id);else if(b.dataset.action==='outing')openFriendOuting(id);else{playerCall=true;try{startContactTalk(id,b.dataset.action);}finally{playerCall=false;}}
});
document.addEventListener('pointerdown',e=>{if(!contactsPanel.contains(e.target)&&!contactActions.contains(e.target)&&!networkTrigger.contains(e.target)&&!moodFace.contains(e.target))setContactsOpen(false);});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(selectedContact){const id=selectedContact;closeContactActions();contactsList.querySelector(`[data-id="${id}"]`)?.focus();}else if(moodrow.classList.contains('contacts-open')){setContactsOpen(false);moodFace.focus();}}
  if(e.key==='ArrowLeft'&&document.activeElement===moodFace){e.preventDefault();revealNetwork();networkTrigger.focus();}
  if(e.key==='ArrowDown'&&document.activeElement===networkTrigger){e.preventDefault();setContactsOpen(true);contactsList.firstElementChild?.focus();}
  if(contactActions.contains(document.activeElement)&&['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){
    e.preventDefault();const buttons=[...contactActions.children],i=buttons.indexOf(document.activeElement),d=['ArrowRight','ArrowDown'].includes(e.key)?1:-1;buttons[(i+d+buttons.length)%buttons.length].focus();
  }
});

CHATS.text={};CHAT_ACT.phone_text='text';
for(const who of ['dad','mom','friend'])CHATS.text[who]={name:who==='dad'?'爸爸':who==='mom'?'妈妈':'{朋友}',talks:TEXT_TALKS[who].map((talk,i)=>{
 const id=`contact_text_${who}_${i}`;ML[id]={name:'互相惦记',emo:'happy',pts:1,min:90};return {...talk,id};
})};
function automaticRemote(){
  return !!remoteSocial&&!remoteSocial.romance&&['self','keep',undefined].includes(remoteSocial.item?.how);
}
function socialBusy(replaceAutoChat=false,includeQueued=true){
  const live=sim.mode==='act'&&CHAT_ACT[sim.act]&&sim.talk&&sim.talk.i<sim.item?.talk?.lines?.length;
  const queued=includeQueued&&(sim.chosen?.item?.talk||sim.windup&&CHAT_ACT[sim.windup.act]);
  if(remoteSocial&&(!replaceAutoChat||!automaticRemote()))return true;
  if(socialState.guest?.bedTalk||npcInteraction||life.talkQ?.manual)return true;
  if((live||queued)&&(!replaceAutoChat||sim.player||sim.forced))return true;
  if(sim.place==='bar'&&barScene?.chat&&(!replaceAutoChat||barScene.chat.manual))return true;
  return !replaceAutoChat&&!!(friendVisit?.talk||friendOutingState?.talk||socialState.guest?.talk||life.talkQ);
}
// Called only after eligibility checks. Never award completion for the displaced chat.
function yieldAmbientSpeech(){
  if(automaticRemote()){
    if(remoteSocial.said?.length)log('先收起刚才的聊天。',null,remoteSocial.said);
    remoteSocial=null;
  }
  if(life.talkQ&&!life.talkQ.manual&&!npcInteraction)stopNpcTalk('',false);
  if(sim.place==='bar'&&barScene?.chat&&!barScene.chat.manual)barScene.chat=null;
  if(!sim.player&&!sim.forced&&CHAT_ACT[sim.act]&&sim.mode==='act'){
    sim.talk=null;sim.item=null;sim.act=null;sim.mode='idle';sim.idleUntil=sim.t+1;
  }
  hidePeerSay(true);
}
function contactTalkUnavailable(manual=false){
  return sim.mode==='down'||asleep()||wiping||storyLocked()||cardHolds()||
    manual&&sim.place==='autumn_test'&&!!contactPrivacyBreak()||socialBusy(manual);
}
let playerCall=false,keepCallId=null;   // who started a phone talk: the player (人脉), her keep-in-touch round (social_life.js)
function startContactTalk(id,kind='text',incoming=false){
  const c=socialState.contacts.find(c=>c.id===id);if(!c)return false;
  if(contactTalkUnavailable(playerCall&&!incoming))return false;
  if(playerCall&&!incoming)yieldAmbientSpeech();
  const who=c.family||'friend',item=chatItem(kind,who,kind==='video'?'phone':'call',id,incoming);
  item.how=incoming?'incoming':playerCall?'player':keepCallId===id?'keep':'self';
  if(incoming)item.talk.start=chatText(kind==='video'?'video.incoming':'call.incoming',{name:displayContact(c)});
  // This session accompanies daily life; it owns no route, action or needs lock.
  remoteSocial={item,i:0,wait:.5,said:[]};log(item.talk.start);
  return true;
}
function finishContactTalk(id,kind,how,said){
  const c=socialState.contacts.find(c=>c.id===id);if(!c)return;
  window.loveBook?.completed(c);
  const day=Math.floor(sim.t/1440);if(c.gainDay!==day){c.gainDay=day;c.dailyGain=0;}
  const phone=['text','call','video'].includes(kind),player=phone&&how==='player',keep=phone&&how==='keep'&&!c.family;
  // the player's own call counts for more (owner 2026-11-11); her keep-in-touch call only holds the line
  const base=['meet','visit-chat'].includes(kind)?1:kind==='text'?(player?3:2):(player?6:4),cap=player?10:6;
  const before=c.affinity;const previous=contactRelation(c),gain=window.peopleBook?.guarded(c)?0:keep?(c.byPlayer?1:pick([-1,0,0,1])):Math.min(base,Math.max(0,cap-(c.dailyGain||0)));
  c.affinity=Math.max(1,clamp(c.affinity+gain));c.dailyGain=(c.dailyGain||0)+Math.max(0,gain);c.lastContact=sim.t;c.contactCounts||={};c.contactCounts[kind]=(c.contactCounts[kind]||0)+1;discoverPersonality(c,c.affinity-before);if(c.affinity>before)showFriendshipGain(c,c.affinity-before);
  if(kind==='video'||kind==='meet'||kind==='visit'){c.forgotten=false;c.lastSeen=sim.t;}
  if(previous!==contactRelation(c)){const message=`和${contactName(c)}从${previous}成为了${contactRelation(c)}。`;log(message);addSocialMemory(c,'关系更近了一步',message);}
  if(['text','call','video'].includes(kind))addSocialMemory(c,{text:'互发消息',call:'通了电话',video:'视频见面'}[kind],`和${contactName(c)}聊起「${c.lastTopic||'彼此的近况'}」。`,said);
  sim.needs.social=clamp(sim.needs.social+(kind==='text'?5:10));applyNeedConsequences();contactsSig='';if(moodrow.classList.contains('contacts-open'))fillContacts();
}
function canReceiveCall(){return !window.idleDesk?.blocks('calls')&&!document.querySelector('dialog.kin[open]')&&!storyLocked()&&!friendVisit&&!friendHousePreview&&ringOf!=='outing'&&!asleep()&&sim.mode!=='down'&&!wiping&&!guideOn&&!card&&!wardrobeOpen&&!socialBusy()&&!socialDialogHolds()&&!homeVisitActive();}
// Someone in the same space as her never calls, texts or video-calls her (owner, 2026-11-02): a guest,
// a friend she is out with or visiting, 爸爸妈妈 home for 春节, a parent beside her on the farm.
const withHeroHooks=[];
function contactWithHero(id){
  if(['dad','mom'].includes(id)&&sim.place==='home'&&typeof cnyPresent==='function'&&cnyPresent())return true;
  if(withHeroHooks.some(f=>f(id)))return true;
  return atFriendHome()&&friendVisit.id===id||friendOutingState?.id===id&&friendOutingState.phase!=='waiting'||socialState.guest?.id===id&&['entering','visiting','leaving'].includes(socialState.guest.phase);
}
let giftCalls=[];
function queueGiftThanks(id,lines){
  giftCalls.push({id,lines});
  ringGiftThanks();
}
function ringGiftThanks(){
  if(window.idleDesk?.blocks('calls'))return false;
  if(!giftCalls.length||phoneCall.phase!=='idle'||remoteSocial||cardHolds()||wiping||sim.mode==='down')return false;
  phoneCall.contactId=giftCalls[0].id;phoneCall.kind='gift';
  showIncomingCall();
  return phoneCall.phase==='ringing';
}
function requestIncomingCall(id,kind='call'){
  if(id==='autumn_jian'&&['visit','friend_home'].includes(kind))return false;
  if(contactWithHero(id))return false;
  if(phoneCall.phase!=='idle'||!socialState.contacts.some(c=>c.id===id)||!canReceiveCall())return false;
  phoneCall.phase='waiting';phoneCall.contactId=id;phoneCall.kind=kind;return true;
}
function showIncomingCall(){
  if(window.idleDesk?.blocks('calls'))return;
  const now=performance.now();
  const c=socialState.contacts.find(c=>c.id===phoneCall.contactId);if(!c||phoneCall.kind!=='gift'&&contactWithHero(c.id)){phoneCall.phase='idle';return;}
  hidePeerSay(true);setContactsOpen(false);setNeedsOpen(false);showMoodTip(false);closeRing();closePicker();
  incomingCall.querySelector('strong').textContent=buddyI18n.locale==='en'?displayContact(c):window.loveBook?.status(c)==='both'?'暧昧对象'+contactName(c):c.family||c.affinity<20?contactName(c):contactRelation(c)+contactName(c);
  incomingCall.classList.toggle('friend-home-invite',phoneCall.kind==='friend_home');
  incomingCall.querySelector('.call-answer').textContent=phoneCall.kind==='friend_home'?uiLabel('去你家'):uiLabel('接听');incomingCall.querySelector('.call-decline').textContent=phoneCall.kind==='friend_home'?uiLabel('下次吧'):uiLabel('拒绝');
  for(const [selector,key]of [['.call-answer',phoneCall.kind==='friend_home'?'invite':'answer'],['.call-decline',phoneCall.kind==='friend_home'?'later':'decline']])incomingCall.querySelector(selector).style.setProperty('--hud-relief-img',`url(${D.uiRelief[key]})`);
  incomingCall.querySelector('.caller-copy span').textContent=phoneCall.kind==='friend_home'?uiLabel(pick(FRIEND_VISIT_TEXT.invitations)):phoneCall.kind==='video'?uiLabel('打来视频'):phoneCall.kind==='gift'?uiLabel('打来电话道谢'):uiLabel('打来电话');
  drawContactAvatar(incomingCall.querySelector('canvas'),c);incomingCall.classList.remove('accepting','declining');incomingCall.hidden=false;
  moodTalk.classList.add('phone-active');phoneCall.phase='ringing';gameAudio.tick(true);phoneCall.deadline=now+INCOMING_RING_MS;incomingCall.style.setProperty('--call-remaining',1);
  phoneCall.returnFocus=document.activeElement;incomingCall.querySelector('.call-answer').focus({preventScroll:true,focusVisible:false});   // owner 2026-11-09: no dashed focus box on 接听 unless the keyboard moves there
  phoneCall.timeout=setTimeout(autoAnswerIncomingCall,INCOMING_RING_MS);
  c.lastIncoming=sim.t;socialState.nextCall=sim.t+180+Math.random()*300;
}
function autoAnswerIncomingCall(){
  if(phoneCall.phase==='ringing')finishIncomingCall(Math.random()<.8,true);
}
function finishIncomingCall(accepted,automatic=false){
  if(phoneCall.phase!=='ringing')return;clearTimeout(phoneCall.timeout);
  const id=phoneCall.contactId,kind=phoneCall.kind,c=socialState.contacts.find(c=>c.id===id);
  gameAudio.phoneEnd(accepted);
  phoneCall.phase=accepted?'accepting':'declining';incomingCall.classList.add(phoneCall.phase);
  if(!accepted&&c&&!['visit','friend_home','gift'].includes(kind)){socialRejected(c,'的来电没能接通');}
  if(!accepted&&c)log(chatText(automatic?'missed':'declined',{name:displayContact(c)}));
  phoneCall.exitTimer=setTimeout(()=>{
    phoneCall.phase='idle';phoneCall.contactId=null;incomingCall.hidden=true;moodTalk.classList.remove('phone-active');
    if(phoneCall.returnFocus?.isConnected&&!phoneCall.returnFocus.closest('[inert]'))phoneCall.returnFocus.focus({preventScroll:true});
    const thanks=kind==='gift'?giftCalls.shift():null;
    if(accepted){
      if(thanks&&c){
        const name=displayContact(c),lines=typeof displayGiftThanksLines==='function'?displayGiftThanksLines(thanks.lines):thanks.lines;
        remoteSocial={i:0,wait:0,said:[],item:{contactId:id,how:'gift',vars:{},talk:{kind:'call',name,lines,end:chatText('gift.end',{name})}}};
        log(chatText('gift.incoming',{name}));
      }else if(kind==='friend_home'){if(c)finishFriendVisitInvitation(c);}
      else if(kind==='visit'){if(c)showVisitOffer(c,null,true);}
      else if(kind==='farewell'){if(c)showFarewellOffer(c);}
      else if(kind==='heartCall'&&c&&window.loveBook?.respond(c,'call'))return;
      else if(!startContactTalk(id,kind==='heartCall'?'call':kind,true)&&c){log(chatText('later',{name:displayContact(c)}));}
    }else if(!popSay.hidden&&performance.now()-sayShownAt<5200){popBubble(popSay,Math.max(600,5200-(performance.now()-sayShownAt)));}
  },reduceMotionUI?0:accepted?360:280);
}
incomingCall.querySelector('.call-answer').addEventListener('click',()=>finishIncomingCall(true));
incomingCall.querySelector('.call-decline').addEventListener('click',()=>finishIncomingCall(false));
document.getElementById('testIncoming').addEventListener('click',()=>{if(!requestIncomingCall('abu'))log(asleep()?'先等主角醒来，再试试来电通知。':'现在正在忙，等当前活动结束再试试来电。');});
function contactPrivacyBreak(){
  if(atFriendHome()&&sim.mode==='act'&&['bath','toilet'].includes(friendVisit.action))return friendVisit.action==='bath'?'洗澡':'上厕所';
  if(sim.act==='bath')return '洗澡';
  if(['toilet','park_toilet'].includes(sim.act)||mallToiletInside()||barToiletInside()||parkInsideToilet())return '上厕所';
  return null;
}
function tickSocial(dt,now){
  window.loveBook?.tick();
  if(friendHousePreview)return;
  // Real time has one source, independent of the simulation's speed and frame clock.
  const callNow=performance.now();
  if(phoneCall.phase==='ringing'){incomingCall.style.setProperty('--call-remaining',Math.max(0,(phoneCall.deadline-callNow)/INCOMING_RING_MS));if(callNow>=phoneCall.deadline)autoAnswerIncomingCall();return;}
  if(phoneHolds()||ringGiftThanks())return;
  if(!Number.isFinite(socialState.nextCall))socialState.nextCall=sim.t+210;
  if(phoneCall.phase==='waiting'){
    if(contactWithHero(phoneCall.contactId)||asleep()||sim.mode==='down'||!socialState.contacts.some(c=>c.id===phoneCall.contactId)){phoneCall.phase='idle';socialState.nextCall=sim.t+120;return;}
    if(canReceiveCall()&&callNow-sayShownAt>=2000)showIncomingCall();
  }else if(speed&&sim.t>=socialState.nextCall&&hour()>=9&&hour()<21&&canReceiveCall()){
    const farewell=socialState.contacts.find(c=>c.farewellPending&&!contactWithHero(c.id)),eligible=sortedContacts().filter(c=>!contactWithHero(c.id)&&socialCallDue(c));
    if(farewell){farewell.farewellPending=false;requestIncomingCall(farewell.id,'farewell');}
    else if(window.loveBook?.incoming(eligible)){/* handled by the relationship phone */}
    else if(eligible.length){const mate=window.loveBook?.partner(),c=mate&&eligible.includes(mate)&&Math.random()<.5?mate:pick(eligible);requestIncomingCall(c.id,canOfferFriendVisit(c)&&Math.random()<.3?'friend_home':'call');}socialState.nextCall=sim.t+180+Math.random()*300;
  }
  if(remoteSocial&&speed&&!cardHolds()&&!wiping){
    const session=remoteSocial;
    if(asleep()&&session.item.how!=='gift'||sim.mode==='down'){log(chatText('interrupted',{name:session.item.talk.name}),null,session.said);remoteSocial=null;return;}
    const privacy=contactPrivacyBreak();
    if(privacy){
      if(!session.pausedFor){
        const key=privacy==='洗澡'?'bath':'restroom';
        session.pausedFor=privacy;hidePeerSay();showSay(chatText(key),'',null,session.item.talk.kind);
        log(chatText(key+'.pause',{name:session.item.talk.name}));
      }
      return;
    }
    if(session.pausedFor){session.pausedFor=null;session.resumeWait=2.6;showSay(chatText('back'),'',null,session.item.talk.kind);log(chatText('resume',{name:session.item.talk.name}));return;}
    if(session.resumeWait>0){session.resumeWait=Math.max(0,session.resumeWait-dt);return;}
    session.wait-=dt;if(session.wait>0)return;
    const tk=session.item.talk;
    if(session.i>=tk.lines.length){
      log(fill(tk.end,session.item.vars),null,session.said);if(tk.id)addMood(tk.id,{vars:session.item.vars,diary:false,words:false});if(session.romance)session.romance();else if(session.item.how!=='gift')finishContactTalk(session.item.contactId,tk.kind,session.item.how,session.said);remoteSocial=null;return;
    }
    const raw=tk.lines[session.i++],other=raw.startsWith('>'),text=fill(other?raw.slice(1).trim():raw,session.item.vars),who=other?`${tk.name}：`:'';
    showSay(text,who,socialState.contacts.find(c=>c.id===session.item.contactId),tk.kind);session.said.push([who,text]);session.wait=Math.min(4.6,Math.max(2.6,1.4+(who+text).length*.13));
  }
}
// Keep the active book at the legacy save location. Background members
// store this same personal subset, without another copy of the map or homes.
function phoneBookSnapshot(){
  const pending=['waiting','ringing'].includes(phoneCall.phase)&&phoneCall.kind!=='gift';
  return {householdMember:window.household?.activeId||'p0',
    waitingCall:pending?{id:phoneCall.contactId,kind:phoneCall.kind}:null,
    giftCalls:giftCalls.slice(),nextCall:socialState.nextCall,keepNext,
    rosterVersion:socialState.rosterVersion,contacts:socialState.contacts.map(c=>({lastTopic:c.lastTopic,love:c.love,kin:c.kin,nickname:c.nickname,customTraits:c.customTraits,personality:{...personalityOf(c)},personalityBond:{gain:c.personalityBond?.gain||0,days:[...(c.personalityBond?.days||[])]},parentVisitRoll:c.parentVisitRoll||null,parentLastVisit:c.parentLastVisit??null,bedTalkSeen:c.bedTalkSeen||[],contactCounts:Object.fromEntries(SOCIAL_CHANNELS.map(k=>[k,c.contactCounts?.[k]||0])),personalityTalks:c.personalityTalks||0,personalitySeen:c.personalitySeen||[],personalityTextSeen:c.personalityTextSeen||{},id:c.id,name:c.name,family:c.family||null,affinity:c.affinity,look:doll.normalize(c.look),lastContact:c.lastContact??null,gainDay:c.gainDay??null,dailyGain:c.dailyGain||0,memories:c.memories||[],metAt:c.metAt??null,lastSeen:c.lastSeen??null,forgotten:!!c.forgotten,lastIncoming:c.lastIncoming??null,rejectDay:c.rejectDay??null,rejectLoss:c.rejectLoss||0,farewellTried:!!c.farewellTried,farewellPending:!!c.farewellPending,byPlayer:!!c.byPlayer,lastVisitOffer:c.lastVisitOffer??null}))};
}
function socialSnapshot(){return {...socialLifeSnapshot(),...phoneBookSnapshot()};}
function restoreSocial(data,sourceIsDesktop=!!TAURI){
  hidePeerSay(true);
  restorePhoneBook(data,sourceIsDesktop);
  restoreSocialLife(data);
}
function restorePhoneBook(data,sourceIsDesktop){
  clearTimeout(phoneCall.timeout);clearTimeout(phoneCall.exitTimer);phoneCall.phase='idle';phoneCall.contactId=null;incomingCall.hidden=true;moodTalk.classList.remove('phone-active');remoteSocial=null;
  const ownBook=/^p[1-9]\d*$/.test(data?.householdMember);
  const stored=Array.isArray(data?.contacts)?data.contacts:ownBook?[]:DEFAULT_CONTACTS;
  // Retire the browser testing roster once. Existing desktop saves keep every contact.
  const list=!sourceIsDesktop&&(data?.rosterVersion||0)<2?stored.filter(c=>DEFAULT_CONTACTS.some(p=>p.id===c?.id)):stored;
  const seen=new Set();socialState.contacts=[];
  for(const c of list){
    if(!c||typeof c.id!=='string'||!/^[-a-zA-Z0-9_]{1,64}$/.test(c.id)||seen.has(c.id)||typeof c.name!=='string'||!c.name.trim())continue;
    seen.add(c.id);socialState.contacts.push({id:c.id,name:c.name.slice(0,24),family:c.id==='dad'?'dad':c.id==='mom'?'mom':null,affinity:Number.isFinite(c.affinity)?clamp(c.affinity):50,look:doll.normalize(c.look||doll.PRESETS.m),lastContact:Number.isFinite(c.lastContact)?c.lastContact:null,gainDay:Number.isInteger(c.gainDay)?c.gainDay:null,dailyGain:Number.isFinite(c.dailyGain)?Math.max(0,Math.min(10,c.dailyGain)):0});
  }
  // New saves start with two friends; never re-add a friend removed by later gameplay.
  const additions=ownBook?[]:data?.rosterVersion>=2?DEFAULT_CONTACTS.slice(0,2):DEFAULT_CONTACTS;
  for(const c of additions)if(!seen.has(c.id))socialState.contacts.push({...c,look:doll.normalize(c.look)});
  socialState.rosterVersion=2;socialState.nextCall=Number.isFinite(data?.nextCall)?data.nextCall:null;contactsSig='';selectedContact=null;
  keepNext=Number.isFinite(data?.keepNext)?data.keepNext:0;
  giftCalls=(Array.isArray(data?.giftCalls)?data.giftCalls:[]).filter(q=>
    seen.has(q?.id)&&Array.isArray(q.lines)&&q.lines.every(l=>typeof l==='string'));
  const call=data?.waitingCall;
  if(seen.has(call?.id)&&['call','video','visit','friend_home','farewell','heartCall'].includes(call.kind)){
    Object.assign(phoneCall,{phase:'waiting',contactId:call.id,kind:call.kind});
  }
}
