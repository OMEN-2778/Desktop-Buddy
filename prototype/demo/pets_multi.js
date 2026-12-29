// ================================================================ up to four pets per household
// pets.js keeps one pet in focus (petState.pet). Here every routine runs once per pet
// with the focus moved onto it: their needs, walking, perches, drawing, coming to her,
// guests. The feeder is shared (pets.js: petFeederTaken), each pet has its own mat.
// On top: things the two do together, things she does with both at once, and
// 放弃领养 from the computer. Texts: pets_pair_text.json (cat_cat / cat_dog / dog_dog).
Object.assign(ML, { pet_goodbye: { name: '送走了宠物', emo: 'sad', pts: 3, min: 1440, noCollapse: true } });
const petsHome = () => petState.pets.filter(p => p.status === 'home');
const petSpecies = p => petBreed(p.breed).species;
const petCombo = (a, b) => [petSpecies(a), petSpecies(b)].sort().join('_');   // cat_cat / cat_dog / dog_dog
// a line about the two of them: the combo's own lines and the shared ones, names filled in
function pairLine(key, a, b) {
  const pool = [...(PET_PAIR_TEXT[key + '_' + petCombo(a, b)] || []), ...(PET_PAIR_TEXT[key] || [])];
  if (!pool.length) return '';
  const cat = petSpecies(a) === 'cat' ? a : b, dog = cat === a ? b : a;
  const roll = Math.random();
  if (buddyI18n.locale === 'en') {
    const line = petLocaleLine([key + '_' + petCombo(a, b), key],
      { A: a.name, B: b.name, cat: cat.name, dog: dog.name, owner: nameOf(), them: 'them' }, roll);
    if (line) return line;
  }
  const names = { A: a.name, B: b.name, 猫: cat.name, 狗: dog.name, 名字: nameOf(), 她: ta() };
  return pool[petLineIndex('zh.'+key+'.'+petCombo(a,b),pool.length,roll)].replace(/\{(A|B|猫|狗|名字|她)\}/g, (_, tag) => names[tag]);
}
const petOther = p => petState.pets.find(q => q !== p && q.status === 'home');

// ---------------------------------------------------------------- each pet runs its own routine
const tickPetsOne = tickPets;
tickPets = function (from, to) { if (to > from) { eachPet(() => tickPetsOne(from, to)); tickPetPair(from, to); } };
const drawPetActorOne = drawPetActor;
drawPetActor = function (ctx, held = false) { eachPet(() => drawPetActorOne(ctx, held)); };
drawPetOutside = function (ctx, layer) { eachPet(p => { if (petWalkActive() && layer === 'front') drawPetActorOne(ctx, !!p.carried); }); };
const petBondTickOne = petBondTick;
petBondTick = function () {
  if (!booted || !speed) return;
  // Give the door to one greeter. Otherwise every pet stacks on the same
  // pixel and all their greeting lines arrive at once.
  if (sim.place === 'home' && petBondPlace !== 'home') {
    const greeter=petsHome().filter(p=>withPet(p,petBondFree))
      .sort((a,b)=>petAffinity(b)-petAffinity(a))[0];
    if(greeter)withPet(greeter,petBondTickOne);
  } else eachPet(petBondTickOne);
  petBondPlace = sim.place;
};
const tickGuestPetOne = tickGuestPet;
tickGuestPet = function (g, c) {   // a guest keeps to one pet per visit
  let p = petState.pets.find(q => q.uid === g.petUid && q.status === 'home');
  if (!p) { const home = petsHome(); p = home[Math.floor(Math.random() * home.length)]; g.petUid = p?.uid; }
  if (p) withPet(p, () => tickGuestPetOne(g, c));
};
const restorePetActivityLocationOne = restorePetActivityLocation;
restorePetActivityLocation = function () { eachPet(() => restorePetActivityLocationOne()); };
const onPetSceneChangedOne = onPetSceneChanged;
onPetSceneChanged = function (to) { eachPet(() => onPetSceneChangedOne(to)); };
// she picks one of them for what she does on her own
const petChoiceScoresOne = petChoiceScores;
petChoiceScores = function (score) {
  const home = petsHome();
  if (home.length > 1 && !petHudState.open && petPanel.hidden){
    const hungry=petState.feeder<10&&home.filter(p=>p.activityNow!=='sleep'&&p.needs.hunger<35)
      .sort((a,b)=>a.needs.hunger-b.needs.hunger)[0];
    focusPet(hungry||home[Math.floor(Math.random()*home.length)]);
  }
  petChoiceScoresOne(score);
  if (home.some(o=>o!==petState.pet&&petPairFree(o)) && Object.keys(score).some(k => k.startsWith('pet_') && k !== 'pet_feed') && Math.random() < 0.4) {   // now and then both at once
    const k = ['pat', 'play', 'talk', 'photo'][Math.floor(Math.random() * 4)];
    score['pet_both_' + k] = 60;
  }
};
// she carries one pet at a time; the action goes to the pet it was meant for
let petActFor = null,petGroup=null;
const preparePetHumanActionOne = preparePetHumanAction;
preparePetHumanAction = function (act) {
  const ids=sim.chosen?.act===act && sim.chosen.item?.petIds;
  const group=ids?ids.map(id=>petState.pets.find(p=>p.uid===id)):null;
  if(group){
    sim.chosen=null;
    if(group.some(p=>!p||p.status!=='home'||p.walk))return false;
    focusPet(group[0]);
  }
  petActFor=petState.pet;
  petGroup=null;
  if(act==='pet_feed')return preparePetHumanActionOne(act);
  if(act.startsWith('pet_both_')){
    const others=petsHome().filter(p=>p!==petActFor&&petPairFree(p));
    petGroup=group||[petActFor,others[Math.floor(Math.random()*others.length)]];
    if(!petGroup[1])return false;
  }
  for(const pet of petGroup||[petActFor])if(pet?.pair){
    const other=petState.pets.find(q=>q.uid===pet.pair.with);
    if(other?.pair?.with===pet.uid){delete other.pair;other.reservedUntil=0;}
    delete pet.pair;pet.reservedUntil=0;
  }
  if(petActFor?.perch)perchLeave(petActFor,false);
  return preparePetHumanActionOne(act);
};
const onPetHumanArriveOne = onPetHumanArrive;
onPetHumanArrive = function (act) {
  const p=petActFor||petState.pet;
  petActFor=null;
  if(!petState.pets.includes(p)&&act!=='pet_feed')return;
  if(act==='pet_feed'&&!petState.pets.includes(p)){if(petState.installed)onPetHumanArriveOne(act);return;}
  if (act.startsWith('pet_both_')) { withPet(p, () => petBothArrive(act.slice(9))); return; }
  if (act === 'pet_hold') petState.pets.forEach(q => { if (q !== p && q.carried) withPet(q, dropCarriedPet); });
  withPet(p, () => onPetHumanArriveOne(act));
};
// arrival / losing one: the other pet notices
const petEventOne = petEvent;
petEvent = function (type, p) {
  petEventOne(type, p);
  const companions=petsHome().filter(q=>q!==p);
  if(type==='arrival'&&companions.length){
    const o=companions[Math.floor(Math.random()*companions.length)];
    p.position={x:Math.max(18,D.spots.front_door[1]-30),y:FLOOR_Y[0]};
    setTimeout(()=>{if([o,p].every(q=>petState.pets.includes(q)&&q.status==='home'))log(pairLine('pair_meet',o,p));},1500);
  }
};

// ---------------------------------------------------------------- the two of them together
// Now and then, when both are home, awake and not busy: one goes over to the other and
// they do something together, side by side and facing each other. Both get company.
const PAIR_ACTS = {   // [cat: [the one who comes over, the other], dog: [...], minutes]
  sniff: [['sniff', 'curious'], ['sniff', 'curious'], 10],
  groom: [['groom', 'content'], ['nuzzle', 'content'], 25],
  play: [['pounce', 'roll'], ['play', 'wag'], 20],
  chase: [['run', 'run'], ['run', 'run'], 15],
  nap: [['sleep', 'sleep'], ['sleep', 'sleep'], 120],
  nuzzle: [['nuzzle', 'nuzzle'], ['nuzzle', 'happy'], 12],
  squabble: [['pounce', 'surprised'], ['bark', 'surprised'], 8],
  watch: [['sit', 'sit'], ['sit', 'sit'], 30],
};
let petPairNext = 0;
const petPairFree = p => p.status === 'home' && !p.carried && !p.walk && !p.perch && !p.motion && !p.interaction && !(p.reservedUntil > sim.t)
  && !['sleep', 'eat'].includes(p.activityNow) && p.needs.hunger > 35 && p.needs.energy > 20;
function petPairPick(a, b) {
  const tired = a.needs.energy < 60 && b.needs.energy < 60, lazy = a.activity === 'lazy' && b.activity === 'lazy';
  const w = { sniff: 2, groom: 3, play: lazy ? 1 : 3, chase: lazy ? 0.5 : 2, nap: tired ? 6 : hour() >= 12 && hour() < 16 ? 1.5 : 0.4, nuzzle: 3, squabble: 0.8, watch: 2 };
  for (const p of [a,b]) if (Object.hasOwn(w,p.lastPairAct)) w[p.lastPairAct] *= 0.1;
  let r = Math.random() * Object.values(w).reduce((x, y) => x + y, 0);
  for (const [k, v] of Object.entries(w)) if ((r -= v) < 0) return k;
  return 'nuzzle';
}
function tickPetPair(from, to) {
  if (!petIsHome() || friendHousePreview || visitSleepPreview || sim.mode === 'down') return;
  const home = petsHome();
  if (home.length < 2) return;
  for (const p of home) if (p.pair && (to >= p.pair.until || p.carried || p.walk || p.perch)) delete p.pair;
  if (to < petPairNext) return;
  if (!petPairNext) { petPairNext = to + 20 + Math.random() * 40; return; }
  // Prefer the least recently paired pets. A sleeping, busy or upstairs
  // pet never blocks the other possible pairs.
  const free=home.filter(petPairFree).map(p=>({p,pt:withPet(p,petPoint)}));
  const pairs=[];
  for(const a of free)for(const b of free){
    if(a===b||storeyOfY(a.pt.y)!==storeyOfY(b.pt.y)||['stairs','bath'].includes(roomAt(b.pt)))continue;
    const score=Math.max(a.p.pairAt||0,b.p.pairAt||0)+(a.p.lastPal===b.p.uid?240:0)+Math.random();
    pairs.push({a,b,score});
  }
  if(!pairs.length){petPairNext=to+10;return;}
  const {a:{p:x,pt:ap},b:{p:y,pt:bp}}=pairs.sort((a,b)=>a.score-b.score)[0];
  x.lastPal=y.uid;y.lastPal=x.uid;x.pairAt=y.pairAt=to;
  petPairNext=to+(70+Math.random()*110)*2/home.length;
  const kind = petPairPick(x, y), A = PAIR_ACTS[kind], actA = A[petSpecies(x) === 'cat' ? 0 : 1][0], actB = A[petSpecies(y) === 'cat' ? 0 : 1][1], dur = A[2] * (0.8 + Math.random() * 0.5);
  const preferred=bp.x>160?-1:1;
  const side=[preferred,-preferred].find(d=>bp.x+d*15>=18&&bp.x+d*15<=W-18&&roomAt({x:bp.x+d*15,y:bp.y})===roomAt(bp));
  if(!side)return;
  x.lastPairAct=y.lastPairAct=kind;
  const spot=bp.x+side*15,walkMin=routeLength(planRoute(ap.x,ap.y,spot,bp.y))/(x.activity==='active'?8:5)+1;
  withPet(x, () => { petWalkTo(spot, bp.y, actA, dur); x.reservedUntil = to + walkMin + dur; x.pair = { with: y.uid, kind, until: to + walkMin + dur }; });
  withPet(y, () => { petStartAction(actB === 'run' || actB === 'sleep' ? 'look' : actB, walkMin); y.reservedUntil = to + walkMin + dur; y.direction = side < 0 ? 'right' : 'left'; y.pair = { with: x.uid, kind, until: to + walkMin + dur, then: actB, at: to + walkMin }; });
  x.needs.company = clamp(x.needs.company + 14); y.needs.company = clamp(y.needs.company + 14);
  if (kind === 'nap') { x.needs.energy = clamp(x.needs.energy + 5); y.needs.energy = clamp(y.needs.energy + 5); }
}
// the other one switches to its part once the first is beside it
const tickPetPairOne = tickPetPair;
tickPetPair = function (from, to) {
  for (const y of petsHome()) if (y.pair?.then && to >= y.pair.at) {   // once the first is beside it: the other's part, and the line
    const act = y.pair.then, kind = y.pair.kind, x = petState.pets.find(q => q.uid === y.pair.with);
    delete y.pair.then;
    if(!x||x.status!=='home'||x.pair?.with!==y.uid||x.pair.kind!==kind||[x,y].some(p=>p.carried||p.walk||p.perch)||to>=y.pair.until)continue;
    withPet(y, () => petStartAction(act === 'run' ? 'play' : act, y.pair.until - to));
    if (kind === 'chase') { withPet(x, startPetPlay); withPet(y, startPetPlay); }   // round and round each other
    log(pairLine('pair_' + kind, x, y));
    if (!asleep() && petIsHome() && roomAt(here()) === roomAt(withPet(y, petPoint)) && Math.random() < 0.55) speak(pairLine('hero_pair_' + kind, x, y));
    if (['groom', 'nuzzle', 'nap'].includes(kind)) { withPet(x, () => petHearts(2)); withPet(y, () => petHearts(2)); }
  }
  tickPetPairOne(from, to);
};

// ---------------------------------------------------------------- she does something with both
for (const [id, label, dur] of [['pat', '一起摸摸', 12], ['play', '陪它俩玩', 22], ['treat', '给它俩分零食', 10], ['photo', '拍张合照', 10], ['talk', '跟它俩聊聊天', 14]]) {
  ACTS['pet_both_' + id] = { spot: 'pet_interact', label, emote: 'heart', dur, log: null }; EFFECT['pet_both_' + id] = { fun: .3, social: .3 };
}
// --------------------------------------------------------- family album and group activities
// A portrait is also a reliable target when two pets are behind each other.
function petRoster(leader=null) {
  if(!booted||wiping||phoneHolds()||card||sim.mode==='down'||!petIsHome())return;
  const body=petSheet(leader?petLabel('pickPal',{name:leader.name}):petLabel('roster'),'roster');
  petSelection=leader;
  const list=leader?petsHome().filter(p=>p!==leader&&!p.walk):petState.pets;
  if(!list.length){body.append(petNode('p',petLabel('emptyHome')));return;}
  const grid=petNode('div',undefined,'pet-grid');
  grid.style.setProperty('--count',list.length+(leader?1:0));
  const show=players=>{
    closePetPanel();
    if(!leader||!petState.pets.includes(leader))return;
    focusPet(leader);openPetHud();openPetGroup(players);
  };
  for(const p of list){
    const bond=Math.round(petAffinity(p)),home=p.status==='home'&&!p.walk;
    const status=home?petLabel('bond',{n:bond}):petLabel(p.status==='pending'?'onWay':'away');
    const b=petButton('',()=>{
      if(leader){show([leader,p]);return;}
      closePetPanel();focusPet(p);openPetHud();
    },'pet-offer');
    b.dataset.pet=p.uid;b.disabled=!home;
    b.title=home?petLabel(window.household?.multiple?'familyBond':'bond',{n:bond}):status;
    const pic=petNode('canvas');pic.width=64;pic.height=56;paintPetPortrait(pic,p.breed);
    b.append(pic,petNode('strong',p.name),petNode('span',status));grid.append(b);
  }
  if(leader){
    const all=petButton('',()=>show([leader,...list]),'pet-offer pet-pack');
    const icons=petNode('div');for(const p of [leader,...list]){
      const pic=petNode('canvas');pic.width=64;pic.height=56;paintPetPortrait(pic,p.breed);icons.append(pic);
    }
    all.append(icons,petNode('strong',petLabel('wholePack')));grid.append(all);
  }
  body.append(grid);
}
window.addEventListener('buddy:language',()=>{
  RINGS.pet_services[0][1]=petLabel('roster');
  if(petPanelPage==='roster')petRoster(petSelection);
});

function petGroupSpot(h,used) {
  const offsets=[17,-17,36,-36,55,-55,74,-74],y=FLOOR_Y[storeyOfY(h.y)];
  const spots=offsets.map(dx=>({x:h.x+dx,y})).filter(s=>s.x>=18&&s.x<=W-18&&used.every(u=>Math.abs(u.x-s.x)>=14));
  return spots.find(s=>roomAt(s)===roomAt(h))||spots[0];
}
function petBothArrive(kind) {
  const a=petState.pet;
  if(!petCanSee())return;
  const players=[a,...(petGroup||[]).filter(p=>p!==a&&petState.pets.includes(p)&&p.status==='home'&&!p.walk&&!['sleep','eat'].includes(p.activityNow))];
  petGroup=null;
  const b=players[1];
  if(!b)return onPetHumanArriveOne('pet_'+(kind==='treat'?'pat':kind));
  const h=here(),used=[petPoint()],duration=ACTS['pet_both_'+kind].dur;
  const acts={pat:['nuzzle','content'],play:[null,null],treat:['eat','eat'],photo:['curious','look'],talk:['look','curious']}[kind];
  players.forEach((p,i)=>withPet(p,()=>{
    const act=acts[i%2]||petPlayAction();
    if(i===0){petStartAction(act,duration);if(kind==='play')startPetPlay();}
    else{
      if(p.carried)dropCarriedPet();
      if(p.perch)perchLeave(p,false);
      const spot=petGroupSpot(h,used);
      if(!spot)return;
      used.push(spot);
      p.interaction=null;p.playUntil=0;p.toyUntil=0;
      petWalkTo(spot.x,spot.y,act,duration);
      // A shared snack uses the treat cooldown, not the feeder.
      p.motion.meal=false;
      if(kind==='play')p.motion.groupPlay=true;
    }
    if(kind==='treat'){p.needs.hunger=clamp(p.needs.hunger+12);p.lastTreat=sim.t;}
    p.needs.company=clamp(p.needs.company+(kind==='play'?28:18));gainPetAffinity(kind==='play'?4:2,'both_'+kind);
    if(kind!=='photo')petHearts(2.5);
    p.nextHero=sim.t+75+Math.random()*75;p.reservedUntil=sim.t+duration;
  }));
  if(kind==='photo')petFlash=realClock;
  sim.needs.social=clamp(sim.needs.social+3);sim.needs.fun=clamp(sim.needs.fun+3);
  const line=prefix=>players.length>2
    ?petLocaleLine([prefix+'pack_'+kind],{A:a.name,B:b.name,owner:nameOf()},Math.random())
    :pairLine(prefix+'both_'+kind,a,b);
  log(line(''));speak(line('hero_'));
  addMood('pet_company',{diary:false,words:false});autoSave();
}
let petMenuGroup=null;
function openPetGroup(players) {
  petMenuGroup=players;
  RINGS.pet_both=['pat','play','treat','photo','talk'].map(k=>['pet:both:'+k,petLabel('group'+k[0].toUpperCase()+k.slice(1))]);
  RINGS.pet_both.push(['pet:back','返回','back']);
  openRing('pet_both','pet');
}
const petRingsOne=petRings;
petRings=function(){
  petRingsOne();petMenuGroup=null;
  const size=petsHome().length;
  if(size>1&&petIsHome()&&!petState.pet.walk)
    RINGS.pet.splice(RINGS.pet.length-1,0,['pet:both',size===2?'它俩一起 ▸':petLabel('pack'),'more']);
};
const petRingPickOne=petRingPick;
petRingPick=function(k){
  if(k==='roster'){petRoster();return;}
  if(k==='both'){
    const p=petState.pet;
    if(petsHome().length>2)petRoster(p);else openPetGroup([p,petOther(p)]);
    return;
  }
  if(k.startsWith('both:')){closePetHud();petInteractBoth(k.slice(5),petMenuGroup);return;}
  petRingPickOne(k);
};
function petInteractBoth(kind,players) {
  if(!petIsHome()||!players||players.length<2||players.some(q=>!q||!petState.pets.includes(q)||q.status!=='home'||q.walk)){showHint(petLabel('bothHome'));return;}
  if(['bath','toilet','sleep'].includes(sim.act)||sim.mode==='down'){showHint(petLabel('bothBusy'));return;}
  if(players.some(q=>['sleep','eat'].includes(q.activityNow))){showHint(petLabel('restFirst'));return;}
  if(kind==='treat'&&players.some(q=>sim.t-(q.lastTreat??-Infinity)<15)){showHint(petLabel('treatWait'));return;}
  command('pet_both_'+kind,{petIds:players.map(q=>q.uid)});
}

// ---------------------------------------------------------------- 放弃领养 (user)
// On the computer's ring once a pet has lived here 3 days. Two that qualify: pick one
// first. The shelter asks once more; then the pet goes back, its mat goes too, and no
// new pet for 7 days. With no pet left, the feeder and the mat are taken back.
RINGS.computer.push(['pet_services', '宠物 ▸', 'more']);
RINGS.pet_services = [['pet:roster',petLabel('roster')],['pet_adopt', '领养宠物'], ['pet_abandon', '放弃领养'],
  ['pet_find', '寻宠启事'], ['back', '返回', 'back']];
function openPetAbandon() {
  if (!booted || wiping || phoneHolds() || card || sim.mode === 'down') return;
  const list = PetRules.abandonable(petState, sim.t);
  if (!list.length) { showHint(PetRules.activeCount(petState)?petLabel('minStay'):petLabel('none')); return; }
  if (list.length === 1) { petAbandonConfirm(list[0]); return; }
  const body = petSheet(petLabel('which'), 'list'), grid = petNode('div', undefined, 'pet-grid');
  for (const p of list) {
    const b = petButton('', () => petAbandonConfirm(p), 'pet-offer'), c = petNode('canvas');
    c.width = 64; c.height = 56; paintPetPortrait(c, p.breed);
    b.setAttribute('aria-label', p.name); b.append(c, petNode('strong', p.name), petNode('span', petBreedLabel(p.breed)));
    grid.append(b);
  }
  body.append(grid);
}
function petAbandonConfirm(p) {
  const body = petSheet(petLabel('return'), 'confirm');
  body.append(petNode('p', petLabel('sure')), petNode('p', petLabel('returnWarning',{name:p.name})));
  const row = petNode('div', undefined, 'pet-options');
  row.append(petButton(petLabel('confirmReturn'), () => petAbandon(p), 'pet-positive'), petButton(petLabel('cancel'), closePetPanel));
  body.append(row);
}
function petAbandon(p) {
  closePetPanel(); closePetHud(); closePetMini();
  const left = () => petState.pets.find(q => q !== p && q.status === 'home');
  withPet(p, () => { if (p.carried) dropCarriedPet(); log(petText('abandon')); });
  if (!PetRules.abandon(petState, p, sim.t)) return;
  workshop?.releasePetKit();
  const goodbye = Math.random();
  speak(buddyI18n.locale === 'en' ? petLocaleLine(['hero_goodbye'], {}, goodbye)
    : PET_PAIR_TEXT.hero_goodbye[Math.floor(goodbye * PET_PAIR_TEXT.hero_goodbye.length)], true);
  addMood('pet_goodbye', { diary: false, words: false });
  const o = left();
  if (o) setTimeout(() => withPet(o, () => log(petText('left_behind'))), 2500);
  else log(petLabel('tookKit'));
  petHover = null; petHoverPet = null; autoSave(); render();
}
Object.assign(PET_TEXT, { abandon: PET_PAIR_TEXT.abandon, left_behind: PET_PAIR_TEXT.left_behind, left_behind_cat: PET_PAIR_TEXT.left_behind_cat, left_behind_dog: PET_PAIR_TEXT.left_behind_dog });
