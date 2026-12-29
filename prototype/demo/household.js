// One world clock, one foreground controller. Off-camera roommates keep their
// own needs, relationships, route and activities, never a second global sim.
window.household=(()=>{
  const rules=householdRules(), model=workshop.interiors.m;
  const tr=(k,vars)=>buddyI18n.text('household.'+k,vars);
  const copy=o=>structuredClone(o);
  const get=id=>rules.member(state,id), hero=()=>get(state.activeId);
  const times=()=>Math.floor(sim.t/1440)+1;
  let state, plan, life, damaged=null, returning=null;
  const beds=(layout=plan)=>layout.items.filter(i=>model.spec(i).role==='bed')
    .sort((a,b)=>a.floor-b.floor||a.x-b.x);
  const ids=layout=>beds(layout).map(i=>i.id);
  const pair=id=>rules.edge(state,state.activeId,id);
  const others=()=>state.members.filter(p=>p!==hero());
  const inHome=()=>sim.place==='home'&&!atFriendHome()&&!friendHousePreview;
  const defaults=()=>({hunger:81,energy:90,fun:73,bladder:85,hygiene:85,social:72});
  const newMember=(lk,kid=false)=>({look:doll.normalize(lk),name:lk.name,kid,needs:defaults(),moods:[],
    traits:seededPersonality(lk.name+sim.t),personalitySet:true,mode:'idle',act:null,until:sim.t+3,travel:true});
  function refresh(){
    const p=hero();
    if(p.look!==look)life?.invalidate(p.id);
    p.look=look;p.name=look.name;p.needs=sim.needs;p.traits=heroPersonality;p.personalitySet=heroPersonalityChosen;
  }
  function init(){
    plan=homeLayout.familyPlan();
    state=rules.fresh({...newMember(look),id:'p0',bed:ids()[0]});
    refresh();
  }
  function capture(){
    refresh();
    const p=hero();
    p.moods=[...moods].filter(([id])=>ML[id]&&!id.startsWith('test_'));
    p.needs={...sim.needs};
    p.sleep=sim.sleptTonight;p.sinceDay=sim.lastDay;
    p.lastOut=sim.lastOut;p.quickFoodAt=sim.quickFoodAt;
    p.recent=sim.recent.slice(-5);p.queue=sim.queue.slice();
    if(inHome()){
      const hereNow=here();
      p.x=hereNow.x;p.y=hereNow.y;
      p.act=sim.mode==='act'?sim.act:null;p.mode=p.act?'act':'idle';
      p.until=Number.isFinite(sim.actEnd)&&p.act?sim.actEnd:sim.t+3;
      p.nap=!!sim.nap;delete p.path;
    }
  }
  function save(){
    if(damaged)return copy(damaged);
    if(state.members.length===1 && state.next===1 && !state.customBed)return;
    // No live canvases or duplication of the foreground hero's volatile data.
    refresh();
    const out=copy(state), p=rules.member(out,state.activeId);
    for(const key of ['contacts','phoneBook','needs','moods','path','x','y','act','mode','until','queue','recent'])delete p[key];
    work.save(p);
    return out;
  }
  function restore(raw,social){
    returning=null;ui.close();life.reset();damaged=null;init();
    if(!raw)return;
    if(!rules.valid(raw,ids())){
      // Preserve unsupported or broken data on re-save instead of overwriting it.
      damaged=copy(raw);console.warn('Household preserved. Check the layout or save version.');return;
    }
    state=copy(raw);
    // Quests, the Liwei story, tablet wallet and storage remain in the world
    // save. Only restore member-specific state and household memories here.
    for(const k of ['records','seen','recent'])if(!Array.isArray(state[k]))state[k]=[];
    state.records=state.records.filter(row=>{
      if(!row||!Number.isFinite(row.day)||typeof row.a!=='string')return false;
      if(row.thread)return life.threads.valid(row);
      if(row.key)return ['born','adopted','joined','left','wedding','dating','danced','madeUp'].includes(row.key);
      const script=life.byId.get(row.id);
      return script&&typeof row.b==='string'&&(script.choice?[0,1].includes(row.option):row.option==null);
    }).slice(0,240);
    for(const k of ['seen','recent'])state[k]=state[k].filter(id=>life.byId.has(id)).slice(k==='recent'?-25:-life.byId.size);
    life.deck.restore(state,times());
    if(!Number.isFinite(state.lastCard))state.lastCard=0;
    if(!Number.isFinite(state.nextAt))state.nextAt=sim.t+25;
    if(state.mode!=='hoverOnly')state.mode='faces';
    if(state.joint&&(!get(state.joint.id)||state.joint.id===state.activeId||!Number.isFinite(state.joint.until)))delete state.joint;
    for(const p of state.members){
      p.look=doll.normalize(p.look);p.name=p.look.name;
      p.traits=normalizePersonality(p.traits);
      const needs=defaults();
      for(const k in needs)if(Number.isFinite(p.needs?.[k]))needs[k]=clamp(p.needs[k]);
      p.needs=needs;
      p.moods=Array.isArray(p.moods)?p.moods.filter(v=>Array.isArray(v)&&ML[v[0]]&&v[1]&&typeof v[1]==='object'):[];
      for(const k of ['queue','recent'])p[k]=Array.isArray(p[k])?p[k].filter(a=>ACTS[a]):[];
      const badRoute=p.mode==='walk'&&(!Array.isArray(p.path)||!p.path.length||!Number.isFinite(p.dist)||
        p.path.some(v=>!Array.isArray(v)||v.length<2||!v.every(Number.isFinite)));
      if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||badRoute)life.place(p);
      work.restore(p);
    }
    book.restore(social);refresh();life.threads.restore();
    if(inHome()&&sim.act==='sleep'&&sim.mode==='act'&&!heroSleepingOnSofa())putInBed(hero());
    dollCache.clear();rotCache.clear();life.reset();
  }
  function putInBed(p){
    const bed=beds().find(i=>i.id===p.bed);
    workshop.useFamilyBed(bed.id);
    sim.route=[[model.center(bed),FLOOR_Y[bed.floor]]];sim.s=sim.target=0;sim.crossing=[];
  }
  function held(){
    return sim.mode==='down'||wiping||wardrobeOpen||guideOn||workshop.editing||
      !!card||phoneHolds()||!petPanel.hidden||petWalkActive()||sim.act?.startsWith('pet_')||sim.windup?.act?.startsWith('pet_')||
      petState.pets.some(p=>p.carried||p.walk||p.interaction)||homeGuestPresent()||
      !!socialState.guest?.overnight||friendOutingActive()||cnyPresent()||
      socialBusy()||!!remoteSocial||storyLocked()||socialDialogHolds()||!!lifeFlags.peoplePending;
  }
  const busy=()=>!inHome()||!!returning||held();
  const reason=()=>damaged?'damaged':busy()?'busy':'';
  const outings=new Set(['front','park','beach','mall','disco','bar','friend_home','airport_test',
    'orbit_test','spring_test','summer_test','autumn_test','winter_test']);
  function showFaces(){
    return !friendHousePreview&&(inHome()||outings.has(sim.place)&&!window.orbitPort?.flight.active);
  }
  function mayLeave(){
    if(!showFaces()||inHome()||held()||returning||pickOn||sim.forced||sim.talk||
       sim.act==='sleep'||state.joint||tripRun||document.querySelector('dialog[open]'))return false;
    // Terminal and launch pad deliberately pause world time even while idle.
    if(window.airportTravel?.flight.busy||(!['airport_test','orbit_test'].includes(sim.place)&&cardHolds()))return false;
    if(sim.place==='mall'&&(mallS.toilet||mallS.visit))return false;
    if(sim.place==='bar'&&sim.bar?.toilet)return false;
    if(sim.place==='park'&&(parkInsideToilet()||parkEating()))return false;
    if(sim.place==='orbit_test'&&orbitPort.state.phase!=='idle')return false;
    if(window.seasonMapTest?.active()){
      const controller=seasonMapTest.ctl(),s=controller.state;
      if(s.door||s.inCabana||s.mapOpen||s.service||controller.modalOpen||window.seasonHouse?.busy())return false;
      if(sim.place==='spring_test'&&(springFarm.X.F.phase!=='done'||window.infeiQuests?.busy))return false;
      if(sim.place==='autumn_test'&&(window.liweiStory?.active||window.liweiStory?.locked()))return false;
    }
    return true;
  }
  // A switch is an explicit request to end a trip. The existing departure
  // owns the map cleanup and transition. No timer swaps the actor off-screen.
  function returnAs(id){
    if(!get(id)||id===state.activeId||!mayLeave())return 'awayBusy';
    const from=sim.place;
    returning={id,from};
    closeRing();sim.queue=[];sim.chosen=null;sim.windup=null;
    if(window.seasonMapTest?.active()){
      window.seasonAuto?.cancel();
      if(from==='summer_test')ringPick('bay:leave');
      else seasonMapTest.start('home');
    }else throughDoor('home');
    if(!wiping&&!inHome()&&sim.windup?.act!=='go_home'){
      returning=null;return 'awayBusy';
    }
    return '';
  }
  function settleReturn(){
    if(!returning||wiping||tripRun)return;
    if(sim.place===returning.from&&sim.windup?.act==='go_home')return;
    const {id}=returning;returning=null;
    if(!inHome()||!get(id)){showHint(tr('awayBusy'));return;}
    sim.player=false;sim.queue=[];sim.chosen=null;sim.talk=null;sim.item=null;sim.pendingLog=null;
    const err=ui.switchTo(id);
    showHint(err?tr(err):tr('backAs',{name:get(id).name}));
  }
  function focus(id){
    if(id===state.activeId)return '';
    const trouble=reason();if(trouble)return trouble;
    const target=get(id);if(!target)return 'relation';
    if(!work.canSwitch())return 'busy';
    capture();
    const prev=hero();
    book.remember(prev);
    life.stop();
    if(prev.act!=='sleep'&&!work.capture(prev))life.release(prev);
    sim.routineItem=null;sim.routineTarget=null;
    life.invalidate(prev.id);life.invalidate(id);
    state.activeId=id;life.markSwitch();
    book.activate(target);
    const x=Math.round(target.x),y=FLOOR_Y[storeyOfY(target.y)];
    const asleep=target.act==='sleep'&&target.mode==='act'&&target.until>sim.t;
    Object.assign(sim,{needs:{...target.needs},act:null,actEnd:0,mode:'idle',idleUntil:sim.t+4,player:false,forced:false,
      crossing:[],s:0,target:0,route:[[x,y]],walkDist:0,facing:1,queue:target.queue||[],recent:target.recent||[],
      chosen:null,windup:null,item:null,pendingLog:null,talk:null,dest:null,nap:false,insomnia:false,quickMeal:false,
      graceUntil:sim.t+5,sleepPlace:null,sleptTonight:target.sinceDay===sim.lastDay?target.sleep||0:0,
      lastOut:target.lastOut??null,quickFoodAt:target.quickFoodAt||0});
    if(asleep){
      Object.assign(sim,{mode:'act',act:'sleep',sleepPlace:'bed',actEnd:target.until,nap:!!target.nap});
      putInBed(target);
    }else workshop.useFamilyBed(null);
    heroPersonality=normalizePersonality(target.traits);heroPersonalityChosen=target.personalitySet!==false;
    setLook(target.look);namedAs=nameOf();clearTimeout(nameT);
    moods.clear();
    for(const [k,m] of target.moods)if(ML[k]&&m&&(m.until==null||m.until>sim.t))moods.set(k,m);
    lifeT=-1;reaction=null;sayQueue.length=0;sayBusy=0;nextSay=realClock+8;
    clearTimeout(popSay._t);popSay.hidden=true;hidePeerSay(true);sayGrow=0;liftDiary();
    if(!asleep)work.resume(target);
    refresh();updateConds();showFace(true);syncUI();
    poof={t0:realClock,x,y:y-12};autoSave();return '';
  }
  function logEvent(key,a,b){
    const record={key,a:a.name,b:b?.name,day:times()};
    life.record(record);log(tr(key,{a:record.a,b:record.b}),null,null,record);
  }
  function availableContact(c){
    return c&&!c.family&&!c.forgotten&&!c.child&&['friend','new'].includes(c.kin||'friend')&&
      !/^(autumn_|bay_)/.test(c.id)&&!state.members.some(p=>p.contactId===c.id);
  }
  function hasDate(p){
    return p.id===state.activeId ? !!window.loveBook?.partner() :
      Object.values(p.contacts||{}).some(c=>c.love?.stage==='dating');
  }
  function canMarryIn(id){
    const person=window.loveBook?.partner();
    return !!(person&&person.id===id&&availableContact(person)&&!hero().kid&&
      !rules.mate(state,hero().id)&&!person.love.fight&&person.love.points>=70);
  }
  function propose(id){
    const issue=state.members.length>=rules.limit?'full':reason()||(!canMarryIn(id)&&'closer');
    if(issue){showHint(tr(issue));return false;}
    refresh();life.stop();ui.propose(window.loveBook.partner());return true;
  }
  function draft(form){
    const next=copy(state);
    let error=rules.join(next,form.anchor,form.role,copy(form.person));
    // Marriage, parent links and the move all succeed on the same draft.
    // Closing or losing a bed before confirmation leaves the NPC untouched.
    if(!error&&form.wedding)error=rules.union(next,form.anchor,next.members.at(-1).id,true,sim.t);
    return {next,error,p:next.members.at(-1)};
  }
  function add(form){
    if(reason())return reason();
    if(state.members.length>=rules.limit)return 'full';
    if(form.wedding&&(form.anchor!==hero().id||form.role!=='partners'||!canMarryIn(form.person.contactId)))return 'closer';
    const c=form.person.contactId&&socialState.contacts.find(x=>x.id===form.person.contactId);
    if(form.person.contactId&&(!availableContact(c)||socialState.guest?.id===c.id||!['friends','partners'].includes(form.role)))return 'busy';
    const a=get(form.anchor);
    if(!a)return 'relation';
    if(form.role==='partners'&&hasDate(a)&&(!c||c!==window.loveBook?.partner()||a!==hero()))return 'taken';
    if(c&&c===window.loveBook?.partner()&&(form.role!=='partners'||hero()!==a))return 'taken';
    const name=doll.cleanName(form.person.name);
    if(!name||state.members.some(p=>p.name===name))return 'nameError';
    refresh();
    const {next,error,p}=draft(form);
    if(error)return error;
    const issue=rules.checkBeds(next,ids());
    if(issue)return issue;
    p.look=doll.normalize({...p.look,name});p.name=p.look.name;
    if(c){
      p.sourceContact=copy(c);
      const edge=rules.edge(next,a.id,p.id);
      edge.bond=clamp(c.affinity);
      if(form.role==='partners')edge.heart=clamp(c.love?.points??70);
    }
    state=next;refresh();life.threads.restore();book.moveIn(p);life.place(p);life.reset();
    state.nextAt=sim.t+25;
    logEvent(form.role==='birth'?'born':form.role==='adopt'?'adopted':'joined',p,a);
    if(form.wedding){
      logEvent('wedding',hero(),p);
      life.celebrate(p.id,true);
    }else gameAudio.sound('ui-message',.35);
    autoSave();return '';
  }
  function unite(id,marry){
    if(reason())return reason();
    const e=pair(id);
    if(get(id)?.work)return 'busy';
    if(!e||!marry&&(hasDate(hero())||hasDate(get(id))))return 'taken';
    if((marry?(e.heart??e.bond)<70:e.bond<55)||e.tension)return 'closer';
    const issue=rules.union(state,state.activeId,id,marry,sim.t);
    if(issue)return issue;
    logEvent(marry?'wedding':'dating',hero(),get(id));
    life.celebrate(id,marry);autoSave();return '';
  }
  function validateAssignments(changes,layout){
    const next=copy(state);
    for(const p of next.members)p.bed=changes[p.id];
    return rules.checkBeds(next,ids(layout));
  }
  function assign(changes){
    if(reason())return reason();
    const bad=validateAssignments(changes,plan);if(bad)return bad;
    state.customBed=true;
    for(const p of state.members){
      if(p.bed===changes[p.id])continue;
      p.bed=changes[p.id];
      if(p===hero()&&sim.act==='sleep'){
        if(sim.mode==='act')putInBed(p);
        else startAct('sleep',true);
      }else if(p.act==='sleep')life.place(p);
    }
    autoSave();return '';
  }
  function remodel(changes){
    plan=homeLayout.familyPlan();
    for(const p of state.members){
      p.bed=changes?.[p.id]||p.bed;
      if(!ids().includes(p.bed)&&state.members.length===1)p.bed=ids()[0];
      if(p!==hero()&&!work.relocate(p))life.place(p);
    }
    life.reset();ui.afterEdit();
  }
  function movable(p){
    return p!==hero()&&!p.work&&p.id!=='p0'&&!p.kid&&!state.pairs.some(e=>
      [e.a,e.b].includes(p.id)&&!['friends','roommates'].includes(e.kind));
  }
  function leave(p){
    if(reason())return reason();
    if(!movable(p))return 'relation';
    life.threads.cancel(p);
    state.pairs=state.pairs.filter(e=>![e.a,e.b].includes(p.id));
    state.members=state.members.filter(q=>q!==p);
    book.moveOut(p);
    life.reset();logEvent('left',p);autoSave();return '';
  }
  function allowLook(l){
    if(state.members.length===1)return '';
    if(others().some(p=>p.name===l.name))return 'nameError';
    const next=copy(state);
    rules.member(next,next.activeId).look=l;
    return rules.checkBeds(next,ids());
  }
  function open(id=null,bed=null){
    if(reason()){showHint(tr(reason()));return;}
    refresh();life.stop();ui.open(id,bed);
  }
  const ctx={rules,tr,copy,get,hero,others,inHome,beds,ids,model,pair,defaults,newMember,
    times,refresh,reason,focus,returnAs,showFaces,movable,leave,availableContact,hasDate,draft,add,unite,validateAssignments,assign,open,
    get state(){return state;},get plan(){return plan;}};
  const book=householdContacts(ctx),work=ctx.work=householdWork(ctx);
  init();
  life=householdLife(ctx);
  const ui=householdUI(ctx,life);
  return {open,save,restore,canMarryIn,propose,get full(){return state.members.length>=rules.limit;},allowLook,remodel,prepareRestore:init,
    resident:id=>state.members.some(p=>p.contactId===id),
    get floorPlan(){return plan;},get members(){return state.members;},get activeId(){return state.activeId;},
    get isKid(){return !!hero().kid;},get multiple(){return state.members.length>1;},
    get bedId(){return hero().bed;},get paused(){return ui.paused;},
    get unavailable(){return !!(hero().kid||rules.mate(state,state.activeId));},
    needsBeds(layout){return this.multiple && !!validateAssignments(layout.familyBeds||ui.assignments(),layout);},
    assignDraft:ui.assignDraft,
    bedClick(id){if(!this.multiple&&beds().length<2)return false;open(null,id||hero().bed);return true;},
    settleReturn,get switching(){return !!returning;},
    tick(from,to,dt){
      if(state.members.length>1){
        refresh();life.tick(from,to,dt);
      }
      ui.tick();
    },
    recap:life.recap,draw:life.draw, marker:life.marker, sharedSleep:life.sharedSleep, drawTrip:life.drawTrip, point:life.point,
    lit:life.lit,inRoom:life.inRoom, occupied:life.occupied, resolve:life.resolve,
    hit(x,y){
      if(!this.multiple||!inHome()||buddyHit(x,y))return false;
      const p=others().find(p=>life.hit(p,x,y));
      if(!p)return false;
      if(life.threads.canReply(p.id)&&!reason()){life.stop();ui.revisit(p.id);return true;}
      if(p.act==='sleep'&&p.mode==='act')open(null,p.bed);else open(p.id);
      return true;
    }
  };
})();
