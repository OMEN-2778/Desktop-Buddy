// The diary yields its row before another speaker enters; Buddy keeps her own row.
const peerHud=document.getElementById('peerHud'),peerBubble=document.getElementById('peerBubble'),peerText=peerBubble.querySelector('span'),peerAvatar=peerHud.querySelector('canvas');
const peerBadge=peerAvatar.parentElement;
const peerSpeech={phase:'idle',entry:0,exit:0,pending:null,until:0,speakerId:null,lineTimer:0,currentText:null,portraitMotion:null};
function showFriendshipGain(c,gain){
  if(!(gain>0)||peerSpeech.speakerId!==c.id||peerHud.hidden)return;
  peerSpeech.until=Math.max(peerSpeech.until,performance.now()+1600);
  const plus=document.createElement('span');plus.className='friendship-gain';
  plus.setAttribute('role','status');plus.setAttribute('aria-label',buddyI18n.text('chatOffer.gain',{name:displayContact(c)}));
  plus.textContent='+';peerHud.append(plus);setTimeout(()=>plus.remove(),1500);
}
function peerDiaryReserved(){return peerSpeech.phase!=='idle'&&!moodrow.closest('.split-hud');}
function syncPeerDiary(){
  const reserved=peerDiaryReserved();
  diaryEl.classList.toggle('peer-away',reserved);
  diaryEl.inert=!!reserved||moodrow.classList.contains('contacts-open');
  if(reserved){setDiaryOpen(false);diaryPeekUntil=0;}
}
function peerSpeaker(who,speaker){
  const label=String(who).replace(/[：:]\s*$/,'');
  if(speaker?.id)return speaker;
  const contact=socialState.contacts.find(c=>contactName(c)===label||c.name===label);
  return contact||{id:'anonymous_'+label,name:label||buddyI18n.text('chatOffer.unknown'),anonymous:true};
}
function isBubbleChat(channel){return channel==='text'||channel==='video'||channel==='call';}
function drawPeerAvatar(speaker,channel){
  if(speaker.icon){
    const ctx=peerAvatar.getContext('2d');
    const warning=[
      '..........','....oo....','...oyyo...','...oyyo...','..oyooyo..',
      '..oyyoyo..','.oyyyyyyo.','.oyyyoyyo.','oyyyyyyyyo','oooooooooo'
    ];
    ctx.fillStyle=speaker.icon==='branch'?'#eef4fb':'#4d4c54';
    ctx.fillRect(0,0,40,40);
    const branch=[
      '.......o..','......oyo.','...ooooyyo','..oyyyoyyo','.oyo..ooo.','..........',
      '.oyo..ooo.','..oyyyoyyo','...ooooyyo','......oyo.','.......o..'
    ];
    const grid=speaker.icon==='branch'?branch:warning;
    grid.forEach((row,y)=>[...row].forEach((pixel,x)=>{
      if(pixel==='.')return;
      ctx.fillStyle=pixel==='o'?(speaker.icon==='branch'?'#3e5371':'#292932'):'#f4d994';
      ctx.fillRect(5+x*3,(40-grid.length*3)/2+y*3,3,3);
    }));
    return;
  }
  const portrait=speaker.portrait?.();
  if(portrait){
    const ctx=peerAvatar.getContext('2d');ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='#eef3f1';ctx.fillRect(0,0,40,40);ctx.drawImage(portrait,0,0,20,17,0,2,40,34);return;
  }
  if(!speaker.anonymous||isBubbleChat(channel)){drawContactAvatar(peerAvatar,speaker.anonymous?{forgotten:true}:speaker);return;}
  const ctx=peerAvatar.getContext('2d');ctx.clearRect(0,0,40,40);
  ctx.fillStyle='#edf2f3';ctx.fillRect(0,0,40,40);
  ctx.fillStyle='#a3bfd5';ctx.fillRect(10,28,20,12);ctx.fillRect(6,32,28,8);
  ctx.fillStyle='#d8d5de';ctx.fillRect(12,10,16,16);ctx.fillRect(16,24,8,6);
  ctx.fillStyle='#777182';ctx.fillRect(14,6,12,4);ctx.fillRect(10,10,20,6);ctx.fillRect(10,16,4,4);ctx.fillRect(26,16,4,4);
}
function fitPeerSpeech(){
  if(peerHud.hidden)return;
  // Anchor the growing row above the house, with room for Buddy's wrapped text.
  const height=48+fitText(peerBubble,peerText,SAY_FS(),0,48,'--peer-clip','--peer-inner');
  peerHud.style.height=height+'px';liftDiary();
}
function renderPeerLine(line){
  const cueNow=performance.now(),sinceCue=cueNow-(peerSpeech.cueAt??-Infinity);
  if(line.story)gameAudio.sound('ui-story-note',.31,{tag:'story-note',gap:.10});
  else if(sinceCue>30000||peerSpeech.cueSpeaker!==line.speaker.id&&sinceCue>3000){gameAudio.sound("ui-message",.20,{gap:3});peerSpeech.cueAt=cueNow;peerSpeech.cueSpeaker=line.speaker.id;}
  peerSpeech.currentText=line.text;peerText.classList.remove('line-out');
  const speaker=line.speaker,name=speaker.anonymous?speaker.name:displayContact(speaker);
  const stageCue=line.icon==='event',channel=isBubbleChat(line.channel)?line.channel:'';
  const previousChannel=peerHud.dataset.channel;
  peerHud.dataset.channel=channel;
  // A choice can arrive by phone. Keep the handset, but use solid paper.
  peerBubble.classList.toggle('remote-chat',!!channel&&!line.story&&!line.choice);
  peerHud.classList.toggle('story-event',stageCue);
  peerHud.classList.toggle('story-themed',!!speaker.color&&!line.icon);
  if(speaker.color)peerHud.style.setProperty('--story-color',speaker.color);
  peerText.replaceChildren(document.createTextNode(spaced(line.text)));
  if(!stageCue)peerText.prepend(Object.assign(document.createElement('em'),{className:'who',textContent:name+(buddyI18n.locale==='en'?': ':'：')}));
  peerHud.setAttribute('aria-label',stageCue?line.text:buddyI18n.text('chatOffer.speech',{name}));
  peerAvatar.setAttribute('aria-label',stageCue?buddyI18n.text('chatOffer.cue'):buddyI18n.text('chatOffer.portrait',{name}));peerAvatar.title=stageCue?'':name;
  if(peerSpeech.speakerId!==speaker.id||previousChannel!==channel){drawPeerAvatar(speaker,channel);peerSpeech.speakerId=speaker.id;}
  fitPeerSpeech();peerSpeech.until=performance.now()+5200;
}
function revealPeerLine(){
  peerSpeech.entry=0;
  if(!peerSpeech.pending||phoneHolds()){hidePeerSay(true);return;}
  renderPeerLine(peerSpeech.pending);peerSpeech.phase='visible';peerHud.classList.add('on');peerHud.setAttribute('aria-hidden','false');
  sayShownAt=performance.now();
}
function cancelPeerPortraitMotion(){
  peerSpeech.portraitMotion?.cancel();
  peerSpeech.portraitMotion=null;
}
function swapPeerPortrait(line){
  peerText.classList.add('line-out');
  const shrink=peerBadge.animate([{scale:'1'},{scale:'.04'}],{
    duration:130,easing:'cubic-bezier(.55,.08,.8,.35)',fill:'forwards',
  });
  peerSpeech.portraitMotion=shrink;
  shrink.onfinish=()=>{
    if(peerSpeech.portraitMotion!==shrink||peerSpeech.pending!==line||peerSpeech.phase!=='visible')return;
    shrink.cancel();
    renderPeerLine(line);
    sayShownAt=performance.now();
    const grow=peerBadge.animate([
      {scale:'.04',easing:'cubic-bezier(.16,.75,.32,1)'},
      {scale:'1.08',offset:.68,easing:'ease-out'},{scale:'1'},
    ],{duration:170,fill:'backwards'});
    peerSpeech.portraitMotion=grow;
    grow.onfinish=()=>{if(peerSpeech.portraitMotion===grow)peerSpeech.portraitMotion=null;};
  };
}
function showPeerSay(text,who,speaker=null,{swapPortrait=false,story=false,choice=false,icon=null,channel=null}={}){
  if(!text)return;
  text=spokenText(text);
  const base=peerSpeaker(who,speaker);
  const line={text,who,story,choice,icon,channel,speaker:icon?{...base,id:'story-icon-'+icon,icon,anonymous:true}:base};peerSpeech.pending=line;
  if(phoneHolds())return; // Keep identity while an incoming call owns the speech area.
  clearTimeout(peerSpeech.exit);peerSpeech.exit=0;
  if(peerSpeech.phase==='visible'){
    sayShownAt=performance.now();peerSpeech.until=sayShownAt+5200;
    clearTimeout(peerSpeech.lineTimer);peerSpeech.lineTimer=0;cancelPeerPortraitMotion();
    if(swapPortrait&&!reduceMotionUI&&peerSpeech.speakerId!==line.speaker.id&&typeof peerBadge.animate==='function'){
      swapPeerPortrait(line);return;
    }
    if(reduceMotionUI||peerSpeech.currentText===line.text){renderPeerLine(line);sayShownAt=performance.now();return;}
    peerText.classList.add('line-out');
    peerSpeech.lineTimer=setTimeout(()=>{peerSpeech.lineTimer=0;if(peerSpeech.phase!=='visible'||!peerSpeech.pending)return;renderPeerLine(peerSpeech.pending);sayShownAt=performance.now();},130);
    return;
  }
  if(peerSpeech.phase==='preparing')return;
  const wasLeaving=peerSpeech.phase==='leaving';
  peerSpeech.phase='preparing';syncPeerDiary();syncDiaryFold();
  peerHud.hidden=false;peerHud.classList.remove('leaving');
  clearTimeout(peerSpeech.entry);
  peerSpeech.entry=setTimeout(revealPeerLine,reduceMotionUI||wasLeaving?0:240);
}
function hidePeerSay(immediate=false){
  cancelPeerPortraitMotion();
  clearTimeout(peerSpeech.lineTimer);peerSpeech.lineTimer=0;peerSpeech.currentText=null;peerHud.classList.remove('story-event','story-themed');peerText.classList.remove('line-out');
  clearTimeout(peerSpeech.entry);clearTimeout(peerSpeech.exit);peerSpeech.entry=peerSpeech.exit=0;peerSpeech.pending=null;
  if(peerSpeech.phase==='idle'){peerHud.hidden=true;return;}
  peerSpeech.phase='leaving';peerHud.classList.remove('on');peerHud.classList.add('leaving');peerHud.setAttribute('aria-hidden','true');
  const done=()=>{peerSpeech.exit=0;peerSpeech.phase='idle';peerSpeech.speakerId=null;peerHud.hidden=true;peerHud.classList.remove('leaving');
    diaryEl.classList.remove('peer-away');diaryEl.inert=moodrow.classList.contains('contacts-open');syncDiaryFold();
    if(diaryMissed){diaryMissed=false;peekDiary(diaryBox.querySelector('span').textContent);}};   // what was written meanwhile shows now
  if(immediate||reduceMotionUI)done();else peerSpeech.exit=setTimeout(done,240);
}
function tickPeerSpeech(now){
  if(peerHud.classList.contains('story-speech'))return;
  if(phoneHolds())return;
  if(peerSpeech.phase==='idle'&&peerSpeech.pending){const line=peerSpeech.pending;showPeerSay(line.text,line.who,line.speaker,line);return;}
  if(!['visible','preparing'].includes(peerSpeech.phase))return;
  if(asleep()||sim.mode==='down'){hidePeerSay();return;}
  // each line stays a while, then the bubble folds away even mid-talk (user); the next line brings it back
  if(peerSpeech.phase==='visible'&&now>=peerSpeech.until){
    if(peerHud.dataset.channel==='call'&&!socialSheet.hidden&&socialSheet.classList.contains('phone-offer'))return;
    hidePeerSay();
  }
}
