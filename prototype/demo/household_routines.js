// One action clock, route and save path for both the original home and custom floors.
window.homeMoments=(()=>{
  const m=workshop.interiors.m, plan=()=>window.household.floorPlan;
  const tr=(key,vars)=>buddyI18n.text('household.'+key,vars);
  const role=i=>m.spec(i).role, center=i=>m.center(i);
  const seats=['guest_chair','sofa'], plants=['plant_living','plant_study'];
  const definitions={
    footstep:[1,null,{}],sweep:[10,null,{fun:.17}],stretch:[6,null,{energy:.42,fun:.3}],
    sip_stand:[6,null,{fun:.24}],sip_seat:[10,null,{energy:.45,fun:.26}],
    dust:[8,null,{fun:.22}],fold:[9,null,{fun:.22}],breathe:[8,null,{energy:.3,fun:.22}],
    doodle:[11,null,{fun:.62}],floor_read:[12,null,{fun:.68}]
  };
  for(const [key,[dur,emote,eff]] of Object.entries(definitions)){
    ACTS[key]={spot:null,dur,emote,get label(){return tr('do_'+key);},log:null};
    EFFECT[key]=eff;
  }
  D.seatLifts.sip_seat=D.seatLifts.guest_seat||3;
  const water=a=>a==='water_living'||a==='water_study'||a==='water';
  const canDo=a=>a in definitions||water(a)||a==='window';
  const available=()=>sim.place==='home'&&!atFriendHome()&&!friendHousePreview&&!workshop.editing;
  const floorOf=y=>Math.max(0,Math.min(FLOOR_Y.length-1,Math.floor((FLOOR_Y[0]+5-y)/m.pitch)));
  // A wall has no standing surface. Use the closest point within the adjoining room.
  function land(x,f,margin=8){
    const rooms=m.floorRooms(plan(),f);
    let best=null;
    for(const room of rooms){
      const pad=Math.min(margin,(room.end-room.x)/2),px=Math.round(Math.max(room.x+pad,Math.min(room.end-pad,x)));
      if(best==null||Math.abs(x-px)<Math.abs(x-best))best=px;
    }
    return best;
  }
  function byId(id){return plan().items.find(i=>i.id===id);}
  function legacy(id){
    return plan().items.find(i=>i.kind===id)||plan().items.find(i=>role(i)===id);
  }
  function plantPoint(i,from){
    const cx=center(i),best=m.spec(i).w>22?15:12;
    const opts=[cx-best,cx+best].map(x=>land(x,i.floor))
      .filter(x=>Math.abs(x-cx)>=7&&m.inRoom(plan(),i.floor,x,i));
    opts.sort((x,y)=>Math.abs(from.x-x)-Math.abs(from.x-y));
    return opts[0]??land(cx,i.floor);
  }
  function seatPoint(i,ignore){
    const count=m.spec(i).seats||1;
    for(let n=0;n<count;n++){
      const x=Math.round(i.x+(n+.5)*m.spec(i).w/count),y=FLOOR_Y[i.floor];
      if(!workshop.seatTaken({x,y},ignore))return {x,y};
    }
  }
  function spot(a,i,from,ignore){
    const f=i.floor,x=center(i),y=FLOOR_Y[f];
    if(a==='sip_seat')return seatPoint(i,ignore);
    if(water(a))return {x:plantPoint(i,from),y};
    if(a==='window')return {x:land(x,f),y};
    const dx=x<from.x?1:-1;
    return {x:land(x+dx*(a==='dust'?9:a==='fold'?7:4),f),y};
  }
  const forAction={
    window:i=>role(i).startsWith('win_')&&!shadeDrawn(workshop.active()?workshop.windowStateOf(i.id):windowState[i.kind]),
    sip_seat:i=>seats.includes(role(i))&&m.spec(i).seats,
    dust:i=>['stand','cupboard','table','bookshelf'].includes(role(i)),
    fold:i=>['wardrobe','washer','bed'].includes(role(i)),
    doodle:i=>['table','art'].includes(role(i)),water:i=>plants.includes(role(i))
  };
  function find(a,source,from=here()){
    const filter=forAction[water(a)?'water':a];
    if(!filter)return null;
    const options=source&&filter(source)?[source]:plan().items.filter(filter);
    const order=i=>Math.abs(center(i)-from.x)+Math.abs(FLOOR_Y[i.floor]-from.y)*5;
    for(const i of options.sort((a,b)=>order(a)-order(b))){
      const p=spot(a,i,from);
      if(p)return {id:i.id,...p};
    }
  }
  // A click supersedes a walk immediately. Busy visits, sleep and scripted
  // sequences retain their normal protection, as do active pet interactions.
  function blocked(){
    return !available()||sim.mode==='down'||wiping||guideOn||cardHolds()||phoneHolds()||
      wardrobeOpen||storyLocked()||sim.forced||sim.act?.startsWith('pet_')||sleepoverChatAwake()||
      (sim.act==='sleep'&&sim.mode==='act'&&!sim.nap&&(hour()>=22||hour()<6));
  }
  function issue(a,source,at){
    if(blocked()){showHint(tr('busy'));return;}
    const where=at??(forAction[a]?find(a,source):null);
    if(forAction[a]&&!where){showHint(tr(a==='sip_seat'?'noChair':'notHere'));return;}
    const p=here(),f=where?storeyOfY(where.y):storeyOfY(p.y);
    const dest=where||{x:land(p.x,f),y:FLOOR_Y[f]};
    stopNpcTalk('先忙眼前的事');closeRing();closePicker();
    // Keep the action in the normal controller so pauses, cards, meals and
    // switching actors cannot race an independent animation timer.
    sim.chosen=sim.windup=null;sim.queue=[];sim.player=true;sim.dest=null;sim.outBack=null;sim.outWhy=null;
    sim.routineTarget={act:a,...dest};
    startAct(a);
    clickFx(dest.x,dest.y);
  }
  function ground(x,y,menu=false){
    if(!available()||blocked())return;
    const f=floorOf(y),point={x:land(x,f),y:FLOOR_Y[f]};
    if(menu)open('ground',null,point);
    else issue('footstep',null,point);
  }
  function auto(scores){
    if(!available())return;
    if(!plan().items.some(forAction.window))scores.window=0;
    const recent=sim.recent;
    if(sim.queue.length||Math.min(...Object.values(sim.needs))<43||homeGuestPresent()||Math.random()>.36)return;
    const pool=['sweep','stretch','sip_stand','sip_seat','dust','fold','breathe','doodle','floor_read','window','water_living'];
    const a=pick(pool.filter(k=>!recent.includes(k)&&(!forAction[k]||find(k))));
    if(a)scores[a]=59+Math.random()*27;
  }
  function target(a){
    const requested=sim.routineTarget;sim.routineTarget=null;
    if(!available()||!canDo(a)){sim.routineItem=null;return;}
    // Water selected from the plant's own menu uses that plant, not the nearest pot.
    const chosen=workshop.active()?byId(workshop.pendingItem):legacy(a==='water_study'?'plant_study':'plant_living');
    const dest=requested?.act===a?requested:find(a,water(a)?chosen:null);
    if(!dest&&forAction[a])return;
    const p=here(),f=storeyOfY(dest?.y??p.y),x=dest?.x??land(p.x,f);
    workshop.routineAt(dest?.id,a==='sip_seat'?dest:null);
    sim.routineItem=dest?.id??null;
    return [f,x];
  }
  function arrive(a){
    if(!available()||!canDo(a))return;
    const i=byId(sim.routineItem);
    if(i)sim.facing=Math.sign(center(i)-here().x)||sim.facing;
    if(a==='footstep'){
      sim.act=null;sim.mode='idle';sim.player=false;sim.idleUntil=sim.t+10;sim.pendingLog=null;
      return true;
    }
    if(a==='sip_seat'&&workshop.seatTaken(here())){
      sim.act='sip_stand';workshop.routineAt(null,null);
    }
    if(a in definitions || water(a)||a==='window'){
      sim.pendingLog=null;
      const key=water(a)?'water':sim.act;
      if(sim.player||Math.random()<.23)log(tr('log_'+key,{name:nameOf()}));
    }
  }
  let menu=null;
  function open(kind,i,point){
    const p=i?{x:center(i),y:m.top(plan(),i)+m.spec(i).h/2}:point;
    const entries={
      ground:['footstep','sweep','stretch','sip_stand','breathe','floor_read'],
      self:['sweep','stretch','sip_stand','sip_seat','breathe','floor_read'],
      seat:['guest_seat','sip_seat',...(i&&role(i)==='sofa'&&!workshop.active()?['tv']:[])],
      mug:['sip_stand','sip_seat'],rug:['tidy_rug','sweep','stretch','floor_read'],
      shelf:['tidy_shelf','dust'],laundry:['laundry','fold'],closet:['dress','fold'],
      art:['art','doodle']
    }[kind];
    menu={i,point,entries};
    RINGS.routines=entries.map(a=>['moment:'+a,a in definitions?tr('do_'+a):uiLabel(ACTS[a].label)]);
    openRing('routines',p||'buddy');
  }
  function interact(i){
    if(!i)return false;
    const k=({guest_chair:'seat',sofa:'seat',rug:'rug',mug:'mug',stand:'shelf',cupboard:'shelf',
      washer:'laundry',wardrobe:'closet',art:'art'})[role(i)];
    if(!k||['set_cakes','set_records'].includes(i.kind))return false;
    open(k,i);return true;
  }
  function select(a){
    const current=menu;menu=null;closeRing();
    if(!available())return;
    if(a==='self'){open('self');return;}
    if(!current?.entries.includes(a))return;
    const {i,point}=current;
    if(a in definitions){
      const fixed=i&&role(i)==='rug'?{x:center(i),y:FLOOR_Y[i.floor]}:a==='sip_stand'&&i?spot(a,i,here()):point;
      issue(a,i,fixed);return;
    }
    if(workshop.active())workshop.pickItem(i?.id);
    if(a==='tv')openPicker('tv',pickFrom('tv'));
    else command(a);
  }
  function windowOption(at,drawn,commit){
    if(!available())return;
    const list=plan().items.filter(i=>role(i).startsWith('win_'));
    const dist=i=>Math.hypot(center(i)-at.x,m.top(plan(),i)+m.spec(i).h/2-at.y);
    const target=list.sort((i,j)=>dist(i)-dist(j))[0];
    if(!target)return;
    RINGS.pane.push(['pane:gaze',tr('do_window')]);
    const air=workshop.active()?paneOpen(workshop.windowStateOf(target.id)):paneOpen(windowState[target.kind]);
    return ()=>{
      if(blocked()){showHint(tr('busy'));return;}
      if(drawn)commit(air?'open':'closed');
      issue('window',target,{x:center(target),y:FLOOR_Y[target.floor],id:target.id});
    };
  }
  return {definitions,canDo,spot,target,auto,arrive,ground,select,interact,legacy,windowOption,byId};
})();
