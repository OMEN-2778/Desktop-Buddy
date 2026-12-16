// Situational conversations. Opening | reply | response | alternative | response | alternative delta
const loveMoments=(()=>{
 const rows=s=>s.trim().split('\n').map(t=>t.split('|'));
 const phone=rows(`
刚才有个好消息！猜猜看|你上回说的事成了？|对！！就知道你还记得|快说快说|成了哈哈哈 我手还在抖|0
我今天穿了件特别不敢穿出门的衣服|发我看看！|等下 我去找面大镜子|那还是换了吧|……我还挺喜欢的其实|-1
你是不是有点躲着我啊|我最近确实有点乱，跟你没关系|吓死我了 我都想一路了|你想太多了|哦 那算了|-2
我给你备注改了|让我猜猜 是不是又跟吃的有关|你怎么知道的啊哈哈哈哈|你爱改啥改啥|行 那就叫全名吧|-1
我发誓我只睡五分钟，结果……|早啊 睡美人|哈哈哈哈我吓得看了眼日期|又睡过头啦？|嗯 半边脸全是印子|0
刚吓死我了 差点摔一跤|磕哪儿没有？|没！就是扶了把旁边的人 结果人家也滑了|你怎么老这样|我也不想啊……|-2
我好像把事情搞砸了|别急 慢慢给我讲|嗯 我先找个没人的地方|早说了你不听|我知道！你能不能晚点再说这个|-3
今天看见个背影特别像你|叫住人家了没|追出去好几步 好丢脸啊！！|有多像啊|背包都一样 一转头完全不像|0
我今天有点丢人 能不能说给你听|你说 我不跟别人讲|我喊了三层楼的邻居帮我找手机……我拿着呢|哈哈哈让我也乐乐|算了 突然不想讲了|-1
我问你啊，你会怕打雷吗|你怕就找我啊|……那你现在就陪我会儿呗|还好，小时候怕|我小时候反而不怕诶|0
明天有个事我有点怵|我陪你演练一次？|好！你来当那个最凶的|这有什么好怕的|你不怕就你去啊！|-2
我刚学会一道菜！|下次我来洗碗|那你来早点 帮我剥点蒜|什么菜？|西红柿炒鸡蛋……不准笑|0
我今天想早点睡 可是又想跟你说话|那讲最后一件小事吧|好 今天有人夸我笑起来好看！|那明天聊吧|嗯嗯 明天见|0
你上次哼的那个歌叫什么|我再给你哼一遍？|等下等下 我把声音调大点|哪首啊？|就 噔噔 噔噔噔……算了|0
好烦啊 刚才排队有人插队|气死我了 后来呢|后面一阿姨直接把他拎出去了！|多等一下呗|我都等了半小时了！！|-2
我想换个发型，你觉得呢|我想看你一直说的那个短发|你还记得啊！我都没敢剪|现在这样也挺好|嗯……我再纠结两天|0
我刚刚差点把你的事说漏嘴|谢谢你还记得要保密|放心 我硬生生改成我自己了|你嘴怎么这么快|我没说啊……|-1
我第一反应居然是想告诉你|什么事！我坐好了|我被选上了！！！|先等等，我有点忙|嗯嗯 你忙完再说|0
今天路过一家店 里面全是你会喜欢的东西|下次一起去逛啊|好！我把店名记下来了|在哪儿？|我发你位置 你有空去看|0
我好累啊……又不想回去|我听着呢 你慢慢说|我就在路边坐了会儿 突然很难受|那你到底想怎么样|算了 我自己待会儿|-3
`);
 const text=rows(`
撤回失败了……你别点开原图啊|晚了哈哈 你小时候好可爱|你不准存！！……就存一张啊|好 我不看|说话算话啊|0
刚打了五行字，全删了|没事 你发一句我回一句|那我先说 我有点想见你|那就别发了吧|……好|-1
你看我新头像！！|是上次咱俩一起看到的那只猫！|对啊！你居然认出来了|挺好|就这两个字啊……|0
你怎么每次回我都带个句号。|我改！从现在开始！！|也不用这么激动哈哈哈哈|习惯了。|好的。|0
救命 发错群了 你快帮我想想|先撤回！别解释！|撤了撤了 手都在抖|让我先看看发了啥|已经有人回问号了啊啊啊|0
我把你置顶了 结果每次都差点发错|那就发错给我看看啊|刚差点给你发了个收到领导|取消置顶呗|……这倒也是|-1
你发的那个表情我找半天了|给你整套！|好耶 我现在就去烦别人|长按就能存|我知道 但我找不到那条了！|0
刚在翻咱俩最早的聊天记录|你那会儿还叫我您好|你还回了个您也好！！|别翻了 快删掉|啊？我还想留着呢|-1
`);
 const call=rows(`
喂……我声音听起来怪吗|鼻音好重啊 是不是哭了|你怎么一听就听出来了……|信号不好吧|嗯 可能吧|0
等一下 我这边刚好有人唱歌，听到没|听到了！别挂 让我听完这段|好 我往前走走|太吵了|噢 那我走远点|0
你刚才说什么？我没听清|我说想见你！这次呢？|听清了 半条街都听清了！|没什么|哎呀就再说一次嘛|0
你能不能先别挂 我这条路有点黑|嗯 你走到亮的地方跟我说|好……前面就有家店开着|那赶紧走啊|在走了 别催了|-2
我第一次给你打电话的时候，手心都是汗|我那会儿也不敢接！|怪不得响了那么久啊|怎么突然提这个|刚翻到通话记录了嘛|0
我耳机好像漏音 旁边的人在笑|那我小点声跟你说|你突然这么说话我更紧张了|先挂吧|好 一会儿再说|0
喂？你方便听我唱两句吗|你唱啊 我不出声|……你倒是出点声 我害怕|今天就算了吧|嗯 那我再练练|0
怎么接这么快呀|就等你呢|真的假的！我刚还怕打扰你|手机刚好在手上|噢 这么巧啊|0
`);
 const dating=rows(`
我今天特别想抱你，特别特别想|那见到我就别撒手了|你说的啊 你别嫌我热|我今天想一个人待着|好 那改天再抱|0
你有没有哪次觉得跟我谈恋爱好累|有 但我想跟你好好说|嗯……其实我也有|你又来了|算了 是我多嘴了|-3
今天有人问我谈恋爱有什么好|你怎么说的？|我说我今天有块特甜的瓜，知道留给谁|谁问的？|以前一同学 随口聊的|0
你上次牵我手的时候 我其实还在生气|那天我欠你一句对不起|嗯 我就一直等着这句呢|我还以为早没事了|你看 你根本不知道|-2
今天差点就给你买了个戒指|哎？？先等等 我手指多粗你知道吗|不知道啊 所以没买成哈哈|有点太快啦|好 我不急|0
我突然好怕哪天咱俩没话讲了|那就一起发呆呗|嗯 发呆的时候能牵手吗|你一天到晚瞎想什么|……当我没说|-2
`);
 const visits=rows(`
我蒸了一大锅包子，能拿点去你家吗|来呀 我把醋找出来|等我！再给你装两只|今天不方便，下次吧|行 我给你冻几个|0
我现在能去你家坐会儿吗？有点想见你|来吧 我也想见你|那我换鞋啦！|今天想自己歇会儿|好 那你好好歇着|0
要不要一起看电影？我去你家|来！你挑片子|好 这次我保证不剧透|今天不想看啦|那先存着 下次看|0
我刚买了个拼图，一个人拼不动，去你家？|带过来 我帮你拼边儿|好！桌子空一点出来啊|改天吧 今天有点累|行 我先把四个角找出来|0
你在家吧？我带了两杯奶茶 能过去吗|好啊 门口见！|马上出发！|今天不太方便诶|行 那我一个人喝两杯哈哈|0
我不太开心……能去你家待一下吗|过来吧 不想说话也行|嗯 谢谢你|今天不方便，晚点聊好吗|好 我去散会儿步|0
`);
 const away=rows(`
你那边床睡得惯吗|不太习惯 想听你说会儿话|嗯 那我从今天早饭讲起|还行 就是枕头高|垫条毛巾试试？|0
有件事我想等你回来一起做|那说好了啊，不许偷偷先去|好！我给你留着呢|你先去吧|我就是想跟你一起啊……|-1
我刚都拿起钥匙了 才想起来你不在家|我也老想着回去找你|哎……真想快点见面|你这记性啊|我都走到门口了才想起来|0
等你回来第一顿想吃啥|你陪我吃就行|那我选我俩常吃那家！|还没想好|不急 还有时间呢|0
`);
 const dates={
 front:rows(`
你看咱俩的影子，牵上了|真人也牵一下？|我等你这句呢|我踩你一下！|啊！幼不幼稚啊哈哈|0
要不再走到下一个路口？|好 再下一个也行|你也不想回去啊|腿酸啦|那歇会儿吧|0
我出门前换了三次衣服|我看出来了 特别好看|那就没白折腾！|怪不得这么慢|……我还挺期待今天的|-1
那家早餐铺你还记得吗|记得 你把豆浆洒我一身|还好那次没把你吓跑|没印象了|以前在这儿拐角呢|0
`),
 park:rows(`
那边有人在放风筝哎|咱俩也买一个？|我跑 你放线！|坐这儿看吧|行 我去占个座|0
你等下 头发上有东西|你帮我拿嘛|一片小叶子，给你看看|虫子吗！！|不是！别乱甩！|0
咱俩绕这儿走了几圈了？|光顾着听你说话了|那我再讲一个？|三圈了 有点晕|哈哈那换个方向|0
你看那只小狗一直跟着我|它也喜欢你啊|等等 也？你再说一遍|你手里有吃的吧|哦！口袋里有肉干|0
`),
 mall:rows(`
这两顶帽子你更喜欢哪个|我喜欢你刚试的那顶|是吧！！我也喜欢那个|再看看吧|行 那我先放回去|0
这家店第二杯半价诶|我记得你喜欢喝乌龙|你怎么连这个都记得！|我不渴|那我买一杯吧|0
帮我看看这衣服怎么样|转一圈给我看看？|干嘛笑啊 我又转反了？|你自己喜欢就行|我想听你的意见嘛|0
要不要拍个双人照|好啊 这次我亲你脸|等下！！让我先理一下头发|今天不太想拍|好 下次再拍|0
`),
 beach:rows(`
浪快上来了！|拉着我跑啊！|哈哈哈我鞋！！|我先往后退点|等我一下啊|0
听见船叫了吗|嗯 好想跟你多待会儿|那等下一艘开走再走|耳朵都快震聋了|那走远一点吧|0
这颗石头像不像个心|给我吧 我想留着|我帮你把沙子洗掉|像半个馒头|……你饿了是吧|0
你帮我挡一下风 我头发全乱了|靠近点 站我这边|嗯 现在好多了|要不回去吧|我还没看够呢|0
`),
 bar:rows(`
我能尝一口你那杯吗|喏 小心有点酸|……你管这叫有点？！|我帮你点一杯？|不用啦 就想尝尝|0
刚那首歌我以前单曲循环过|我想听你唱|就一句啊 你靠近点|歌名叫什么|我想想啊……|0
你今天是不是有话想说|嗯 想认真跟你说声喜欢你|……再说一遍 刚才有人碰杯！|被你发现了？|嗯 你一直搓杯子|0
我有点坐累了|那去门口吹会儿风？|好 我挽着你啊|再坐五分钟吧|行 我伸伸腿|0
`),
 disco:rows(`
这首我会跳！！|你带我啊|跟着我 左 右……哎反了！|你跳我看|行 不许录像！|0
你刚刚说什么？太响了！|我说 你好好看！！|听见啦！！旁边的人也听见啦！|出去再说吧|好 等这首放完|0
这儿好挤 我怕跟你走散|抓紧我啊|嗯 你别松手|门口集合？|好 我记住了|0
我是不是踩着你了|嗯 得赔我一支舞|行啊 那你另一只脚也小心点|有一点点|对不起啊 疼不疼|0
`)};
 const fights=rows(`
我话还没说完你就走了|对不起 我那会儿怕再吵起来|那现在能听我说完吗|你也没给我说话的机会|……又来了|-2
我刚才说算了，其实没算了|那我们接着说吧|嗯 我想了很久怎么开口|我现在还没缓过来|好 晚点说|0
我今天删了好几遍你的号码|我也很难受 我们谈谈吧|我不想再这么吵下去了|那你删吧|……好|-3
`);
 const moods={
 close:['被认真听见了','happy',2],date:['舍不得散场','flirty',3],hurt:['话说岔了','sad',-2],
 quiet:['有点挂心','dazed',0],visit:['等着门铃响','energized',2],relief:['终于说开了','happy',2]
 };
 for(const [k,[name,emo,pts]] of Object.entries(moods))ML['reply_'+k]={name,emo,pts,min:90};
 function eligible(c){
   const l=window.loveBook;
   return l.allowed(c)&&(l.status(c)==='dating'||(!l.partner()&&['crush','both','secret'].includes(l.status(c))));
 }
 function canVisit(c){
   return sim.place==='home'&&!socialState.guest&&!friendVisit&&!friendOutingState&&!cnyPresent()&&c.id!=='autumn_jian'&&
     hour()>=9&&hour()<20&&c.affinity>=20&&sim.needs.energy>=20&&sim.needs.hunger>=20;
 }
 function show(c,kind,place){
   const date=kind==='date',r=c?.love;
   if(!r||!eligible(c)||cardHolds()||wiping||asleep()||sim.mode==='down'||storyLocked()||remoteSocial||contactPrivacyBreak())return false;
   if(date?(!dates[place]||!contactWithHero(c.id)||r.stage!=='dating'):contactWithHero(c.id))return false;
   const visit=!date&&!r.fight&&canVisit(c)&&(kind==='visit'||Math.random()<.24);
   if(kind==='visit'&&!visit)return false;
   const pool=date?dates[place]:r.fight?fights:visit?(place==='missYou'?[visits[1]]:visits):[
     ...phone,...(kind==='call'?call:text),...(r.stage==='dating'?dating:[]),...(loveTrips[sim.place]?away:[])];
   const seen=r.seen.moments||[],all=[...phone,...text,...call,...dating,...visits,...away,...fights,...Object.values(dates).flat()];
   const available=pool.filter(row=>!seen.includes(all.indexOf(row)));
   const row=available.length?pick(available):all[seen.find(i=>pool.includes(all[i]))];
   const [question,a,x,b,y,delta]=row;
   const box=document.createElement('dialog');box.className='kin hearts reply-choice';
   box.innerHTML='<header><b></b></header><div class="reply-in"><canvas width="40" height="40"></canvas><span></span></div><div class="reply-options"></div><small>30 秒后自动回复选中项</small>';
   const name=contactName(c);
   box.querySelector('b').textContent=name+' · '+(date?'约会':kind==='call'?'通话中':'新消息');
   drawContactAvatar(box.querySelector('canvas'),c);box.querySelector('span').textContent=question;
   box.onkeydown=e=>e.stopPropagation();box.oncancel=e=>e.preventDefault();
   document.body.append(box);
   let selected=1,done=false,frame,timer;
   const start=performance.now(),buttons=[];
   function choose(i){
     selected=i;buttons.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
   }
   function answer(i){
     if(done)return;
     done=true;clearTimeout(timer);cancelAnimationFrame(frame);
     box.close();box.remove();
     if(c.love!==r||!eligible(c)||!socialState.contacts.includes(c))return;
     const index=all.indexOf(row);
     r.seen.moments=[...seen.filter(v=>v!==index),index].slice(-100);
     const invited=visit&&i===0&&canVisit(c)&&inviteHome(c.id,true);
     if(visit&&!i&&!invited)return;
     const change=i?Number(delta):date?3:2;
     const mood=invited?'visit':change<0?'hurt':!change?'quiet':r.fight?'relief':date?'date':'close';
     r.points=clamp(r.points+change);r.trust=clamp(r.trust+change);
     if(r.fight&&change>0)r.fight=false;
     if(r.stage!=='dating'&&r.points>=40)r.stage='both';
     contactsSig='';c.lastContact=sim.t;
     const reply=i?b:a,end=i?y:x;
     addMood('reply_'+mood,{words:false,diary:false});
     addSocialMemory(c,question,reply+'　'+end);
     log((date?'约会 · ':kind==='call'?'电话 · ':'消息 · ')+name,null,[[name+'：',question],['',reply],[name+'：',end]]);
     if(!invited)showSay(end,name+'：',c);
     gameAudio.sound('ui-message',.4);
   }
   for(const i of Math.random()<.5?[0,1]:[1,0]){
     const btn=document.createElement('button');buttons[i]=btn;btn.textContent=i?b:a;
     btn.append(document.createElement('i'));btn.onclick=()=>answer(performance.now()-start>=30000?selected:i);
     btn.onfocus=()=>choose(i);box.querySelector('.reply-options').append(btn);
   }
   // Timeout never commits to a visit or selects a hurtful response by default.
   const initial=visit||Number(delta)===0?1:0;
   buttons[initial].autofocus=true;choose(initial);
   function draw(){
     if(done)return;
     const left=30000-(performance.now()-start);
     if(left<=0)return answer(selected);
     box.style.setProperty('--remaining',left/30000);
     box.querySelector('small').textContent=Math.ceil(left/1000)+' 秒后自动回复选中项';
     frame=requestAnimationFrame(draw);
   }
   box.showModal();gameAudio.sound('ui-message',.45);draw();
   timer=setTimeout(()=>answer(selected),30000);return true;
 }
 const incidents=rows(`
早餐摊|{人}说今天豆浆特别好喝，想给你留一杯。|约好明早一起去|「那我设两个闹钟！」|问问哪家|收到了一个路口和三张招牌照。
起晚了|{人}说梦里跟你吵架，醒来还生着气。|替梦里的我道个歉|「不行，你得赔我梦里那块蛋糕！」|问谁赢了|「我刚要赢就醒了！」
午饭拼单|{人}打算点外卖，纠结了半小时。|一起挑个没吃过的|「行，难吃咱俩一起骂。」|让店家推荐|店家发来一整本菜单。
午休|{人}说趴桌上睡着了，醒来袖口全是口水。|也交代自己的糗事|两个人笑到肚子痛。|提醒先洗袖子|「已经在烘手器底下站了五分钟了。」
晚饭以后|{人}洗碗时摔碎了很喜欢的盘子。|问手有没有事|「没伤到。你一问我倒想哭了。」|问还有没有货|那家小店已经搬走了。
睡前故事|{人}突然想听小时候的故事。|讲第一次离家出走|「走到楼下就饿了？哈哈哈哈！」|约明天讲|「行。你别又忘啦。」
旧歌重播|{人}听见第一次见面那天店里放的歌了。|跟着哼两句|「天哪你也记得！」|问问歌名|两个人搜了十分钟，谁都没搜对。
照片背面|{人}在整理合照，问背面写什么。|写上那天的糗事|「就写你紧张到买了两次票吧。」|只写日期|翻了半天聊天记录才对上日子。
空白明信片|{人}翻出一张没寄的明信片，收件人是你。|现在就寄吧|三分钟后又收到一句「邮筒在哪儿啊」。|先留着吧|「那我夹回书里啦。」
失眠那晚|{人}提起有一晚你陪着聊到天亮。|说我那天也睡不着|「原来咱俩那晚都在装困啊。」|问后来睡了多久|「下午四点才醒，吓得我以为第二天了。」
旧外套|{人}从衣兜里摸到两张皱巴巴的票。|猜是哪一次约会|「你怎么连座位号都记得！」|提醒掏空口袋|「差一点就洗了，多亏你提醒。」
纪念日怎么过|{人}拿不准要不要订很贵的餐厅。|提议回第一次吃饭的店|「我还想坐靠窗那桌！」|改天再决定|「好，我先看看菜单。」
`);
 function cards(){
   const n=hour()<11?0:hour()<17?2:4;
   return [...incidents.slice(n,n+2),...incidents.slice(6)].map(row=>row.join('|').trim());
 }
 return {eligible,show,cards,canVisit};
})();
