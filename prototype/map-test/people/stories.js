const peopleStories=(()=>{
  const orchard=()=>lifeFlags.orchardRoute==='orchard';
  const farmer={id:'orchard_guide',name:'桑禾',look:doll.normalize({...doll.PRESETS.f,name:'桑禾',hair:'#674239',top:'#be6739',bottom:'#4d7563',acc:[]})};
  const strained=()=>socialState.contacts.some(c=>c.family&&c.kin&&c.affinity<45);
  function letter(){
    if(orchard())return {name:'桑禾',title:'信封里有一片梨花',springFarm:true,lines:[
      '还记得集市上那箱梨吗？你一个个挑，把有磕碰的全买走了。说是要熬梨膏，好的留给别人。',
      '我是卖梨的桑禾。下个月我得去县里学修农机，果园贴了半个月告示，来问的全是想摘梨的。你愿不愿意来接手？收成归你，就一件事，东头那棵歪脖子树先别砍。',
      '机票夹在信封里。到茵菲谷后沿着小溪往右走，我在农舍门前等你。']};
    if(strained())return {from:'mom',title:'茵菲谷的钥匙',springFarm:true,lines:['农庄今年缺人手。想来看看就来，车票和机票都买过了。','上回话没说好。这次先说地里的事，别的等你想聊再聊。','沿溪往右走，我在农舍门口。']};
    return null;
  }
  function changeNote(){
    if(lifeFlags.mail?.box?.some(l=>l.springFarm))return '未拆的农庄来信将换成新寄件人的信。';
    if(springFarm.state.unlocked)return '会收到交接信，保留已读信件、地块、动物和账本。';
    return '下一次写信日会按新设定寄信。';
  }
  function switchRoute(route,changed=true){
    lifeFlags.orchardRoute=route;
    const box=mailState().box;
    const index=box.findIndex(l=>l.springFarm);
    if(index>=0)box[index]=letter()||springFarm.originalLetter();
    else if(changed&&springFarm.state.unlocked){
      const old=box.findIndex(l=>l.orchardHandover);
      if(old>=0)box.splice(old,1);
      box.push(orchard()?{orchardHandover:true,name:'桑禾',title:'农舍门上的新钥匙',lines:[
        '你家里人把账本交给我了。你种的菜、养的牲口，我都照着册子点过，一样也没少。',
        '往后这果园由你接手。新钥匙在门垫下面。别翻错，右边那块底下住着一只脾气很差的蛤蟆。'
      ]}:{orchardHandover:true,from:'mom',title:'农庄交接好了',lines:['桑禾把钥匙送回来了，账本还在原处。地里照你原来的安排种。','回来的时候记得带双旧鞋，门口那段路在修。']});
    }
  }
  const talk={
    cold:[
      '最近忙吗？|还行。|那我就问一件事。旧书桌你还要吗？|抽屉里的东西帮我留一下吧。',
      '你寄的药收到了。|说明书在盒子底下。|嗯。上回那事……|今天先不说那个了。',
      '你小时候那本相册找着了。|能给我拍两页吗？|拍哪页？|我站在大象边上那张。',
      '门锁换了。|知道了。|有把钥匙给你留着。|先放你那儿吧。',
      '这周末过来吃饭吗？|我还有事。|那我少买点菜。|嗯，下回我提前说。',
      '上次我声音大了。|我也摔门了。|门倒是没坏。|……那就好。',
      '这号码还用啊？|用了好几年了。|我总怕拨错。|你存一下吧。',
      '不耽误你吧？|有五分钟。|够了。你那边雨大不大？|刚停。你呢？'],
    plain:[
      '楼下的面馆搬了。|搬哪儿去了？|隔壁。招牌都没摘，画了个箭头。',
      '你还有那把小螺丝刀吗？|在鞋柜上。|找到了。你怎么比我还清楚？|我上次就搁那儿的。',
      '旧棉被要寄给你吗？|柜子放不下了。|那就先放我这儿。',
      '快递单填你的地址？|对，门牌最后是六。|好。上次写成九了。|怪不得邻居问我买这么多蒜干嘛。',
      '水费交了吗？|刚交。|那行，我把提醒划掉了。',
      '下个月哪天有空？|第二个周日吧。|好，我先记在日历上。'],
    warm:[
      '给你寄了点吃的。|一点是多大一点？|快递员说让你推个小车去拿。',
      '你小时候写的作文还在呢。|求你，别念。|《我的家人》，第一句，今天没什么可写的。',
      '我学会发照片了，收到了吗？|收到了。|怎么不夸夸？|等一下，第四十张还在加载。',
      '晚上吃的什么？|你猜。|面。|你怎么知道？|我也懒得洗两个锅。',
      '你上次说好吃的饼，我又做了。|还给我留边上那圈吗？|锅巴都给你单装了。',
      '梦见你又背着书包出门了。|我迟到了没？|没有。你说今天放假，背的是零食。'],
    older:[
      '冰箱顶上那个铁盒还在吗？|你藏钱那个？|你怎么知道？|你藏的时候让我帮你扶的凳子。',
      '小时候那盘游戏我通关了。|这么多年你还在打？|最后那关当年明明就是手柄坏了。',
      '上次借我的伞呢？|在我这儿。|我在你楼下。|你该不会淋着雨来取伞吧？',
      '有人翻出咱俩小时候的合影了。|你搂着我那张？|嗯。|你那是在掐我。',
      '周末回去吗？|你去我就去。|我刚也是这么跟家里说的。',
      '你是不是穿了我的外套？|口袋里有张电影票？|对。|那就是。电影挺好看。'],
    younger:[
      '在吗？|先说多少钱。|这次真不借钱。|那你说。|能借一下你的会员吗？',
      '你小时候也被催着睡觉吗？|嗯，我会偷偷看书。|你把手电筒藏哪儿了？',
      '你那本漫画结尾少了两页！|翻翻封底。|还真在。|当年怕你先看结局。',
      '我做了个蛋糕。|好吃吗？|等一下，得先想办法从模具里弄出来。',
      '下次回家带我去吃那家店呗。|你请客？|我负责带路。',
      '能教我包饺子吗？|先拍张照片看看。|发了。|你这是包了个枕头啊。'],
    new:[
      '你好，上回在路口见过的。|记得，你抱着一摞书。|对！你帮我捡的书签落你那儿了吗？',
      '打扰了，那天说的店叫什么？|蓝门口那家？|对。|它就叫蓝门口。',
      '上回没问，你怎么称呼？|叫我{主角}就行。|好，我把备注里的“红绿灯”改了。',
      '之前说借你的书还看吗？|看呀。|我刚翻完，周末带给你。',
      '那天拍的合照洗出来了。|我闭眼了吗？|闭了。大家都闭了。',
      '是我，刚才按错了。|没事。|那正好，问你个事，车站怎么走？'],
    friend:[
      '楼下那只猫有名字了。|叫什么？|老板。现在大家进店先喊老板，店主跟猫一起回头。',
      '周六有空吗？|有。|太好了。|搬家免谈。|……那周日呢？',
      '我到你常去的面馆了。|帮我点一碗。|你来吗？|来，已经在穿袜子了。',
      '上次那张照片发我一份。|哪张？|我看起来像个有正经工作的人那张。',
      '我好像买了两张同一场的票。|你这是在约我吗？|你来就算是。',
      '你睡着了吗？|睡着了。|好，那我小声点。'],
    coldLocal:[
      '屋里闷不闷？|有一点。|我开条缝。|别开太大。','鞋底沾泥了。|我去拿拖把。|放着吧。|没事，我自己来。',
      '还有个空抽屉。|不麻烦了，东西放包里就行。|那我把报纸拿走。','吃不吃梨？|半个。|另一半你留着吧。',
      '桌角那张照片，你拿去吧。|怎么忽然给我？|你上次看了很久。','你一会儿走？|嗯。|那我把门口的车挪开。'],
    plainLocal:[
      '碗筷在哪儿？|左边柜子。|这儿啊，我开了三个门。','茶叶搁多了。|添点水吧。|已经添了两壶了。',
      '纽扣松了，要缝一下吗？|我找找针线盒。|还用那个饼干盒？|嗯，还是没饼干。',
      '门口风挺大的。|围巾借你？|好，回头记得跟我要。'],
    warmLocal:[
      '把手伸出来。|怎么了？|刚剥的栗子，烫。|嘶！你倒是先说啊！',
      '我尝一口你那杯。|你自己有呀。|你那杯看着好喝。|那咱俩换。','你头上沾了个东西。|虫子？！|别蹦，是片叶子。',
      '你听，水开了。|我去关。|我去。|那我去拿杯子。','坐近一点。|干嘛？|咱们拍一张。哎呀，怎么又拍到我自己了。'],
    olderLocal:[
      '你坐这边。|你又要挡我看电视。|我冤枉啊，那边椅子松了。','你还会翻花绳吗？|拿来。|这一步你小时候就解不开。',
      '这块大的给你。|你怎么突然这么好？|小的那块有馅。','还拿筷子敲碗呢？|你以前拿俩碗给我伴奏。|再拿个碗来。'],
    youngerLocal:[
      '这张照片里你背着谁呀？|你。|我那时候真瘦。|你可拉倒吧。','你帮我挡一下。|干嘛？|我袜子破了，换个方向穿。',
      '我能拿走这个杯子吗？|你上回已经拿了一个。|凑一对嘛。','你看我现在比你高了没？|把脚后跟放下来。|哦。'],
    farm:[
      '那边信号怎么样？|站在门口有三格。|进屋呢？|进屋就只剩你半句话。',
      '能给我捎两个梨吗？|要脆的还是软的？|要你自己种的。|那得容我再等一季。',
      '你那边怎么一直有声音？|风吹塑料大棚。|我还以为你一直在拆糖吃。',
      '你还认得回镇上的路吗？|认得。|那你怎么绕到河对面了？|我想看看这边的路。']
  };
  function group(c){
    if(c.family)return c.affinity<45?'cold':c.affinity<70?'plain':'warm';
    if(['brother','sister'].includes(c.kin))return 'older';
    if(['youngerBrother','youngerSister'].includes(c.kin))return 'younger';
    return c.affinity<20?'new':'friend';
  }
  function exchange(c,local=false){
    const g=group(c);
    const key=local&&talk[g+'Local']?g+'Local':sim.place==='spring_test'&&!local&&g!=='cold'&&Math.random()<.35?'farm':g;
    const pool=talk[key],seen=((lifeFlags.talkSeen||={})['kin_'+c.id+'_'+key]||=[]);
    const i=pick(pool.map((_,i)=>i).filter(i=>!seen.includes(i)));
    seen.push(i);if(seen.length>=pool.length)seen.splice(0,Math.ceil(pool.length/2));
    return pool[i].split('|').map(t=>t.replaceAll('{主角}',nameOf()));
  }
  function visitExchange(c,host=false){
    if(!c.kin||['friend','new'].includes(c.kin))return null;
    const lines=exchange(c,true);
    return {title:lines[0].slice(0,12),lines:lines.map((s,i)=>(i%2===Number(host)?'>':'')+s)};
  }
  function familyLetter(c,reply=false){
    if(!c.family||!orchard()&&(!c.kin||group(c)==='warm'))return null;
    if(group(c)==='cold')return reply
      ?{lines:['信收到了。回头再读一遍。','纸上写比较好，有些话见了面，总说不到一块去。你不用急着回。']}
      :{title:'一张折了三折的信纸',lines:['收拾抽屉，找到你以前那串钥匙。上边的小鱼还在，掉了半边漆。','放在门口第二个抽屉。你要是哪天来拿，提前告诉我一声。']};
    return reply?{lines:['收到啦。你那头的天气怎么样？','这儿下过一场雨，窗台上的葱又窜高了一截。等下次见面，我给你摊葱饼。']}
      :{title:'信纸背面的菜谱',lines:['你上次问的那个饼，和面的水要用温的。我给你写在背面了。','盐那行我改过一次，千万看清楚，是一小勺。']};
  }
  const originalChat=chatItem;
  chatItem=function(kind,who,via,id,incoming){
    const item=originalChat.apply(this,arguments),c=socialState.contacts.find(p=>p.id===item.contactId);
    if(!c||!['call','text','video'].includes(kind)||(!c.kin&&!(orchard()&&c.family)))return item;
    const lines=exchange(c),title=lines[0].slice(0,12);
    item.talk.end=item.talk.end.replace(item.talk.title,title);
    Object.assign(item.talk,{title,lines:lines.map((s,i)=>i%2?s:'>'+s),id:null,mood:null});
    c.lastTopic=title;return item;
  };
  const holidayLines={
    arrive:['鞋套还在老地方吗？','不用换，地还没拖。','两双鞋在门边摆了很久。'],
    couplets:['你站远点，帮我看看。','左边低了半指。','隔着一道门把上联贴正了。'],
    dumplings:['葱放吗？','我的那几只别放。','桌上留了小半碗没拌葱的馅。'],
    lunch:['这盘没葱。','嗯，尝出来了。','吃完饺子，我去洗了碗。'],
    envelope:['这个你收着。','先搁在这儿吧。','红包压在茶杯底下，谁都没再提。'],
    questions:['上回的事，今天能不能……','今天先吃饭吧。','电视的声音调大了两格。'],
    feast:['鱼快凉了。','我给你拿双干净筷子。','一盘鱼吃到只剩一根整刺。'],
    gala:['这个人叫什么来着？','上次你也问了，我查查。','查演员名字，错过了半个小品。'],
    countdown:['新年好。','嗯，新年好。','烟花响起来，后面那句话没听清。'],
    bedtime:['门带上就行，别反锁。','知道了，慢点。','门合上了，楼道的灯又亮了一次。']
  };
  function holiday(id,where){
    if(!holidayLines[id])return null;
    if(!strained()){
      const ordinary=socialState.contacts.find(c=>c.family&&c.kin&&group(c)==='plain');
      if(!ordinary)return null;
      const scenes={
        arrive:[where==='farm'?'粥还热，先盛点？':'路上堵了一会儿。','先进来，给你倒杯水。','早上一起喝了杯热水。'],
        questions:['最近忙什么呢？','还是老样子。你呢？','这回轮到我问了。'],
        countdown:['听见了吗？零点了。','嗯，新年好。','一块儿听完了十二下钟声。']};
      if(!scenes[id])return null;
      const [text,reply,diary]=scenes[id];
      return {lines:[[ordinary.id,text],['me',reply]],diary};
    }
    const both=['dad','mom'].every(id=>group(contactFor(id))==='cold');
    const who=both&&['couplets','lunch','questions','gala','bedtime'].includes(id)?'mom':group(contactFor('dad'))==='cold'?'dad':'mom';
    let [text,reply,diary]=holidayLines[id];
    if(where==='farm'&&id==='arrive')[text,reply,diary]=['灶上有粥。','我自己盛。','山里过年，早饭吃的是粥。'];
    if(where==='farm'&&id==='bedtime')[text,reply,diary]=['灯给你留着？','留楼梯口那盏吧。','上楼时还有一盏灯亮着。'];
    const lines=[[who,text],['me',reply]],other=who==='mom'?'dad':'mom';
    if(group(contactFor(other))!=='cold'&&['arrive','questions','feast','countdown'].includes(id))
      lines.push([other,{arrive:'来，先吃个橘子。',questions:'我削了梨，过来端一下。',feast:'你爱吃的那盘在这儿。',countdown:'快看窗外！'}[id]]);
    return {lines,diary,mood:null};
  }
  function holidayChat(c){return c.kin&&group(c)==='cold'?pick([['还喝茶吗？','白水就好。'],['哪天走？','等车票定了再说。'],['暖气热吗？','够用了。']]):null;}
  const prompts={
    cold:[
      '未接来电|只响了一声，{人}就挂断了。|回拨|那头安静了一会儿，问我吃过饭没有。|发条短信|隔了半小时，收到两个字，没事。',
      '旧钥匙|{人}问，还给你留家里的钥匙吗？|留一把|钥匙上挂的还是那条旧红绳。|先放你那儿|对面回了个好。',
      '那顿饭|{人}发来一张订桌截图，多留了一个位置。|只去吃饭|坐在靠门的位置，吃了碗热汤面。|这次算了|晚上收到一张打包盒的照片。',
      '撤回|{人}撤回了一条长消息。|问一句|原来是句道歉，打了好几遍。|等一等|直到晚上，才收到一句晚安。'],
    plain:[
      '地址簿|{人}又问了一遍邮编。|写张地址卡|对方把图片设成了聊天背景。|打过去念|一个念，一个记，最后还对了一遍。',
      '家里的钟|{人}问旧挂钟还修不修。|找人修|再打电话时，又听见了熟悉的报时声。|留个纪念|钟停在四点一刻，正好是放学的时候。',
      '多买的票|{人}买了两张戏票，问我去不去。|一起去|有一句没听懂，两个人猜了一路。|帮忙转送|邻居高兴得给送了一兜枣。'],
    warm:[
      '一个小包裹|{人}说只寄了几颗橘子。快递员按了两遍门铃。|推车去接|果然是一整箱，底下还有一床毯子。|开视频拆箱|拆到第三层，对方先笑了。',
      '语音留言|{人}发了条一分钟的语音，前半段全是切菜声。|听到最后|最后两秒是明天记得回来吃饭。|回一段录音|对面听了半天，猜出我在煮面。',
      '老照片|{人}翻出我的百日照，正准备往群里发。|再等等！|抢救成功，只给我发了原图。|发吧|收到了三个长辈完全不同的出生故事。',
      '烧糊的锅|{人}打电话问我锅底烧黑了怎么办。|一起想办法|隔着电话刷了半天锅，胳膊都跟着酸。|送一口新的|对方叮嘱我千万别买，随后发来了尺寸。'],
    older:[
      '遗失的漫画|{人}终于承认，那本绝版漫画被借走了。|讨回来|书页里夹着我当年的零花钱。|换一本新的|到手的是整套。早知道多借几本。',
      '谁洗碗|{人}翻出了小时候签的洗碗欠条。|检查签名|署名是一只歪歪扭扭的小狗。|认账|约好了下次回家由我洗碗。',
      '自行车|{人}想把教我骑车的旧车送人。|留个车铃|一摇还是当年那个声儿。|一起修好|换了车胎，小区里又多了个学车的孩子。'],
    younger:[
      '紧急求助|{人}说有急事，发来一道折纸题。|折给对方看|桌上多了五只站不稳的纸鹤。|请对方演示|折到一半，对方自己想明白了。',
      '秘密基地|{人}找到了我们小时候埋的铁盒。|一起开|里面两颗糖都化成了一颗。|再埋回去|这回多放了一张写给十年后的纸条。',
      '借外套|{人}说要借件外套见朋友。|挑一件|口袋里的零钱也跟着出门了。|视频帮忙搭配|试了七套，最后穿回第一套。'],
    new:[
      '打错招呼|{人}发来一句“离楼下还有多远”，马上撤回了。|回个问号|本来想发给外卖员，顺便聊起了夜宵。|装没看见|过了一会儿，对方发来一张小猫鞠躬。',
      '空白备注|要给新认识的{人}添个备注。|问问昵称|两个人的昵称竟然只差一个字。|记下见面地点|下回一看备注，就想起了那天的雨。',
      '借书证|{人}问捡到的借书证是不是我的。|核对名字|虚惊一场，我的还夹在书里。|帮忙找失主|失主请我们喝了两杯豆浆。'],
    friend:[
      '多一张票|{人}抢到两张电影票，偏偏是早场。|定三个闹钟|两个人都很准时，影院还没开门。|换成晚场|散场后一起去吃了宵夜。',
      '厨房求援|{人}把糖和盐都装进了白罐子。|尝一粒啊|对方沉默了。几秒钟后说，确实。|拿笔做标记|从此两个罐子分别叫糖和真的糖。',
      '雨天拼单|{人}约我一起点外卖，还差一块起送。|加个蛋|两个人为了蛋归谁猜了三次拳。|我来做饭|菜谱翻到第二页，两个人一起下了面。']
  };
  function chance(service,state){
    if(service||sim.place!=='home'||remoteSocial||cnyPresent()||hour()<8||hour()>=22||socialState.guest)return;
    const available=socialState.contacts.filter(c=>c.kin&&!contactWithHero(c.id));
    if(!available.length)return;
    const c=pick(available),key=group(c);
    const pool=prompts[key].map((row,i)=>({row,n:'family_'+key+'_'+i}));
    const fresh=pool.filter(cd=>!state.seen.includes(cd.n));
    if(!fresh.length){
      const recent=state.seen.filter(n=>pool.some(cd=>cd.n===n)).at(-1);
      state.seen=state.seen.filter(n=>n===recent||!pool.some(cd=>cd.n===n));
      fresh.push(...pool.filter(cd=>cd.n!==recent));
    }
    const {row,n}=pick(fresh),[title,text,a,x,b,y]=row.split('|').map(t=>t.replaceAll('{人}',()=>contactName(c)));
    function choice(label,text,gain){
      const result={text,need:{social:gain*2},friendship:gain};
      return {label,out:[result,result]};
    }
    return {n,kinId:c.id,title,text,a:choice(a,x,2),b:choice(b,y,1)};
  }
  function resolve({cd,o}){
    const c=socialState.contacts.find(c=>c.id===cd.kinId);if(!c)return;
    c.affinity=clamp(c.affinity+o.friendship);c.lastContact=sim.t;
    addSocialMemory(c,cd.title,o.text);contactsSig='';
  }
  const fits=cardFits;
  const familyCards=new Set(CARDS.filter(cd=>/爸|妈|父母|一家三口/.test(JSON.stringify(cd))));
  cardFits=function(cd,context){
    if((strained()||orchard()&&cd.at==='spring_test')&&familyCards.has(cd))return false;
    return fits(cd,context);
  };
  return {orchard,farmer,letter,familyLetter,visitExchange,changeNote,switchRoute,holiday,holidayChat,strained,group,exchange,chance,resolve};
})();
