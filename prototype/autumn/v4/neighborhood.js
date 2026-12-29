(function installLiweiNeighborhood() {
  if (!window.liweiStory) return;
  const story = window.liweiStory;
  const city = seasonMapTest.state.autumn;
  const X = springFarm.X;
  const shopTitle = "栗尾维修记";
  const stallId = "repair_stall";
  const closedMessage = "今天看样子没客人了";
  const repairStep=2, caseVersion=2;
  const special = {id:"shop",title:shopTitle,kind:"repair",day:0,steps:LIWEI_SHOP_STORY};
  const placeLabels = {bay_market:"草帽湾 · 海棠集市",farm_yard:"茵菲谷 · 农舍"};
  const travelers = {bay_market:"summer_test",farm_yard:"spring_test"};
  const products = {pumpkin:"南瓜",carrot:"胡萝卜"};
  const newUpgrades = ()=>({sign:0,decor:0,brand:0,spark:0,reject:0,rejected:null,business:0,businessDay:null});
  const blank = () => ({since:null,jobs:{},scene:null,shopOpen:false,orders:{},counter:{sequence:0,pending:null,lastType:null},
    playDay:null,plays:0,paidDay:-1,owned:[],effects:[],investment:null,investDay:-1,partners:[],
    upgrades:newUpgrades(), questions:[], skipDay:null, freeSkips:0, startDay:null, started:0, successDay:null});
  let state = blank(), run = null, cancelGame = null, taskWalk = null, talking = false, talkingPlace = null, broadcastNear = false;
  let service = null, departing = null, practiceIndex = 0;
  const stallArt = new Image();
  stallArt.src = LIWEI_REPAIR_STALL;
  const inTown = () => sim.place === "autumn_test";
  const enabled = () => story.progress.done.includes("S14");
  const day = () => X.today();
  const playsToday = () => state.playDay===day() ? state.plays : 0;
  const dailyLimit = () => 20+(service?.practice?0:2*state.upgrades.sign);
  const businessToday = () => state.upgrades.businessDay===day();
  const rewardFor = order=>order.coin||(businessToday()?1:0);
  const canPay = order=>!rewardFor(order)||businessToday()||state.paidDay!==day();
  function countPlay() {
    state.plays=playsToday()+1;
    state.playDay=day();
  }
  function countSkip(practice) {
    if (!practice && state.upgrades.decor) {
      const used=state.skipDay===day()?state.freeSkips:0;
      if (used<state.upgrades.decor) {
        state.skipDay=day();
        state.freeSkips=used+1;
        return;
      }
    }
    countPlay();
  }
  const randomSeed = (id, number) => hashOf(id + ":" + number + ":" + nameOf()) >>> 0;
  const sound = (id, gain=.38) => gameAudio.sound("liwei-repair-"+id,gain,{gap:.12});
  const persist = () => { if (typeof booted !== "undefined" && booted) autoSave(); };
  const pay = (text,amount) => X.record("coin",text,amount);
  const landmark = id => city.DATA.landmarks.find(item=>item.id===id);
  const all = [special,...LIWEI_SIDE_STORIES];
  const localCustomers=city.DATA.town?.residents||[];
  const orderReports = new Map(LIWEI_REPAIR_ORDERS.map(([, ,title,detail])=>[title,detail]));
  const status = q => state.jobs[q.id];
  const current = q => q.steps[status(q)?.step || 0];
  const taskDay = q => current(q)?.[5] ? (status(q)?.day ?? day())+current(q)[5] : -1;
  const titleAt = id => liweiLabel(placeLabels[id] || landmark(id)?.name || "栗尾市");
  const questTitle = q => liweiText("side." + q.id);
  const stepTitle = (q, i) => liweiText("side." + q.id + "." + i);
  function recap(q, entries) {
    // Old saves may contain steps from a previous revision. Never assign
    // a different headline to an unmatched entry or rewrite recorded dialogue.
    if (!entries?.length || buddyI18n.locale !== "en") return entries;
    return entries.map(entry => {
      const index = q.steps.findIndex(step => step[1] === entry.title);
      return index < 0 ? entry : {...entry, title:stepTitle(q, index)};
    });
  }
  function offers() {
    if (!enabled() || state.since == null) return [];
    return all.filter(q=>day()>=state.since+q.day || status(q));
  }
  function activeAt(id) {
    return offers().filter(q => current(q)?.[0]===id && day()>=taskDay(q));
  }
  function safeToPlay() {
    if (sim.mode==="down") return liweiLabel("先长按叫醒小人");
    if (wiping || story.active || storySpeechOpen() || phoneHolds() || talking) return liweiLabel("等这段过完");
    return null;
  }
  function element(tag, className="", text="") {
    const el = document.createElement(tag);
    if (className) el.className=className;
    if (text) el.textContent=text;
    return el;
  }
  function button(text, action, {info,label,disabled=false}={}) {
    const b=element("button","rw-btn",text);
    b.type="button";
    b.disabled=disabled;
    if (info) b.append(element("small","",info));
    if (label) b.setAttribute("aria-label",label);
    b.onclick=action;
    return b;
  }
  const overlay=element("section","liwei-repair");
  overlay.hidden=true;
  overlay.setAttribute("aria-label","栗尾维修铺");
  overlay.setAttribute("role","dialog");
  overlay.setAttribute("aria-modal","true");
  const head=element("header","rw-head");
  const headText=element("h2","");
  const body=element("div","rw-body");
  const closeButton=button("×",closeRoom,{label:"关上维修台"});
  const icon=new Image();
  icon.className="rw-tool-icon";
  icon.alt="";
  icon.draggable=false;
  icon.src=QUEST_ICONS.repair;
  const spark=liweiRepairIcon("spark");
  spark.classList.add("rw-spark");
  head.append(icon,element("i","rw-indicator"),headText,spark,closeButton);
  overlay.append(head,body);
  view.parentElement.append(overlay);
  const benchArt=element("figure","rw-bench-art");
  benchArt.setAttribute("aria-hidden","true");
  const picture=new Image();
  picture.src=LIWEI_REPAIR_BENCH;
  picture.alt="";
  picture.draggable=false;
  benchArt.append(picture,element("b","rw-bench-light"));
  const workbench=element("div","rw-console");
  workbench.append(benchArt);
  function setBody(el) {
    const board=el.classList.contains("rw-board-game");
    const defense=el.classList.contains("rw-defense");
    if (board!==overlay.classList.contains("rw-board-active")||defense!==overlay.classList.contains("rw-defense-active")) {
      overlay.classList.toggle("rw-board-active",board);
      overlay.classList.toggle("rw-defense-active",defense);
      position();
    }
    if (!el.classList.contains("rw-game")) {body.replaceChildren(el);return;}
    if (workbench.firstElementChild===benchArt) workbench.prepend(el);
    else workbench.firstElementChild.replaceWith(el);
    workbench.classList.toggle("rw-console-defense",defense);
    if (workbench.parentElement!==body) body.replaceChildren(workbench);
  }
  let priorFocus=null;
  let counterLift=0;
  function position() {
    const rect=view.getBoundingClientRect();
    const host=view.parentElement.getBoundingClientRect();
    const counter=overlay.classList.contains("rw-counter");
    const defense=!counter&&overlay.classList.contains("rw-defense-active");
    const padding=Math.min(14,rect.width*.035);
    const width=counter ? Math.min(520,rect.width-padding*2) : Math.min(780,rect.width-padding*2);
    const tall=overlay.classList.contains("rw-board-active") && rect.width<400 && !counter;
    const maxHeight=tall ? rect.height+Math.max(0,Math.min(140,rect.top-12)) : rect.height-padding*2;
    const height=counter ? Math.min(208,rect.height*.58) : Math.min(550,maxHeight);
    const center=tall ? rect.height-height/2 : rect.height/2;
    const top=counter ? rect.height-padding : defense ? center : center-height/2;
    const left=rect.left+(rect.width-width)/2;
    const panelTop=rect.top+top-(counter?height:defense?height/2:0);
    const viewport=window.visualViewport;
    const zoom=viewport?.scale||1, viewLeft=viewport?.offsetLeft||0, viewTop=viewport?.offsetTop||0;
    const screenWidth=viewport?.width||document.documentElement.clientWidth;
    const screenHeight=viewport?.height||window.innerHeight;
    const floating=zoom<.98 || rect.width<(counter?245:400) || (!counter&&rect.height<300) ||
      left<viewLeft+6 || left+width>viewLeft+screenWidth-6 ||
      panelTop<viewTop+6 || panelTop+height>viewTop+screenHeight-6;
    overlay.classList.toggle("rw-viewport",floating);
    const fittedWidth=Math.min(counter?470:620,screenWidth*zoom-16);
    const fittedHeight=Math.min(counter?230:550,screenHeight*zoom-16);
    overlay.style.setProperty("--rw-viewport-scale",String(1/zoom));
    Object.assign(overlay.style,{
      left:(floating?viewLeft+screenWidth/2:left-host.left)+"px",
      top:(floating?viewTop+screenHeight/2:rect.top-host.top+top)+"px",
      width:(floating?fittedWidth:width)+"px",
      height:counter||defense?"auto":(floating?fittedHeight:height)+"px",
      maxHeight:(floating?fittedHeight:height)+"px",
    });
    // On a narrow screen, keep the customer and table above the order card.
    const lift=counter && !floating && rect.width<400 ? 65 : 0;
    if (lift!==counterLift) city.snapCamera(counterLift=lift);
  }
  function openRoom(title, counter = false) {
    cancelGame?.();
    cancelGame=null;
    if (overlay.hidden) priorFocus=document.activeElement;
    city.close();
    city.clearKeys();
    city.clearRoute();
    city.playerInput();
    closeRing();
    questBoard.close();
    headText.textContent=title;
    overlay.classList.toggle("rw-counter",counter);
    closeButton.setAttribute("aria-label",counter?"收摊":"关上维修台");
    closeButton.title=liweiLabel(counter?"收摊":"关闭");
    overlay.hidden=false;
    position();
    closeButton.focus({preventScroll:true});
    sound("open");
  }
  function closeRoom() {
    service=null;
    departing=null;
    hideRoom();
  }
  function hideRoom() {
    if (overlay.hidden) return;
    overlay.hidden=true;
    if (counterLift) city.snapCamera(counterLift=0);
    cancelGame?.();
    cancelGame=null;
    run=null;
    sound("switch",.25);
    if (priorFocus?.isConnected) priorFocus.focus({preventScroll:true});
    priorFocus=null;
  }
  function reposition() {if(!overlay.hidden)position();}
  addEventListener("resize",reposition);
  addEventListener("scroll",reposition,{passive:true});
  window.visualViewport?.addEventListener("resize",reposition);
  window.visualViewport?.addEventListener("scroll",reposition,{passive:true});
  overlay.addEventListener("keydown",e=>{
    if (e.key==="Escape") {e.stopImmediatePropagation(); e.preventDefault(); closeRoom();}
  });
  STORY_HOLDS.push(()=>talking||!overlay.hidden);
  const previousHolds=cardHolds;
  // A queued line waits for the current call or message. The game clock
  // must keep running for that conversation to finish.
  cardHolds=()=>previousHolds()||speech.open||!overlay.hidden;
  function customerPortrait(name) {
    const portrait=story.frameFor(name);
    if (portrait) return portrait;
    const person=localCustomers.find(resident=>resident.name===name);
    if (!person) return null;
    const look=doll.normalize(person), model={look,ramps:doll.rampsOf(look),cache:new Map()};
    return npcCanvas(model,{expr:"neutral",look:0,bob:0,sway:0},"stand",false);
  }
  const speech=createStorySpeech({
    view,
    speakerFor:name=>({name,id:"liwei-neighborhood:"+name,anonymous:true,portrait:()=>customerPortrait(name)}),
    onClose:()=>{closeTalk();if(service&&inTown())board();},
  });
  function closeTalk() {
    talking=false;
    talkingPlace=null;
    speech.hide();
    if (state.scene) {
      state.scene=null;
      persist();
    }
  }
  function tell(rows, done, scene = null) {
    if (safeToPlay()) return;
    questBoard.close();
    if (inTown()) city.close();
    talking=true;
    talkingPlace=sim.place;
    if (scene) state.scene=scene;
    let index=scene?.line ?? 0;
    function next() {
      if (index===rows.length) {
        talking=false;
        talkingPlace=null;
        speech.hide();
        if (scene) state.scene=null;
        done?.();
        return;
      }
      if (scene) scene.line=index;
      const [who,line]=rows[index++];
      speech.show(who==="我"?nameOf():who,line,{asNpc:who!=="我",variant:who===""?"event":null,last:index===rows.length,advance:next});
    }
    next();
    if (speech.waiting) showHint(liweiLabel("这段联系结束后会继续支线。"));
    if (scene) persist();
  }
  function completeStep(q, rows, step) {
    const job=state.jobs[q.id] ||= {step:0, day:day(),log:[]};
    if (job.step!==step) return;
    if (q===special) job.caseVersion=caseVersion;
    job.log.push({day:day(),title:q.steps[step][1],lines:rows.map(([who,text])=>[who==="我"?nameOf():who,text])});
    job.day=day();
    job.step++;
    if (!current(q)) {
      if (q===special) state.shopOpen=true;
      const journal="任务完成 · "+q.title;
      log(journal);
      if (q.coin) pay(q.title,q.coin);
      if (q.item) X.addItem(q.item);
      sound("success",.45);
      const item=X.ITEMS[q.item]?.name || products[q.item];
      const reward=q.coin?liweiText(q.coin===1?"oneReward":"reward",{amount:q.coin}):item?liweiText("received",{item:liweiLabel(item)}):"";
      showHint(liweiText("complete",{title:questTitle(q)}) + reward);
    }
    persist();
  }
  function doStep(q, resumeLine = 0) {
    const step=status(q)?.step||0;
    const s=current(q);
    if (!s || day()<taskDay(q) || safeToPlay()) return;
    if (q===special) {
      if (step===repairStep && status(q)?.briefed) return play(tutorial());
      const rows=s[2];
      return tell(rows,()=>{
        if (step===repairStep) {
          state.jobs.shop.briefed=true;
          persist();
          play(tutorial());
        } else completeStep(q,rows,step);
      });
    }
    const rows=Array.isArray(s[3])?s[3]:[[s[2],s[3]],["我",s[4]]];
    const line=Number.isInteger(resumeLine) && resumeLine>=0 && resumeLine<rows.length ? resumeLine : 0;
    tell(rows,()=>completeStep(q,rows,step),{id:q.id,step,line,place:sim.place});
  }
  function resumeTalk() {
    const scene=state.scene;
    if (!scene || talking || !booted || scene.place!==sim.place || safeToPlay()) return;
    const q=offers().find(q=>q.id===scene.id && q!==special);
    if (!q || !current(q) || (status(q)?.step||0)!==scene.step) {
      state.scene=null;
      return;
    }
    if (!seasonMapTest.active() || (inTown() && !city.state.loaded)) return;
    doStep(q,scene.line);
  }
  function tutorial() {
    return {id:"tutorial",type:"radio",title:"阿简的收音机",client:"阿简",detail:"开着光响沙沙声，试试能不能把它修好，重新收到广播。",seed:912,coin:0};
  }
  function nextOrder(practice) {
    const current=day();
    const counter=state.counter;
    if (!practice) {
      const eligible=order=>order&&!order.delivered&&!order.skipped&&canPay(order)&&
        (order.completed||liweiRepairMode(order.type)!==state.upgrades.rejected);
      const held=state.orders[counter.pending];
      if (eligible(held)) return held;
      // Repair orders accepted before the move are still collected at the new stall.
      const outstanding=Object.values(state.orders).find(eligible);
      if (outstanding) {
        counter.pending=outstanding.id;
        return outstanding;
      }
    }
    const seq=practice ? ++practiceIndex : ++counter.sequence;
    const rng=liweiRepairRandom(randomSeed((practice?"practice":"walk-in")+"-"+seq,current));
    const candidates=LIWEI_REPAIR_ORDERS.filter(row=>
      (story.progress.ending!=="B"||row[1]!=="工人代表") &&
      (practice||liweiRepairMode(row[0])!==state.upgrades.rejected));
    const lastType=practice ? service.lastType : counter.lastType;
    const pool=candidates.filter(row=>liweiRepairMode(row[0])!==liweiRepairMode(lastType));
    const firstPractice=practice && !service.lastType;
    const sampleMode=firstPractice?new URLSearchParams(location.search).get("repair-mode"):null;
    const sample=["gears","conversation","cannon"].includes(sampleMode)
      ? candidates.find(row=>row[0]===sampleMode)
      : null;
    const [type,speaker,title,detail]=firstPractice
      ? sample||["radio","许师傅","柜下的试机收音机","先摆好线圈再通电，听听还有没有杂音。"]
      : pool[rng(pool.length)];
    const neighbors=speaker==="街坊"?localCustomers.filter(person=>person.name!==(practice?service.lastClient:counter.lastClient)):[];
    const client=neighbors.length?neighbors[rng(neighbors.length)].name:speaker;
    const coin=practice ? 0 : businessToday()?1 : state.paidDay===current ? 0 : title==="广场的旧广播" ? 3 : current%4===0 ? 2 : 1;
    const order={id:(practice?"practice-":"walk-in-")+current+"-"+seq,day:current,type,client,title,detail,seed:rng(0x7fffffff),coin};
    if (!practice) {
      state.orders[order.id]=order;
      counter.pending=order.id;
      counter.lastType=type;
      counter.lastClient=client;
      persist();
    }
    return order;
  }
  function queueCustomer(receipt = "") {
    const s=service;
    s.receipt=receipt;
    const completed=!s.practice&&Object.values(state.orders).find(order=>order.completed&&!order.delivered&&!order.skipped&&canPay(order));
    if (!completed && playsToday()>=dailyLimit()) {
      s.order=null;
      s.closedDay=day();
      board();
      return;
    }
    const order=completed||nextOrder(s.practice);
    if (completed) state.counter.pending=order.id;
    s.closedDay=null;
    const now=performance.now();
    s.order=order;
    s.lastType=order.type;
    s.lastClient=order.client;
    s.walkAt=now+(departing?1550:220);
    s.arriveAt=s.walkAt+(reduceMotionUI?250:1650);
    board();
  }
  function openStall(practice = false) {
    const stop=safeToPlay();
    if (stop) {showHint(stop);return;}
    service={practice,order:null};
    queueCustomer();
  }
  function customerPosition(visit, now) {
    const plot=landmark(stallId);
    const y=plot.y+8, servingX=plot.x+20;
    const farX=servingX+62;
    const left=visit.leaveAt!=null;
    const start=left?visit.leaveAt:visit.walkAt;
    const duration=left?(reduceMotionUI?260:1350):visit.arriveAt-visit.walkAt;
    const fraction=Math.max(0,Math.min(1,(now-start)/duration));
    const x=left?servingX+62*fraction:farX-62*fraction;
    return {x:Math.round(x),y,direction:left?1:-1,moving:fraction<1,distance:fraction*62,alpha:Math.min(1,left?(1-fraction)*7:fraction*7)};
  }
  function releaseCustomer() {
    departing={...service,leaveAt:performance.now()};
    state.counter.pending=null;
  }
  function nextQuestion(order,difficulty) {
    const bank=LIWEI_QUESTION_BANK[difficulty-1];
    const saved=bank.find(question=>question.id===order.questionId);
    if (saved) return saved;
    const history=state.questions;
    const recent=new Set(history);
    const fresh=bank.filter(question=>!recent.has(question.id));
    const families=new Set(history.slice(-7).map(id=>LIWEI_QUESTION_BY_ID.get(id)?.family));
    const varied=fresh.filter(question=>!families.has(question.family));
    const pool=varied.length?varied:fresh;
    const draw=liweiRepairRandom(randomSeed(order.id,history.length) ^ order.seed);
    const question=pool.length?pool[draw(pool.length)]:bank.find(question=>question.id===history.find(id=>id.startsWith((difficulty-1)+"-")));
    order.questionId=question.id;
    state.questions=[...history.filter(id=>id!==question.id),question.id].slice(-600);
    persist();
    return question;
  }
  function play(order, practice = false) {
    if (order.delivered||order.skipped) return;
    if (order.completed) return deliver(order);
    const tutorialOrder=order.id==="tutorial";
    if (!tutorialOrder && playsToday()>=dailyLimit()) {if(service)queueCustomer();return;}
    if (!practice && !tutorialOrder) {
      if (order.difficulty==null) {
        const started=state.startDay===day()?state.started:0;
        const rating=liweiRepairDailyRating(randomSeed("rated-orders",day()),started);
        order.difficulty=started<state.upgrades.spark?1:rating||liweiRepairDifficulty(order);
        state.startDay=day();
        state.started=started+1;
      }
      state.orders[order.id]=order;
      persist();
    }
    openRoom(order.title);
    run=order.id;
    const difficulty=order.difficulty??liweiRepairDifficulty(order);
    cancelGame=runLiweiRepair({...order,difficulty,shopTool:state.owned.includes("coil")?"coil":null},{
      element,button,setBody,sound,alive:()=>run===order.id&&!overlay.hidden,reveal:true,
      nextQuestion:()=>nextQuestion(order,difficulty),
      answerQuestion:()=>{delete order.questionId;persist();},
      skip:()=>{
        if (!service) {closeRoom();return;}
        countSkip(practice);
        if (!practice) {
          order.skipped=true;
          releaseCustomer();
          persist();
        } else {
          departing={...service,leaveAt:performance.now()};
          persist();
        }
        queueCustomer();
      }
    },()=>{
      run=null;
      if (!tutorialOrder) countPlay();
      if (practice) {
        persist();
        setBody(result("修好了","",()=>{
          departing={...service,leaveAt:performance.now()};
          queueCustomer("刚刚交给"+order.client);
        },"交给客人"));
        return;
      }
      if (tutorialOrder) {
        completeStep(special,special.steps[repairStep][2],repairStep);
        setBody(result("收音机响了","",()=>{closeRoom();doStep(special);},"交还收音机"));
        return;
      }
      order.completed=true;
      const bonus=state.successDay!==day()?state.upgrades.brand:0;
      state.successDay=day();
      if (bonus) pay("品牌溢价",bonus);
      persist();
      setBody(result("修好了",bonus?"品牌溢价 +"+bonus+" 丢丢币":"",()=>deliver(order),"交货"));
    });
  }
  function result(title,text,action,label) {
    const node=element("div","rw-result");
    node.append(element("i","rw-result-glint"),element("h3","",title));
    if (text) node.append(element("p","rw-note",text));
    node.append(button(label,action));
    return node;
  }
  const customerLines = {
    radio:["哎，有声了。"],
    gears:["行了，这下咬得上了。"],
    conversation:["成，我去试试。"],
    cannon:["哟，还真给接上了。"],
    bike:["我推一圈啊。"],
    defense:["听，是这个点。"],
    mines:["行，那我拎回去插上试试。"],
    gomoku:["再下半盘？"],
    pipes:["干的。再开大点水。"],
    tape:["哎哟，真给接回来了。"],
  };
  const specialTapes = {
    "夜班开饭的录音":["老郑，你先别锁门！后头还有人。","嗯……我那晚听见这声，又多下了把面。"],
    "店门口的旧录音":["风挺大。门掩上吧，有人来再开。","是我那会儿的声音。来，再放一遍。"],
    "换班留声带":["你先出去，我把灯关了。明儿还是这点见。","就留这半段吧。"],
  };
  function deliver(order) {
    if (!order.completed || order.delivered) return;
    if (!canPay(order)) return showHint("今天已经结过一张付费单了，明天再交吧");
    hideRoom();
    const archive=specialTapes[order.title];
    const lines=LIWEI_REPAIR_COMMENTS[order.title]||customerLines[order.type==="clock"?"defense":order.type];
    const rows=archive
      ? [["录音",archive[0]],[order.client,archive[1]]]
      : lines.map((line,i)=>[i?"我":order.client,line]);
    tell(rows,()=>{
      if (order.delivered) return;
      order.delivered=true;
      const reward=rewardFor(order);
      if (reward) {state.paidDay=day();pay("修理 · "+order.title,reward);}
      if (!state.effects.includes(order.type)) state.effects.push(order.type);
      if (order.type==="radio" && order.title.includes("广播") && !state.effects.includes("broadcast")) state.effects.push("broadcast");
      log("修好了"+order.client+"的"+order.title+"。"+(reward?" 收到 "+reward+" 枚丢丢币。":""));
      persist();
      sound("success",.5);
      releaseCustomer();
      queueCustomer(reward?"收到 "+reward+" 丢丢币":"");
    });
  }
  function tab(text,fn) {return button(text,()=>{sound("select");fn();});}
  function makeList(heading,controls,items) {
    const wrap=element("div","rw-list");
    const top=element("nav","rw-actions");
    top.append(...controls);
    wrap.append(top,element("p","rw-note",heading),...items);
    return wrap;
  }
  function board() {
    if (!service) return openStall();
    openRoom(service.practice?"试摆维修摊":"栗尾维修摊",true);
    paintCounter();
  }
  function paintCounter() {
    if (!service) return;
    const {order,receipt,practice,arriveAt}=service;
    const arrived=!!order && performance.now()>=arriveAt;
    overlay.dataset.customer=!order?"closed":arrived?"ready":"waiting";
    const card=element("article","rw-customer");
    const name=element("div","rw-customer-name",!order?closedMessage:arrived?order.client:"等下一位客人");
    if (!order || !arrived) {
      card.classList.add("rw-ticket-empty");
      card.append(name);
    } else {
      const mode=liweiRepairMode(order.type);
      const reward=practice?0:rewardFor(order);
      const stamp=element("span","rw-customer-stamp",reward?reward+" 丢丢币":"人情单");
      name.append(stamp);
      const report=element("p","rw-fault",orderReports.get(order.title)||order.detail);
      const isPracticeDefense=practice&&mode==="defense";
      const action=button(order.completed?"交给客人":isPracticeDefense?"开始塔防":"接过来修",()=>play(order,practice));
      const ticket=element("div","rw-ticket-order");
      ticket.append(element("h3","",order.title),report);
      const controls=element("div","rw-ticket-action");
      controls.append(action);
      if (!isPracticeDefense) controls.append(element("small","rw-order-mode",LIWEI_REPAIR_TYPES[mode]));
      card.append(name,ticket,controls);
    }
    const footer=element("nav","rw-counter-tools");
    const tally=element("small","rw-counter-tally",playsToday()+" / "+dailyLimit()+" 局");
    if (receipt) footer.append(element("small","rw-counter-receipt",receipt));
    footer.append(tally);
    if (!practice) footer.append(tab("街坊合伙",partners),tab("店面升级",supplies));
    const wrap=element("div","rw-counter-content");
    wrap.append(card,footer);
    setBody(wrap);
  }
  const upgradeOptions = [
    {id:"sign",name:"装饰招牌",icon:"seal",flavor:"招牌亮堂，街口拐弯就能瞧见",price:n=>4+2*n,detail:n=>"每日容量增加 "+(2*n)+" 局"},
    {id:"decor",name:"装饰店面",icon:"spark",max:10,price:n=>5+3*n,
      flavor:"摊位收拾得体面，客人都多担待两分",detail:n=>"每天前 "+n+" 次跳单免扣局数"},
    {id:"brand",name:"品牌溢价",icon:"bolt",flavor:"手艺先放一边，名头得先叫响",max:20,price:n=>Math.ceil(4*1.13**n),
      detail:n=>"每天首次修好奖励 +"+n+" 丢丢币"},
    {id:"spark",name:"灵光一现",icon:"chill",flavor:"逗煲逗煲，这个怎么修啊？",max:3,price:n=>[5,9,15][n],
      detail:n=>"每天前 "+n+" 单固定一星"},
    {id:"reject",name:"本店拒收",icon:"guard",flavor:"真不好意思，这活儿摊上接不了",max:1,price:n=>n?3:7},
    {id:"business",name:"公事公办",icon:"flag",flavor:"谈钱伤感情，谈感情伤钱！",price:()=>Math.ceil(dailyLimit()*.6),
      detail:()=>"今天只接付费单"},
  ];
  function supplies() {
    openRoom("店面升级");
    const cards=upgradeOptions.map(option=>{
      const n=state.upgrades[option.id];
      const isFilter=option.id==="reject", daily=option.id==="business";
      const maxed=!isFilter && option.max!=null && n>=option.max;
      const active=daily&&businessToday();
      const price=option.price(n);
      const card=element("article","rw-upgrade");
      const header=element("h3","",option.name);
      header.prepend(liweiRepairIcon(option.icon));
      const detail=isFilter ? (state.upgrades.rejected?"已拒收 "+LIWEI_REPAIR_TYPES[state.upgrades.rejected]:"可指定一种玩法不再接收")
        : option.detail(maxed?n:n+1);
      const progress=daily?(active?"今日生效":"每日可买一次"):isFilter?(n?"已开通":"未开通"):
        "等级 "+n+(option.max?" / "+option.max:"");
      const label=maxed?"已满级":active?"今日已购买":isFilter?"设置 · "+price+" 币":(daily?"购买":"升级")+" · "+price+" 币";
      const purchase=button(label,()=>isFilter?chooseRejection(option):confirmUpgrade(option),{
        disabled:maxed||active||X.F.coins<price,
      });
      const descriptions=element("div","rw-upgrade-description");
      descriptions.append(element("p","rw-upgrade-flavor",option.flavor),element("p","",detail));
      card.append(header,element("small","rw-upgrade-level",progress),descriptions,purchase);
      return card;
    });
    const wrap=element("div","rw-upgrade-grid");
    wrap.append(...cards);
    setBody(makeList("余额 "+X.F.coins+" 丢丢币",[tab("回摊位",board)], [wrap]));
  }
  function chooseRejection(option) {
    const choices=Object.entries(LIWEI_REPAIR_TYPES).map(([mode,name])=>
      button(name,()=>confirmUpgrade(option,mode),{disabled:mode===state.upgrades.rejected}));
    if (state.upgrades.rejected) choices.push(button("恢复接收所有类型",()=>confirmUpgrade(option,null)));
    setBody(makeList("拒收一种玩法",[tab("返回",supplies)],choices));
  }
  function confirmUpgrade(option, rejected) {
    const id=option.id, level=state.upgrades[id], price=option.price(level), today=day();
    const copy=id==="reject"?(rejected?"拒收 "+LIWEI_REPAIR_TYPES[rejected]:"恢复接收所有类型"):option.detail(level+1);
    const wrap=element("div","rw-result rw-upgrade-confirm");
    const actions=element("div","rw-actions");
    const cancel=button("取消",supplies);
    const confirm=button("确认支付 "+price+" 丢丢币",()=>{
      if (overlay.hidden || !wrap.isConnected || state.upgrades[id]!==level ||
          day()!==today || X.F.coins<price || id==="business"&&businessToday() ||
          id==="reject"&&rejected===state.upgrades.rejected ||
          id!=="reject"&&id!=="business"&&option.max!=null&&level>=option.max) return;
      confirm.disabled=true;
      if (id==="business") state.upgrades.businessDay=today;
      else if (id==="reject") {
        state.upgrades.reject=1;
        state.upgrades.rejected=rejected;
      } else state.upgrades[id]++;
      pay("店面升级 · "+option.name,-price);
      persist();
      sound("success");
      if (id==="reject" && service?.order && !service.order.completed && liweiRepairMode(service.order.type)===rejected)
        queueCustomer();
      else supplies();
    });
    actions.append(cancel,confirm);
    wrap.append(liweiRepairIcon(option.icon),element("h3","",option.name),element("p","rw-note",copy),
      element("p","rw-note","支付后余额 "+X.coins(X.F.coins-price)+" 丢丢币"),actions);
    setBody(wrap);
    cancel.focus({preventScroll:true});
  }
  function partners() {
    openRoom("街坊合伙");
    const cur=day();
    if (state.investment) {
      const stake=state.investment;
      const offer=LIWEI_PARTNERS.find(item=>item.id===stake.id);
      const due=cur>=stake.due;
      setBody(makeList(offer.host+"正在做「"+offer.name+"」",[tab("回摊位",board)],[
        element("p","rw-note",due?"那边捎话来了，去听听结果吧。":"还要等 "+(stake.due-cur)+" 天。"),
        button("听听做得怎样",()=>settle(stake,offer),{disabled:!due}),
      ]));
      return;
    }
    const start=Math.floor(cur/3)%LIWEI_PARTNERS.length;
    const options=[LIWEI_PARTNERS[start],LIWEI_PARTNERS[(start+2)%LIWEI_PARTNERS.length]];
    setBody(makeList("余额 "+X.F.coins+" 丢丢币 · 同时挑一个项目",[tab("回摊位",board)],options.map(offer=>{
      const card=element("article","rw-order");
      const copy=element("div","");
      copy.append(element("h3","",offer.host+" · "+offer.name),element("p","",offer.brief),element("p","rw-quote",offer.hope+" "+offer.risk));
      card.append(copy,button("考虑出 "+offer.cost+" 币",()=>consider(offer),{disabled:X.F.coins<offer.cost||cur<=state.investDay}));
      return card;
    })));
  }
  function consider(offer) {
    const options=element("div","rw-actions");
    const wrap=result("给「"+offer.name+"」投 "+offer.cost+" 币？","要等 "+offer.days+" 天。"+offer.risk,()=>{
      if (state.investment||day()<=state.investDay||X.F.coins<offer.cost) return;
      const started=day();
      const roll=liweiRepairRandom(randomSeed(offer.id,started))(100);
      state.investment={id:offer.id,due:started+offer.days,roll};
      state.investDay=started;
      pay("合伙投入 · "+offer.name,-offer.cost);
      log("答应和"+offer.host+"试做「"+offer.name+"」。");
      persist();
      partners();
    },"确定投入");
    options.append(button("我再看看",partners));
    wrap.append(options);
    setBody(wrap);
  }
  function settle(stake,offer) {
    if (state.investment!==stake || day()<stake.due) return;
    hideRoom();
    const win=stake.roll<45, even=stake.roll>=45&&stake.roll<70;
    const first=!state.partners.some(item=>item.id===offer.id&&item.win);
    const returned=win?offer.cost+(first?1:0):even?offer.cost:Math.max(1,offer.cost-2);
    tell([[offer.host,win?offer.win:even?"忙活一圈，本钱刚好回来了。下回我先少做几份，试探试探哪样走得快。":offer.lose],["我",win?"那下回开门，记得叫我。":"行，你慢慢来。"]],()=>{
      if(state.investment!==stake) return;
      state.investment=null;
      state.partners.push({id:offer.id,win,day:day()});
      pay("合伙回款 · "+offer.name,returned);
      if(win&&offer.item)X.addItem(offer.item);
      log(offer.host+"做完了「"+offer.name+"」这一轮。收回 "+returned+" 枚丢丢币。");
      persist();
      openRoom("街坊合伙");
      setBody(result(win?"开张顺利":even?"这次打平":"这一回没回本","收回 "+returned+" 枚丢丢币。",partners,"回合伙板"));
    });
  }
  function site(id) {
    if (!enabled()) return false;
    if (id===stallId && state.shopOpen) {
      taskWalk=null;
      openStall();
      return true;
    }
    const tasks=activeAt(id);
    if (!tasks.length) return false;
    // The office already hosts both its lodging action and available task choices.
    if(id==="detective_home"&&taskWalk?.id!==id)return false;
    if(taskWalk?.id===id&&tasks.includes(taskWalk.quest)){
      const quest=taskWalk.quest;
      taskWalk=null;
      doStep(quest);
    } else if(tasks.length===1 && (id===stallId || travelers[id])) {
      doStep(tasks[0]);
    } else {
      const activities={
        canteen:"吃点东西吧",market:"挑点吃的",syrup:"尝点枫糖",swing:"荡秋千",plaza:"坐一会儿",
        lookout:"看看远处",notice:"看公告",hotel:"看看客房",clinic:"找苏医生聊聊",pier:"看看旧码头",
        nursery:"看看苗圃",koi:"喂锦鲤",bath:"回住处洗澡",townhall:"看看市政厅的告示",
        reeds:"在芦苇荡走走",
      };
      const normal=activities[id];
      city.panel(titleAt(id),"",[
        ...tasks.map(q=>[questTitle(q),()=>doStep(q),"quest"]),
        ...(normal?[[normal,()=>{ignoreSite=true;try{city.interact(id);}finally{ignoreSite=false;}},"activity"]]:[]),
        ["先离开",null,"leave"],
      ],{taskChoice:true});
    }
    return true;
  }
  let ignoreSite=false;
  function go(q) {
    const wait=safeToPlay();
    if (wait) return wait;
    const step=current(q);
    if (!step) return liweiLabel("这件事已经做完");
    if(day()<taskDay(q)) return liweiLabel("明天再去吧");
    const id=step[0], dest=travelers[id] || "autumn_test";
    questBoard.close();
    if(sim.place!==dest){
      if(sim.place==="airport_test") {
        if(dest==="summer_test" && ![1,2].includes(seasonOf(sim.t).i)) return liweiLabel("草帽湾航班在夏、秋两季开放");
        throughDoor(dest);
        return {say:liweiText("fly",{place:titleAt(id)})};
      }
      if(seasonMapTest.active()) return liweiLabel("请先从本地机场或返程入口回家");
      throughDoor("airport_test");
      return {say:liweiLabel("先去机场")};
    }
    taskWalk={quest:q,id};
    if(dest!=="autumn_test") {
      if(atHandoff(id)){taskWalk=null;doStep(q);return {say:liweiText("found",{name:liweiLabel(step[2])})};}
      if(goElsewhere(id))return {say:liweiText("meet",{name:liweiLabel(step[2])})};
      taskWalk=null;
      return liweiLabel("等转场和眼前的动作结束");
    }
    window.autumnHome?.cancelActivity();
    city.playerInput();
    city.state.mapOpen=false;
    if (city.state.inside) {
      taskWalk.leaving=true;
      city.leave();
      return {say:liweiLabel("先出门")};
    }
    if(!city.visit(id)){taskWalk=null;return liweiLabel("这会儿过不去");}
    return {say:liweiText("visit",{place:titleAt(id)})};
  }
  function goElsewhere(id) {
    seasonMapTest.state.autoAt=sim.t+90;
    if(id==="farm_yard") {
      const farm=seasonMapTest.state.spring, s=farm.state;
      if(s.edge||s.door)return true;
      if(s.inside){farm.leave();return true;}
      const direction=Math.sign(farm.sceneIndex("home")-s.scene);
      if (direction) {
        if (!farm.directionLabel(direction)) return false;
        farm.travel(direction);
        return true;
      }
      const x=93;
      farm.target(x);
      return true;
    }
    const bay=seasonMapTest.state.summer, s=bay.state;
    if(s.door) return true;
    if(s.inside){bay.leave();return true;}
    if(!s.market) {
      if(s.y>132){bay.goTo(1050,"dive",128);return true;}
      return bay.goTo(50,"walk",0,()=>bay.beginDoor("market"));
    }
    return bay.goTo(548,"walk",0);
  }
  function atHandoff(id) {
    const c=id==="farm_yard"?seasonMapTest.state.spring:seasonMapTest.state.summer, s=c.state;
    if(s.inside||s.door||s.edge)return false;
    return id==="farm_yard"?c.current().id==="home"&&Math.abs(s.x-93)<6 : s.market&&Math.abs(s.x-548)<9;
  }
  function trackTravel() {
    if (!taskWalk || wiping || talking || !speed) return;
    const {id,quest}=taskWalk;
    const step=current(quest);
    if(step?.[0]!==id || (travelers[id]||"autumn_test")!==sim.place) {taskWalk=null;return;}
    if (inTown()) {
      if(city.state.door||city.state.inside||city.state.target) return;
      if (taskWalk.leaving) {
        taskWalk.leaving=false;
        if(!city.visit(id))taskWalk=null;
      } else taskWalk=null;
      return;
    }
    const c=id==="farm_yard"?seasonMapTest.state.spring:seasonMapTest.state.summer;
    if(c.state.door||c.state.target||c.state.edge) return;
    if(atHandoff(id)) {
      if (safeToPlay()) return;
      taskWalk=null;
      doStep(quest);
    } else if (!goElsewhere(id)) {
      taskWalk=null;
      showHint(liweiLabel("这会儿过不去，请稍后重试。"));
    }
  }
  setInterval(()=>{
    if(!enabled())return;
    if(state.since==null){state.since=day();persist();}
    if (talking && talkingPlace!==sim.place) closeTalk();
    resumeTalk();
    trackTravel();
    if (departing && customerPosition(departing,performance.now()).alpha<=0) departing=null;
    if (service?.closedDay!=null && service.closedDay!==day() && !overlay.hidden &&
        overlay.classList.contains("rw-counter")) queueCustomer();
    if (service && !overlay.hidden && overlay.classList.contains("rw-counter") &&
        overlay.dataset.customer==="waiting" && performance.now()>=service.arriveAt) {
      sound("select");
      paintCounter();
    }
    const near=nearBroadcast();
    if(near&&!broadcastNear&&!cardHolds())sound("broadcast",.32);
    broadcastNear=near;
    if(!overlay.hidden){
      if(!inTown())closeRoom();
      else position();
    }
  },220);
  function nearBroadcast() {
    if (!inTown() || city.state.inside || !state.effects.includes("broadcast") || hour()<17 || hour()>=20) return false;
    const canteen=landmark("canteen");
    return Math.hypot(city.state.x-canteen.x,city.state.y-canteen.y)<75;
  }
  function drawAway(c) {
    const id=sim.place==="summer_test"&&c.state.market?"bay_market":
      sim.place==="spring_test"&&c.current().id==="home"?"farm_yard":null;
    if(!id||c.state.inside)return;
    const q=activeAt(id)[0];
    if(!q)return;
    const ctx=c.renderCanvas.getContext("2d"), s=c.state;
    ctx.save();
    const res=c.renderCanvas.width/342;
    ctx.setTransform(res,0,0,res,0,0);
    drawQuestMarker(ctx,id==="bay_market"?548-Math.round(s.camX):93-s.camera,73,"?",()=>go(q));
    ctx.restore();
  }
  function drawOutdoor(ctx) {
    if(!enabled() || !inTown() || city.state.inside || city.state.mapOpen) return;
    const store=landmark(stallId), notice=landmark("notice");
    if((state.shopOpen||service)&&store){
      const x=store.x-16,y=store.y-38;
      ctx.fillStyle="#342331";ctx.fillRect(x,y,32,10);
      ctx.fillStyle=(state.upgrades.sign||state.owned.includes("display"))?"#f7b85e":"#a76542";ctx.fillRect(x+1,y+1,30,8);
      ctx.font="7px sans-serif";ctx.textAlign="center";ctx.fillStyle="#fff1c5";ctx.fillText(liweiLabel(service?.order?"营业中":"维修摊"),x+16,y+7,29);
      if (state.upgrades.decor) {
        ctx.fillStyle="#362b35";ctx.fillRect(x-7,y+4,5,8);ctx.fillRect(x+34,y+4,5,8);
        ctx.fillStyle="#c77769";ctx.fillRect(x-6,y+5,3,5);ctx.fillRect(x+35,y+5,3,5);
        ctx.fillStyle="#ffe0a3";ctx.fillRect(x-6,y+5,2,2);ctx.fillRect(x+35,y+5,2,2);
      }
    }
    for(const id of new Set(offers().map(q=>current(q)?.[0]).filter(id=>id&&!travelers[id]))){
      const loc=landmark(id);
      if(!loc||!activeAt(id).length)continue;
      drawQuestMarker(ctx,loc.x,loc.y-22,activeAt(id).some(q=>status(q)?.step)?"?":"!",()=>{
        const list=activeAt(id);
        if(list.length===1)go(list[0]);
        else city.visit(id);
      });
    }
    const canteen=landmark("canteen");
    if(canteen&&state.effects.includes("broadcast")&&hour()>=17&&hour()<20){
      const x=canteen.x+21,y=canteen.y-24;
      const beat=reduceMotionUI?0:Math.floor(realClock*5)%4;
      ctx.fillStyle="#493544";ctx.fillRect(x,y,8,9);
      ctx.fillStyle="#ffd67d";ctx.fillRect(x+1,y+1,6,3);
      ctx.fillRect(x+10+beat,y-2-beat,2,4);
      ctx.fillRect(x+8+beat,y+1-beat,3,2);
    }
    if (notice&&state.partners.some(p=>p.win)) {
      ctx.fillStyle="#bd8052";ctx.fillRect(notice.x+10,notice.y-20,9,10);
      ctx.fillStyle="#eed68a";ctx.fillRect(notice.x+11,notice.y-19,7,7);
    }
  }
  questBoard.add(()=>offers().map(q=>{
    const job=status(q), done=!current(q), loc=current(q)?.[0];
    return {id:"liwei-neighborhood-"+q.id,group:q===special?"liwei-special":"side",title:questTitle(q),kind:q.kind,theme:q===special?"liwei-repair":null,
      isNew:!job,offer:q!==special&&!job,done,place:loc?titleAt(loc):liweiLabel("栗尾市"),
      end:q.coin?liweiText(q.coin===1?"coin":"coins",{amount:q.coin}):liweiLabel(q===special?"拿到了维修铺的钥匙":q.item?"获得街坊送的小礼物":"完成了"),
      step:done?undefined:stepTitle(q,job?.step||0),get log(){return recap(q,job?.log);},go:()=>go(q)};
  }));
  const previousSnapshot=snapshot;
  snapshot=function(){const save=previousSnapshot();save.liweiNeighborhood=JSON.parse(JSON.stringify(state));return save;};
  const previousRestore=restore;
  const formerResidentName="田招娣", residentName="田嘉宁";
  restore=function(save){
    closeRoom();
    speech.hide();
    taskWalk=null;
    talking=false;
    talkingPlace=null;
    broadcastNear=false;
    const diary=save?.diary?.map(entry=>{
      const text=entry[2];
      if (typeof text!=="string") return entry;
      const talked=save.look?.name!==formerResidentName && text.startsWith(formerResidentName+"：");
      const repaired=text.startsWith("修好了"+formerResidentName+"的");
      if (!talked&&!repaired) return entry;
      const copy=entry.slice();
      copy[2]=text.replace(formerResidentName,residentName);
      return copy;
    });
    const out=previousRestore(diary?{...save,diary}:save);
    state=Object.assign(blank(),save?.liweiNeighborhood);
    state.upgrades={...newUpgrades(),...state.upgrades};
    if (state.counter?.lastClient===formerResidentName)
      state.counter={...state.counter,lastClient:residentName};
    for(const [id,order] of Object.entries(state.orders)){
      const client=order.client===formerResidentName?residentName:order.client;
      const title=order.type==="radio"&&order.title==="灶边那台旧收音机"?"旧收音机":order.title;
      if(client!==order.client||title!==order.title){
        state.orders={...state.orders,[id]:{...order,client,title}};
      }
    }
    if (!state.shopOpen && state.jobs.shop && state.jobs.shop.caseVersion!==caseVersion) {
      const {shop, ...otherJobs}=state.jobs;
      state.jobs=otherJobs;
    }
    return out;
  };
  const control=element("button","liwei-repair-entry",liweiLabel("栗尾维修铺"));
  window.addEventListener("buddy:language",()=>{control.textContent=liweiLabel("栗尾维修铺");});
  control.type="button";
  control.hidden=true;
  control.onclick=()=>{const wait=safeToPlay();if(wait)return showHint(wait);go(shopAccess);};
  const shopAccess={id:"shopAccess",steps:[[stallId,"去工人街西侧摆摊"]]};
  seasonMapTest.root.querySelector("header").append(control);
  setInterval(()=>{control.hidden=!(inTown()&&state.shopOpen);},350);
  const testUrl=new URL(location.href);
  const repairTest=testUrl.searchParams.get("repair-test")==="1";
  if (typeof LIWEI_RELEASE !== "undefined") {
    control.remove();
  } else if (repairTest) {
    const controls=element("span","");
    controls.id="liweiRepairTest";
    const stepLabel=element("span","");
    const skip=button("完成当前阶段",()=>startTest(()=>{
      const index=status(special)?.step||0;
      const part=current(special);
      if (!part) return;
      completeStep(special,part[2],index);
      updateTest();
      if (state.shopOpen) {placeAt(stallId);showHint("走完了。点小屋门口就能摆摊。");}
      else {
        placeAt(current(special)[0]);
        showHint("已完成第 "+(index+1)+" 段 · "+current(special)[1]);
      }
    }));
    const direct=button("直接测试维修台",()=>startTest(()=>{placeAt(stallId);openStall(true);}));
    controls.append(stepLabel,skip,direct);
    if(testUrl.searchParams.get("side-test")==="1"){
      controls.append(button("测试新支线",()=>startTest(()=>{
        state.since=Math.min(state.since,day()-Math.max(...LIWEI_SIDE_STORIES.map(quest=>quest.day)));
        persist();
        questBoard.open();
      })));
    }
    seasonMapTest.root.querySelector("header").append(controls);
    function placeAt(id) {
      const spot=landmark(id);
      city.clearRoute();
      Object.assign(city.state,{inside:false,door:null,mapOpen:false,x:spot.x,y:spot.y});
      city.syncHeight();
      city.snapCamera();
      seasonMapTest.sync();
    }
    function updateTest() {
      const part=current(special);
      stepLabel.textContent=part?"独立测试档 · 第 "+((status(special)?.step||0)+1)+" / "+special.steps.length+" 阶段":"独立测试档 · 修理铺已开张";
      skip.disabled=!part;
    }
    function startTest(action) {
      if (!booted || !city.state.loaded) {showHint("栗尾市正在载入");return;}
      if (wiping || story.active || phoneHolds()) {showHint("等这段转场或对白结束");return;}
      prefs.guided=true;
      closeGuide();
      closeRoom();
      if (talking) {talking=false;speech.hide();}
      if (!inTown()) {
        sim.place="autumn_test";
        sim.dest=null;
        sim.mode="idle";
        sim.act=null;
        arriveAt("autumn_test");
      }
      if (!enabled()) {
        Object.assign(story.progress,{
          done:Object.keys(LIWEI_SCRIPT).filter(id=>!id.startsWith("R")&&!["S12A","A1","A2"].includes(id)),
          ending:"B",enrolled:true,visitTimePassed:true,
        });
        Object.assign(story.progress.choices,{S02:0,S11:1});
        city.state.stage=4;
        city.state.quest=6;
      }
      state.since ??= day();
      placeAt(current(special)?.[0]||stallId);
      action();
      updateTest();
    }
    setInterval(updateTest,500);
    updateTest();
  } else {
    testUrl.searchParams.set("repair-test","1");
    const testLink=element("a","","维修测试（独立存档）");
    testLink.href=testUrl.href;
    seasonMapTest.root.querySelector("header").append(testLink);
  }

  window.liweiNeighborhood={
    // The front table and guests share the street's depth sort, including
    // the same building masks and road coordinates as other residents.
    visitors(){
      if (!service) return [];
      const now=performance.now();
      return [departing,service].filter(v=>v?.order).map(v=>({
        ...customerPosition(v,now),name:v.order.client,seed:v.order.seed,
      })).filter(v=>v.alpha>0);
    },
    stallScenery(){
      if (!service?.order || !stallArt.complete || !stallArt.naturalWidth) return null;
      const plot=landmark(stallId), y=plot.y+4;
      return {img:stallArt,x:plot.x-26,y:y-stallArt.height+3,depth:y};
    },
    site:id=>!ignoreSite&&site(id),
    choices:id=>ignoreSite?[]:activeAt(id).map(q=>[questTitle(q),()=>doStep(q)]),
    drawOutdoor,drawAway,
    music:()=>!overlay.hidden?"BGM/liwei/repair-after-hours.mp3":null,
  };
})();
