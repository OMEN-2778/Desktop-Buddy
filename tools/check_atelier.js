// Run after building the formal game. No filesystem or account save is read.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
  const html=fs.readFileSync(process.argv[2]||'desktop/dist/index.html','utf8'),errors=[];
  const p=await browser.newPage({viewport:{width:1280,height:900}});
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({body:html,contentType:'text/html;charset=utf-8'}):r.abort());
  await p.goto('http://atelier.local/');await p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&guideOn);
  await p.evaluate(()=>{lifeFlags.peoplePending=false;closeGuide();prefs.guided=true;speed=0;setScale(25);});
  await p.waitForTimeout(600);
  await p.evaluate(()=>{openSocialSheet('经历');setSettingsOpen(true);});
  await p.waitForTimeout(180);
  await p.evaluate(()=>{closeSocialSheet();setSettingsOpen(false);});
  await p.waitForTimeout(60);
  await p.evaluate(()=>{openSocialSheet('性格');setSettingsOpen(true);if(socialSheet.inert)throw Error('inert replacement');});
  await p.waitForTimeout(600);
  assert(await p.evaluate(()=>!setPop.hidden&&!socialSheet.hidden&&!socialSheet.inert));
  await p.evaluate(()=>{closeSocialSheet();setSettingsOpen(false);});
  await p.waitForTimeout(480);
  assert(await p.evaluate(()=>setPop.hidden&&socialSheet.hidden));
  const cases=await p.evaluate(async()=>{
    function check(value,msg){if(!value)throw Error(msg)}
    const state=homeLayout.saved;
    const item=(kind,x,floor=0,id=kind)=>({kind,x,floor,id,lift:1});
    const core=[item('entry',10),item('bed',32,1),item('bathtub',90,1),item('toilet',130,1),item('table',32),item('stove',62),item('fridge',120)];
    const apply=(...more)=>{
      const free={version:2,floors:2,paper:Array.from({length:2},()=>Array(8).fill('warm')),items:core.concat(more),stairs:[{floor:0,bay:7,x:308}],walls:[]};
      homeLayout.install({...state,free});workshop.resetActors();fit();
      check(workshop.active(),'draft rejected');
    };
    const music=item('atelier_stage_keyboard',180,1),pot=item('set_houseplant',150,1),sofa=item('slipcover_sofa',190),tv=item('cinema',251);
    const cases={atelier_stage_keyboard:'play_instrument',stage_keyboard:'improvise',set_piano:'play_instrument',set_speaker:'record_dance',set_gram:'record_side',set_tea:'brew_tea',set_espresso:'brew_coffee',set_scope:'spy_sky',set_tank:'watch_tank',set_hanging:'leaf_chat',set_houseplant:'leaf_check',plant_study:'leaf_clean',set_tree:'shake_toy',cats_bunny:'tidy_mat',set_can:'fill_can',set_cakes:'cake_choice',set_records:'flip_records',set_vanity:'comb_hair'};
    const act=(i,key)=>{
      workshop.interact(i);check(ringOf==='furniture',i.kind+' menu');
      check(RINGS.furniture.some(([id])=>id==='furn:'+key),key+' unavailable');
      ringPick('furn:'+key);check(sim.windup?.act===key,key+' missing');
      sim.windup=null;sim.player=true;startAct(key);
      check(homeLayout.saved.free.activity.item===i.id,'wrong target '+key);
      sim.s=sim.target;arrive();render();check(here().y===FLOOR_Y[i.floor],'wrong floor');
      finishAct();check([...moods.keys()].some(k=>k.startsWith('home_')),'no mood '+key);
    };
    prefs.guided=false;
    for(const [kind,key] of Object.entries(cases)){
      moods.clear();const i=item(kind,192,1,'selected');apply(item(kind,142),i);act(i,key);
    }
    prefs.guided=true;
    const pool=CARDS.filter(c=>c.n>=78101&&c.n<=78106);
    check(pool.length===6&&pool.every(c=>[c.a,c.b].every(o=>o.out.length===2&&o.out.every(v=>ML[v.id]))),'card outcomes');
    apply(sofa,tv,pot,music);
    const c=contactFor('friend','abu'),first=workshop.guestSeat();
    socialState.guest={phase:'visiting',id:c.id,position:first,destination:first,walkS:0,walkLength:0,s:1};
    workshop.interact(sofa);sim.windup=null;startAct('guest_seat');
    const sit=homeLayout.saved.free.activity.seat;
    check(sit&&sit.x!==first.x&&sit.y===first.y,'shared sofa');
    const third=workshop.perch('sofa');
    check(third&&third.slot.x!==first.x&&third.slot.x!==sit.x,'third seat reserved');
    check(workshop.guestSeat().x===first.x,'guest should keep own seat');
    prefs.guided=false;
    workshop.interact(music);ringPick('furn:play_guest');
    check(sim.windup?.act==='play_guest','invite guest');
    sim.windup=null;startAct('play_guest');sim.s=sim.target;arrive();
    const target=homeGuestDestination(socialState.guest);check(target.y===FLOOR_Y[1],'guest goes to piano');
    socialState.guest.position=target;sim.needs.social=40;finishAct();
    check(sim.needs.social>40,'listening together');
    for(const kind of ['set_futon','set_bed']){
      const bed={...item(kind,202,1),flip:true,color:'rose',pattern:2};
      apply(bed,sofa);const g=socialState.guest;
      g.overnight={accepted:true,berth:'shared',bedTalkDone:true};g.sleeping=true;
      workshop.interact(bed);sim.windup=null;startAct('sleep');sim.s=sim.target;sim.mode='act';
      check(sleepoverSharedBed()&&homeLayout.saved.free.activity.item===bed.id,'shared '+kind);
      render();g.sleeping=false;g.overnight=null;
    }
    prefs.guided=true;socialState.guest=null;
    const mat=item('cats_shark',160,1),tree=item('set_tree',218,1);
    apply(mat,tree,item('cats_camper',198));
    petState=PetRules.fresh(33);PetRules.weekly(petState,sim.t,D.pets.breeds);
    const offer=petState.offers[0];offer.breed=D.pets.breeds.find(b=>b.species==='cat').id;
    PetRules.adopt(petState,offer,'阿梨',sim.t);const pet=petState.pet;
    Object.assign(pet,{status:'home',position:{x:100,y:FLOOR_Y[0]},arrivalAt:0,reservedUntil:0});
    const other=structuredClone(pet);other.name='阿杏';petState.pets.push(other);
    check(workshop.petPoint('mat',pet).y!==workshop.petPoint('mat',other).y,'separate floors');
    workshop.interact(mat);ringPick('furn:call0');
    check(pet.motion?.after==='sleep'&&pet.motion.route.at(-1)[1]===FLOOR_Y[1],'go to mat');
    workshop.interact(mat);ringPick('furn:call1');check(!other.motion,'mat double booking');
    workshop.interact(tree);ringPick('furn:call1');
    check(other.perch?.itemId===tree.id,'wrong cat tree');
    withPet(other,()=>{
      other.position={x:other.motion.route.at(-1)[0],y:FLOOR_Y[1]};other.motion=null;
      perchTick(sim.t,sim.t+1);perchTick(sim.t+1,sim.t+4);
      check(other.perch?.phase==='on','no jump');
    });
    render();
    return Object.keys(cases).length;
  });
  assert.deepEqual(errors,[]);console.log('PASS · '+cases+' furniture activities, cards, pet routing, shared seats, interrupted panels');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
