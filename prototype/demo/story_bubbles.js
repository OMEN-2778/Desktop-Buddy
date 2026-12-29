// Story speech goes into the game's own conversation rows (owner, 2026-11-02):
// other people speak in the upper 对方 row (peer_dialogue.js: white bubble, "妈妈：",
// their avatar on the right), Buddy in her own lower bubble. No extra panel and no
// 继续 button: a line moves on by itself after 4 s, or at a click anywhere (or Enter / Space) (owner 2026-11-03); a blinking
// pixel ▼ says there is more. Choices take Buddy's own bubble row (she is not
// speaking then): same height and round ends, the row split evenly between them. Esc
// folds the talk away (onClose). Quests and choices use white paper even when delivered by phone.
// While a talk is open the rows never time out. API kept for autumn/spring/summer.
// Story lock (owner, 2026-11-03: "story talks must be immersive"). While a story talk is open, or a story
// scene holds (STORY_HOLDS, e.g. a quest walking between lines), nothing interrupts: no calls, texts or visits,
// no chance cards or events, no stray lines from her, no leaving; while the talk itself is on screen the clock
// stops (cardHolds), so her needs stand still. A story never starts over a phone call: it waits for it to end.
var STORY_SPEECHES=[],STORY_HOLDS=[];   // var: speak() may run before this line during boot
function storySpeechOpen(){return !!STORY_SPEECHES&&STORY_SPEECHES.some(s=>s.open);}
function storyLocked(){return storySpeechOpen()||!!STORY_HOLDS&&STORY_HOLDS.some(f=>{try{return !!f();}catch(e){return false;}});}
function storyWaitsForPhone(){
 if(typeof phoneCall!=='undefined'&&phoneCall.phase==='waiting'){phoneCall.phase='idle';phoneCall.contactId=null;socialState.nextCall=sim.t+120;}   // a call not yet ringing gives way
 return (typeof phoneHolds==='function'&&phoneHolds())||(typeof remoteSocial!=='undefined'&&!!remoteSocial);
}
// Each reply has its own frame, including when one of two replies wraps.
function fitStoryChoices(choices){
 if(choices.hidden)return;
 const buttons=[...choices.children];
 choices.classList.remove('wrap');
 for(const b of buttons)b.style.height='';
 const labels=buttons.map(b=>b.querySelector('span'));
 if(labels.some(span=>span.scrollWidth>span.clientWidth+1||span.scrollHeight+14>48))choices.classList.add('wrap');
 buttons.forEach((b,i)=>{
  const height=Math.max(48,Math.ceil((labels[i].scrollHeight+14)/4)*4);
  if(height>48)b.style.height=height+'px';
  fitTextFrame(b,labels[i],height,0,'--choice-clip','--choice-in');
 });
}
function createStorySpeech({view,host=view.parentElement,anchor,speakerFor,onClose=()=>{}}){
 const popSpan=popSay.querySelector('span'),peerSpan=peerBubble.querySelector('span');
 const more=document.createElement('i');more.className='story-more';more.setAttribute('aria-hidden','true');
 const choices=document.createElement('div');choices.className='story-choices';choices.hidden=true;document.getElementById('moodTalk').append(choices);
 let open=false,advance=null,hero=false,previous=null,keep=0,busyWas=0,previousNpc=null;
 function mark(){   // exactly one row carries the story classes (tests and styles find it)
  for(const [box,span,on] of [[peerHud,peerSpan,!hero],[popSay,popSpan,hero]]){
   box.classList.toggle('story-speech',open&&on);(box===peerHud?peerBubble:popSay).classList.toggle('story-bubble',open&&on);span.classList.toggle('story-words',open&&on);
  }
 }
 function hold(){   // keep the rows up while the talk waits for a click
  if(!open)return;
  if(!hero)peerSpeech.until=performance.now()+6e4;else{clearTimeout(popSay._t);clearTimeout(popSay._t2);popSay.hidden=false;popSay.classList.remove('out');}
  sayBusy=realClock+60;
  const box=hero?popSay:peerBubble;if(more.parentElement!==box)box.append(more);
  keep=requestAnimationFrame(hold);
 }
 let waiting=null,waitT=0;
 let shownAt=0;
 function show(speaker,words,o){   // over a call: wait until it is over, then speak
  if(!open&&storyWaitsForPhone()){waiting=[speaker,words,o];if(!waitT)waitT=setInterval(()=>{if(storyWaitsForPhone())return;clearInterval(waitT);waitT=0;const w=waiting;waiting=null;if(w)show0(...w);},250);return;}
  return show0(speaker,words,o);
 }
 function show0(speaker,words,{special=true,last=false,advance:next,choices:opts=null,asNpc=false,variant=null,medium=null}={}){
  if(!open)previous=document.activeElement,busyWas=sayBusy;
  open=true;hero=!asNpc&&speaker===nameOf();advance=opts?null:next;
  const contact=speaker?speakerFor?.(speaker):null;
  const channel=medium|| (/(?:（|\()(?:电话|来电)(?:）|\))$/.test(contact?.name||speaker)?'call':null);
  const icon=variant==='event'?'event':opts&&!channel?'branch':null;
  const npc=hero?null:icon||speaker.split('（')[0];
  const swapPortrait=!!(npc&&previousNpc&&npc!==previousNpc);
  previousNpc=npc;
  peerHud.classList.toggle('quest',!hero&&special);popSay.classList.toggle('quest',hero&&special);
  mark();
  if(hero){if(peerSpeech.phase!=='idle')hidePeerSay();showSay(words,'',null,special||opts?null:channel);}
  else{if(!popSay.hidden)popBubble(popSay,0);showPeerSay(words,speaker?speaker+'：':'',contact,{swapPortrait,story:special,choice:!!opts,icon,channel});}   // her own row stays quiet while someone else talks
  if(hero&&special)gameAudio.sound('ui-story-note',.31,{tag:'story-note',gap:.10});
  more.hidden=!!opts||!next;
  choices.replaceChildren(...(opts||[]).map(o=>{const b=document.createElement('button');b.type='button';b.innerHTML='<i class="bg" aria-hidden="true"></i><span></span>';b.lastChild.textContent=o.label;b.onclick=e=>{e.stopPropagation();o.on?.();};return b;}));
  choices.hidden=!opts||hero;choices.classList.toggle('quest',special);
  if(!choices.hidden){fitStoryChoices(choices);popBubble(popSay,0);popSay.hidden=true;}
  requestAnimationFrame(()=>{if(typeof liftDiary==='function')liftDiary();});
  const box=hero?popSay:peerBubble;box.tabIndex=0;box.setAttribute('role','button');
  box.setAttribute('aria-label',`${speaker?speaker+'：':''}${spokenText(words)}${opts?'':last?'（点一下结束）':'（点一下继续）'}`);
  cancelAnimationFrame(keep);hold();
  (opts&&!hero?choices.querySelector('button'):box).focus({preventScroll:true,focusVisible:false});

  shownAt=performance.now();   // owner 2026-11-06: a line waits for a click, it never moves on by itself
 }
 const go=e=>{if(!open||!advance)return;e.preventDefault();e.stopPropagation();if(performance.now()-shownAt<300)return;advance();};   // a click right as a line appears does not skip it
 // a click anywhere moves the talk on (owner 2026-11-03), and goes no further (the scene does not get it); choices take their own clicks
 let swallow=false;
 document.addEventListener(window.__TAURI__?'click':'pointerdown',e=>{swallow=false;if(!open||!advance||e.button!==0||(e.pointerType==='touch'&&!e.isPrimary)||e.target.closest('#settings,#questTrigger,#questPanel,#liweiRepairTest'))return;swallow=true;go(e);},true);
 document.addEventListener('click',e=>{if(!swallow)return;swallow=false;e.preventDefault();e.stopPropagation();},true);
 for(const box of [peerBubble,popSay]){
  box.addEventListener('click',e=>{if(open&&box.classList.contains('story-bubble'))go(e);});
  box.addEventListener('keydown',e=>{if(!e.repeat&&open&&box.classList.contains('story-bubble')&&(e.key==='Enter'||e.key===' '))go(e);});
 }
 document.addEventListener('keydown',e=>{if(open&&e.key==='Escape'){e.preventDefault();e.stopPropagation();onClose();}},true);
 function hide(){
  clearInterval(waitT);waitT=0;waiting=null;
  if(!open)return;open=false;advance=null;previousNpc=null;cancelAnimationFrame(keep);more.remove();choices.replaceChildren();choices.hidden=true;
  peerHud.classList.remove('quest');popSay.classList.remove('quest');mark();
  for(const box of [peerBubble,popSay]){box.removeAttribute('tabindex');box.removeAttribute('role');box.removeAttribute('aria-label');}
  hidePeerSay();popBubble(popSay,0);sayBusy=busyWas;
  if(previous?.isConnected)previous.focus({preventScroll:true});previous=null;
 }
 const api={el:peerHud,choices,show,hide,position(){},get open(){return open},get waiting(){return !!waiting}};STORY_SPEECHES.push(api);return api;
}
