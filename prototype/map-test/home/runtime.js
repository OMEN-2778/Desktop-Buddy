function makeHomeWorkshop(assets) {
  const m=makeHomeModel(assets), paint=homeWorkshopPainter(assets,m);
  let plan=null, picked=null, acting=null, seat=null, table=null, tv=null;
  let openMatId=null, actorLayer=null, cachedShell=null, chairPoint=null, temporarySetup=null, pcOrigin=null;
  let skyWeather=null,skyClock=0;
  let lightClock=0;
  const roomLights=new Map();
  const lampRoles=['floor_lamp','bed_lamp','desk_lamp','sconce','pendant'];
  const active=()=>!!plan && sim.place==='home' && !atFriendHome() && !friendHousePreview;
  const byId=id=>plan?.items.find(i=>i.id===id);
  const role=i=>i&&m.spec(i).role;
  const roles={
    cook:['stove'],eat:['table'],snack:['fridge'],sleep:['bed'],bath:['bathtub','shower'],toilet:['toilet'],
    wash:['vanity','stove'],towel:['towel'],read:['bookshelf'],dress:['wardrobe'],art:['art'],
    window:['win_study','win_living','win_bed'],water_living:['plant_living','plant_study'],water_study:['plant_study','plant_living'],
    guest_seat:['guest_chair','sofa'],tv:['tv'],computer:['computer'],pc_video:['computer'],pc_code:['computer'],pc_forum:['computer'],
    sip_water:['mug'],play_instrument:['music'],laundry:['washer'],tidy_shelf:['stand','cupboard'],tidy_rug:['rug'],go_out:['front_door']
  };
  for(const [id,label,emote,dur,logText] of [
    ['sip_water','喝口水',null,2,'端起杯子喝了口水。'],['laundry','洗衣服','soap',12,'把攒下来的衣服洗了。'],
    ['tidy_shelf','整理柜子','star',6,'把柜子收拾整齐了。'],['tidy_rug','整理地毯','star',4,'把地毯的边角铺平了。']]){
    ACTS[id]={spot:null,label,emote,dur,log:logText};
  }
  const activities=homeActivities(roles);
  EFFECT.laundry={hygiene:.2};
  const byRole=(...rs)=>plan.items.filter(i=>rs.includes(role(i)));
  const pos=i=>({x:m.center(i),y:m.feet(plan,i.floor)});
  const distance=(a,b)=>routeLength(m.route(plan,a.x,a.y,b.x,b.y));
  const nearest=(list,p)=>[...list].sort((a,b)=>distance(pos(a),p)-distance(pos(b),p))[0];
  function slots(i){
    const count=m.spec(i).seats;
    return Array.from({length:count},(_,n)=>({x:Math.round(i.x+(n+.5)*m.spec(i).w/count),y:m.feet(plan,i.floor)}));
  }
  function occupied(p,hero=false,includeGuest=true,except){
    const g=socialState.guest, nearby=q=>q && Math.abs(q.y-p.y)<4 && Math.abs(q.x-p.x)<7;
    if(window.household?.occupied(p,except))return true;
    if(includeGuest && g?.phase==='visiting' && (nearby(homeGuestPoint(g))||nearby(g.destination)))return true;
    if(petState.pets.some(q=>q.status==='home'&&q.perch?.id==='sofa'&&nearby(q.perch.slot)))return true;
    if(cnyPresent() && Object.values(cnyActors()).some(a=>a.pose==='sit'&&nearby({x:a.tx,y:a.homeY??FLOOR_Y[0]})))return true;
    return hero && seat && nearby(seat) && ['walk','act'].includes(sim.mode);
  }
  function freeSeat(origin,only=null,reserveHero=false,includeGuest=true){
    return (only?[only]:plan.items.filter(i=>m.spec(i).seats && m.sameRoom(plan,origin,i)))
      .flatMap(i=>slots(i)).filter(p=>!occupied(p,reserveHero,includeGuest)).sort((a,b)=>distance(pos(origin),a)-distance(pos(origin),b))[0];
  }
  const couch=()=>byRole('sofa').find(i=>m.spec(i).seats>=2&&m.spec(i).w>=38);
  function anchors(){
    const bed=byRole('bed').find(i=>i.id===acting)||byRole('bed')[0], bath=byRole('bathtub','shower').find(i=>i.id===acting)||byRole('bathtub','shower')[0];
    if(bed){
      const y=m.top(plan,bed), w=m.spec(bed).w;
      D.sleepLying=[bed.x+(bed.flip?w-18:3),y-7];
      D.sleepover.bed=[bed.x,y-14];
    }
    const sofa=couch();
    if(sofa)D.spots.sofa=[sofa.floor,m.center(sofa),'sit'];
    if(sofa)D.sleepover.sofa=[sofa.x,m.top(plan,sofa)-6];
    if(bath)D.bathHead=[m.center(bath)-10,m.top(plan,bath)+(role(bath)==='shower'?3:4)];
  }
  function restoreActivity(state){
    if(!plan||!state)return;
    picked=null;
    acting=byId(state.item)?.id;table=byId(state.table)?.id;tv=byId(state.tv)?.id;
    pcOrigin=Number.isFinite(state.pcOrigin)?state.pcOrigin:null;
    seat=Number.isFinite(state.seat?.x)&&Number.isFinite(state.seat?.y)?state.seat:null;
    anchors();
  }
  function install(raw){
    plan=m.valid(raw) && !m.check(raw,false).length?structuredClone(raw):null;
    menuItem=picked=acting=seat=table=tv=null;cachedShell=null;
    roomLights.clear();chairPoint=temporarySetup=null;pcOrigin=null;skyWeather=null;
    if(!plan)return;
    m.upgrade(plan);
    const chairIndex=assets.initial.findIndex(i=>i.kind==='chair'&&i.flip===true);
    const chair=byId('f'+chairIndex);
    if(chair?.kind==='chair' && chair.flip===undefined)chair.flip=true;
    const state=plan.activity||{};
    restoreActivity(state);
    FLOOR_Y.splice(0,FLOOR_Y.length,...Array.from({length:Math.max(2,plan.floors)},(_,f)=>m.feet(plan,Math.min(plan.floors-1,f))));
    const mappings={front_door:['front_door'],cook:['stove'],eat:['table'],fridge:['fridge'],bed:['bed'],sofa:['sofa','guest_chair','tv'],
      guest_seat:['guest_chair','sofa'],guest_study:['guest_chair','sofa'],bath:['bathtub','shower'],toilet:['toilet'],vanity:['vanity','stove'],
      mirror:['vanity'],computer:['computer'],art:['art'],towel:['towel'],study_window:roles.window,wardrobe:['wardrobe'],
      plant:roles.water_living,water_living:roles.water_living,water_study:roles.water_study,bookshelf:['bookshelf']};
    for(const [id,rs] of Object.entries(mappings)){
      const i=byRole(...rs)[0]||byRole('front_door')[0];
      D.spots[id]=[i.floor,m.center(i),D.spots[id]?.[2]||'stand'];
    }
    anchors();
  }
  function computerFor(item){
    if(!item)return null;
    if(item.kind==='keyboard'){
      const surface=m.support(plan,item,false);
      return surface&&byRole('computer').find(i=>i.kind==='computer' && m.support(plan,i,false)?.id===surface.id);
    }
    if(role(item)==='computer')return item;
    return byRole('computer').find(i=>i.kind==='computer' && m.support(plan,i,false)?.id===item.id);
  }
  function tabletopComputer(base){
    if(role(base)!=='table' && role(base)!=='stand')return null;
    const w=m.spec({kind:'computer'}).w, end=base.x+m.spec(base).w-w;
    const lift=base.lift+m.spec(base).h;
    // Dining chairs sit in front of the work surface and can overlap it in projection.
    const chairs=new Set(byRole('guest_chair').map(i=>i.id));
    let best=null;
    for(let x=base.x;x<=end;x++){
      const item={id:'temporary',kind:'computer',x,floor:base.floor,lift,support:base.id};
      if(m.collision(plan,item,chairs))continue;
      const center=x+w/2;
      if(best===null||Math.abs(center-m.center(base))<Math.abs(best-m.center(base)))best=center;
    }
    return best;
  }
  function computerSeat(floor,origin,base){
    const kind='chair',w=m.spec({kind}).w;
    const ignore=new Set(base?plan.items.filter(i=>i===base||m.layer(i)==='top'&&m.support(plan,i,false)===base).map(i=>i.id):[]);
    const half=Math.max(w/2,DW/2+3,IMG.fx.chair[0].width-DW/2-3);
    if(base){
      const placed=byRole('guest_chair').find(i=>{
        const x=m.center(i),offset=Math.abs(x-origin);
        return i.floor===floor&&offset>=7&&offset<=17&&m.inRoom(plan,floor,origin,i)
          && x-DW/2>=m.left&&x+DW/2<=m.right;
      });
      if(placed)return m.center(placed);
    }
    for(const delta of [13,-13,10,-10,7,-7,0]){
      const x=origin+delta,left=Math.round(x-w/2);
      if(x-half<m.left||x+half>m.right)continue;
      if(plan.walls.some(w=>w.floor===floor&&w.x+4>Math.min(origin,x-half)&&w.x<Math.max(origin,x+half)))continue;
      if(!m.collision(plan,{kind,x:left,floor,lift:1},ignore))return x;
    }
    return null;
  }
  function tempDeskPoint(source){
    const w=m.spec({kind:'desk'}).w, candidates=[];
    for(let floor=0;floor<plan.floors;floor++)for(let x=m.left+w/2;x<=m.right-w/2;x+=2){
      if(!m.collision(plan,{id:'temporary',kind:'desk',x:x-w/2,floor,lift:1})&&computerSeat(floor,x,null)!==null)candidates.push({x,floor});
    }
    const cost=p=>distance({x:p.x,y:m.feet(plan,p.floor)},source);
    return candidates.reduce((best,p)=>!best||cost(p)<cost(best)?p:best,null)||
      {floor:storeyOfY(source.y),x:Math.max(m.left+w/2,Math.min(source.x,m.right-w/2))};
  }
  function target(act,fallback){
    const wanted=roles[act];
    if(!wanted)return fallback;
    let preferred=byId(picked);
    picked=null;
    const source=here();
    if(PC_ACTS.includes(act)){
      const chosen=preferred && ['table','computer'].includes(role(preferred));
      const monitor=chosen?computerFor(preferred):nearest(byRole('computer').filter(i=>i.kind!=='keyboard'),source);
      const stand=chosen?(preferred.kind==='keyboard'?m.support(plan,preferred,false):preferred):null;
      const surface=monitor?null:tabletopComputer(stand);
      let base=monitor||(surface!==null?stand:null);
      let p=base?{floor:base.floor,x:surface??m.center(base)}:null;
      let sit=p?computerSeat(p.floor,p.x,monitor?m.support(plan,monitor,false):base):null;
      if(sit===null){
        p=tempDeskPoint(stand?pos(stand):source);
        sit=computerSeat(p.floor,p.x,null);
        base=null;
      }
      acting=base?.id??null;pcOrigin=p.x;
      seat=base&&byRole('guest_chair').some(i=>i.floor===p.floor&&m.center(i)===sit)
        ?{x:sit,y:m.feet(plan,p.floor)}:null;
      return [p.floor,sit??p.x];
    }
    if(act==='eat' && homeMeal() && role(preferred||byId(table))!=='table')preferred=byId(table);
    let i=preferred && wanted.includes(role(preferred))?preferred:nearest(byRole(...wanted),source);
    if(act==='sleep'){
      if(heroSleepingOnSofa())i=couch()||i;
      else i=byId(window.household?.bedId)||i;
    }
    if(!i)return [storeyOfY(source.y),source.x];
    acting=i.id;seat=null;
    if(act==='cook') {table=nearest(byRole('table'),pos(i))?.id;}
    if(act==='eat'){table=i.id;}
    if(act==='tv'){tv=i.id;seat=freeSeat(i);}
    if(act==='guest_seat')seat=freeSeat(i,i);
    anchors();
    if(act==='tv' || act==='guest_seat'){
      if(seat)return [storeyOfY(seat.y),seat.x];
      return [i.floor,Math.max(16,i.x-6)];
    }
    if(activities.music.includes(act)&&m.spec(i).w>=30)return [i.floor,i.x+9];
    const x=act==='eat'?i.x+3:act==='cook'?i.x+m.spec(i).w-4:m.center(i);
    return [i.floor,x];
  }
  function room(p){
    const f=storeyOfY(p.y);
    const candidates=plan.items.filter(i=>m.inRoom(plan,f,p.x,i));
    const i=nearest(candidates.filter(i=>['bed','tv','stove','bathtub','computer','shower','sofa','toilet'].includes(role(i))),p);
    return i?({bed:'bedroom',tv:'living',sofa:'living',stove:'kitchen',bathtub:'bath',shower:'bath',toilet:'bath',computer:'study'}[role(i)]):'stairs';
  }
  const canListen=()=>homeVisitActive()&&!socialState.guest.sleeping&&!socialState.guest.petVisit;
  function listeningPlace(){
    const i=byId(acting);
    if(!i||sim.act!=='play_guest'||!['walk','act'].includes(sim.mode)||!canListen())return null;
    const point=freeSeat(i,null,true,false);
    if(point&&Math.abs(here().x-point.x)>=9)return point;
    const x=m.center(i),right=x+16;
    return {x:right<=m.right&&m.inRoom(plan,i.floor,right,i)?right:Math.max(17,x-16),y:pos(i).y};
  }
  let menuItem=null;
  function choices(i,r,where){
    const opts=activities.options(i?.kind,r).map(act=>[act,act.startsWith('water_')?'浇水':ACTS[act].label]);
    if(!opts.length)return false;
    if(i?.kind==='set_vanity'){
      opts.push(['pc','使用电脑']);
      if(homeMeal())opts.push(['eat','吃饭']);
    }
    if(r==='music'&&canListen())opts.push(['play_guest','放给朋友听']);
    if(r==='mat'||i?.kind==='set_tree'){
      const homes=petsHome();
      for(const p of homes){
        if(i.kind==='set_tree'&&petSpecies(p)!=='cat')continue;
        opts.push(['call'+petState.pets.indexOf(p),'叫'+p.name+(r==='mat'?'来睡':'来玩')]);
      }
      if(r==='mat'&&homes.length)opts.push(['dye','换颜色']);
    }
    menuItem={id:i?.id,r,opts};
    RINGS.furniture=opts.map(([key,label])=>['furn:'+key,label]);
    openRing('furniture',where);
    return true;
  }
  function select(key){
    const choice=menuItem;menuItem=null;
    if(!choice?.opts.some(([id])=>id===key)||sim.place!=='home'||atFriendHome())return;
    const i=byId(choice.id);
    if(choice.id&&(!i||!active()))return;
    if(key==='pc'){picked=i.id;openRing('computer',{x:m.center(i),y:m.top(plan,i)});return;}
    if(key==='dye'){openMatId=i.id;openPetMatColors();return;}
    if(key.startsWith('call')){
      const p=petState.pets[Number(key.slice(4))];
      if(!p||p.status!=='home'||p.walk||p.carried||p.interaction||p.motion||p.reservedUntil>sim.t){
        speak('它正忙着呢，等会儿再叫吧。',true);return;
      }
      const {x,y}=pos(i),tree=i.kind==='set_tree';
      if(petReserved(i,p)){speak('已经有一只占好位置啦。',true);return;}
      withPet(p,()=>{
        if(tree)p.perch={id:'tree',itemId:i.id,phase:'plan'};
        petWalkTo(x,y,tree?'look':'sleep',tree?4:180);
        speak(p.name+'，过来呀。',true);
      });
      return;
    }
    if(key==='play_guest'&&!canListen()){speak('等人有空了再听吧。',true);return;}
    picked=i?.id;
    if(!i)ACTS[key].spot=ACTS[CLICK_ACT[choice.r]].spot;
    command(key);
  }
  function interact(i){
    if(role(i)==='bed' && window.household?.bedClick(i.id))return;
    picked=i.id;
    const r=role(i), where=pos(i);
    if(choices(i,r,{x:where.x,y:m.top(plan,i)+m.spec(i).h/2}))return;
    if(window.homeMoments?.interact(i))return;
    if(m.spec(i).seats){
      if(!freeSeat(i,i)){speak(r==='sofa'?'沙发已经坐满了。':'这把椅子有人坐啦。',true);return;}
      command('guest_seat');return;
    }
    if(r==='front_door'){openRing('door',{x:where.x,y:m.top(plan,i)+m.spec(i).h/2});return;}
    if(r==='tv'||r==='bookshelf'||r==='computer'){
      if(r==='computer')openRing('computer',{x:where.x,y:m.top(plan,i)+m.spec(i).h/2});
      else openPicker(r==='tv'?'tv':'read',where);return;
    }
    if(r==='table'){
      openRing(homeMeal()?'workshop_table':'computer',{x:where.x,y:m.top(plan,i)});
      return;
    }
    if(['stove','fridge'].includes(r)){
      if(r==='stove'&&cookSaved())command('cook',cookItemOf(cookSaved()));
      else openPicker('cook',where);
      return;
    }
    if(r==='feeder'){openPetFeeder();return;}
    if(r.startsWith('win_')){
      picked=null;
      openWindowMenu(i.state,{x:where.x,y:m.top(plan,i)+m.spec(i).h/2},state=>{
        const target=byId(i.id);
        if(target){target.state=state;target.since=sim.t;cachedShell=null;}
      });
      return;
    }
    if(lampRoles.includes(r)){i.on=!(i.on??automaticLamp(i,here(),nightness(hour())));cachedShell=null;gameAudio.sound('switch',.5);autoSave();return;}
    if(r==='mug'){command('sip_water');return;}
    if(r==='clock'){speak(fmt(sim.t),true);return;}
    if(r==='washer'){command('laundry');return;}
    if(r==='stand'||r==='cupboard'){command('tidy_shelf');return;}
    if(r==='rug'){command('tidy_rug');return;}
    const act={shower:'bath',washer:'wash',stand:'art',cupboard:'art'}[r]||CLICK_ACT[r];
    if(act)command(act);
  }
  function automaticLamp(item,hero,light){
    return light>.05 && ['sconce','pendant'].includes(role(item)) && sim.mode!=='down' &&
      !(sim.mode==='act'&&sim.act==='sleep') && m.inRoom(plan,storeyOfY(hero.y),hero.x,item);
  }
  function shadeRooms(ctx,light,hero,awake){
    const fade=Math.max(0,Math.min(1,(realClock-lightClock)*7));
    lightClock=realClock;
    if(!light){roomLights.clear();return;}
    const floor=storeyOfY(hero.y);
    const lamps=plan.items.filter(i=>i.on && lampRoles.includes(role(i)));
    ctx.save();ctx.globalCompositeOperation='source-atop';
    const shade=(x,y,w,h,alpha)=>{
      ctx.fillStyle='rgba(20,23,63,'+alpha+')';ctx.fillRect(x,y,w,h);
    };
    for(let f=0;f<plan.floors;f++){
      const y=m.feet(plan,f)-50, walls=plan.walls.filter(w=>w.floor===f).map(w=>w.x+2).sort((a,b)=>a-b);
      const bounds=[0,...walls,W];
      for(let n=0;n<bounds.length-1;n++){
        const x=bounds[n],end=bounds[n+1],id=f+':'+x;
        const occupied=(awake && floor===f && hero.x>=x && hero.x<end) || window.household?.inRoom(f,x,end);
        const manual=lamps.some(i=>i.floor===f && m.center(i)>=x && m.center(i)<end);
        const want=occupied?1:manual?.68:0,previous=roomLights.get(id)??want;
        const level=previous+(want-previous)*fade;
        roomLights.set(id,level);
        shade(x,y,end-x,m.pitch,light*(.54-level*.48));
      }
    }
    ctx.restore();
  }
  function computerSetup(hero,item){
    const monitor=computerFor(item);
    if(monitor)return {x:monitor.x,y:m.top(plan,monitor),flip:monitor.flip,width:m.spec(monitor).w};
    const center=pcOrigin??hero.x;
    const base=['table','stand'].includes(role(item))?item:null;
    const h=m.spec({kind:'computer'}).h;
    if(base)return {x:Math.round(center-m.spec({kind:'computer'}).w/2),y:m.top(plan,base)-h,keyboard:true};
    const x=Math.round(center-m.spec({kind:'desk'}).w/2),y=Math.round(hero.y-m.spec({kind:'desk'}).h-1);
    return {desk:{x,y},x:x+9,y:y-h,keyboard:true};
  }
  function temporaryComputer(ctx,setup,alpha){
    if(!setup || !alpha || !setup.keyboard)return;
    ctx.save();ctx.globalAlpha=alpha;
    if(setup.desk)ctx.drawImage(paint.images.desk,setup.desk.x,setup.desk.y);
    ctx.drawImage(paint.images.computer,setup.x,setup.y);
    ctx.drawImage(paint.images.keyboard,setup.x+2,setup.y+paint.images.computer.height-1);
    ctx.restore();
  }
  function sleepLayer(ctx,layer,guest=null,hero=null,bedId=null){
    const bed=byId(bedId)||byRole('bed').find(i=>i.id===acting)||byRole('bed')[0];
    if(!bed)return;
    const w=m.spec(bed).w,shared=layer!=='single',top=m.top(plan,bed);
    ctx.save();
    ctx.translate(bed.x+(bed.flip?w:0),shared?m.feet(plan,bed.floor)-37:top);
    if(bed.flip)ctx.scale(-1,1);
    if(shared)ctx.translate(Math.floor((w-42)/2),0);
    if(layer==='base')ctx.drawImage(IMG.fx.shared_bed[0],0,0);
    if(guest)ctx.drawImage(guest,shared?1:3,bedId&&shared?3:shared?9:-7);
    if(hero)ctx.drawImage(hero,shared?4:3,bedId&&shared?15:shared?9:-7);
    const cover=shared?IMG.fx.shared_cover[0]:IMG.ov.sleep_cover;
    ctx.drawImage(paint.sprite({...bed,flip:false},cover),shared?0:18,shared?0:-12);
    ctx.restore();
  }
  function render(){
    const h=m.height(plan), light=nightness(hour());
    if(!actorLayer || actorLayer.height!==h)actorLayer=paint.canvas(W,h);
    const ctx=actorLayer.getContext('2d');ctx.clearRect(0,0,W,h);
    // Cache the static house. Only actors, active furnishings and open doors
    // need to be repainted on each animation frame.
    const hero=here(), doors=plan.walls.filter(w=>{
      const y=m.feet(plan,w.floor);
      return Math.abs(w.x-hero.x)<12&&Math.abs(y-hero.y)<12 || petPassingDoor(w.x+2,y);
    });
    const windows=plan.items.filter(i=>role(i).startsWith('win_'));
    const moving=!reduceMotionUI && windows.some(i=>i.state==='open'&&!m.spec(i).panes);
    const sway=moving?[0,1,2,1][Math.floor(realClock*2.2)%4]:0;
    const kind=weather.kind,heavy=kind==='storm'||kind==='snow'&&weather.heavy;
    const visible=windows.some(i=>!shadeDrawn(i.state));
    const tick=reduceMotionUI||!visible?0:Math.floor(realClock*8);
    const targetWeather=paint.windowWeather(kind,heavy);
    const blend=1-Math.exp(-Math.max(0,realClock-skyClock)/1.1);
    skyWeather=skyWeather?.map((value,i)=>value+(targetWeather[i]-value)*blend)??targetWeather;
    skyClock=realClock;
    const phase=outdoorNightness(hour()), dusk=duskState(sim.t,'clear');
    const lightKey=n=>Math.round((n||0)*128);
    const snow=weather.snowCover;
    const lit=new Set(plan.items.filter(i=>lampRoles.includes(role(i)) && (i.on??automaticLamp(i,hero,light))).map(i=>i.id));
    const key=JSON.stringify([doors.map(w=>[w.floor,w.x]),[...lit],visible&&[lightKey(phase),lightKey(dusk.strength),dusk.mode,lightKey(snow),skyWeather.map(lightKey),tick,sway]]);
    if(!cachedShell || cachedShell.key!==key){
      const c=paint.canvas(W,h),bg=c.getContext('2d');paint.shell(bg,plan,doors);
      const landscape=visible?paint.outside(plan,phase,skyWeather,tick,snow,dusk):null;
      for(const i of m.ordered(plan)){
        paint.furniture(bg,plan,i);
        const r=role(i),y=m.top(plan,i);
        if(r.startsWith('win_'))paint.windowView(bg,plan,i,landscape,sway);
        if(lit.has(i.id)){
          if(i.kind===r && IMG.ov[r])bg.drawImage(paint.sprite(i,IMG.ov[r]),i.x,y);
          else{
            bg.save();bg.filter='brightness(1.35) sepia(.28)';bg.drawImage(paint.sprite(i),i.x,y);bg.restore();
          }
        }
      }
      cachedShell={key,canvas:c};
    }
    ctx.drawImage(cachedShell.canvas,0,0);
    if(assets.seasonPatterns)for(const i of plan.items){
      if(m.spec(i).glints&&(!lampRoles.includes(role(i))||lit.has(i.id)))paint.twinkle(ctx,plan,i,realClock);
    }
    if(sim.mode==='act'&&sim.act==='tv'&&byId(tv)){
      const t=byId(tv),frame=nextTvFrame();
      const [sx,sy,w,h]=m.spec(t).screen;
      if(frame)ctx.drawImage(frame,t.x+(t.flip?m.spec(t).w-sx-w:sx),m.top(plan,t)+sy,w,h);
    }else tvPlayback.playing=false;
    const i=byId(acting),act=sim.mode==='act'?sim.act:null;
    const fr=activityFrame(realClock*1000), full={expr:'neutral',look:0,bob:0,sway:0,wave:null,...fr.f};
    const pc=PC_ACTS.includes(act);
    if(pc){
      chairPoint={x:hero.x,y:hero.y};
      temporarySetup=computerSetup(hero,i);
    }
    const chairLevel=drawChair(ctx,()=>{
      const p=chairPoint||hero;
      return [Math.round(p.x-DW/2-3),Math.round(p.y)-IMG.fx.chair[0].height+1];
    },!pc||!seat);
    temporaryComputer(ctx,temporarySetup,chairLevel/4);
    if(pc && chairLevel && temporarySetup){
      const frames=act==='computer'?(IMG.mon[sim.item?.screen]||Object.values(IMG.mon)[Math.floor(realClock/8)%3]):IMG.app[act.slice(3)];
      if(frames){
        const {x,y,flip,width}=temporarySetup;
        ctx.save();
        ctx.translate(flip?x+width:x,y);
        if(flip)ctx.scale(-1,1);
        ctx.drawImage(frameOf(frames,act==='computer'?5:act==='pc_video'?2:3),2,2);
        ctx.restore();
      }
    }
    if(!pc && !chairLevel)temporarySetup=null;
    drawSleepoverBedding(ctx);drawHomeGuest(ctx);drawOutingFriend(ctx);window.household?.draw(ctx);drawPetActor(ctx);
    if(sim.mode==='down'){ctx.drawImage(lyingBody({...full,expr:'sleepy'}),Math.round(hero.x)-14,Math.round(hero.y)-17);drawRevive(ctx);}
    else if(act==='sleep' && !window.household?.sharedSleep() && !drawHeroSleepover(ctx,full)){
      sleepLayer(ctx,'single',null,lyingHead({...full,expr:'sleepy'}));
    }else if(act!=='sleep'){
      if(act==='bath' && i && role(i)==='shower'){
        const a=m.spec(i);ctx.save();ctx.translate(i.x,m.top(plan,i));
        if(i.flip){ctx.translate(a.w,0);ctx.scale(-1,1);}
        ctx.beginPath();ctx.rect(0,0,a.w,a.h);ctx.clip();ctx.imageSmoothingEnabled=false;
        ctx.translate(1,1);ctx.scale((a.w-2)/15,(a.h-2)/43);ctx.translate(-278,-35);
        window.summerLodge.drawShower(ctx,realClock);ctx.restore();
      }else if(act==='bath' && i && role(i)==='bathtub'){
        ctx.drawImage(dollCanvas({...full,look:0,wave:null},'stand',14),...D.bathHead);
        const y=m.top(plan,i);
        ctx.save();ctx.beginPath();ctx.rect(i.x,y+21,m.spec(i).w,m.spec(i).h-21);ctx.clip();
        ctx.drawImage(paint.sprite(i),i.x,y);ctx.restore();
        ctx.drawImage(IMG.ov.bubbles,i.x,y+18);
      }else{
        const stand=['tv','guest_seat'].includes(act)&&!seat;
        const p=stand?hero:buddyFeet(),pose=stand?'stand':fr.pose;
        ctx.drawImage(fr.back?backCanvas(full,pose):dollCanvas(full,pose),Math.round(p.x-DW/2),Math.round(p.y-DH+1));
        window.houseProps?.draw(ctx,act,p.x,p.y,sim.facing,window.household?.isKid,realClock,sim.routineItem);
        if(act?.startsWith('phone_'))ctx.drawImage(act==='phone_call'?IMG.fx.phone_call[0]:frameOf(IMG.fx.phone,2),Math.round(p.x-DW/2)+(act==='phone_call'?16:8),Math.round(p.y-DH+1)+(act==='phone_call'?8+full.bob:17));
      }
    }
    if(hoverId){const hovered=byId(hoverId);if(hovered)drawObjectHover(ctx,paint.sprite(hovered),hovered.x,m.top(plan,hovered));}
    drawPetActor(ctx,true);
    if(i&&activities.music.includes(act)&&!reduceMotionUI){
      const t=Math.floor(realClock*5),x=m.center(i),y=m.top(plan,i);
      if(/keyboard|piano/.test(i.kind)){
        ctx.fillStyle='#f9ce76';
        ctx.fillRect(x+(t%6)*2-3,y+(i.kind==='set_piano'?13:5),2,1);
      }
      ctx.fillStyle='#84485b';
      const u=x+6+(t%3),v=y-2-(t%7);
      ctx.fillRect(u,v,3,2);ctx.fillRect(u+2,v-4,1,5);ctx.fillRect(u+3,v-4,2,2);
    }
    if(act==='cook'&&i)ctx.drawImage(frameOf(IMG.fx.cook,8),i.x+18,m.top(plan,i)-9);
    if(i&&(act==='water_living'||act==='water_study'))ctx.drawImage(frameOf(IMG.fx[act],6),i.x,m.top(plan,i)-6);
    if(act==='sleep'&&!sleepoverChatAwake())ctx.drawImage(frameOf(IMG.fx.sleep_z,4),D.sleepLying[0]+8,D.sleepLying[1]-12);
    if(homeMeal()){
      const t=byId(table)||byRole('table')[0],pic=sim.meal?.pic&&dishPic(sim.meal.pic);
      if(t){const food=pic?.complete&&pic.naturalWidth?pic:frameOf(IMG.fx.meal,4);ctx.drawImage(food,m.center(t)-(food.width>>1),m.top(plan,t)-food.height+2);}
    }
    shadeRooms(ctx,light,hero,act!=='sleep' && sim.mode!=='down');
    if(fr.emote && sim.mode!=='down')ctx.drawImage(emoteCanvas(fr.emote),Math.round(act==='bath'?D.bathHead[0]+13:hero.x+3),Math.round(act==='bath'?D.bathHead[1]-15:hero.y-DH-13));
    window.household?.marker(ctx,fr.emote);
    drawWalkMark(ctx);drawClickFx(ctx);drawMailBubble(ctx);
    vctx.imageSmoothingEnabled=false;vctx.clearRect(0,0,view.width,view.height);vctx.drawImage(actorLayer,0,0,view.width,view.height);
  }
  function resetActors(){
    menuItem=picked=acting=seat=tv=null;
    const [f,x]=D.spots.front_door,y=FLOOR_Y[f];
    Object.assign(sim,{route:[[x,y]],s:0,target:0,crossing:[],mode:'idle',act:null,idleUntil:sim.t+1,queue:[],chosen:null,windup:null,player:false,pendingLog:null,talk:null,item:null,sleepPlace:null});
    for(const p of petState.pets)if(p.status==='home')Object.assign(p,{position:{x,y},motion:null,perch:null,interaction:null,carried:false,reservedUntil:0});
    hoverId=null;glow=null;poof=null;
  }
  function petPlant(id=null){
    const candidates=plan.items.filter(i=>m.spec(i).petPlant && m.layer(i)!=='top');
    return id?candidates.find(i=>i.id===id):candidates[Math.floor(Math.random()*candidates.length)];
  }
  function petReserved(i,p){
    const {x,y}=pos(i);
    return petState.pets.some(q=>{
      if(q===p||q.status!=='home')return false;
      const dest=q.motion?.route?.at(-1),pt=q.position;
      return q.perch?.itemId===i.id||Math.hypot(x-dest?.[0],y-dest?.[1])<8||Math.hypot(x-pt?.x,y-pt?.y)<8;
    });
  }
  function petFurniture(r,pet=petState.pet){
    if(!plan)return null;
    const candidates=byRole(r);
    const n=r==='mat'?Math.max(0,petState.pets.filter(p=>p.status!=='lost').indexOf(pet)):0;
    return candidates[Math.min(n,candidates.length-1)];
  }
  function furnishPets(home,count=PetRules.activeCount(petState)){
    if(!count)return true;
    const kit=['feeder',...Array(count).fill('mat')];
    const assigned=new Set();
    for(const kind of kit){
      const owned=home.items.find(i=>role(i)===kind&&!assigned.has(i.id));
      if(owned){assigned.add(owned.id);continue;}
      const w=assets.catalog[kind].w;
      let id='kit-'+kind,n=0;
      while(home.items.some(i=>i.id===id))id='kit-'+kind+(++n);
      let added=false;
      for(let floor=0;floor<home.floors&&!added;floor++)for(let j=0;j<Math.ceil((m.right-w-m.left+1)/2)&&!added;j++){
        const x=m.left+2*((j+(kind==='mat'?64+14*assigned.size:40))%Math.ceil((m.right-w-m.left+1)/2));
        const item={id,kind,x,floor,lift:kind==='mat'?-3:1,kit:true};
        if(kind==='mat')item.color=petState.matColor;
        if(!m.collision(home,item)){home.items.push(item);assigned.add(id);added=true;}
      }
      if(!added)return false;
    }
    return true;
  }
  const editor=makeWorkshopEditor(assets,m,paint);
  return {active,install,render,target,room,interact,resetActors,load:paint.load,
    interiors:{m,paint,catalog:assets.catalog,...homePresets(assets,paint)},
    get pendingItem(){return picked;},pickItem(id){picked=id;},
    seatTaken:(p,except)=>occupied(p,false,true,except),windowStateOf:id=>byId(id)?.state,
    routineAt(id,point){picked=null;acting=id??null;seat=point?{x:point.x,y:point.y}:null;},
    frame:activities.frame,finish:activities.finish,select,plantMenu:(r,at)=>choices(null,r,at),
    hasAir:()=>plan.items.some(i=>role(i).startsWith('win_')&&paneOpen(i.state)),
    windowSound(p){
      const floor=storeyOfY(p.y);
      const panes=plan.items.filter(i=>role(i).startsWith('win_')&&m.inRoom(plan,floor,p.x,i));
      return panes.find(i=>paneOpen(i.state))?.state || (panes.length&&panes.every(i=>shadeDrawn(i.state))?'drawn':'closed');
    },
    stuffy:()=>plan.items.some(i=>role(i).startsWith('win_')&&i.state==='drawn'&&sim.t-i.since>1440),
    listeningPlace,sleepLayer,restoreActivity,
    get activity(){return {item:acting,table,tv,seat,pcOrigin};},
    useFamilyBed(id){if(!plan)return;picked=null;acting=byId(id)?.id;seat=null;anchors();},
    instrument:()=>['acoustic_guitar','trip_uke'].includes(byId(acting)?.kind)?'guitar':'keys',
    hasCouch:()=>!!couch(),
    get retarget(){return picked && picked!==acting;},get hasPlan(){return !!plan;},get editing(){return editor.opened;},get height(){return plan?m.height(plan):H;},
    saved:()=>plan?{...structuredClone(plan),activity:{item:acting,table,tv,seat,pcOrigin}}:null,
    available:act=>PC_ACTS.includes(act)||!roles[act]||!!byRole(...roles[act]).length,
    hit:(x,y)=>paint.hit(plan,x,y),route:(...args)=>m.route(plan,...args),
    storey:y=>Math.max(0,Math.min(plan.floors-1,Math.round((m.feet(plan,0)-y)/m.pitch))),
    top:i=>m.top(plan,i),itemPoint:pos,
    drawPetInPlant(ctx,i,draw){
      const y=m.top(plan,i)+9;
      ctx.save();ctx.beginPath();ctx.rect(i.x,0,m.spec(i).w,y);ctx.clip();draw();ctx.restore();
      ctx.save();ctx.beginPath();ctx.rect(i.x,y,m.spec(i).w,m.spec(i).h);ctx.clip();
      ctx.drawImage(paint.sprite(i),i.x,m.top(plan,i));ctx.restore();
    },
    roomForNewPet(){return !plan || furnishPets({...plan,items:[...plan.items]},PetRules.activeCount(petState)+1);},
    selectedMatPoint(){const i=byId(openMatId);return i?pos(i):null;},
    supplyPetKit(){if(plan){furnishPets(plan);cachedShell=null;}},
    petRoamPoint(){
      const floor=Math.floor(Math.random()*plan.floors);
      const spots=Array.from({length:8},(_,bay)=>m.edge(bay)+20).filter(x=>
        !plan.walls.some(w=>w.floor===floor && Math.abs(w.x+2-x)<5));
      const x=spots[Math.floor(Math.random()*spots.length)]??m.center(byRole('front_door')[0]);
      return {x,y:m.feet(plan,floor)};
    },
    petItem:r=>petFurniture(r),petPlant,
    freeMat(p){
      const preferred=petFurniture('mat',p);
      const i=preferred&&!petReserved(preferred,p)?preferred:byRole('mat').find(i=>!petReserved(i,p));
      return i?pos(i):null;
    },
    perch(id,itemId){
      const p=petState.pet;
      const candidates=id==='tree'?plan.items.filter(i=>i.kind==='set_tree'):byRole(id);
      for(const i of candidates){
        if(itemId&&i.id!==itemId)continue;
        const held=p?.perch?.itemId===i.id;
        if(id!=='sofa'&&!held&&petState.pets.some(q=>q!==p&&q.perch?.itemId===i.id))continue;
        if(id==='table'&&!held&&(homeMeal()||plan.items.some(q=>q.support===i.id)))continue;
        const slot=id==='sofa'?(held&&p.perch.slot||freeSeat(i,i,true)):pos(i);
        if(!slot)continue;
        const x=id==='tree'?i.x+(i.flip?21:9):slot.x;
        const y=id==='sofa'?slot.y-8:m.top(plan,i)+2;
        return {itemId:i.id,slot,base:[slot.x,i.floor],at:[x,y]};
      }
    },
    petPoint:(r,p)=>{const i=petFurniture(r,p);return i?pos(i):null;},
    releasePetKit(){if(!plan)return;const remaining=PetRules.activeCount(petState);
      for(const r of ['mat','feeder']){const items=byRole(r);const keep=r==='mat'?remaining:Math.min(1,remaining);
        const remove=items.filter(i=>i.kit).reverse().slice(0,Math.max(0,items.length-keep));plan.items=plan.items.filter(i=>!remove.includes(i));}cachedShell=null;},
    dyeMat(color){const i=byId(openMatId);if(i&&role(i)==='mat'){i.color=color;cachedShell=null;}},
    seatForParent(a,request,sitting){
      const anchor=byRole(request>232?'table':'tv')[0]||byRole('front_door')[0];
      const p=sitting?freeSeat(anchor,null,true):null;
      return {x:p?.x??Math.max(16,anchor.x-6-(a.c.id==='mom'?10:0)),y:p?.y??pos(anchor).y,sit:!!p};
    },
    seatAt:p=>plan.items.some(i=>slots(i).some(q=>Math.abs(q.x-p.x)<3&&Math.abs(q.y-p.y)<3)),
    guestSeat(){const anchor=byRole('tv')[0]||byRole('sofa','guest_chair')[0];if(!anchor)return null;
      return freeSeat(anchor,null,true,false)||{x:Math.max(16,anchor.x-6),y:pos(anchor).y};},
    open(legacy,base,map,save){
      if(sim.place!=='home'||atFriendHome()||sim.mode==='down'||wiping)return;
      if(homeGuestPresent()||friendOutingActive()||cnyPresent()||cardHolds()||remoteSocial){
        speak('当前家里有活动，暂时不能装修～',true);return;
      }
      const draft=plan?structuredClone(plan):m.fromLegacy(legacy,base,map);
      if(!plan)for(const i of draft.items){
        if(i.kind in windowState && windowState[i.kind]!=='closed')i.state=windowState[i.kind];
        if(i.kind in lamps)i.on=lamps[i.kind];
      }
      furnishPets(draft);
      resetActors();
      editor.open(draft,next=>{
        const beds=next.familyBeds;delete next.familyBeds;
        save(next);resetActors();window.household?.remodel(beds);fit();autoSave();
      });
    }
  };
}
