// Group and row indexes link a flight to its follow-up, including in old saves.
// Keep their order stable across languages. Buddy speaks first in flight,
// the person on the ground speaks first when they bring it up again.
const orbitLines={},orbitChats={};
const travelText=(key,vars)=>buddyI18n.text('travel.'+key,vars);
function refreshOrbitVoices(){
  const voice=key=>buddyI18n.text('travelVoices.'+key);
  const lines={arrive:6,board:5,lift:6,drift:36,boost:8,super:5,reverse:5,track:5,free:3,left:4,right:4,brake:4,loop:6,fixed:4,bump:8,recall:5,snap:5,land:5,station:8};
  const chats={familiar:4,friend:8,close:8,both:3,dating:6,crush:2,mom:3,dad:3};
  for(const [group,length] of Object.entries(lines)){
    orbitLines[group]=Array.from({length},(_,i)=>voice(group+'.'+i));
  }
  for(const [group,length] of Object.entries(chats)){
    orbitChats[group]=Array.from({length},(_,i)=>[
      voice('radio.'+group+'.'+i),voice('reply.'+group+'.'+i)
    ]);
  }
}
refreshOrbitVoices();
window.addEventListener('buddy:language',refreshOrbitVoices);
function orbitHistory(){
  return lifeFlags.orbit ||= {flights:0,landings:0,photos:0,locks:0,seen:{},pending:[]};
}
function orbitPick(key,rows){
  const seen=orbitHistory().seen;
  let fresh=rows.map((_,i)=>i).filter(i=>!seen[key]?.includes(i));
  if(!fresh.length){
    seen[key]=seen[key]?.slice(-1)||[];
    fresh=rows.map((_,i)=>i).filter(i=>!seen[key].includes(i));
  }
  const index=pick(fresh.length?fresh:[0]);
  (seen[key]||=[]).push(index);
  return index;
}
const orbitLine=key=>orbitLines[key][orbitPick(key,orbitLines[key])];
function orbitGroup(c){
  if(c.family)return c.family;
  const stage=window.loveBook?.status(c);
  if(['dating','both','crush'].includes(stage)&&!c.love?.fight)return stage;
  if(stage==='ex'||c.love?.fight)return 'familiar';
  return ({best:'close',close:'close',friend:'friend'})[socialLevel(c)]||'familiar';
}
function orbitRadio(c){
  const group=orbitGroup(c),i=orbitPick('radio_'+group,orbitChats[group]);
  return {lines:orbitChats[group][i][0].split('|'),record:{id:c.id,group,i,t:sim.t}};
}
function orbitRemember(record){
  const h=orbitHistory();
  h.pending=[...h.pending.filter(row=>row.id!==record.id).slice(-15),record];
}
function installOrbitReplies(){
  const original=chatItem;
  chatItem=function(kind){
    const item=original.apply(this,arguments),tk=item?.talk,h=lifeFlags.orbit;
    if(!h||!['text','call','video'].includes(kind)||!tk||tk.liwei||sim.place==='orbit_test')return item;
    const c=socialState.contacts.find(v=>v.id===item.contactId);
    if(!c||c.forgotten||c.love?.fight)return item;
    const row=h.pending.find(v=>v.id===c.id);
    if(!row)return item;
    h.pending=h.pending.filter(v=>v!==row);
    const text=orbitChats[row.group]?.[row.i]?.[1];
    if(!text||sim.t-row.t>7*1440||row.group!==orbitGroup(c))return item;
    const title=travelText('followup');
    tk.end=tk.end.replace(tk.title,title);
    Object.assign(tk,{title,lines:text.split('|').map((s,i)=>i%2?s:'>'+s)});
    c.lastTopic=title;
    return item;
  };
}
