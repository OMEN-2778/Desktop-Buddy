// Spring farm story + first farming loop. Test page only (make_season_game_test.py);
// never in make_demo.py or the release builds.
// Story (owner, 2026-11-02): on 写信日 妈妈 writes: they leased a little farm and the
// ticket is paid. The letter opens the 茵菲谷 flight (free). First landing: 妈妈 waits
// at the farmhouse, shows the room (or not: the player picks), then the two front beds,
// a pack of carrot seeds, sow + water together; then she goes to find 爸爸 in town.
// After that the beds work all year: seeds cost 丢丢币, a watered day grows a crop one
// day, harvest sells it. Numbers: DIDI_CURRENCY.md. Dialogue lives in the game's own
// rows (story_bubbles.js): 妈妈 in the upper 对方 row, Buddy in her own bubble.
const springFarm=(()=>{
 const T=seasonMapTest,C=()=>T.state.spring,D=SPRING_FARM_DATA;
 // Seasonal crops (owner 2026-11-02: richer farming). seasons: 0 spring 1 summer 2 autumn (winter fallow).
 // regrow: after a harvest the plant stays and is ripe again after that many watered days (per DIDI_CURRENCY,
 // a whole season of picks is priced like one bed-season, about +0.5 coin per bed-day).
 const CROP={carrot:{name:'胡萝卜',cost:1,days:2,sell:2,seasons:[0]},cabbage:{name:'白菜',cost:2,days:4,sell:4,seasons:[0,2]},
  strawberry:{name:'草莓',cost:3,days:5,sell:2,seasons:[0],regrow:3},potato:{name:'土豆',cost:2,days:5,sell:5,seasons:[0]},
  tomato:{name:'番茄',cost:3,days:5,sell:2,seasons:[1],regrow:3},corn:{name:'玉米',cost:2,days:6,sell:5,seasons:[1,2]},
  watermelon:{name:'西瓜',cost:4,days:8,sell:9,seasons:[1]},pepper:{name:'辣椒',cost:2,days:4,sell:1,seasons:[1],regrow:2},
  pumpkin:{name:'南瓜',cost:3,days:8,sell:7,seasons:[2]},radish:{name:'萝卜',cost:1,days:3,sell:2,seasons:[2]},eggplant:{name:'茄子',cost:2,days:5,sell:1.5,seasons:[2],regrow:3},
  mushroom:{name:'小蘑菇',cost:0,days:3,sell:1,seasons:[0,1,2,3],dry:true}};   // owner 2026-11-10: free, every season (winter too), no watering, ripe on day 3, picked by hand
 for(const [k,c]of Object.entries(CROP))c.icon=k;
 const SEASON_NAME=['春','夏','秋','冬'];
 // Everything she gathers goes to the 仓库 (sold or given away from the 丢丢平板电脑); first finds go to 藏品.
 const ITEMS=Object.fromEntries(Object.entries(CROP).map(([k,c])=>[k,{name:c.name,icon:k,price:c.sell,line:`一筐自家种的${c.name}，${SEASON_NAME[c.seasons[0]]}天的菜。`}]));
 ITEMS.mushroom.line='林子边捡的菌种，种下不用浇水，三天就能收一个。';
 function addItem(k,n=1){F.inv[k]=(F.inv[k]||0)+n;if(F.seen[k]==null)F.seen[k]=today();}
 const X={hooks:{day:[],draw:[],click:[],pick:{},arrive:[]}};   // the farm's own API for infei_farm.js
 X.CROP=CROP;   // the seed shop's cards read growth, price and seasons (infei_ui.js)
 const START=[9,10],MORE=[[11,14,6],[12,35,10],   // front-row beds; [bed, working days, cost] to clear more
  // owner 2026-11-11: the back rows can be cleared too, one at a time, middle row then the far one
  [5,40,14],[6,45,18],[7,50,22],[8,55,26],[0,60,30],[1,65,34],[2,70,38],[3,75,42],[4,80,46]];
 // owner 2026-11-11: each bed can be upgraded on its own; every level adds one more basket per harvest
 // (level 1 = x2, level 5 = x6), seeds cost the same. Each level costs more.
 const LV_COST=[10,25,50,90,150],lvOf=i=>F.lv?.[i]||0,yieldOf=i=>1+lvOf(i);
 const STAGE=['种子','发芽','长大','成熟'];
 const blank=()=>({letter:0,unlocked:false,phase:'none',coins:8,beds:{},open:[...START],ledger:[],day:-1,work:0,workDay:-1,firstHarvest:false,inv:{},seen:{}});
 let F=blank();
 const inSpring=()=>sim.place==='spring_test',today=()=>Math.floor(sim.t/1440);
 const hero=()=>nameOf(),coins=v=>(Math.round(v*10)/10).toString();
 const clock=t=>`第 ${Math.floor(t/1440)+1} 天 ${String(Math.floor(t%1440/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`;
 // ---------------------------------------------------------------- 妈妈 on the map
 const orchard=()=>!!window.peopleBook?.orchard();
 const momContact=()=>orchard()?peopleBook.farmer:socialState.contacts.find(c=>c.id==='mom');
 const guideName=()=>orchard()?'桑禾':contactName(momContact()||{family:'mom'});
 const mom={on:false,scene:3,inside:false,x:200,y:103,tx:null,facing:-1,done:null,t:0,n:null};
 function momNpc(){const c=momContact(),lk=c?.look||doll.PRESETS.f;if(!mom.n||mom.n.look!==lk)mom.n={look:lk,ramps:doll.rampsOf(lk),cache:new Map()};return mom.n;}
 function momTick(t){const dt=Math.max(0,Math.min(.1,t-mom.t));mom.t=t;if(mom.tx==null)return;const d=mom.tx-mom.x,st=dt*WALK*1.2;
  if(Math.abs(d)<=st){mom.x=mom.tx;mom.tx=null;const f=mom.done;mom.done=null;f?.();}else{mom.x+=Math.sign(d)*st;mom.facing=Math.sign(d);}}
 function drawMom(ctx,info){
  if(!mom.on||(mom.inside?!info.inside:(info.inside||mom.scene!==info.region)))return;
  const walking=mom.tx!=null,ph=Math.floor(info.time*7)%4,f={expr:'happy',look:mom.facing,bob:walking?ph%2:idleBreath.bob(.8),sway:walking?ph%2:0,wave:null};
  ctx.drawImage(npcCanvas(momNpc(),f,walking?(ph===1?'walkL':ph===3?'walkR':'stand'):'stand'),Math.round(mom.x)-10,Math.round(mom.y)-27);
  if(F.phase==='meet')drawQuestMarker(ctx,mom.x,mom.y-27);
 }
 const momAt=(x,y)=>mom.on&&Math.abs(x-mom.x)<10&&y>mom.y-30&&y<mom.y+2;   // 妈妈 under the pointer (scene coordinates)
 const momTo=x=>new Promise(res=>{mom.tx=x;mom.done=res;});
 // ---------------------------------------------------------------- beds
 const bedOf=i=>F.beds[i]||null,total=b=>CROP[b.crop].days;
 const ripe=b=>b&&b.progress>=total(b);
 const stageOf=b=>ripe(b)?3:b.progress===0?0:b.progress/total(b)<.5?1:2;
 // Seasons (owner 2026-11-02, plan C): the beds work spring to autumn; winter lies fallow under snow.
 // On the first morning of winter whatever is not ripe yet freezes; ripe crops can still be picked.
 const seasonAt=d=>Math.floor(d/SEASON_DAYS)%4,winter=()=>seasonAt(today())===3,SEASON_KEY=['spring','summer','autumn','winter'];
 const daysToWinter=d=>{const w=Math.floor(d/(SEASON_DAYS*4))*SEASON_DAYS*4+SEASON_DAYS*3;return d<w?w-d:0;};
 // days a crop still has from day d on (its seasons in a row), so the shop can say "won't make it"
 const daysLeft=(c,d)=>{let k=0;while(k<60&&c.seasons.includes(seasonAt(d+k)))k++;return k;};
 // Season change: an unripe crop out of its season withers (winter: everything unripe freezes).
 function seasonChange(){const se=seasonAt(F.day),lost=Object.entries(F.beds).filter(([,b])=>!ripe(b)&&!CROP[b.crop].seasons.includes(se));for(const [i]of lost)delete F.beds[i];
  const names=[...new Set(lost.map(([,b])=>CROP[b.crop].name))].join('、');
  if(se===3)log(lost.length?`入冬了，地里没熟的${names}冻坏了，菜地盖上了雪。`:'入冬了，菜地盖上了雪，开春再种。');
  else if(lost.length)log(`到${SEASON_NAME[se]}天了，${names}过了季节，枯在了地里。`);}
 // Rain waters the beds by itself (not snow).
 const rainy=k=>k==='rain'||k==='storm';
 const rained=d=>seasonAt(d)!==3&&(weather.force?rainy(weather.force):planDay(d).some(e=>rainy(e.kind)));
 const rainedSoFar=()=>!winter()&&(weather.force?rainy(weather.force):planDay(today()).some(e=>rainy(e.kind)&&e.from<=sim.t));
 const wet=b=>b.watered===today()||rainedSoFar();
 let waterRound=null;
 function roll(){
  if(orchard()&&F.pearPromise&&F.pickedPear){
    F.pearPromise=false;
    mailState().box.push({name:'桑禾',title:'一颗梨的回信',lines:['你那张照片我放大了看了半天。枝杈后头那一点黄，真是梨啊。','我在修理铺把照片打出来了，师傅以为是哪个零件，让我报尺寸。','等我回去，咱俩分着吃。锅收起来吧，就这一个，熬什么膏。']});
  }
  // Let an in-flight watering round finish before settling its planting day.
  const s=C().state;
  if(waterRound&&(!inSpring()||s.inside||s.scene!==4||s.after!==waterRound.arrive))waterRound=null;
  const d=waterRound?.day??today();if(F.day<0)F.day=d;while(F.day<d){for(const f of X.hooks.day)f(F.day);for(const b of Object.values(F.beds))if((b.watered===F.day||rained(F.day)||CROP[b.crop]?.dry)&&!ripe(b))b.progress++;
   for(const [i,b] of Object.entries(F.beds))if(CROP[b.crop]?.auto&&ripe(b)){delete F.beds[i];addItem(b.crop,yieldOf(i));log(`菜地里的${CROP[b.crop].name}自己长好了，收了 ${yieldOf(i)} 个进仓库。`);}
   F.day++;if(seasonAt(F.day)!==seasonAt(F.day-1))seasonChange();}}
 function worked(){if(F.workDay!==today()){F.workDay=today();F.work++;}}
 function drawBeds(ctx,info){
  if(info.inside||info.region!==4)return;roll();
  const soil=D.soil;
  for(const i of [...F.open].sort((a,b)=>a-b)){const b=bedOf(i),[x,top,w,h]=D.plots[i];   // far rows first
   if(b&&wet(b)){ctx.fillStyle=soil[1];ctx.fillRect(x,top,w,h);for(let yy=top;yy<top+h;yy+=3){ctx.fillStyle=soil[2];ctx.fillRect(x,yy,w,1);if(yy+2<top+h){ctx.fillStyle=soil[0];ctx.fillRect(x,yy+2,w,1);}}}   // wet soil: the bed's furrows one shade darker
   if(b){const pic=imgOf(D.crops[b.crop][stageOf(b)]);for(const [cx,base]of D.slots[i])ctx.drawImage(pic,cx-8,base-19);}
  }
  if(['sow','water'].includes(F.phase)){const [x,top,w]=D.plots[START[0]],bob=Math.round(Math.sin(info.time*4)*1.5),ax=x+w/2,ay=top-14+bob;   // a pixel arrow over the first bed
   ctx.fillStyle='#22182a';for(let i=0;i<5;i++)ctx.fillRect(ax-5+i,ay+i,11-i*2,1);ctx.fillStyle='#f6d36b';for(let i=0;i<4;i++)ctx.fillRect(ax-4+i,ay+i,9-i*2,1);}
 }
 const pics=new Map();function imgOf(src){let i=pics.get(src);if(!i){i=new Image();i.src=src;pics.set(src,i);}return i;}
 Object.values(D.crops).flat().forEach(imgOf);
 // ---------------------------------------------------------------- drawing hook (scene coords, camera applied)
 const oldPeople=T.people.draw;C().setPeopleRenderer((ctx,info)=>{if(info.region>=0)oldPeople(ctx,info);C().setSeason?.(SEASON_KEY[seasonAt(today())]);drawBeds(ctx,info);for(const f of X.hooks.draw)f(ctx,info);momTick(C().state.time);drawMom(ctx,info);});
 // ---------------------------------------------------------------- story
 const speech=createStorySpeech({view,speakerFor:who=>who===guideName()?momContact():null,onClose:()=>speech.hide()});
 const oldHolds=cardHolds;cardHolds=()=>oldHolds()||speech.open;
 STORY_HOLDS.push(()=>inSpring()&&mom.on&&['arrive','room','field','talk'].includes(F.phase));   // mom's welcome round is one story
 let lines=0;
 const say=(who,words)=>new Promise(res=>(lines++,speech.show(who,words,{special:true,advance:res})));
 const ask=(who,words,opts)=>new Promise(res=>(lines++,speech.show(who,words,{special:true,choices:opts.map((label,i)=>({label,on:()=>res(i)}))})));
 const walk=(x,y=103)=>new Promise(res=>{speech.hide();let done=false;const fin=()=>{if(!done){done=true;clearInterval(w);res();}};C().target(x,y,fin);const w=setInterval(()=>{if(C().state.after!==fin)fin();},400);});   // a dropped walk never stalls the story
 const until=f=>new Promise(res=>{const t=setInterval(()=>{if(f()){clearInterval(t);res();}},80);});
 const quiet=()=>T.state.autoAt=sim.t+1e9;   // no wandering off while 妈妈 is showing her round
 async function arrive(){
  // a game loaded while she is in 茵菲谷: the main restore lands her here before this file has put the saved farm back,
  // so the landing saw a blank farm and queued the welcome, which then replayed over a finished one (owner 2026-11-12)
  if(F.phase==='done'||!inSpring()||!F.unlocked)return;
  // landing (owner 2026-11-03): she starts at the brook, the far left; 妈妈 waits at the farmhouse with a "!".
  // The player walks her over and clicks 妈妈: only then the welcome talk (and the farm quest) starts (greet).
  F.phase='meet';quiet();C().go(0,110);Object.assign(mom,{on:true,scene:3,inside:false,x:205,y:103,tx:null,facing:-1});
  setTimeout(()=>{if(F.phase==='meet'&&inSpring())showHint(springText('mom',{name:valleyLabel(guideName())}));},900);
 }
 async function greet(){
  F.phase='arrive';quiet();
  await walk(170);
  if(F.resumeAt){
    const resume=F.resumeAt;delete F.resumeAt;
    if(resume==='room')await showRoom();
    return toField();
  }
  if(orchard()){
    await say(guideName(),'箱子给我。哎，你怎么还带了个锅？');
    await say(hero(),'你信上说，要找个会熬梨膏的。');
    await say(guideName(),'我是说你会熬。算了，正好，我那个糊底了。');
    await say(guideName(),'果园归你管，卖的钱也归你。就是东头那棵梨树，能再留一年吗？');
    await say(hero(),'它不结果？');
    await say(guideName(),'十年没结过。我爸每年都在树上刻一道，说再等一年。去年他走了。');
    await say(hero(),'那今年这道我替他刻。');
  }else if(window.peopleBook?.guarded(momContact())){
    await say(guideName(),peopleBook.group(momContact())==='tense'?'只谈地里的事，行吧？':'来了啊。行李先靠墙放吧。');
    await say(hero(),'我先看看要干些什么。');
    await say(guideName(),'好，咱们先看地。');
  }else{
  await say(guideName(),'哎哟，可算到了！路上累不累啊？');
  await say(hero(),window.peopleBook?.guarded(contactFor('dad'))?'还行。咱们先看地吧。':'还行，飞机上睡了一路。我爸呢？');
  if(!window.peopleBook?.guarded(contactFor('dad')))await say(guideName(),'上镇上买化肥去了，晚饭前就回来。');
  }
  const room=await ask(guideName(),'你是先进屋瞅瞅你那屋，还是先上地里转转？',['先看房间','去地里看看']);
  if(room===0)await showRoom();else await say(guideName(),'行啊，那就先上地里。');
  await toField();
 }
 async function showRoom(){
  F.phase='room';speech.hide();mom.tx=null;
  await Promise.all([momTo(182),walk(182)]);
  C().enter();await until(()=>C().state.inside&&!C().state.door);
  Object.assign(mom,{inside:true,x:92,y:108,facing:1});
  await walk(122,50);
  await say(guideName(),'楼上左手那间是你的，被子我昨儿刚晒过。');
  await say(hero(),'嗯，闻着就是晒过的。');
  await say(guideName(),orchard()?'右边是库房，别开门，筐会倒。中间那间能洗澡。':'右手是我跟你爸那屋，当间儿是洗澡的。');
  await say(guideName(),'饿了灶上有饭，自个儿热热就行。走，带你上地里看看。');
  speech.hide();C().leave();await until(()=>!C().state.inside&&!C().state.door);
  Object.assign(mom,{inside:false,scene:3,x:196,y:103});
 }
 async function toField(){
  F.phase='field';speech.hide();quiet();
  mom.scene=4;mom.x=150;mom.facing=-1;mom.tx=null;   // she takes the short cut along the beds
  C().travel(1);
  await until(()=>C().state.scene===4&&!C().state.target);
  await walk(110);mom.facing=-1;
  await say(guideName(),'喏，前头这两块归你。');
  await say(guideName(),'后头那几块还荒着呢，往后慢慢拾掇。');
  await say(guideName(),'先种点胡萝卜吧，好活，浇两天水就能拔了。');
  await say(guideName(),'种子我给你捎了一包，拿着。');
  await say(hero(),'行，我试试啊。');
  // owner 2026-11-10: seeing the field is the step — no forced sowing / watering before the farm is hers
  await afterWater();
 }
 async function afterSow(){
  F.phase='water';await say(guideName(),'种上啦？那还得浇水啊，不浇它可不长。');speech.hide();showHint(valleyLabel('再点一下菜地，选「浇水」'));
 }
 async function afterWater(){
  F.phase='talk';
  await say(guideName(),'对，就这么弄。一天浇一回，熟了就收，收了能拿去卖。');
  await say(hero(),'卖的钱归我不？');
  await say(guideName(),'归你归你，都算你的丢丢币。');
  await say(guideName(),'种子钱可也得你自个儿出啊，算计着花。');
  await say(hero(),'行吧。那我先挣它两个币再说。');
  if(orchard()){
    await say(guideName(),'菜地再往右就是果园。摘下来的果子先进仓库，账在平板上。');
    await say(hero(),'树上那道，是拿什么刻的？');
    await say(guideName(),'钥匙。给，连门带树，都交给你了。');
    F.pearPromise=true;
  }else await say(guideName(),window.peopleBook?.guarded(momContact())?'我去镇上。需要什么就写在桌上那张纸上。':'哟，口气还不小。那你忙着，我上镇上找你爸去了，晚上见啊！');
  speech.hide();F.phase='done';F.welcomed=true;momTo(400).then(()=>mom.on=false);
  log(orchard()?'桑禾把果园的钥匙交给了我。答应她，东头那棵梨树再留一年。':'到了茵菲谷爸妈的农庄，妈妈把前头两块地交给了我。');
  T.state.autoAt=sim.t+60;setTimeout(()=>showHint(springText('tablet',{name:nameOf()})),900);
 }
 // ---------------------------------------------------------------- letter + flight
 const LETTER=["我跟你爸在茵菲谷那边包了块小农庄，地方不算大，有菜地有果园，院角还围出来养了几只鸡，折腾得挺像那么回事。","这阵子正好赶上下种，地里活一下全堆上来了，光靠我俩实在忙不过来。你要是手头能腾出空，就回来搭把手呗。机场有飞这边的航班，机票我跟你爸已经提前给你买好了。","你那间屋子我前两天收拾利索了，被子也趁大太阳晒透了。定好哪天动身，临走前跟家里说一声啊！"];
 const originalLetter=()=>({from:'mom',title:'妈妈寄来一封信',lines:[...LETTER],springFarm:true});
 function sendLetter(){if(F.letter||F.unlocked)return false;F.letter=1;const m=mailState();m.box.push(window.peopleBook?.letter()||originalLetter());return true;}
 const oldMail=mailTick;mailTick=function(){
  if(orchard()&&F.welcomed&&festName()==='春节'&&F.farmerNewYear!==today()&&sim.t%1440>=8*60){
   F.farmerNewYear=today();
   mailState().box.push({name:'桑禾',title:'给你留了一副春联',lines:['我写了三副，第一副把福写成了幅。第二副倒是没错，横批写到墙上去了。','第三副给你，夹在账本封皮里了。新年好！等开春了，咱们在树底下支张桌子，吃顿热的。']});
  }
  if(!F.letter&&festName()==='写信日'&&sim.t%1440>=9*60&&!asleep())sendLetter();return oldMail();};
 const oldRead=readMail;readMail=function(){const l=lifeFlags.mail?.box?.[0],r=oldRead();if(l?.springFarm&&!F.unlocked){F.unlocked=true;setTimeout(()=>showHint(valleyLabel('机场的「茵菲谷」航班开通了')),1200);}return r;};
 const oldOpen=openRing;openRing=function(which,at){
  // the pad wherever she is once 茵菲谷 is open: at home, out, on the farm, in 草帽湾 (owner 2026-11-11)
  if(['away','buddy','bar','park_seated','mall_room'].includes(which)&&RINGS[which]&&(F.unlocked||(sim.place!=='winter_test'&&window.townMarket?.hasGoods()))){const keep=RINGS[which];RINGS[which]=[keep[0],['sf:pc','丢丢平板电脑'],...keep.slice(1)];try{return oldOpen(which,at);}finally{RINGS[which]=keep;}}
  const r=oldOpen(which,at);
  if(which==='airportFlights'&&!F.unlocked){
   const b=ringEl.querySelector('button');
   if(b){
    const reason=buddyI18n.text(orchard()?'signsTravel.airport.letter':'signsTravel.airport.home');
    b.classList.add('sf-wait');b.title=reason;
    b.append(Object.assign(document.createElement('small'),{className:'fu-why',textContent:reason}));
   }
  }
  return r;
 };
 // ---------------------------------------------------------------- arrival
 const oldArrive=arriveAt;arriveAt=function(place){const r=oldArrive(place);
  if(place==='spring_test'&&!F.unlocked){F.unlocked=true;F.letter=Math.max(1,F.letter||0);}
  if(place==='spring_test'&&F.phase!=='done'&&(Object.keys(F.beds||{}).length||F.firstHarvest||(F.ledger||[]).filter(r=>!['winter_test','mall','park'].includes(r.place)).length>1||F.work>1))F.phase='done';   // the farm was run before (owner 2026-11-10: the welcome replayed on a farm she had)   // here without the letter on record (a player 2026-11-10: no 妈妈的农庄, beds dead): she is here, so it is unlocked
  if(place==='spring_test'&&F.unlocked&&F.phase!=='done'){
   if(['sow','water','talk'].includes(F.phase)){C().go(4,90);Object.assign(mom,{on:true,scene:4,inside:false,x:150,y:103,tx:null,facing:-1});quiet();afterWater();}   // an old save mid-tutorial: she is at the field, that is enough
   else setTimeout(arrive,700);
  }else{mom.on=false;if(place==='spring_test'&&F.phase==='done'){roll();for(const f of X.hooks.arrive)f();if(winter())setTimeout(()=>showHint(valleyLabel('冬天地冻住了，只能种小蘑菇')),900);else if(daysToWinter(today())<=3)setTimeout(()=>showHint(`再过 ${daysToWinter(today())} 天就入冬了，没熟的菜会冻坏`),900);}}
  return r;};
 // ---------------------------------------------------------------- clicking the beds
 // the rows sit close: a click on a bed's own soil wins, else the nearest row whose crops reach up there
 function bedAt(x,y){const all=F.open.concat(MORE.map(m=>m[0])).filter(i=>{const [bx,top,w,h]=D.plots[i];return x>=bx-2&&x<=bx+w+2&&y>=top-12&&y<=top+h+3;});
  return all.find(i=>{const [,top,,h]=D.plots[i];return y>=top-1&&y<=top+h+2;})??all.sort((a,b)=>b-a)[0];}
 let offs=new Map();
 function ring(title,items,at){offs=new Map(items.filter(it=>it.off).map(it=>[it.id,it.off]));FarmUI.ring(title,items,at);}
 function farmRing(title,items,i){const [x,top,w]=D.plots[i];ring(title,items,{x:x+w/2,y:top-4});}
 const bedName=i=>springText(lvOf(i)?'level':'plot',{n:F.open.indexOf(i)+1,level:lvOf(i)});
 const lvItem=i=>{const l=lvOf(i),cost=LV_COST[l];return {id:'sf:up:'+i,label:cost==null?'已满级':springText('upgrade',{n:cost}),icon:'hoe',off:cost==null?springText('yield',{n:yieldOf(i)}):F.coins<cost?springText('need',{n:coins(cost-F.coins)}):''};};
 const needWater=()=>F.open.filter(i=>{const b=bedOf(i);return b&&!ripe(b)&&!CROP[b.crop]?.dry&&b.watered!==today();}).sort((a,b)=>D.plots[a][0]-D.plots[b][0]);
 const ripeBeds=()=>F.open.filter(i=>ripe(bedOf(i))).sort((a,b)=>D.plots[a][0]-D.plots[b][0]);
 const allItems=()=>{const w=needWater(),r=ripeBeds();return [{id:'sf:waterall:0',label:'全部浇水',icon:'can',off:rainedSoFar()?'下过雨了':w.length?'':'没有要浇的'},{id:'sf:harvestall:0',label:'全部收获',icon:'basket',off:r.length?'':'还没有熟的'}];};
 function openBed(i){
  const name=bedName(i),b=bedOf(i);
  if(!F.open.includes(i)){const [,days,cost]=MORE.find(m=>m[0]===i),left=Math.max(0,days-F.work),first=MORE.find(m=>!F.open.includes(m[0]))[0]===i;
   const off=!first?'先整理前一块':left?springText('work',{n:left}):F.coins<cost?springText('need',{n:coins(cost-F.coins)}):'';
   return farmRing('荒着的地',[{id:'sf:clear:'+i,label:springText('clear',{n:cost}),icon:'hoe',off}],i);}
  if(F.phase==='sow'&&!START.includes(i))return showHint(valleyLabel('先种有箭头的那块'));
  // the ring goes clockwise from the top right: harvesting on the right, watering on the left (owner 2026-11-11)
  const done=F.phase==='done',[wAll,hAll]=done?allItems():[],lv=done?lvItem(i):null,look={id:'sf:look:'+i,label:'查看',icon:'lens'};
  if(!b)return farmRing(name,done?[hAll,{id:'sf:sow:'+i,label:'播种',icon:'seeds'},lv,wAll]:[{id:'sf:sow:'+i,label:'播种',icon:'seeds'},{...look,off:'还空着'}],i);
  const wat={id:'sf:water:'+i,label:'浇水',icon:'can',off:CROP[b.crop]?.dry?'不用浇水':ripe(b)?'已经熟了':b.watered===today()?'今天浇过了':rainedSoFar()?'下过雨了':''},
   har={id:'sf:harvest:'+i,label:'收获',icon:'basket',off:ripe(b)?'':'还没熟'};
  farmRing(name,done?[har,hAll,look,lv,wAll,wat]:[har,look,wat],i);
 }
 view.parentElement.addEventListener(seasonMapTest.pickEvent,e=>{
  if(e.target!==view||!inSpring()||storyLocked())return;const c=C(),s=c.state;
  if(s.door||wiping||cardHolds()||sim.mode==='down')return;
  const projection=seasonMapTest.viewport(c),p=projection.point(e);
  if(!projection.onCanvas(p)||questMarkerAt(p.x,p.y+projection.top)?.activate)return;
  const {worldX:x,worldY:y}=p;
  if(Math.abs(x-s.x)<10&&y<s.y&&y>s.y-28)return;   // clicks on her still open her own ring
  if(F.phase==='meet'&&!s.inside){if(s.scene===mom.scene&&momAt(x,y)){e.stopPropagation();e.preventDefault();greet();}return;}
  if(!s.inside&&s.scene===4&&F.phase==='done'&&window.infeiQuests?.hit(x,y,s)){e.stopPropagation();e.preventDefault();return;}   // someone standing by the plots
  if(!s.inside&&s.scene===4&&['sow','water','done'].includes(F.phase)){const i=bedAt(x,y);if(i==null)return;e.stopPropagation();e.preventDefault();openBed(i);return;}
  if(!s.inside&&s.scene===4&&bedAt(x,y)!=null){e.stopPropagation();e.preventDefault();showHint(springText(F.phase==='meet'?'visit':'tour',{name:valleyLabel(guideName())}));return;}   // never a silent click on a bed
  if((F.phase==='done'||s.inside||F.unlocked&&!['none','meet'].includes(F.phase))&&X.hooks.click.some(f=>f(x,y,s))){   // orchard / ranch / farmhouse never wait on the welcome (owner 2026-11-10)   // the farmhouse works in every phase (owner 2026-11-03)
   e.stopPropagation();e.preventDefault();}
 },true);
 // ---------------------------------------------------------------- actions
 function goBed(i,then){
  const c=C(),[x,,w]=D.plots[i];
  // The eastmost bed ends in the scene exit's 14px trigger strip.
  const stand=Math.min(x+w+4,c.current().width-15);
  closeRing();T.state.autoAt=sim.t+60;c.target(stand,103,then);
 }
 function record(icon,text,v,place){F.ledger.unshift({icon,text,when:clock(sim.t),v,t:sim.t,...(place?{place}:{})});F.ledger.length=Math.min(F.ledger.length,30);F.coins=Math.round((F.coins+v)*10)/10;}
 function seedShop(i){
  const story=F.phase==='sow';
  const se=seasonAt(today());
  const goods=story?[{group:'种子',note:springText('from',{name:valleyLabel(guideName())}),items:[{name:'胡萝卜',icon:'carrot',cost:0,info:'2 天',line:guideName()+'给的一包，种满这一块。',crop:'carrot',bed:i}]}]
   :[{group:`${SEASON_NAME[se]}天的种子`,note:'一包种满一块田',items:Object.entries(CROP).filter(([,c])=>c.seasons.includes(se)).map(([k,c])=>({name:c.name,icon:c.icon,cost:c.cost,info:c.dry?`${c.days} 天 · 不用浇水`:`${c.days} 天${c.regrow?` · 之后每 ${c.regrow} 天再收`:''}`,line:`${c.regrow?'每收一次':'一筐'}约 ${c.sell} 币；${c.seasons.map(n=>SEASON_NAME[n]).join('、')}天能种。`,crop:k,bed:i}))}];
  if(!story&&F.coins<1&&!Object.keys(F.beds).length)goods[0].items.unshift({name:'胡萝卜 · 救急',icon:'carrot',cost:0,info:'2 天',line:'手头紧时种子铺送的一包，一次一包。',crop:'carrot',bed:i});
  if(!story)for(const it of goods[0].items){const c=CROP[it.crop],left=daysLeft(c,today());if(c.days>left)it.off=seasonAt(today()+left)===3?'入冬前来不及成熟':'换季前来不及成熟';}
  const end=SEASON_DAYS-today()%SEASON_DAYS;if(!story&&end<=8)goods[0].note=springText('season',{n:end});
  FarmUI.shop('sf_seed','种子铺 · 这块田种什么',F.coins,goods,{x:D.plots[i][0]+D.plots[i][2]/2,y:D.plots[i][1]});
 }
 function sow(item){
  if(item.cost>F.coins||bedOf(item.bed))return;const c=CROP[item.crop];
  goBed(item.bed,()=>{roll();F.beds[item.bed]={crop:item.crop,progress:0,watered:-1,at:sim.t,picks:0};if(item.cost)record('seeds',`买${c.name}种子`,-item.cost);worked();speak(pick(['一颗一颗埋好了','种下去了，快点长呀','嗯，土挺松的']),true);if(F.phase==='sow')afterSow();});
 }
 function water(i,then,quiet,batch){
  if(!batch)roll();
  const b=bedOf(i),day=batch?.day??today();
  if(!b||ripe(b)||b.watered===day||CROP[b.crop]?.dry)return then?.();
  const arrive=()=>{
   if(!batch)roll();
   if(bedOf(i)===b&&!ripe(b)){
    b.watered=batch?.day??today();worked();
    if(!quiet)speak(pick(['浇透了','喝饱水，好好长','咕嘟咕嘟']),true);
   }
   then?.();if(F.phase==='water')afterWater();
  };
  if(batch)batch.arrive=arrive;
  goBed(i,arrive);
 }
 function harvest(i,then,quiet){const b=bedOf(i);if(!ripe(b))return then?.();const c=CROP[b.crop];goBed(i,()=>{
  if(c.regrow&&c.seasons.includes(seasonAt(today()))){b.progress=c.days-c.regrow;b.picks=(b.picks||0)+1;}else delete F.beds[i];   // regrowing plants stay for the next pick
  const n=yieldOf(i);addItem(b.crop,n);worked();if(!quiet)speak(n>1?pick([`收了 ${n} 筐${c.name}！`,`${c.name}收了一大堆`]):pick([`收了一筐${c.name}！`,`${c.name}真不错`,`又是一筐${c.name}`]),true);then?.();
  if(!F.firstHarvest){F.firstHarvest=true;log(`茵菲谷第一次收成：一筐${c.name}，收进了仓库。`);setTimeout(()=>showHint(valleyLabel('收进仓库了，在丢丢平板电脑里能卖或送人')),700);}});}
 function look(i){const b=bedOf(i);if(!b)return;const c=CROP[b.crop],r=ripe(b);
  FarmUI.plant({kind:'crop',plot:bedName(i),name:c.name,produce:c.icon,stages:FARM_UI_ART.stages[b.crop],stageNames:STAGE,stage:stageOf(b),days:Math.min(b.progress,c.days),total:c.days,watered:wet(b),sell:c.sell*yieldOf(i),sellLine:yieldOf(i)>1?springText('sellMore',{n:yieldOf(i),price:coins(c.sell*yieldOf(i))}):null,
   actions:[{label:'浇水',icon:'can',off:r?'已经熟了':b.watered===today()?'今天浇过了':rainedSoFar()?'下过雨了':'',on:()=>{closeSocialSheet();water(i);}},{label:'收获',icon:'basket',off:r?'':'还没熟',primary:true,on:()=>{closeSocialSheet();harvest(i);}},{...lvItem(i),on:()=>{closeSocialSheet();upgrade(i);}}]});}
 function upgrade(i){const l=lvOf(i),cost=LV_COST[l];if(!F.open.includes(i)||cost==null||F.coins<cost)return;
  goBed(i,()=>{if(F.coins<cost||lvOf(i)!==l)return;(F.lv||={})[i]=l+1;record('hoe',`升级第 ${F.open.indexOf(i)+1} 块地到 ${l+1} 级`,-cost);worked();speak(pick(['土翻得更松了','加了肥，这块地更壮了','下回能多收不少']),true);});}
 // 全部浇水 / 全部收获: bed by bed from left to right; a click elsewhere just ends the round
 function round(list,f,end){let n=0;const step=()=>{const i=list.shift();if(i==null){if(n)end(n);return;}n++;f(i,step,true);};step();}
 function waterAll(){
  roll();
  if(rainedSoFar())return;
  const beds=needWater();
  if(!beds.length)return;
  const batch=waterRound={day:today(),arrive:null};
  round(beds,(i,next)=>water(i,next,true,batch),n=>{
   waterRound=null;roll();speak(n>1?`${n} 块地都浇好了`:'浇透了',true);
  });
 }
 function harvestAll(){let got=0;round(ripeBeds(),(i,next,q)=>{got+=yieldOf(i);harvest(i,next,q);},()=>speak(`收了 ${got} 筐，全进仓库了`,true));}
 function clear(i){const [,days,cost]=MORE.find(m=>m[0]===i);if(F.work<days||F.coins<cost||F.open.includes(i))return;goBed(i,()=>{F.open.push(i);record('hoe','整理一块新田',-cost);speak('又多了一块地！',true);});}
 function pcState(){
  const dayStart=today()*1440,todayV=F.ledger.filter(r=>r.t>=dayStart).reduce((a,r)=>a+r.v,0),next=MORE.find(m=>!F.open.includes(m[0]));
  return {farm:{fields:F.open.length,nextField:next?(F.work>=next[1]?systemText('newField',{field:F.open.length+1,cost:next[2]}):systemText('waitField',{field:F.open.length+1,cost:next[2],days:next[1]-F.work})):'今年的田都整理好了',trees:0,animals:'还没有',assets:F.open.length*3},
   account:{balance:F.coins,today:Math.round(todayV*10)/10,ledger:F.ledger.slice(0,8)},
   fund:{held:0,pct:0,inLeft:0,outLeft:0,amount:0,history:[10,10,10,10,10,10,10,10,10,10,10,10,10,10]},gifts:{tab:'gift',sel:0,items:[],keep:[{locked:1},{locked:1},{locked:1}]}};
 }
 const oldPick=ringPick;ringPick=function(id){
  if(id==='airport:spring'&&!F.unlocked){closeRing();showHint(valleyLabel('还没收到家里的消息'));return;}
  if(!id.startsWith('sf:'))return oldPick(id);
  if(offs.has(id)){showHint(valleyLabel(offs.get(id)));return;}
  const [,act,n]=id.split(':'),i=+n;closeRing();
  if(act==='pc')return FarmUI.computer('coin',X.pcState?X.pcState():pcState());
  if(X.hooks.pick[act])return X.hooks.pick[act](n);
  ({sow:seedShop,water,harvest,look,clear,up:upgrade,waterall:waterAll,harvestall:harvestAll})[act]?.(i);
 };
 const oldCommand=command;command=function(act,item){if(act==='sf_seed'){if(item&&!(item.cost>F.coins))sow(item);else if(item)showHint(`还差 ${coins(item.cost-F.coins)} 币`);return;}return oldCommand(act,item);};
 // ---------------------------------------------------------------- spring-only cards, talk and calls (owner, 2026-11-02)
 CARDS.push(...SPRING_CARDS);
 for(const cd of SPRING_CARDS)for(const k of ['a','b'])cd[k].out.forEach((o,i)=>{if(o.mood)ML[o.id=`card${cd.n}${k}${i}`]={...o.mood};});
 for(const [key,pool]of Object.entries(SPRING_TALK))if(key!=='people')pool.forEach((t,i)=>{if(t.mood)ML[t.id=`spring_talk_${key}_${i}`]={...t.mood};});
 const growing=()=>Object.entries(F.beds).filter(([,b])=>!ripe(b));
 // seasonal content: these only fit some seasons (0 spring … 3 winter)
 const ONLY={'油菜花里的蜜蜂':[0,1],'樱花落满溪':[0],'采一把野菜':[0],'山谷里放风筝':[0,1,2],'风车下的午觉':[0,1,2],'一窝蚜虫':[0,1,2],'晨雾里的菜地':[0,1,2],'一场及时雨':[0,1,2],'种子铺打折':[0,1,2],'一只迷路的小鸡':[0,1,2],'井边的青蛙':[0,1],
  '种什么好':[0,1,2],'兔子又来了':[0,1,2],'油菜花开了':[0],'晒黑了吧':[1],'菜浇了没':[0,1,2],'天气预报':[0,1,2],'寄点菜来':[0,1,2],'农场生活怎么样':[0,1,2]};
 const inSeason=t=>!ONLY[t]||ONLY[t].includes(seasonAt(today()));
 const oldFits=cardFits;cardFits=function(cd,c){if(cd.at==='spring_test'&&(!inSeason(cd.title)||F.phase!=='done'||cd.farmIf==='crop'&&!growing().length||X.fitsMore&&!X.fitsMore(cd)))return false;return oldFits(cd,c);};
 function applyFarm(f,title){
  if(f.coins){const v=f.coins<0?-Math.min(F.coins,-f.coins):f.coins;if(v)record('coin',title,v);}
  const g=growing();
  if(f.water)for(const [,b]of g)b.watered=today();
  if(f.grow){for(const [,b]of f.grow==='all'?g:g.slice(0,1).length?[pick(g)]:[])b.progress++;}
  if(f.pest){const hit=g.filter(([,b])=>b.progress>0);if(hit.length)pick(hit)[1].progress--;}
  if(f.eat&&g.length)delete F.beds[pick(g)[0]];
  X.applyMore?.(f,title);
 }
 const oldNeeds=cardNeeds;cardNeeds=function(){const r=oldNeeds();
  if(card?.auto&&cardSpendsSupplies(card.o))return r;
  if(card?.cd.at==='spring_test'&&card.o.farm)applyFarm(card.o.farm,fill(card.cd.title,card.vars));return r;};
 const oldChat=chatItem;chatItem=function(kind,who,via,contactId){
  const it=oldChat.apply(this,arguments);
  if(it?.talk?.liwei||!inSpring()||!['call','text','video'].includes(kind)||Math.random()<.3)return it;
  const c=contactId&&socialState.contacts.find(x=>x.id===contactId),key=c?.family||(c?'friend':who),pool=SPRING_TALK[key];if(!pool)return it;
  const seen=((lifeFlags.talkSeen||={})['spring_'+key]||=[]),ok=pool.map((t,i)=>i).filter(i=>inSeason(pool[i].title));if(!ok.length)return it;let fresh=ok.filter(i=>!seen.includes(i));if(!fresh.length){seen.length=0;fresh=ok;}
  const i=pick(fresh),t=pool[i];seen.push(i);it.talk.end=it.talk.end.replace(it.talk.title,t.title);Object.assign(it.talk,{title:t.title,lines:t.lines,mood:t.mood,id:t.id});if(c)c.lastTopic=t.title;return it;};
 NPC_TALK_TEXT.spring_test?.adult.push(...SPRING_TALK.people);
 withHeroHooks.push(id=>!orchard()&&id==='mom'&&mom.on&&inSpring());   // 妈妈 beside her on the farm never phones her
 const oldCan=canReceiveCall;canReceiveCall=function(){return oldCan()&&!speech.open;};
 const oldReq=requestIncomingCall;requestIncomingCall=function(id,kind='call'){if(inSpring()&&['friend_home','visit'].includes(kind))kind='call';return oldReq(id,kind);};   // nobody can be visited from the farm
 // ---------------------------------------------------------------- saves
 const oldSnap=snapshot;snapshot=function(){const s=oldSnap();s.springFarm=JSON.parse(JSON.stringify(F));return s;};
 const oldRestore=restore;restore=function(save){waterRound=null;const r=oldRestore(save);F=Object.assign(blank(),X.blank?.()||{},save?.springFarm||{});if(!(F.coins>=0))F.coins=0;   // the stale-farm bug left some saves below zero (owner 2026-11-04)
 // an unfinished welcome replays on the next landing; a farm that already has crops / takings is past it (a player after an
 // update: the save said 'field' with beds planted, so the beds and her own life in 茵菲谷 never switched on, 2026-11-10)
 if(inSpring()&&!F.unlocked){F.unlocked=true;F.letter=Math.max(1,F.letter||0);}
 const worked=Object.keys(F.beds||{}).length||F.firstHarvest||(F.ledger||[]).filter(r=>!['winter_test','mall','park'].includes(r.place)).length||F.work>0;
 if(F.phase!=='done'&&F.unlocked&&(worked||F.welcomed))F.phase='done';
 if(window.peopleBook&&['room','field'].includes(F.phase))F.resumeAt=F.phase;
 if(['arrive','room','field'].includes(F.phase))F.phase='none';
  speech.hide();mom.on=false;if(inSpring()&&F.unlocked&&F.phase!=='done')arriveAt('spring_test');return r;};
 // ---------------------------------------------------------------- test toolbar
 const bar=T.root.querySelector('header');
 for(const [label,fn]of [['农庄来信（测试）',()=>{if(!sendLetter())showHint(valleyLabel('信已经寄过了'));else if(!['home','front'].includes(sim.place))showHint(valleyLabel('信在家门口，回家就能看到'));}],['快进到明早（测试）',()=>{sim.t=(today()+1)*1440+7*60;roll();}]]){const b=document.createElement('button');b.textContent=label;b.onclick=fn;bar.append(b);}
 Object.defineProperty(X,"F",{get:()=>F,configurable:true});   // a live getter: Object.assign copied the first F, so after loading a save the farm (茵菲谷 tablet, animals, trees, fund) wrote to a stale, never-saved object (owner 2026-11-04)
 Object.assign(X,{bedAt,today,seasonAt,SEASON_NAME,record,addItem,ITEMS,CROP,worked,imgOf,C,D,inSpring,ring,offs:()=>offs,coins,clock,growing,ripe,winter,blank,rainedSoFar,wet,bedOf,say,speech,inSeason,pcStateBase:pcState,water,harvest});
 return {X,originalLetter,momAt,momNpc,seasonAt,daysToWinter,get lines(){return lines;},get state(){return F;},set state(v){F=v;},speech,mom,openBed,sendLetter,arrive,roll,pcState};
})();
window.springFarm=springFarm;
