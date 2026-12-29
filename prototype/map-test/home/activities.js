// A menu binds to an item id. Walking, arrival, needs, diary and saving stay on
// the ordinary simulation path, including when a player interrupts the walk.
function homeActivities(roles){
  const plants=['plant_living','plant_study'];
  const actions={
    play_instrument:['练一段曲子',15,'note',['music'],'把卡了半天的那两小节又练了几遍。','keys',['等下，左手再慢半拍。','哎！刚刚那遍好顺！','再来一次，这回不看谱。']],
    improvise:['随手弹弹',10,'note',['music'],'顺着手边的几个音，凑出了一小段旋律。','improv',['这段怎么有点像楼下的门铃？','等下等下，刚才是怎么弹的来着？','不对……诶，这样也行。']],
    play_guest:['放给朋友听',24,'note',['music'],'挑了一段喜欢的曲子。','record',['这段我能听一整天。','你听，马上到我最喜欢的那一段。']],
    record_side:['放张唱片',14,'note',['music'],'放了一面唱片，连中间的沙沙声一起听完了。','record',['好久没听这首了。','就喜欢这段前奏。','完了，今天脑子里全是这两句。']],
    record_dance:['跟着打拍子',9,'note',['music'],'跟着鼓点晃了一会儿。','groove',['一、二……怎么又抢了！','这段得站起来听。']],
    leaf_clean:['擦擦叶子',6,'leaf',plants,'拿湿布把叶子一片片擦干净了。','green',['这么多灰？我还以为你就这个颜色。','翻个面，背面也擦一下。','这片叶子都快赶上我的手了。']],
    leaf_check:['看看新芽',4,'leaf',plants,'蹲下来翻了翻叶子，仔细看了看芽尖。','bud',['好小啊，差点没看见。','你是不是又长高了点儿？','明天拿把尺子来量量。']],
    leaf_chat:['跟它聊聊',6,'heart',plants,'把今天没好意思跟人说的事，全跟盆栽说了。','quiet',['你别跟旁边那盆说啊。','那我就当你同意了哦。','……你也觉得挺离谱的吧。']],
    brew_coffee:['磨杯咖啡',6,'star',['decor'],'磨豆、压粉，接了半杯热咖啡。','coffee',['这次没洒！','闻着真香。嗯……喝着有点苦。']],
    brew_tea:['泡壶茶',8,'leaf',['decor'],'洗了杯子，慢慢喝了两泡茶。','quiet',['嘶，烫！','第二泡好喝，再来一杯。']],
    watch_tank:['数小鱼',6,'heart',['decor'],'跟着小鱼游来游去，看了半天。','fish',['别动别动，我数到哪了？','你俩怎么老是绕同一个圈。']],
    spy_sky:['看看天空',9,'star',['decor'],'调了好几次焦距，总算看清了远处。','sky',['有颗特别亮的。','咦？那是飞机吧。']],
    shake_toy:['晃晃绒球',5,'heart',['decor'],'拨了两下猫爬架上的绒球。','toy',['嘿，接住！','我就轻轻碰一下……']],
    tidy_mat:['拍拍窝垫',4,'star',['mat'],'把窝垫上的浮毛捡掉，拍松了垫子。','soft',['欸，里面还藏了点东西。','好了，松松软软的。']],
    comb_hair:['理理头发',5,'star',['table'],'对着镜子，终于把翘起来的那撮头发压下去了。','quiet',['好了，别再翘了啊。','这边好像短一点？']],
    cake_choice:['挑块蛋糕',7,'heart',['stand'],'在柜子前挑了半天，拿了一块小蛋糕。','cake',['就切这么一小块……再多一点点。','这颗草莓归我了。']],
    flip_records:['翻翻唱片',6,'note',['stand'],'翻到一张很久没听的旧唱片。','record',['这张怎么夹在这儿？','我说封面怎么看着这么眼熟。']],
    fill_can:['灌满水壶',4,'leaf',['decor'],'给洒水壶接了点水。','green',['哎哟，装太满了。','先搁这儿，等水温一点。']],
    inspect_home:['仔细看看',4,'star',['decor','stand','table'],'停下来，端详了一会儿。','quiet',['放在这儿还挺合适。','要不要换个方向试试？']],
  };
  const feelings={
    cake:['刚好一口奶油','happy'],
    keys:['这小节终于顺了','focused'],improv:['即兴的小调','inspired'],record:['听见熟悉的前奏','happy'],groove:['踩准了鼓点','happy'],
    green:['叶子擦得亮亮的','focused'],bud:['等着新芽展开','inspired'],quiet:['安静了一会儿','happy'],coffee:['满屋咖啡香','focused'],
    fish:['小鱼绕圈圈','happy'],sky:['看得好远','inspired'],toy:['晃来晃去的绒球','happy'],soft:['蓬松的小窝','happy']
  };
  for(const [key,[name,emo]] of Object.entries(feelings))ML['home_'+key]={name,emo,pts:1,min:90};
  for(const [act,[label,dur,emote,targets,log]] of Object.entries(actions)){
    ACTS[act]={label,dur,emote,log,spot:null};roles[act]=targets;
    EFFECT[act]={fun:.5,...(act==='leaf_chat'?{social:.25}:{}),...(act==='brew_coffee'?{energy:.8}:{})};
  }
  EFFECT.cake_choice.hunger=1.5;
  // Share the existing chance-card cooldown, seen history and result animation.
  function event(n,on,title,text,...options){
    const branch=([label,key,a,b])=>{
      const id='home_'+key;
      return {label,out:[a,b].map(text=>({text,id,mood:ML[id],need:{fun:4}}))};
    };
    CARDS.push({n,on,title,text,a:branch(options[0]),b:branch(options[1])});
  }
  event(78101,'play_instrument','又是这一小节','前面都弹得挺好，一到这里，左右手就各走各的。怎么办？',
    ['拆开练','keys','左手单独来了一遍，原来是多按了一个音。','慢到能听见钟摆声，合起来居然没再错。'],
    ['顺着错音往下弹','improv','拐了个弯，硬是弹成了另一首歌。','这个和弦还挺好听，赶紧记下来。']);
  event(78102,'improvise','墙那边的节拍','刚停下来，隔壁传来笃、笃、笃三声，和刚才弹的节奏一模一样。怎么办？',
    ['轻轻回三下','groove','这下对面又补了两拍，合上了！','隔壁有人笑了一声。还真在听啊。'],
    ['把音量拧小','quiet','凑近听才发现，楼下也有人在练琴。','小声弹完最后一段，指尖还在跟着动。']);
  event(78103,'leaf_check','盆沿的小绿点','土里冒出一对小圆叶，跟原来的叶子长得一点儿也不像。留吗？',
    ['留着看看','bud','拿牙签在旁边插了个记号。明天再量量。','越看越眼熟，像上个月掉进去的番茄籽。'],
    ['单独挪出来','green','找了个旧布丁杯，在底下戳了两个洞。','新住户搬进了小纸杯，旁边还有空位。']);
  event(78104,'leaf_chat','说到一半','刚跟盆栽抱怨完，一片老叶子啪地掉了下来。怎么办？',
    ['好好好，我不说了','quiet','把叶子拾起来，两边都安静了。','刚闭嘴，窗外的鸟倒是接上话了。'],
    ['夹进书里','bud','正好缺张书签，连日期也写上了。','一翻书，去年的那片还在。']);
  event(78105,'record_side','唱片跳针了','唱到最喜欢的那一句，唱针来来回回不肯走了。怎么办？',
    ['掸掸灰','keys','刷子带走一根细毛，下一句终于来了。','转了两圈，沙沙声也轻多了。'],
    ['跟着唱','groove','第三遍开始，连换气都一样了。','刚唱跑调，唱针倒是回去了。']);
  event(78106,'tidy_mat','窝底的宝贝','窝垫一翻，掉出来一只失踪好久的袜子。怎么办？',
    ['拿去洗','soft','掸了半天毛，还是单独洗吧。','另一只居然还在洗衣篮里。'],
    ['再翻翻','toy','这回又摸出一颗毛线球。','角落里还有一张皱巴巴的超市小票。']);
  const music=['play_guest','play_instrument','improvise','record_side','record_dance'];
  const extra={
    set_can:'fill_can',set_espresso:'brew_coffee',set_tea:'brew_tea',set_tank:'watch_tank',set_scope:'spy_sky',set_tree:'shake_toy'
  };
  const record=kind=>['set_gram','set_speaker'].includes(kind);
  function options(kind,r){
    if(kind==='set_vanity')return ['comb_hair'];
    if(kind==='set_records')return ['flip_records','tidy_shelf'];
    if(kind==='set_cakes')return ['cake_choice','tidy_shelf'];
    if(r==='music')return record(kind)?['record_side','record_dance']:['play_instrument','improvise'];
    if(plants.includes(r))return [CLICK_ACT[r],'leaf_check','leaf_clean','leaf_chat'];
    if(r==='mat')return ['tidy_mat'];
    if(r==='decor')return [extra[kind]||'inspect_home'];
    return [];
  }
  function frame(act,ms){
    if(!actions[act])return;
    const playing=music.includes(act),beat=reduceMotionUI?0:Math.floor(ms/(playing?275:650))%2;
    const pose=act==='leaf_check'||act==='tidy_mat'?'sit':'stand';
    return {f:{expr:beat?'happy':'neutral',bob:beat,look:1,wave:beat,sway:beat},pose,
      emote:Math.floor(ms/1750)%2?null:actions[act][2]};
  }
  function finish(act){
    if(!actions[act]||sim.place!=='home')return;
    const [,,,,,key,lines]=actions[act];
    if(act==='play_guest'&&homeVisitActive()&&!card&&!remoteSocial&&!storyLocked()){
      const g=socialState.guest,c=cForGuest(g),p=homeGuestPoint(g),at=workshop.listeningPlace();
      if(c&&at&&Math.hypot(p.x-at.x,p.y-at.y)<4){
        const reply=pick(['等一下，刚才中间那段能再来一次吗？','你没发现吗？我脚一直在跟着点。','好耳熟！我是不是听你哼过？']);
        addSocialMemory(c,'一起听歌',reply);
        sim.needs.social=clamp(sim.needs.social+8);
        addMood('home_record',{diary:false,words:false});
        showSay(uiLabel(reply),displayContact(c)+'：',c);return;
      }
    }
    addMood('home_'+key,{diary:false,words:false});
    if(!card&&!remoteSocial&&!storyLocked())speak(uiLabel(pick(lines)),true);
  }
  return {options,frame,finish,music};
}
