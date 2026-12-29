// Hand a running activity to its owner without temporarily installing them
// as the foreground sim. Only one controller ever owns an activity or plate.
function householdWork(c) {
  const furnitureMood={
    play_instrument:'keys',improvise:'improv',record_side:'record',record_dance:'groove',
    leaf_clean:'green',leaf_check:'bud',leaf_chat:'quiet',brew_coffee:'coffee',brew_tea:'quiet',
    watch_tank:'fish',spy_sky:'sky',shake_toy:'toy',tidy_mat:'soft',comb_hair:'quiet',
    cake_choice:'cake',flip_records:'record',fill_can:'green',inspect_home:'quiet'
  };
  // Do not transfer guest visits, social calls, pet commands, story actions,
  // wardrobe dialogs or transactions. They have their own completion paths.
  const allowed=new Set(['cook','eat','snack','bath','toilet','wash','towel','computer','tv',
    'read','art','window','water_living','water_study','dance','pc_code','phone_game','phone_feed',
    'sip_water','laundry','tidy_shelf','tidy_rug','guest_seat',...Object.keys(window.homeMoments.definitions),...Object.keys(furnitureMood)]);
  const alias={bath:'wash',towel:'wash',snack:'eat',water_living:'water',water_study:'water',
    pc_code:'computer',phone_game:'computer',phone_feed:'computer',record_dance:'dance',
    leaf_clean:'water',leaf_check:'water',leaf_chat:'water',fill_can:'water',laundry:'wash',
    tidy_shelf:'sweep',tidy_mat:'sweep',tidy_rug:'sweep',cake_choice:'eat',comb_hair:'wash'};
  const pose=p=>alias[p.act]||p.act;
  function label(p){
    const act=p.act;
    if(p.mode==='walk')return c.tr('walking');
    if(buddyI18n.has('household.'+act))return c.tr(act);
    if(act==='water_living'||act==='water_study')return c.tr('water');
    return uiLabel(ACTS[act].label);
  }
  const walkingToEat=()=>sim.mode==='walk' && sim.act==='eat' && !!sim.meal;
  function canSwitch(){
    if(sim.talk||sim.forced||sim.windup||c.state.joint)return false;
    if(sim.mode==='idle')return true;
    if(sim.act==='sleep')return true;
    if(!allowed.has(sim.act))return false;
    if(sim.mode==='walk')return true;
    return sim.mode==='act' && Number.isFinite(sim.actEnd) && !sim.item?.talk &&
      (sim.act!=='eat'||!!sim.meal);
  }
  // Catalog entries also contain lists of every title or recipe in the same
  // section. Only the selected title, its screen and its outcomes are needed.
  function selection(item){
    if(!item)return null;
    const {vars,kind,dish,screen}=item;
    const group=kind&&{name:kind.name,moods:kind.moods,spicy:kind.spicy,sweet:kind.sweet,fest:kind.fest};
    return c.copy({vars,kind:group,dish,screen});
  }
  function current(){
    if(!c.inHome()||!allowed.has(sim.act)||sim.windup||sim.talk||sim.forced)return null;
    const walking=walkingToEat();
    if(!walking&&sim.mode!=='act')return null;
    const w={act:sim.act,last:sim.t,player:!!sim.player,quick:!!sim.quickMeal,
      routineItem:sim.routineItem,facing:sim.facing,item:selection(sim.item),spot:c.copy(workshop?.activity||null)};
    if(sim.act==='cook')w.mood=emotion().key;
    if(walking)w.walk={path:c.copy(sim.route),dist:sim.s};
    return w;
  }
  function save(p){
    // sim and sim.meal are already saved by the main controller. Supplement
    // them with the selected dish, book, etc. and the cook-to-table route.
    const w=current();
    if(w)p.foreground=w;
    delete p.work;
  }
  function capture(p){
    p.bedHair=!!lifeFlags.bedHair;
    const w=current();
    if(!w)return false;
    if(w.act==='eat'){
      if(!sim.meal)return false;
      w.meal=sim.meal;sim.meal=null;
    }
    // The global stove watcher must not also save this dish as interrupted.
    if(w.act==='cook')cookWatch=null;
    p.work=w;p.act=w.act;p.dir=w.facing;p.item=w.spot?.item;
    if(w.walk){
      p.mode='walk';p.path=w.walk.path;p.dist=w.walk.dist;delete w.walk;
    }else{
      p.mode='act';p.until=sim.actEnd;
    }
    return true;
  }
  function clear(p){
    delete p.work;delete p.item;delete p.goal;delete p.path;delete p.dist;
    p.last=p.act;p.act=null;p.mode='idle';p.dy=0;p.until=sim.t+2;
  }
  function validPath(path,dist){
    return Array.isArray(path)&&path.length>0&&path.every(q=>Array.isArray(q)&&q.length>=2&&
      q.every(Number.isFinite))&&Number.isFinite(dist)&&dist>=0&&dist<=routeLength(path)+.01;
  }
  function install(w,path,dist){
    // Never call arrive() for an action that already arrived. That would
    // reroll the duration, consume a second meal or trigger a second card.
    sim.routineItem=w.routineItem;sim.item=w.item;sim.quickMeal=!!w.quick;sim.player=!!w.player;sim.facing=w.facing<0?-1:1;
    sim.act=w.act;sim.mode=path?'walk':'act';sim.talk=null;sim.pendingLog=null;
    if(path){
      sim.route=path;sim.s=dist;sim.target=routeLength(path);sim.crossing=doorsOn(path);
      sim.pendingLog=ACTS.eat.log;
    }
    workshop?.restoreActivity?.(w.spot);
  }
  function restore(p){
    const fg=p.foreground;delete p.foreground;
    if(p===c.hero()){
      delete p.work;
      cookWatch=null;
      if(!c.inHome())return;
      if(fg?.act==='eat'&&fg.walk&&sim.meal&&validPath(fg.walk.path,fg.walk.dist)){
        install(fg,fg.walk.path,fg.walk.dist);
      }else if(sim.mode==='act'&&allowed.has(sim.act)){
        sim.item=null;sim.quickMeal=false;sim.talk=null;
        if(fg?.act===sim.act)install(fg);
      }
      return;
    }
    const w=p.work;
    if(!w)return;
    if(!allowed.has(w.act)||w.act!==p.act||
      (p.mode==='walk'?w.act!=='eat'||!validPath(p.path,p.dist):p.mode!=='act'||!Number.isFinite(p.until))||
      (w.act==='eat'&&!(w.meal=restoreHomeMeal(w.meal,{})))){clear(p);return;}
    w.last=sim.t;
  }
  function resume(p){
    lifeFlags.bedHair=!!p.bedHair;
    const w=p.work;
    if(!w)return false;
    if(p.mode==='act'&&sim.t>=p.until){step(p,0);if(!p.work)return false;}
    if(p.work.meal||p.work.act==='cook'||p.work.quick){
      // Preserve an unrelated plate left on the shared table by somebody
      // else. A private meal goes back to the table only while its owner eats.
      if(sim.meal){
        if(!Array.isArray(c.state.plates))c.state.plates=[];
        c.state.plates.push(sim.meal);
      }
      sim.meal=p.work.meal||null;
    }
    sim.actEnd=p.until;
    install(p.work,p.mode==='walk'?p.path:null,p.dist);
    delete p.work;delete p.path;delete p.goal;delete p.item;
    return true;
  }
  function mood(p,id,vars={}){
    const def=ML[id];if(!def)return;
    const old=new Map(p.moods.filter(([,v])=>v.until==null||v.until>sim.t));
    const weight=LOW_EMO.has(def.emo)?.2:.1;
    const min=def.fixedDuration?def.min:Math.round(def.min*(1+weight*(p.traits?.sensitivity||0)/100));
    old.set(id,{t:sim.t,until:min?sim.t+min:null,vars:old.get(id)?.vars||vars});
    p.moods=[...old];
  }
  function cook(p,w){
    const it=w.item,kind=it?.kind||{},d=it?.dish||{},vars=it?.vars||{};
    const r=Math.random(),sharp=['focused','inspired','confident','happy'].includes(w.mood);
    const foggy=['dazed','tense','angry'].includes(w.mood);
    const burnt=.1+(foggy?.1:0)-(sharp?.04:0);
    const quality=r<burnt?'burnt':r<burnt+.14+(sharp?.1:0)?'great':r<.62?'good':'plain';
    if(kind.fest)lifeFlags.festCooked=festDay();
    const seen=lifeFlags.cuisines??=[];
    if(kind.name&&!seen.includes(kind.name)){
      seen.push(kind.name);if(seen.length>1)mood(p,'mealNewDish',vars);
    }
    if(quality==='burnt'){
      mood(p,'mealBurnt',vars);if(Math.random()<.3)mood(p,'nearFire');
    }
    return {vars,cooked:true,createdAt:sim.t,quality,spicy:!!kind.spicy,sweet:!!kind.sweet,
      fill:d.fill,moods:d.moods,plus:d.plus,pic:d.look?dishIcon(d):null};
  }
  function serve(p,w,meal){
    // Continue the original cook -> eat chain, even when control changes
    // on the stairs or when another resident is already using the table.
    const tables=c.plan.items.filter(i=>c.model.spec(i).role==='table');
    const table=tables.find(i=>i.id===w.spot?.table)||tables[0];
    const [floor,at]=table?[table.floor,table.x+3]:D.spots.eat;
    const busy=x=>c.state.members.some(q=>{
      if(q===p)return false;
      const pos=q===c.hero()?(c.inHome()?here():null):q.goal||q;
      return pos&&Math.abs(pos.x-x)<15&&pos.y===FLOOR_Y[floor];
    });
    const x=table&&busy(at)?table.x+c.model.spec(table).w-3:at;
    p.act='eat';p.mode='walk';p.item=table?.id;p.goal={x,y:FLOOR_Y[floor]};
    p.path=c.model.route(c.plan,p.x,p.y,x,p.goal.y);p.dist=0;
    p.work={act:'eat',meal,last:sim.t,facing:1,spot:{...w.spot,item:p.item,table:p.item,seat:null}};
  }
  // Rebind furniture after finishing an edit. The original deadline, needs
  // already filled and selected recipe stay with the worker across the move.
  function relocate(p){
    const w=p.work;if(!w)return false;
    const {plan,model:m}=c;
    const byRole=r=>plan.items.find(i=>m.spec(i).role===r);
    const role=({cook:'stove',eat:'table',tv:'tv',read:'bookshelf',bath:'bathtub',pc_code:'computer'})[w.act]||w.act;
    const item=plan.items.find(i=>i.id===p.item)||byRole(role);
    const spot=w.spot={item:item?.id,table:byRole('table')?.id};
    if(w.act==='tv')spot.tv=item?.id;
    if(PC_ACTS.includes(w.act)&&item)spot.pcOrigin=m.center(item);
    const anchor=w.act==='tv'?(byRole('sofa')||byRole('guest_chair')):item;
    const floor=anchor?.floor??Math.max(0,Math.min(plan.floors-1,storeyOfY(p.y)));
    const center=anchor?m.center(anchor):p.x;
    p.x=Math.max(16,Math.min(W-16,anchor&&w.act==='cook'?anchor.x+m.spec(anchor).w-4:
      anchor&&w.act==='eat'?anchor.x+3:center));
    p.y=FLOOR_Y[floor];p.dy=0;p.item=item?.id;
    if(w.act==='tv'&&anchor)spot.seat={x:p.x,y:p.y};
    if(p.mode==='walk')serve(p,w,w.meal);
    return true;
  }
  function eat(p,meal){
    const vars=meal.vars, burnt=meal.quality==='burnt';
    if(!burnt)mood(p,({good:'mealGood',great:'mealGreat'})[meal.quality]||'mealPlain',vars);
    if(meal.spicy)mood(p,Math.random()<.3?'mealTooSpicy':'mealSpicy',vars);
    if(meal.sweet)mood(p,'mealSweet',vars);
    if(!burnt&&meal.moods?.length)mood(p,weighted(meal.moods),vars);
    for(const [k,v] of Object.entries(meal.plus||{})){
      if(Object.hasOwn(DECAY,k)&&Number.isFinite(v))p.needs[k]=clamp(p.needs[k]+v*(burnt?.5:1));
    }
    if(meal.full)mood(p,'stuffed');
  }
  function finish(p,w){
    const {act,item}=w, vars=item?.vars||{}, r=Math.random();
    const add=id=>mood(p,id,vars);
    const outcome=list=>{if(list?.length)add(weighted(list));};
    switch(act){
      case 'eat':eat(p,w.meal);break;
      case 'snack':if(!w.quick)outcome(T.outcomes.snack);break;
      case 'computer':case 'tv':case 'phone_game':
        if(act==='computer'&&(hour()<4||hour()>=23.5))add('lateGame');
        else outcome(item?.kind?.moods);
        break;
      case 'read':
        if(festName()==='读书日'){
          const ids=FEST_BOOKDAY.filter(id=>!p.moods.some(([k])=>k===id));
          if(ids.length)add(pick(ids));
        }
        if(p.needs.energy<30)add('bookNap');
        else if(r<.26)add(r<.12?'finishBook':'goodLine');
        else outcome(item?.kind?.moods);
        break;
      case 'pc_code':case 'phone_feed':outcome(T.outcomes[act]);break;
      case 'art':add('artLook');break;
      case 'window':add('windowGaze');break;
      case 'dance':add('danced');break;
      case 'bath':add('goodBath');if(r<.15)add('bathIdea');if(p.needs.hygiene>90)add('smellGood');break;
      case 'towel':add('warmTowel');break;
      case 'wash':p.bedHair=false;p.moods=p.moods.filter(([id])=>id!=='bedHair');add('mirror');break;
      case 'water_living':case 'water_study':lifeFlags.watered[act]=sim.t;break;
      default:if(furnitureMood[act])add('home_'+furnitureMood[act]);
    }
    const dish=vars.食物&&uiLabel(vars.食物);
    log(act==='cook'&&dish&&!(buddyI18n.locale==='en'&&/[\u3400-\u9fff]/.test(dish))?
      c.tr('workDish',{a:p.name,dish}):c.tr('workDone',{a:p.name,activity:label(p)}));
    if(act==='cook')serve(p,w,cook(p,w));
    else if(act==='snack'&&w.quick)serve(p,w,{vars:{食物:'速食'},cooked:false,quick:true,
      createdAt:sim.t,quality:'plain',fill:50,pic:null});
    else clear(p);
  }
  function step(p,d){
    if(!sim.meal&&sim.act!=='cook'&&!sim.quickMeal&&c.inHome()&&Array.isArray(c.state.plates)&&c.state.plates.length){
      while(!sim.meal&&c.state.plates.length)sim.meal=restoreHomeMeal(c.state.plates.shift(),{});
      if(!c.state.plates.length)delete c.state.plates;
    }
    const w=p.work;if(!w)return false;
    const dt=Math.max(0,Math.min(d,sim.t-w.last));w.last=sim.t;
    const walking=p.mode==='walk', m=w.meal;
    const elapsed=walking?dt:Math.min(dt,Math.max(0,p.until-sim.t+dt));
    let effects=walking?{}:EFFECT[w.act]||{};
    if(!walking&&w.act==='eat'){
      const eaten=Math.min(elapsed,m.remaining);
      m.remaining=Math.max(0,m.remaining-eaten);
      const ratio=elapsed>0?eaten/elapsed:0;
      effects={hunger:m.rate*ratio,...(m.quality==='great'?{fun:.3*ratio}:{})};
    }
    for(const k in DECAY){
      const gain=effects[k]||0, drain=gain>0?0:DECAY[k]*(k==='fun'?petFunMultiplier():1);
      p.needs[k]=clamp(p.needs[k]+(gain-drain)*elapsed);
    }
    if(walking){
      const len=routeLength(p.path);
      p.dist=Math.min(len,p.dist+dt*WALK);
      const q=routePos(p.path,p.dist);
      p.dir=Math.sign(q.x-p.x)||p.dir||1;p.x=q.x;p.y=q.y;p.dy=q.dy;
      if(p.dist<len)return true;
      p.mode='act';delete p.path;p.dy=0;
      if(!Number.isFinite(m.remaining)){
        m.duration=m.remaining=Math.max(10,ACTS.eat.dur*(.8+Math.random()*.4));
        m.rate=(m.fill||60)*({burnt:.6,good:1.1,great:1.2}[m.quality]||1)/m.duration;
      }
      m.full=!!m.full||p.needs.hunger>95;
      p.until=sim.t+m.remaining;
      p.recent=['eat',...(p.recent||[])].slice(0,3);
    }
    if(sim.t>=p.until)finish(p,w);
    return true;
  }
  return {canSwitch,capture,resume,save,restore,step,pose,label,relocate};
}
