// A scene is authored once. Each pair keeps its own history of conversations,
// co-play and friction. Save stable keys, not localized sentences or DOM nodes.
const FAMILY_THREADS = [
  // situation, who can trigger it, observation, opening, response, reply, result
  ['sink','quiet','siblings',
    ['{A}和{B}好几顿饭都没搭上话。今天{B}一个人躲到了{spot}。','{A} and {B} have barely talked in days. {B} slipped away to {spot}.'],
    ['{A}，你是不是嫌我烦了？','{A}, am I getting on your nerves?'],
    ['怎么会。往那边挪挪，给我留个地儿','No way. Scoot over a little?'],
    ['……那你坐这边。这边干的','…Sit on this side. It’s dry.'],
    ['{A}挨着{B}坐下了。过了一会儿，{B}才肯说这几天有多想一起玩。','{A} sat down beside {B}. After a while, {B} admitted how much they’d missed hanging out.']],
  ['savepoint','quiet','siblings',
    ['{B}一个人玩了好几天，今天又翻出了第二个手柄。','After days of playing solo, {B} dug out the other controller.'],
    ['{A}，你还跟我玩吗？存档我没删','{A}, you still wanna play? I kept our save.'],
    ['给我个手柄。说好这次轮到我开车了','Pass me a controller. My turn to drive.'],
    ['行。别再往水里开了啊','Fine. Stay out of the lake this time.'],
    ['{A}刚一坐下，{B}立刻把手柄塞了过去。','The second {A} sat down, {B} handed over the extra controller.']],
  ['folded','quiet','parent',
    ['{B}有一阵没跟{A}好好聊过了。一张画拿出来几回，又折起来了。','It’s been a while since {B} got to talk to {A}. That drawing keeps coming out and getting folded back up.'],
    ['{A}，你现在有空看吗？就一眼','{A}, can I show you something real quick?'],
    ['有啊。先跟我讲讲，画里这个是谁？','Yeah. Tell me who this is.'],
    ['你啊！我还给你画了两条很长的腿','You! I even gave you super long legs.'],
    ['{A}认出了画里的自己。{B}很满意，又给两个人添了一只小狗。','{A} finally recognized the portrait. A very pleased {B} drew in a dog, too.']],
  ['secret','quiet','parent',
    ['好几天没和{A}单独说话，{B}今天一直在附近转悠。','{B} hasn’t had a minute alone with {A} in days and keeps hovering nearby.'],
    ['我跟你说件事，你先别笑','Can I tell you something? You can’t laugh.'],
    ['我保证。你说','Pinky swear. Go ahead.'],
    ['我想学吹口哨。但我只能吹出风','I wanna whistle. All I get is air.'],
    ['{A}和{B}试了半天。终于有一声像口哨了！','{A} and {B} kept trying. One of those actually sounded like a whistle!']],
  ['headphones','quiet','partners',
    ['这几天没怎么说话。{B}摘下一边耳机，往{A}那儿看了好几回。','It’s been a quiet few days. {B} took out one earbud and kept glancing over at {A}.'],
    ['{A}，我有首歌想给你听好几天了','{A}, I’ve been meaning to play you this song.'],
    ['分我一只，从头放','Gimme an earbud. Start it over.'],
    ['你等一下，前面这段我会唱','Hang on, I know this part.'],
    ['{A}和{B}挤在一起听完了整首歌。最后一段又听了两遍。','{A} and {B} listened shoulder to shoulder. They played the last verse twice more.']],
  ['seat','quiet','partners',
    ['{B}又习惯性地留了个空位。这几天{A}都没来坐。','{B} saved a seat out of habit. {A} hasn’t sat there in days.'],
    ['咱俩上回坐一块儿瞎聊是什么时候来着？','When was the last time we just sat and talked?'],
    ['记不清了。今天先从你那件倒霉事讲起？','I forget. So what happened with that awful day you had?'],
    ['哦那个啊，现在想想还挺好笑的','Oh, that. It’s actually pretty funny now.'],
    ['{A}和{B}从一件倒霉事聊起，后来谁也没想起要看时间。','{A} and {B} lost track of time swapping bad-day stories.']],
  ['photo','quiet','friends',
    ['很久没跟{A}闲聊了。{B}翻到一张旧合照，放大了又缩小。','It’s been a while since {B} caught up with {A}. An old photo brought it all back.'],
    ['{A}，你还记得这张吗？','{A}, remember this one?'],
    ['这不是咱俩唯一一张都睁着眼的照片吗','Isn’t that the one photo where we’re both awake?'],
    ['你再看仔细点，我是画上去的','Look closer. I drew my eyes on.'],
    ['{A}和{B}翻了半天照片，笑得手都拿不稳了。','{A} and {B} were laughing so hard they could barely hold the phone.']],
  ['quietHouse','quiet','roommates',
    ['好几天没聊过天。{B}端着杯子在等{A}。','{B} waited for {A}, mug in hand. It’s been days since they talked.'],
    ['{A}，最近是不是我吵到你了？','{A}, have I been keeping you up?'],
    ['没啊。我就是有点忙。你最近怎么样？','Nah, just busy. How’ve you been?'],
    ['那就好。我开门都快练成静音了','Oh good. I’ve been opening doors in slow motion.'],
    ['{A}和{B}聊了一阵。这几天安静得反常，原来两个人都怕打扰对方。','Turns out {A} and {B} were both trying to stay out of each other’s way.']],
  ['fuss','fight','siblings',
    ['拌完嘴，{B}好一会儿都没看{A}。','After the argument, {B} wouldn’t even look at {A}.'],
    ['你又要说我小，没你懂得多？','You gonna tell me I’m too little again?'],
    ['不说了。刚才我都没听完，对不起','No. I didn’t let you finish. I’m sorry.'],
    ['那你先听。真的先别插嘴','Okay. Let me get it all out first.'],
    ['{A}忍住没插嘴。{B}说完最后一句，把旁边的位置让了出来。','{A} let {B} finish. Then {B} made room on the seat.']],
  ['redo','fight','parent',
    ['刚才那场争执过后，{B}一句话也没再说。','{B} hasn’t said a word since that argument.'],
    ['我还没讲完你就说不行','You said no before I even finished.'],
    ['是我太急了。再跟我说一遍，好不好？','I jumped the gun. Can we try that again?'],
    ['那你听完再决定','Okay. Decide after you hear the whole thing.'],
    ['这回{A}认真听完了。{B}也没再赌气。','This time {A} heard {B} out, and the sulking stopped.']],
  ['pillow','fight','partners',
    ['拌嘴之后，{B}一直在捏抱枕的角。','{B} kept twisting the corner of a pillow after that spat.'],
    ['你刚才那句我还在想','I’m still thinking about what you said.'],
    ['我话说重了。你愿意再跟我说说吗？','That came out mean. Can we talk about it?'],
    ['嗯。抱一下再说吧','Yeah. Hug first?'],
    ['{B}放开了抱枕，抱住了{A}。','{B} let go of the pillow and hugged {A} instead.']],
  ['pause','fight','any',
    ['{A}和{B}先前吵了几句。{B}看起来还没消气。','{A} and {B} had a spat. {B} still looks a little upset.'],
    ['刚才你是认真的？','Did you mean that earlier?'],
    ['我在说气话。对不起','I was mad. I’m sorry.'],
    ['……好吧，下次别这么说了','…Okay. Please don’t say that again.'],
    ['{A}把刚才那句气话收了回去。{B}终于肯接话了。','{A} took it back. {B} finally started talking again.']],
  ['margin','read','any',
    ['上次一起看的书里夹了张小纸条。{B}想给{A}看看。','{B} found a note in the book they read together and wanted to show {A}.'],
    ['{A}，这儿怎么写了个“别信他”？','{A}, why does this say “don’t trust him”?'],
    ['我写的。你猜对了吗？','I wrote that. Did you guess right?'],
    ['被你带偏了！我本来猜对了的','I did till you talked me out of it!'],
    ['{A}和{B}翻回第一页，重新找起了线索。','{A} and {B} went back to page one to look for clues.']],
  ['ending','tv','any',
    ['电视早就看完了。{B}还惦记着那个结尾。','The show’s over, but {B} is still thinking about that ending.'],
    ['{A}，最后那个人是不是回来了？','{A}, did they come back at the end?'],
    ['我也没看清。你觉得呢？','I missed it too. What do you think?'],
    ['回来了吧。不然谁开的灯？','I think so. Who else turned the light on?'],
    ['{A}和{B}各说了一个结局，两个都说得通。','{A} and {B} came up with two endings. Both made sense.']],
  ['rematch','computer','any',
    ['上回一起玩过游戏，{B}悄悄练了一招。','After their last game, {B} practiced a new move.'],
    ['{A}，你再跟我比一次','{A}, rematch?'],
    ['行啊，看看你练得怎么样','You’re on. Show me what you’ve got.'],
    ['你别看我手！看屏幕','Quit watching my hands! Look at the screen.'],
    ['这回轮到{A}找{B}讨教了。','This time {A} had to ask {B} for pointers.']],
  ['beat','dance','any',
    ['上回一起跳过舞，{B}又琢磨出了一个新动作。','Since their last dance, {B} has come up with a new move.'],
    ['{A}，你看这个能接上回那段吗？','{A}, would this work after that last step?'],
    ['试试。三、二、一！','Let’s try it. Three, two, one!'],
    ['等会儿等会儿，咱俩是不是同手同脚了','Wait, why are we both marching like that?'],
    ['{A}和{B}连试了三次，总算没踩到脚。','It took three tries, but {A} and {B} finally stopped stepping on each other’s toes.']],
  ['crumbs','snack','any',
    ['上回一起吃东西，{B}注意到{A}一个小习惯。','{B} noticed something the last time they shared a snack.'],
    ['{A}，你是不是也把喜欢的留到最后？','{A}, do you save the best bite for last too?'],
    ['对啊。你怎么知道？','Yeah. How’d you know?'],
    ['我看你绕着最中间那块吃了半天','You spent forever eating around the middle.'],
    ['原来{A}和{B}吃东西的习惯一模一样。','Turns out {A} and {B} save the exact same bite for last.']],
  ...FAMILY_KIN_SCENES, ...FAMILY_BOND_SCENES, ...FAMILY_PLAY_SCENES, ...FAMILY_MARRIED_SCENES
].map(([id,cause,rel,notice,question,answer,reply,end])=>({id,cause,rel,notice,question,answer,reply,end}));

function householdThreads(c,h){
  const {hero,get,rules,inHome,times,tr}=c;
  const catalogue=new Map(FAMILY_THREADS.map(v=>[v.id,v]));
  const current=()=>c.state.thread;
  const involves=(x,id)=>x&&(x.a===id||x.b===id);
  const same=(e,x=current())=>x&&involves(x,e.a)&&involves(x,e.b);
  const atHome=p=>p===hero()||!p.work;
  const open=p=>atHome(p)&&!['sleep','toilet','wash','bath'].includes(h.action(p));
  const urgent=p=>Math.min(p.needs.bladder,p.needs.hunger,p.needs.energy)<24;
  const blocked=()=>window.idleDesk?.blocks('choices')||window.idleDesk?.blocks('cards');
  const paths=new Set(['start','start/later','start/now','start/space','start/quiet','start/passed','start/visited',
    'start/later/back','start/later/visited','start/later/missed','start/later/passed',
    'start/later/missed/madeUp','start/later/missed/quiet','start/later/missed/visited','start/later/missed/passed']);
  // A diary row is a snapshot of this thread up to that minute. Reading an
  // old entry never reveals a later answer, even after saving and reloading.
  function valid(row){
    return !!row&&catalogue.has(row.thread)&&typeof row.a==='string'&&typeof row.b==='string'&&
      (catalogue.get(row.thread).cause!=='coparent'||typeof row.child==='string')&&
      ['bath','home'].includes(row.where)&&Array.isArray(row.steps)&&row.steps.length>0&&row.steps.length<=5&&
      row.steps.every(k=>typeof k==='string'&&!k.includes('/'))&&paths.has(row.steps.join('/'));
  }
  const keyOf=row=>row.steps.at(-1);
  function recap(row){
    if(!valid(row))return;
    const scene=catalogue.get(row.thread), en=buddyI18n.locale==='en';
    const {a,b}=row, spot=tr(row.where==='bath'?'bySink':'homeCorner');
    const txt=pair=>pair[en?1:0].replace(/\{(A|B|spot|kid)\}/g,(_,key)=>({A:a,B:b,spot,kid:row.child})[key]);
    const say=(name,line)=>[name+(en?': ':'：'),txt(line)];
    const talk=[];
    let title=txt(scene.notice);
    const negative=['fight','quiet'].includes(scene.cause);
    const alt=FAMILY_PROMISES[row.variant-1];
    const promise=alt?.promise||(negative?['我待会儿过来找你，好吗？','Can I come find you in a bit?']:['等我忙完这点事就来','Let me finish up. I’ll be right there.']);
    const wait=alt?.wait||(negative?['那你可别忘了','Just don’t forget, okay?']:['好，那我等你','Okay, I’ll wait.']);
    const back=alt?.back||['我来啦。刚才你说到哪儿了？','I’m back. Where were we?'];
    const missed=alt?.missed||['都这么久了，我还以为你忘了','I thought you forgot about me.'];
    const sorry=alt?.sorry||['对不起，让你等了这么久','I’m sorry I kept you waiting.'];
    const space=alt?.space||['咱们改天再聊，好吗？','Can we pick this up another day?'];
    const nod=alt?.nod||['好吧，改天','Okay. Another day.'];
    // No conversation is attributed to a player who never clicked.
    if(row.steps.some(v=>['later','now','space'].includes(v)))talk.push(say(b,scene.question));
    for(const step of row.steps){
      if(step==='later'){
        title=txt(['{A}说忙完就来找{B}。{B}说好，等着呢。','{A} promised to come back. {B} decided to wait.']);
        talk.push(say(a,promise),say(b,wait));
      }else if(step==='missed'){
        title=txt(['{A}一直没来。{B}不等了，自己去忙了。','{A} never came by. {B} gave up waiting.']);
      }else if(['now','back','madeUp'].includes(step)){
        title=txt(scene.end);
        if(step==='madeUp'){
          title=txt(['{A}为爽约道了歉。','{A} apologized for being late. '])+title;
          talk.push(say(b,missed),say(a,sorry),say(b,scene.question));
        }else if(step==='back'){
          title=txt(['{A}没有忘记约定。','{A} kept the promise. '])+title;
          talk.push(say(a,back),say(b,scene.question));
        }
        talk.push(say(a,scene.answer),say(b,scene.reply));
      }else if(step==='space'){
        title=txt(['{A}想让{B}先歇会儿。两人决定有空再聊。','{A} gave {B} some space. They agreed to talk another time.']);
        talk.push(say(a,space),say(b,nod));
      }else if(step==='visited'){
        title=txt(row.steps.includes('missed')?['虽说来晚了，{A}还是抽空陪了{B}。','{A} was late but still made time for {B}.']:
          ['{A}真的回来了，和{B}待了一会儿。','{A} came back and spent some time with {B}.']);
      }else if(step==='quiet'){
        title=txt(['这次没等到{A}，{B}自己待了一会儿，心情慢慢平静下来。','{B} didn’t get a chance to talk to {A}. A little time alone helped.']);
      }else if(step==='passed'){
        title=txt(['{B}先去做别的事了。','{B} moved on to something else.']);
      }
    }
    return {title,talk,opening:txt(scene.notice),question:txt(keyOf(row)==='missed'?missed:scene.question),
      space:txt(space),back:txt(back),answer:txt(scene.answer),promise:txt(promise),sorry:txt(sorry)};
  }
  function snapshot(x,step){
    return {thread:x.thread,a:x.nameA,b:x.nameB,where:x.where,variant:x.variant||0,child:x.child,day:times(),steps:step?[...x.steps,step]:x.steps.slice()};
  }
  function restore(){
    c.state.threadHistory=Array.isArray(c.state.threadHistory)?
      [...new Set(c.state.threadHistory.filter(id=>catalogue.has(id)))]:[];
    const x=current();
    if(x&&(!get(x.a)||!get(x.b)||x.a===x.b||!Number.isFinite(x.left)||!Array.isArray(x.steps)||
      !rules.edge(c.state,x.a,x.b)||!valid(snapshot(x))||!['start','later','missed'].includes(keyOf(x))))delete c.state.thread;
    for(const p of c.others())if(p.act==='reflect'&&current()?.b!==p.id)h.release(p);
    for(const e of c.state.pairs){
      if(!Number.isFinite(e.since))e.since=sim.t;
      if(!Number.isFinite(e.quiet))e.quiet=0;
    }
  }
  function append(x,step){
    x.steps.push(step);
    const row=snapshot(x), entry=recap(row);
    h.record(row);log(entry.title,null,null,row);
    return entry;
  }
  function finish(x,step){
    const e=rules.edge(c.state,x.a,x.b),p=get(x.b);
    const together=['now','back','madeUp','visited'].includes(step);
    if(together){
      h.changeBond(e,step==='back'?4:step==='visited'?0:2,e.tension||step==='madeUp'?'reunited':e.married?'close':'heard');
      e.tension=false;e.last=sim.t;e.quiet=0;
      for(const member of [get(x.a),p]){
        member.upset=0;member.needs.social=clamp(member.needs.social+8);
      }
    }else if(step==='space'){e.last=sim.t;e.quiet=0;}
    if(p!==hero()&&p.act==='reflect')h.release(p);
    e.cool=sim.t+720;
    if(catalogue.get(x.thread).cause==='quiet')e.nextQuiet=sim.t+5*1440;
    c.state.nextThread=sim.t+720;
    delete c.state.thread;
    return append(x,step);
  }
  function decide(id,step){
    const x=current();
    if(!canReply(id)||!options(x).includes(step))return 'busy';
    const p=get(x.b);
    let entry;
    if(step==='later'){
      if(p.act==='reflect')h.release(p);
      x.left=180;
      entry=append(x,step);
    }else entry=finish(x,step);
    if(['now','back','madeUp'].includes(step))h.reconnect?.(p);
    const last=entry.talk.at(-1);
    if(last)showSay(last[1],last[0],{id:'resident_'+p.id,look:p.look,name:p.name});
    gameAudio.sound('ui-message',.35);
    autoSave();return '';
  }
  function canReply(id){
    const x=current();
    return !!x&&x.a===hero().id&&x.b===id&&!blocked()&&inHome()&&open(get(id))&&open(hero());
  }
  function options(x){
    return keyOf(x)==='later'?['back']:keyOf(x)==='missed'?['madeUp']:['now','later','space'];
  }
  function view(id){
    if(!canReply(id))return;
    const x=current(),row=snapshot(x),info=recap(row);
    return {...info,options:options(x),stage:keyOf(row),left:Math.ceil(x.left)};
  }
  const down=x=>keyOf(x)==='missed'||(keyOf(x)==='start'&&['quiet','fight'].includes(catalogue.get(x.thread).cause));
  function mark(p){
    const x=current();if(x?.b!==p.id||blocked()||!open(p))return '';
    return down(x)?'sad':keyOf(x)==='later'?'waiting':'idea';
  }
  function remember(e,activity){
    e.quiet=0;e.last=sim.t;
    const x=current();
    if(same(e,x)&&involves(x,hero().id))finish(x,'visited');
    if(activity)e.shared={activity,at:sim.t};
  }
  function start(e,scene,a,b,child){
    if(e.married&&scene.rel==='partners'&&!['quiet','fight'].includes(scene.cause)){
      e.lastEvening=times();
      if(!['evening','coparent'].includes(scene.cause))e.lastMilestone=times();
    }
    // Record the actual room. A remodeled home may have no free bathroom.
    const sink=scene.notice[0].includes('{spot}')&&h.start(b,'reflect');
    if(sink)b.until=sim.t+120;
    const history=c.state.threadHistory||=[];
    if(history.includes(scene.id))history.splice(history.indexOf(scene.id),1);
    history.push(scene.id);
    const variant=Number.isInteger(c.state.replyIndex)?c.state.replyIndex:0;
    c.state.replyIndex=(variant+1)%(FAMILY_PROMISES.length+1);
    const x=c.state.thread={thread:scene.id,variant,child,where:sink?'bath':'home',a:a.id,b:b.id,nameA:a.name,nameB:b.name,left:210,steps:[]};
    if(scene.cause==='quiet'){b.needs.social=clamp(b.needs.social-8);h.feel(b,'snubbed');}
    if(scene.cause==='fight')e.noticed=e.lastFight;
    if(e.shared?.activity===scene.cause)delete e.shared;
    append(x,'start');
    c.state.nextAt=Math.max(c.state.nextAt,sim.t+25);
  }
  function tick(d,free){
    const x=current();
    if(blocked()||!inHome()||!free||d<=0)return;
    if(x){
      if(!open(get(x.a))||!open(get(x.b))||get(x.b).act==='reflect'&&get(x.b).mode==='walk')return;
      x.left-=d;
      if(x.left>0)return;
      if(keyOf(x)==='later'){
        const e=rules.edge(c.state,x.a,x.b),b=get(x.b);
        h.changeBond(e,-2);h.feel(get(x.a),'sorry');h.feel(b,'disappointed');b.needs.social=clamp(b.needs.social-5);
        x.left=360;append(x,'missed');
      }else finish(x,down(x)?'quiet':'passed');
      return;
    }
    const s=c.state;
    let best=0,candidate;
    for(const e of s.pairs){
      let a=get(e.a),b=get(e.b);
      if(!open(a)||!open(b))continue;
      e.quiet=(e.quiet||0)+d;
      if(b===hero()&&['partners','friends','roommates'].includes(e.kind))[a,b]=[b,a];
      if(b===hero()||urgent(b)||b.mode==='walk')continue;
      const elapsed=sim.t-(e.last??e.since??sim.t);
      const days=e.married&&Number.isFinite(e.wedding)?times()-1-Math.floor(e.wedding/1440):0;
      const year=SEASON_DAYS*4;
      const milestone=days>0&&e.lastMilestone!==times()&&!e.tension&&(
        days===1&&hour()<12?'newlywed':days===7?'week':days===30?'month':
        days%year===0?'anniv':days%year===year-1&&hour()>=15?'eve':'');
      if(!milestone&&((s.nextThread||0)>sim.t||e.cool>sim.t))continue;
      let cause,priority,child;
      if(milestone){cause=milestone;priority=8;}
      else if(e.tension&&e.lastFight!==e.noticed&&sim.t-e.lastFight>=40){cause='fight';priority=5;}
      else if(e.shared&&sim.t-e.shared.at>=60&&sim.t-e.shared.at<1440){cause=e.shared.activity;priority=4;}
      else if(elapsed>=2880&&e.quiet>=600&&!(e.nextQuiet>sim.t)){cause='quiet';priority=1+Math.min(1,elapsed/5760);}
      else if(e.married&&!e.tension&&days>0&&hour()>=18&&hour()<23&&e.lastEvening!==times()){
        const childOf=(p,id)=>s.pairs.some(k=>k.kind==='parent'&&k.a===id&&k.b===p.id);
        const children=s.members.filter(p=>p.kid&&childOf(p,e.a)&&childOf(p,e.b));
        if(children.length&&days%6===2){cause='coparent';child=pick(children).name;}
        else cause='evening';
        priority=1;
      }
      if(!cause)continue;
      const pool=FAMILY_THREADS.filter(t=>t.cause===cause&&t.rel===e.kind);
      const matching=pool.length?pool:FAMILY_THREADS.filter(t=>t.cause===cause&&t.rel==='any');
      if(!matching.length)continue;
      const score=priority+(a===hero()?2:0)+(e.kind==='siblings'?.2:0);
      if(score>best){
        // Oldest first after an entire condition is exhausted, shared across
        // the home so switching to another sibling cannot replay yesterday.
        const history=s.threadHistory||[];
        const fresh=matching.filter(t=>!history.includes(t.id));
        const scene=fresh.length?(history.length?pick(fresh):fresh[0]):
          matching.sort((a,b)=>history.indexOf(a.id)-history.indexOf(b.id))[0];
        candidate=[e,scene,a,b,child];best=score;
      }
    }
    if(candidate)start(...candidate);
  }
  return {current,valid,recap,restore,view,mark,same,remember,tick,decide,canReply,
    cancel(p){if(involves(current(),p.id))finish(current(),'passed');}};
}
