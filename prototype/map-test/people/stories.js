const peopleStories=(()=>{
  const orchard=()=>lifeFlags.orchardRoute==='orchard';
  const farmer={id:'orchard_guide',name:'桑禾',look:doll.normalize({...doll.PRESETS.f,name:'桑禾',hair:'#674239',top:'#be6739',bottom:'#4d7563',acc:[]})};
  const strained=()=>socialState.contacts.some(c=>c.family&&c.kin&&c.affinity<45);
  function letter(){
    if(orchard())return {name:'桑禾',title:'信封里有一片梨花',springFarm:true,lines:[
      '还记得集市上那箱梨吗？你一个个挑，把有磕碰的全买走了。说是要熬梨膏，好的留给别人。',
      '我是卖梨的桑禾。下个月我得去县里学修农机，果园贴了半个月告示，来问的全是想摘梨的。你愿不愿意来接手？收成归你，就一件事，东头那棵歪脖子树先别砍。',
      '机票夹在信封里。到茵菲谷后沿着小溪往右走，我在农舍门前等你。']};
    if(!contactFor('mom'))return null;
    if(contactFor('mom').kin&&group(contactFor('mom'))==='plain')return {from:'mom',title:'农庄的地址',springFarm:true,lines:['今年农庄忙，想请你来搭把手。机票买好了。','到了沿溪往右走，我在农舍门口等你。']};
    if(group(contactFor('mom'))==='tense')return {from:'mom',title:'茵菲谷的钥匙',springFarm:true,lines:['农庄今年缺人手。想来看看就来，车票和机票都买过了。','上回话没说好。这次先说地里的事，别的等你想聊再聊。','沿溪往右走，我在农舍门口。']};
    if(group(contactFor('mom'))==='distant')return {from:'mom',title:'茵菲谷缺人手',springFarm:true,lines:['不知道你有没有空。农庄缺人，机票夹在信里。','要是来，沿溪往右走。我在农舍门口等。']};
    return null;
  }
  function changeNote(){
    if(lifeFlags.mail?.box?.some(l=>l.springFarm))return '未拆的农庄来信将换成新寄件人的信。';
    if(springFarm.state.unlocked)return '会收到交接信，保留已读信件、地块、动物和账本。';
    return '一切都会与之前不同，确定吗？';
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
    if(c.family)return c.affinity<20?'tense':c.affinity<45?'distant':c.affinity<70?'plain':'warm';
    if(['brother','sister'].includes(c.kin))return 'older';
    if(['youngerBrother','youngerSister'].includes(c.kin))return 'younger';
    return c.affinity<20?'new':'friend';
  }
  function exchange(c,local=false){
    if(c.family)return voice(c,'local').map(t=>t.replace(/^>/,''));
    const g=group(c);
    const key=local&&talk[g+'Local']?g+'Local':sim.place==='spring_test'&&!local&&Math.random()<.35?'farm':g;
    // Custom acquaintances and friends already drew a channel-specific conversation.
    // Only override it for a story scene. Keep the short local/holiday exchanges.
    if(!local && (key==='new'||key==='friend'))return null;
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
  // Each row contains text, call, video, face-to-face, late night, letters, and two incidents.
  const voices={
    mom:{
      warm:[
        '给你发个菜谱|妈，这是付款码|哎呀，等会儿！','听听锅里这声儿|炸藕盒！|耳朵还挺好使','看我剪的刘海|你先把手拿开|不行，你先保证不笑','给你剥了个橘子|怎么只剩半个了|我替你试试酸不酸','怎么还亮着呢|你怎么也没睡|……|+咱俩谁也别说谁了',
        '棉袄口袋里那五块钱，我洗了三回才发现。还是你的，过来凭票领取。','我把你小时候那床小被子拆了，里头缝着一张糖纸。你可真会藏。','回信写了一半，锅开了。回来一看，刚才还在想你，纸上写的却是两勺生抽。',
        '半袋栗子|{人}说路过栗子摊，问我还吃不吃。|多买点|两个人隔着电话约好了谁剥谁吃。|只要半袋|袋口折了三折，里面一颗焦的都没有。',
        '老照片|{人}想把我的锅盖头发到群里。|我挑一张|挑了半天，还是锅盖头最好笑。|别发了|照片私发给了我，附赠她当年的爆炸头。'],
      plain:[
        '地址再发一下|上回那条还在|找到了，行','喂，听得见吗？|听得见|我问问，你那床单多宽？','镜头往下点|这样？|对，就是这个牌子的锅','这盘还吃吗？|留着吧|那我盖起来','还没睡啊|马上了|明天不用早起吗',
        '前几天收柜子，翻出来两套床单。你量量床，合适就给你寄。','楼下新开了家面馆，汤挺咸。你上次问的那家搬到桥西去了。','信收到了。你说的那种豆子，我在市场问过，得等下个月。',
        '换窗帘|{人}发来两块布样。|选浅色|她说跟她想的一样。|选深色|又收到一张布样，这回是在太阳底下拍的。',
        '饭点|{人}问周末要不要添双筷子。|去吃饭|说好六点开饭。|不去了|她回了个好，转头发来菜单。'],
      distant:[
        '在吗|在，有事？|上次那把伞是你的吗','喂，我没打扰你吧|没有|噢……其实也没什么事','能看见吗？|能|那就好，我试试新手机','你坐吧|不了，站会儿就走|噢，好','睡了吗|还没 有事吗|没什么 你忙吧',
        '不知道地址换没换，先寄这张试试。收到的话，回个字就好。','你留在柜子里的书我没动。要寄过去的话，告诉我一声。','信看过了。你说最近忙，那我就不打电话了。',
        '空白语音|{人}发来一段只有风声的语音。|问问怎么了|原来是走路时碰到了。|等她再发|过了一会儿，那条语音被撤回了。',
        '旧伞|{人}问门边那把伞还要吗。|先留着|她说放回门后了。|不用了|对话停在一个好字上。'],
      tense:[
        '怎么又不回消息|我刚看到|我看你一直在线','别急着挂，我还没说完|这件事已经说过了|你每次都这么说','转过去让我看看屋里|我不想给你看|这也不能看？','你先听我说完|上次我听完了，这次能让我说完吗','你是不是又熬夜了|……|+这个就不用你管了吧',
        '我知道你不想听我念叨。上次那件事，我还是有我的看法。先写到这儿吧。','你说别再把你的事告诉亲戚。你姨昨天又问，我说让她自己问你。','信我看了两遍。你说不想再谈这件事，我有几句话写了又划了。就这样吧。',
        '替我答应了|{人}已经替我约好了周末见面。|自己改时间|我直接联系了对方，定了方便的时间。|这次不去|我把“不去”发了出去，没再补理由。',
        '群里的消息|{人}在亲戚群里提了我的私事。|请她撤回|消息撤了，底下还剩几个问号。|先关提醒|手机安静下来，终于吃完了这顿饭。']
    },
    dad:{
      warm:[
        '猜我钓了几条|零条|你是不是在河边装了监控','喂？听见没？|听见了，你别喊|我问你听见鸟叫没！','看见这条鱼没？|爸，镜头里只有你的鼻子|那鱼呢？','来，帮我扶一下|你又修什么呢|你小时候那把小板凳','你也没睡？|也？|嘘，球赛还有五分钟',
        '车铃换好了。你一按它，楼下那只黄狗还跟小时候一样，追着车跑。','今天钓了两条。小的放了，大的没钓上来。别跟别人说我吹牛。','信收到了。你画的路线我照着走了，确实近。算你赢一回。',
        '河边战报|{人}发来一条鱼的照片，说足有两斤。|请他称称|连盆一斤八两。他说秤坏了。|夸他厉害|立刻收到了八个角度的鱼。',
        '修板凳|{人}翻出了我小时候坐的小板凳。|留着一起修|他把砂纸分成两份，拍给我看。|让他先试坐|收到了一张四条腿各朝一边的照片。'],
      plain:[
        '到地方回个信|到了|收到','喂，那个扳手在你那儿吗？|不在|行，我再找找','你瞧这颗螺丝|看不清，往后拿点|这下行了吧','这把椅子有点晃|我换一把|明天我紧紧','还没歇？|快了|行，明天再说',
        '上次说的公交车改道了。下次来，在邮局门口下，少走一站。','院里的水管换过了。你放在那儿的东西我装了一箱，没扔。','你问的尺寸量了。宽六十，连把手六十三，记得给门留点地方。',
        '换乘|{人}说常坐的那班车改道了。|问新站名|他发来一张站牌照片。|自己查|查好路线，顺手也发给了他。',
        '工具箱|{人}问借走的卷尺放哪儿了。|提醒他看抽屉|找到了，跟说明书捆在一起。|回头一起找|他在箱子上贴了张纸条。'],
      distant:[
        '号码没换吧|没换|好，存一下','是我。现在方便吗？|您说|没事，刚才拨错了','喂？怎么黑的？|我没开摄像头|噢，那就这样说吧','东西在门后|看到了|那我先走了','这么晚还在忙？|嗯|行，不耽误你',
        '这封信跟旧证件一起寄。数过了，一共三张。你收好。','老屋换了锁。钥匙放在门卫那里，报名字就能取。','收到。你上封信里提到的事，我记下了。',
        '旧证件|{人}问几张旧证件往哪寄。|给个地址|他回了一个快递单号。|下次去拿|东西放在了门卫室。',
        '一个号码|{人}换了新号码，只发来姓名。|回个收到|过了几分钟，他也回了收到。|存进通讯录|两个号码并排留着。'],
      tense:[
        '上次我说的你办了没有|我自己有安排|又是这句话','先别挂，听我说两句|爸，别又说工作的事|那还有什么好说的','你旁边是谁？|我不想开着镜头聊这个|那就挂了吧','你还打算躲到什么时候？|今天不谈这个|+我先出去一下','明天不上班？|我心里有数|有数就不会还醒着了',
        '那天说到一半你走了。我还是那句话，换工作的事，你再想想。','你托人带的话我收到了。以后有事直接写给我，不用别人传。','看了你的信。意见不同，这事先放着。你要的材料另寄。',
        '替我投的简历|{人}说已经把我的简历递出去了。|自己联系对方|我说明了情况，也拿回了简历。|请他停下|我说了两次，他才说听见了。',
        '一通长电话|{人}又问起我不愿谈的那件事。|说清楚再挂|这次我没等他替我下结论。|现在就挂|铃声又响了一次。我把手机翻了个面。']
    }
  };
  const levels=['tense','distant','plain','warm'];
  const profile=c=>voices[c.family][group(c)];
  const level=c=>levels.indexOf(group(c));
  const guarded=c=>!!c?.family&&level(c)<2;
  const custom=()=>socialState.contacts.some(c=>c.family&&c.kin);
  const reason=(c,k)=>'parent_'+c.id+'_'+group(c)+'_'+k;
  for(const [who,name] of [['dad','爸爸'],['mom','妈妈']]){
    for(const [i,tier] of levels.entries()){
      const names=[
        ['又被追问了','说出了自己的想法','给自己留点空间','年夜饭上有点僵'],
        ['客气得像外人','多说了一句','松了口气','拜了个早年'],
        ['聊了点家常','有来有往','按自己的安排来','一起吃年饭'],
        ['聊得舍不得挂','有了共同的小秘密','被尊重了','一起守岁']
      ][i];
      names.forEach((text,k)=>{
        ML['parent_'+who+'_'+tier+'_'+k]={name:name+' · '+text,emo:i<2&&(k===0||k===3)?'sad':i===3?'happy':'fine',pts:i===2?1:2,min:k===3?180:75};
      });
    }
  }
  function nextLine(c,key,rows){
    const history=(lifeFlags.parentLines||={}),id=c.id+'_'+group(c)+'_'+key;
    const i=((history[id]??-1)+1)%rows.length;history[id]=i;return rows[i];
  }
  const more={
    mom:[
      ['发个定位给我|我到家了|我问的是你在哪儿','你怎么把我电话按掉了？|我在忙|忙到回不了一句？','你把镜头打开|今天不想开|那你接什么视频？','你别动我的包。|我只是把椅子拉开。'],
      ['那件外套还寄吗|不用了，谢谢|好的','听得见吗？|嗯|我就确认一下快递到了没。','你那边画面卡了|要不先挂了？|好。','杯子在上层。|好，谢谢。'],
      ['明天降温，记得收衣服|早收了|行','电话里听着怎么有回声？|在楼道呢|进屋再说吧。','你看这个颜色行吗？|镜头里有点偏黄|那我白天再拍。','还有半壶水。|我自己倒。'],
      ['刚才那张别存！|晚了 已设成壁纸|换掉！！','猜我现在在哪儿？|听见叫卖声了，菜场？|啧，一下就猜着了。','把脸凑近点|怎么了？|想隔着屏幕捏一下。','尝一口。|你先说这回放的糖还是盐。']
    ],
    dad:[
      ['你给我回个电话|有事就这儿说|打字说不清','我不想在电话里跟你吵。|那就到这儿吧。','镜头怎么又关了？|我说过了，不拍。','你坐下。|我站着也能听。'],
      ['包裹到了回个1|1|好','刚才电话断了。|嗯，还有事吗？|没了。','我这边能看见你了。|嗯。|行，那我关了。','车在楼下。|我自己走就行。'],
      ['车票买好没|买了|记得到站取票','刚开免提了，你再说一遍？|我说下周二。|记下了。','你看这根线接哪儿？|拍一下背面。|等我翻过来。','门轴又响了。|油在抽屉里。'],
      ['发你一张我年轻时候的照片|你这头发！|当年可流行了','别挂，听听我新学的曲子。|爸，先把收音机关了。|怎么听出来的？','看到我后面没？|风筝！|还认得啊？你画的那只。','伸手。|又是硬币？|这次你猜在哪只手。']
    ]
  };
  function voice(c,kind){
    const lines=profile(c),late=hour()>=22||hour()<5;
    const i={text:0,call:1,video:2,local:3}[kind];
    const trait=personalityOf(c);
    const style=trait.care>25?0:trait.social>25?1:trait.sensitivity>25?2:3;
    const extras=[
      ['这事我已经定了。','记得给个信。','我把时间写下来了。','我都安排好了，你只管来。'],
      ['别躲着，话说完。','对了……算了。','下次见了面接着聊。','再聊五分钟呗。'],
      ['你这话什么意思？','我是不是说多了？','我刚才没说重吧？','你笑了？那我就放心了。'],
      ['行，到这儿吧。','嗯。','就这些。','顺手的事，别谢来谢去。']
    ];
    const row=late&&kind==='text'?lines[4]:nextLine(c,kind,[lines[i],more[c.family][level(c)][i]]);
    const out=row.split('|').map((s,j)=>s.startsWith('+')?s.slice(1):j%2?s:'>'+s);
    const close=extras[style][level(c)];
    if(!late&&kind!=='local'&&out.length===2)out.push('>'+close);
    if(!late&&kind==='call'&&trait.social< -25&&level(c)===3&&row===lines[1]){
      return c.id==='dad'?['>我路过，东西搁门口了。','爸，你家到我这儿得倒两趟车。','>……车上有座。']:['>围巾是织剩的线，别嫌颜色杂。','怎么还绣了我的名字？','>省得你又弄丢。'];
    }
    if(!late&&kind==='text'&&trait.care>25&&trait.social>25&&level(c)===3&&row===lines[0]){
      return c.id==='mom'?['>周六我给你订了车票','可我还没说要回去呀','>啊？我连你爱吃的菜都买了','下次先问我一声嘛']:['>你那台电脑我替你看好了','爸，我还没打算换','>先别急着买，我去跟人家讲讲价'];
    }
    return out;
  }
  function familyLetter(c,reply=false){
    if(!c.family||!c.kin&&!orchard())return null;
    const lines=profile(c),note=nextLine(c,reply?'reply':'mail',reply?[lines[7],lines[5],lines[6]]:lines.slice(5,8));
    return {who:c.id,title:contactName(c)+(reply?'回信了':'寄来一封信'),lines:[note]};
  }
  const events={
    arrive:['新年好','进门了','路上顺利吗','总算见到你啦'],
    couplets:['贴歪了','这张贴哪儿','帮忙看看高低','去年那张还贴反了呢'],
    dumplings:['别碰这盘','馅在那边','还要面皮吗','猜猜哪只是我包的'],
    lunch:['吃饭别看手机','筷子在那儿','再添点醋吗','最后一个归你'],
    envelope:['钱的事回头再算','红包放桌上了','今年照旧','拿好，别又塞回来了'],
    questions:['工作的事想好了没','最近还好吧','最近忙什么呢','有没有好玩的事说给我听'],
    feast:['这事还没说完','菜齐了','汤还热着','快尝尝这盘'],
    gala:['把声音关小点','遥控器给你','看哪个台','这段咱俩都会背了'],
    countdown:['过年了就别再争了','新年好','零点了','快许个愿'],
    bedtime:['明天别又起不来','灯关一下','早点休息','明早让你睡个够']
  };
  function holiday(id,where){
    if(!custom()||!events[id])return null;
    const lines=[];
    for(const who of ['mom','dad']){
      const c=contactFor(who),i=level(c);
      let text=events[id][i];
      if(who==='dad')text={
        arrive:['别又一见面就走。','来了啊。','今天挺早。','过来，给你看个好东西。'],
        couplets:['不是让你往左点吗？','我拿梯子。','我扶着。','今年换我站远处指挥。'],
        dumplings:['照我说的包。','面粉在柜子里。','我擀皮。','我这只怎么又漏了？'],
        lunch:['坐有坐相。','醋在手边。','这盘刚出锅。','吃出硬币没有？'],
        envelope:['别乱花。','你那份也在。','收好了。','我可没藏私房钱啊。'],
        questions:['你听进去没有？','也没什么要问的。','单位离得远吗？','你上回讲到哪儿了？'],
        feast:['吃完再谈。','我吃好了。','我去盛饭。','我把鱼肚子留给你了。'],
        gala:['这有什么好笑的。','随便看吧。','新闻播完了。','这句我来学！'],
        countdown:['明年别再让我操心了。','过年好。','听，敲钟了。','快看，窗外那个大的！'],
        bedtime:['几点了还不睡？','门记得锁。','明早见。','还看球不？我给你留个座。']
      }[id][i];
      lines.push([who,text]);
      if(id==='questions'||id==='countdown')lines.push(['me',id==='questions'?['今天不谈这个。','还行。','跟去年差不多。','等我喝口水，慢慢说。'][i]:['嗯。','新年好。','过年好！','新年快乐！'][i]]);
    }
    return {lines,diary:(where==='farm'?'在农舍':'在家')+'过年。'+contactName(contactFor('mom'))+'说：“'+lines[0][1]+'”',mood:null};
  }
  function holidayMood(){
    if(!custom())return addMood('cnyFamily',{words:false,diary:false});
    for(const id of ['mom','dad'])addMood(reason(contactFor(id),3),{words:false,diary:false});
  }
  function holidayChat(c){return custom()?exchange(c,true):null;}
  const originalChat=chatItem;
  chatItem=function(kind,who,via,id,incoming){
    const item=originalChat.apply(this,arguments),c=socialState.contacts.find(p=>p.id===item.contactId);
    if(!c||!['call','text','video'].includes(kind)||(!c.kin&&!(orchard()&&c.family)))return item;
    const lines=c.family?voice(c,kind):exchange(c);
    if(!lines)return item;
    const title=lines[0].replace(/^>/,'').slice(0,12);
    item.talk.end=item.talk.end.replace(item.talk.title,title);
    Object.assign(item.talk,{title,lines:c.family?lines:lines.map((s,i)=>i%2?s:'>'+s),id:c.family?reason(c,0):null,mood:null});
    c.lastTopic=title;return item;
  };
  const prompts={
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
    const pool=(c.family?profile(c).slice(8):prompts[key]).map((row,i)=>({row,n:'family_'+(c.family||'')+key+'_'+i}));
    const fresh=pool.filter(cd=>!state.seen.includes(cd.n));
    if(!fresh.length){
      const recent=state.seen.filter(n=>pool.some(cd=>cd.n===n)).at(-1);
      state.seen=state.seen.filter(n=>n===recent||!pool.some(cd=>cd.n===n));
      fresh.push(...pool.filter(cd=>cd.n!==recent));
    }
    const {row,n}=pick(fresh),[title,text,a,x,b,y]=row.split('|').map(t=>t.replaceAll('{人}',()=>contactName(c)));
    function choice(label,text,gain){
      const result={text,need:{social:gain*2},friendship:gain};
      if(c.family){
        const k=gain===2?1:2;
        result.id=reason(c,k);result.mood=ML[result.id];
        if(k===2&&guarded(c))result.friendship=0;
      }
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
    if(familyCards.has(cd)){
      const text=JSON.stringify(cd);
      if(orchard()&&cd.at==='spring_test'||['dad','mom'].some(id=>guarded(contactFor(id))&&(/父母|一家三口/.test(text)||text.includes(id==='dad'?'爸':'妈'))))return false;
    }
    return fits(cd,context);
  };
  return {guarded,custom,holidayMood,voice,orchard,farmer,letter,familyLetter,visitExchange,changeNote,switchRoute,holiday,holidayChat,strained,group,exchange,chance,resolve};
})();
