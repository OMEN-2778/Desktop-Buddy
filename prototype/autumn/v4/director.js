// V4 runs on the actual map, with its own beta save namespace.
// Saved conversation rotation lists originally used each opening line as its key.
const LIWEI_CHAT_OPENING_REVISIONS = new Map([
  ["门牌是巷还是弄？", "你家门牌，是巷还是弄？"],
  ["听得见吗？我刚才一直对着笔帽说话。", "喂，听得见吗？刚才一直对着笔帽说话来着。"],
  ["有个事我一直想问。那天我一开口，你是不是已经想关门了？", "有件事一直想问。那天我刚开口，你手是不是已经搭在门上了？"],
  ["你上次说那句我没记全。我给你念一遍，你听听像不像你的话。", "你上回说那句我没记全，念给你听听，像不像你说的。"],
  ["问话冷场了呢？", "问着问着冷场了怎么办？"],
  ["你那本子怎么两头都写？", "你那本子怎么正着写、倒着也写？"],
  ["我能直接问一句“是你干的吗”？", "能直接问一句“是你干的吗”？"],
  ["你怎么老带两支铅笔？", "你怎么老揣两支铅笔？"],
  ["兜里揣的什么？", "兜里鼓鼓囊囊的，揣的啥？"],
  ["你刚才停在路口看什么？", "刚才站路口半天，看什么呢？"],
  ["等人的时候你都干嘛？", "你等人那会儿都干嘛？"],
  ["我们问的这几个人说法都不太一样哎。", "咱问的这几个人，说法对不上啊。"],
  ["你发我的是个句号哎。", "你就发我个句号啊？"],
  ["回执下来了，我家那张纸还用天天带着吗？", "回执下来了，我家那张纸还用天天带身上吗？"],
  ["翻到头一页了，写着“登门，措辞委婉”。", "刚才翻到本子头一页，上头写着“登门，措辞委婉”。"],
  ["今天有人问我接不接寻物。我说接，他让我找我的眼镜。", "今儿有人问我接不接寻物。我说接，他让我找我的眼镜。"],
  ["有张照片洗了两份，我留哪张？一张山清楚，一张你清楚。", "有张照片洗了两份，留哪张？一张山清楚，一张你清楚。"],
  ["刚睡醒，以为还有个人没问。", "刚睡醒，迷迷糊糊总觉得还有个人没问。"],
  ["我家门牌还揣着呢？", "我家门牌你还揣兜里呢？"],
  ["我以后要是碰上可疑的文件呢？", "以后我要是再碰上可疑的文件呢？"],
  ["山顶上那阵风，你后来还想过吗？", "山顶上那阵风，你后来还想起来过吗？"],
  ["你休息日也记笔记吗？", "你歇班也记笔记？"],
  ["今天没带本子？", "今儿没带本子？"],
  ["上次我说要学查案来着。", "上回我说要跟你学查案来着。"],
  ["我现在听见敲门还是会想起你。", "我现在听见敲门声，还是会先想到你。"],
  ["你那件大衣是不是又补过了？", "你这件大衣是不是又补过了？"],
  ["你那边还能看见烟吗？", "你那边还能瞅见烟吗？"],
  ["你说今天这天能看多远？", "今天这天，看着能望多远？"],
  ["门口那张照片要删吗？", "门口拍那张要删吗？"],
  ["给你发个定位，下回不用在路口数台阶。", "定位发你了，下回别站路口数台阶。"],
  ["刚上了趟山。隔着灰都能看见对面屋顶了。", "刚上了趟山。隔着灰，对面屋顶倒都看得见了。"],
  ["我刚从山顶下来，路过食堂想进去热闹热闹。", "刚从山顶下来，路过食堂想着进去热闹热闹。"],
  ["材料想跟你对一遍。下午行吗？", "材料我想跟你再对一遍，下午方便吗？"],
  ["我刚才说“已经处理”，你别误会，是有人接手了。", "我刚说“已经处理”，你别误会，意思是有人接手了。"],
  ["有人替你来问进度吗？", "最近有人替你来问进度吗？"],
  ["等一下，别挂。我把办公室门关上。", "等一下，别挂，我把办公室门带一下。"],
  ["给我句准话？", "能给我句准话吗？"],
  ["你也会忘记回人电话？", "你也会忘了给人回电话？"],
  ["你说的“稍等”到底是多久？", "你平时说的“稍等”，到底算多久？"],
  ["要是大家都催你先办自己的呢？", "要是大伙儿都催着先办自己的呢？"],
  ["这茶还有味儿吗？", "这杯茶还有味儿吗？"],
  ["你开会也站门边？", "你开会也站门边啊？"],
  ["这叠纸上怎么夹了个发卡？", "这叠纸上怎么夹着个发卡？"],
  ["你看起来像是在心算。", "看你这架势，像在心算。"],
  ["回执留哪联？", "回执留哪一联？"],
  ["给你发一长串会不会不方便看？", "一次发一大串，你会不会看着费劲？"],
  ["孩子的诊费我让财务单列了。", "孩子的诊费，我让财务先单列出来了。"],
  ["文件也带来了？", "还顺手把文件抱来了？"],
  ["刚关了半小时手机。", "我刚把手机关了半小时。"],
  ["有句话当时没说好。你肯跑那一趟，是帮了我。", "有句话先前没顾上好好说。那天你肯跑一趟，确实帮了我大忙。"],
  ["你留的那支笔还挺好写，哪儿买的？", "你上回落我这儿那支笔挺顺手，哪儿买的？"],
  ["想听个笑话吗？我休息日列了张“休息计划”。", "听个笑话吗？我休息日正经列了张“休息计划”。"],
  ["还怕接陌生电话吗？", "现在还怵接陌生电话吗？"],
  ["开完会以后你怎么喘口气？", "开完会你一般怎么缓口气？"],
  ["跟你说声，我家的文件终于能塞回抽屉了。", "跟你说声，我家里那堆文件终于能塞回抽屉了。"],
  ["你会把以前说错的话翻出来听吗？", "你会把以前说错的话翻出来琢磨吗？"],
  ["今天有空喝茶？", "今儿有空坐下喝杯茶了？"],
  ["你知道我头一回见你觉得你像什么吗？", "知道我头一回见你，觉得你像什么吗？"],
  ["你这张纸怎么只有一行字？", "你这张纸上怎么就一行字？"],
  ["如果哪天又意见不一样怎么办？", "往后哪天咱俩意见又拧着怎么办？"],
  ["今天的账有人来看吗？", "今天的账有人来核吗？"],
  ["新住处找得到路了吗？", "新住处那边路认熟了没？"],
  ["你怎么回了我两个“好”？", "你怎么连着回了我两个“好”？"],
  ["公示贴上去了，有人拿着笔当场圈了一项。", "公示刚贴上去，就有街坊拿笔当场圈了一项。"],
  ["到新地方头一天，我出门拿了两串钥匙。", "到新住处头一天，我出门揣了两串钥匙。"],
  ["杯垫你摆的？", "这杯垫是你摆齐的？"],
  ["吃辣吗？", "吃辣不？"],
  ["我孙子非说汤面里能加冰块，你评评理。", "我那孙子非说热汤面里能丢冰块，你来评评理！"],
  ["帮我想想，老式饭盒那扣子叫什么？", "快帮我想想，老式铁饭盒旁边那俩扣子叫啥来着？"],
  ["锅盖上那只碗是给晚来的留的。", "锅盖上扣着那只碗，是给晚来的留的啊。"],
  ["郑叔，面坨了。", "郑叔，面放坨了。"],
  ["你怎么听脚步就知道谁来了？", "您怎么光听脚步声就知道是谁来了？"],
  ["围裙口袋里怎么叮当响？", "您围裙兜里怎么叮当响呢？"],
  ["人多的时候你记得住谁点什么？", "饭点人那么多，您真记得住谁点的啥？"],
  ["勺把都亮了。", "您这勺把都磨亮了。"],
  ["这个小板凳怎么一条腿颜色不一样？", "这小板凳怎么一条腿色儿不对？"],
  ["你一边择菜还一边叹气。", "郑叔，怎么一边择菜一边叹气？"],
  ["那碟醋怎么单搁着？", "那碟醋怎么单放边上？"],
  ["葱也算菜钱啊？", "葱花也单算菜钱啊？"],
  ["你刚发的是菜谱？", "郑叔，您刚发我这串是菜谱吗？"],
  ["郑叔，孩子那根冰棍买上没有？", "郑叔，孩子念叨那根冰棍买上了吗？"],
  ["郑叔，碗。", "郑叔，给您碗。"],
  ["饭盒扣紧了！", "饭盒扣紧啦！"],
  ["我称了两份面，怎么看都是左边多。", "我刚称了两份面，左看右看都是左边这份多。"],
  ["你以前坐的那条凳子我又拧了一遍。", "你以前常坐那条板凳，我刚又拿螺丝刀拧了一遍。"],
  ["问你个事，给人写地址，字得多大？", "问你个事儿，信封上写地址，字得写多大才合适？"],
  ["上回那顿怎么还？", "上回那顿饭我怎么还您？"],
  ["我照你说的煮了面，总觉得差个味儿。", "我照您的法子煮了面，总觉得差口香味儿。"],
  ["你还爱捡旧螺丝吗？", "您现在还爱顺手捡旧螺丝吗？"],
  ["今天想吃点软乎的。", "今天胃口一般，想吃点软乎的。"],
  ["小碗收起来了？", "那几个小碗收起来啦？"],
  ["上回那口热汤，真救了我。", "上回那口热汤，真把我救回来了。"],
  ["你讲老事总记得谁坐哪。", "您讲以前的事，怎么总记得谁坐哪桌？"],
  ["你怎么把菜叶子叠得那么整齐？", "您怎么把白菜叶码得这么齐整？"],
  ["工资发了你先买的什么？", "工资一发，您头一样买的啥？"],
  ["修车摊开张第一单修的啥？", "修车摊开张头一单，修的什么？"],
  ["怎么发个空碗？", "怎么发张空碗照片过来？"],
  ["那张饭票还能留着吗？", "食堂那张旧饭票我还能留着吗？"],
  ["刚才工友把饭钱给补上了，我本来都没催。", "刚有几个工友把先前的饭钱补上了，我压根没催过。"],
  ["有客人推车来，开口就叫“师傅”。我半天才应。", "刚有客人推着车过来，张嘴就喊我“师傅”，我愣半天才应。"],
  ["给您留座了。", "郑叔，给您留着座呢。"],
  ["见着我的蓝本没？", "见着我那蓝本没有？"],
  ["跟你确认一下，等候室那扇小窗关紧了吗？", "跟你核实一下，等候室那扇小窗关严了没？"],
  ["你要是过来，别特意买水果。", "你要是顺路过来，千万别买水果。"],
  ["听见这动静了吗？", "听见这动静没？"],
  ["进门得敲几下？", "进您诊室得敲几下门？"],
  ["你累的时候也这么短句子吗？", "您累的时候说话也这么简短吗？"],
  ["你写字我怎么有点认不全？", "您开的字条我怎么认不全？"],
  ["候诊的人老问还有多久，你烦吗？", "候诊的人老来问还得等多久，您不烦吗？"],
  ["杯子上怎么两根皮筋？", "杯子上怎么套了两根皮筋？"],
  ["这椅子上贴个叉干嘛？", "这把椅子上贴个叉干嘛？"],
  ["我帮你把这些纸按人名排？", "要不要我帮你把这些单子按人名排一下？"],
  ["你门后还挂着把小扫帚。", "你门后头还挂着把小扫帚啊。"],
  ["接诊数发你？", "接诊统计发您？"],
  ["挂号纸上这横线是杠还是一？", "挂号纸上这道横线，是横杠还是数字一？"],
  ["底单褪色了一个角。你当时怎么想起来留着的？", "底单边角都褪色了，您当初怎么想起来留着的？"],
  ["我给蓝本包了个红皮。", "我给蓝本包了层红书皮。"],
  ["有空听我抱怨十秒钟吗？", "有空听我抱怨十秒钟不？"],
  ["猜谁把我午饭盒换成了铅笔盒？", "猜猜谁把我午饭盒换成了铅笔盒？"],
  ["今天我准时吃了顿饭，值得通知个人。", "今儿我准点吃了顿午饭，觉得值得通知个人。"],
  ["今天歇过了吗？", "今天歇过一会儿没？"],
  ["你有什么不想被问的问题？", "您最不爱听病人问什么？"],
  ["你窗台那盆花是谁养的？", "您诊所窗台那盆花到底是谁在养？"],
  ["还记得第一次去诊所你嫌我们堵路吗？", "还记得头一回上诊所，您嫌我们挡路吗？"],
  ["换眼镜啦？", "换新眼镜啦？"],
  ["你把门口的钟拨快了吗？", "门口那表你拨快了？"],
  ["我看你终于把那支坏笔扔了。", "看你总算把那支坏笔扔了。"],
  ["你也有下班不肯说话的时候？", "你也有下班一个字不想说的时候？"],
  ["新来的雾化机好用吗？", "新到的雾化机使着顺手吗？"],
  ["诊所那边要我帮你问问药价吗？", "诊所那边，要我顺路帮你问问药价吗？"],
  ["这会儿方便聊吗？", "这会儿方便说话吗？"],
  ["那天你写瓶盖用的笔掉色吗？", "那天写药瓶盖的记号笔掉色吗？"],
  ["新机器到了，我在给插头贴号。", "新机器到了，我正给插头挨个贴号。"],
  ["我想请你帮我算一遍药的单价，两种包装。", "麻烦你帮我核一遍药的单价，两种规格的包装。"],
  ["表也摘了？", "连手表都摘了？"],
  ["上山绕开那段碎石。", "上山绕开坡口那段碎石。"],
  ["我打错了？这屏上字小得跟蚂蚁似的。", "我拨错了？这屏幕字小得跟蚂蚁爬似的。"],
  ["问你件小事，你记原话还是记大意？", "问你个事，你平时记人说话，记原话还是记大意？"],
  ["收音机又坏了？", "收音机又罢工了？"],
  ["下雨天山路还认得清吗？", "下雨天走山路，路还认得清吗？"],
  ["您桌上那枚垫圈有用？", "您桌上压着那枚铁垫圈，还有用？"],
  ["怎么判断一个人真懂炉子？", "怎么一眼看出来一个人真懂不懂炉子？"],
  ["您不揣兜啊？", "天冷，您不把手揣兜里？"],
  ["这壶嘴缺了块。", "这壶嘴豁了块口子。"],
  ["你们父女吵起架谁先停？", "你们父女俩吵起架，一般谁先停？"],
  ["能借支笔吗？", "能借您支笔用用吗？"],
  ["刚那条语音没声。", "您刚发那条语音没录上声。"],
  ["我该怎么称呼您？总打程先生好像怪怪的。", "我平时该怎么称呼您？老打“程先生”怪生分的。"],
  ["您当时要是没等到人来问呢？", "您当时要是真没等到人上门问呢？"],
  ["鞋随便搁。", "鞋您随便搁就行。"],
  ["你家门牌那事……", "你家门牌那档子事……"],
  ["我练着把手机字调大了。", "我刚摸索着把手机字号调大了。"],
  ["我刚听见一声哨，差点下意识去摸工帽。", "刚听见一声尖哨，我手差点下意识往头上摸工帽。"],
  ["问你，年轻人还留旧日历吗？", "问你一句，你们年轻人还留着旧日历不？"],
  ["现在还说“早知道”吗？", "您现在还常念叨“早知道”吗？"],
  ["今天想跟您说件小事。", "今儿想跟您聊件小事。"],
  ["算盘您还留着？", "那把老算盘您还留着？"],
  ["要我给您捎点什么？", "下回过去，要我给您捎点啥？"],
  ["您说城小。", "您以前总说这城小。"],
  ["您会跟别人讲自己的错事吗？", "您平时会跟外人提自己的错事吗？"],
  ["你把螺帽摆得一排排的。", "您怎么把螺帽摆得一排排的？"],
  ["您觉得我当时那句话太重吗？", "您觉着我当时那句话说太重了吗？"],
  ["换了地方还起那么早？", "换了住处还起这么早？"],
  ["街上这么静，您习惯吗？", "街上静成这样，您习惯吗？"],
  ["头像上是个零件？", "您头像上拍的是个零件吗？"],
  ["您怎么打一行空一行？", "您打字怎么总空一行？"],
  ["刚收拾行李，有把山屋的旧钥匙还在衣袋里。", "刚收拾行李，衣兜里摸出把山上小屋的旧钥匙。"],
  ["有人来问机器还没卖掉怎么办，我把他名字和数都抄了。", "有人来问厂里机器还没卖掉怎么办，我把名字和数目全抄下来了。"],
  ["钥匙这回我收着。", "钥匙这回我来收着。"],
  ["帮我记个数，十三。", "快帮我记个数，十三！"],
  ["上回你说门会响，推的时候还是关的时候？", "上回你说那门咯吱响，是往里推着响，还是往回关着响？"],
  ["我手套落你那儿没有？一只。", "我劳保手套落你那儿没？就一只。"],
  ["箱子不沉啊？", "天天拎这么大个工具箱，不沉啊？"],
  ["维修单上怎么画了只鱼？", "你那张报修单上怎么画了条鱼？"],
  ["我想学会修自己的椅子。", "我也想学着自己修椅子。"],
  ["你说“马上修好”，一般多久？", "你嘴里说的“马上修好”，一般得等多久？"],
  ["袖子又补了？", "袖子又打补丁啦？"],
  ["这把尺子怎么少一头？", "你这把尺子怎么断了一头？"],
  ["你为什么把螺丝放杯盖里？", "怎么把螺丝全搁杯盖里？"],
  ["你能从声儿听出是谁家的车？", "听个声儿，你就能认出是谁家的车？"],
  ["断口拍清楚没？", "断口这样拍清楚没？"],
  ["你回复的那个扳手图标什么意思？", "你回我个扳手图标是啥意思？"],
  ["会上你们说话那阵，我手心全是汗。", "广场上你们发言那会儿，我两手心全是汗。"],
  ["你听什么呢？", "你侧着耳朵听什么呢？"],
  ["工具袋缝上了。", "工具袋终于缝好了。"],
  ["今天有人来取修好的钟，说它走快了。", "今儿有人来取修好的挂钟，拎着跟我说走快了。"],
  ["你上回帮忙扶的架子还好好的。", "你上回搭手扶稳那个铁架子，到现在稳当得很。"],
  ["我给抽屉贴完标签了，最后一格写什么好？", "抽屉标签全贴完了，最后一格你说写啥好？"],
  ["那零件后来叫啥？", "那个零件后来到底叫啥名？"],
  ["我想送你一把新尺子。", "我想给你买把新尺子。"],
  ["你觉得修东西最痛快的是哪步？", "修东西最痛快的是哪一步？"],
  ["忙完了你会把工具带回家吗？", "下班忙完了，你还会把工具带回家不？"],
  ["今天这么安静？", "今天摊上怎么这么清净？"],
  ["这胶带怎么撕出个小耳朵？", "这卷胶带怎么专门折出个小耳朵？"],
  ["你学会写好看的维修记录了？", "学会写工整的维修记录啦？"],
  ["那个“还能用”的纸箱终于扔了？", "你那个“还能用”的纸箱总算扔了？"],
  ["现在找你修的还都是机器吗？", "现在找你修的还都是厂里机器吗？"],
  ["尺买哪种？", "尺子买哪种顺手？"],
  ["下回请你看看我那个转椅。", "下回帮我瞧瞧我那把转椅吧。"],
  ["今天维护表上有我的签名。有人问这是谁写的鬼画符。", "今儿维护表上印着我签的名，有人指着问这是谁画的符。"],
  ["我翻箱子找零件，找着以前炉房的借条了。", "刚翻箱倒柜找零件，翻出张以前炉房打的借条。"],
  ["今天没带工具？", "今天空手来的，没背工具？"],
  ["猜猜我剩几颗珠子？", "快猜猜，我兜里还剩几颗玻璃珠？"],
  ["爷爷说汤太烫，要我数到六十。", "爷爷说汤太烫，非让我数到六十才许喝。"],
  ["你知道大人什么时候最容易同意买冰棍吗？", "喂，你知道大人啥时候最容易答应买冰棍吗？"],
  ["我画了张地图，想问你山应该画多高。", "我在画栗尾市地图呢，山得画多高才对？"],
  ["今天学啥了？", "今天在学校学啥了？"],
  ["你爷爷小时候也会赖床吗？", "你爷爷小时候会不会也赖床？"],
  ["你见过没灰的雪是什么样吗？", "你见过没落灰的雪是什么样吗？"],
  ["我小时候也把纸飞机折歪过。", "我小时候也总把纸飞机折歪。"],
  ["兜里什么呀？", "兜里鼓鼓的，装什么宝贝呢？"],
  ["这个字是你写的？", "这字你写的呀？"],
  ["你数台阶怎么总是双数？", "你数台阶怎么老数双数？"],
  ["这画的是啥？", "你这张画的是啥呀？"],
  ["你能打出栗子的栗吗？", "你会打栗子的“栗”字吗？"],
  ["要小杯子？", "要不要给你拿小杯子？"],
  ["纸飞机找到了！", "纸飞机找着啦！"],
  ["我问个严肃的问题：冰棍化成水还算一根吗？", "我问你个特别严肃的问题：冰棍化成水，还算一根不？"],
  ["爷爷让我自己定闹钟，我定了六个。", "爷爷让我自己定闹钟，我一口气定了六个。"],
  ["我给你留了个座位。", "我特意给你留了个座儿。"],
  ["珠子还剩几颗？", "珠子现在还剩几颗？"],
  ["以后想当侦探还是修理工？", "长大想当侦探，还是当修理工？"],
  ["听说你自己扣饭盒了？", "听说你会自己扣饭盒了？"],
  ["上次咳得厉害，怕吗？", "上回咳那么厉害，怕不怕？"],
  ["这个纸袋怎么打了四个洞？", "好好的纸袋，怎么戳了四个洞？"],
  ["你怎么把画里的爷爷画那么高？", "你怎么把画里的爷爷画得这么高？"],
  ["我们下次再比谁跑得快？", "下回咱俩再比谁跑得快？"],
  ["爷爷说现在能常炖排骨了？", "听爷爷说，现在能常炖排骨啦？"],
  ["爷爷的修车摊你当什么职务？", "在爷爷修车摊上，你当什么官？"],
  ["地图上怎么有我？", "你地图上怎么还有我？"],
  ["爷爷让你别拿沾汤的手按屏幕。", "爷爷让你别拿沾着汤的手指头按屏幕。"],
  ["爷爷买排骨了，让我挑要炖什么。", "爷爷买排骨了，让我点菜想炖什么。"],
  ["猜今天有几个客人给车打气？", "快猜今天有几个客人来给车打气？"],
  ["认得我家吗？", "还认得我家门吗？"],
  ["开会能讲多久？", "开会能让我讲多久？"],
  ["你记名字的时候别只写我一个。", "你记名字那会儿，别光写我一个。"],
  ["我刚把班表翻反了，白高兴半天。", "刚把排班表拿反了看，白乐呵半天。"],
  ["吃上饭没？我这边有人带了四双筷子，没一个人带勺。", "吃上饭没？我们这桌四个伙计带了四双筷子，愣没一个带勺。"],
  ["怎么先看一圈？", "说话前怎么总先扫一圈？"],
  ["工资单那几栏你一眼能看懂？", "工资单那几栏你现在一眼就能看懂？"],
  ["你们交班时最常说哪句？", "你们交接班最常说哪句话？"],
  ["要是会上忽然忘词了呢？", "真到会上突然忘词了怎么办？"],
  ["帽子上那块红布？", "帽子上怎么系块红布？"],
  ["你那半块馒头怎么还留着？", "那半个馒头怎么攥手里不吃？"],
  ["你们是怎么挑你来当代表的？", "大伙儿当初怎么挑中你当代表的？"],
  ["你笑什么？", "乐什么呢？"],
  ["名单能转吗？", "名单能直接转发吗？"],
  ["刚才那句是谁的意见？", "刚才那条是谁的意思？"],
  ["广场上没说完的那句是什么？", "广场上你没说完那半句是啥？"],
  ["你坐过来点。", "往这边坐点儿，别挤边上。"],
  ["那张稿子洗了。", "那天写好的发言稿，连衣服一块儿扔水里洗了。"],
  ["我想给闺女买盒彩笔，二十四色够吗？", "想给闺女买盒彩笔，二十四色够画不？"],
  ["今天我学会个新菜，特地找个人显摆。", "今儿我学会道新菜，特地打个电话显摆一下。"],
  ["你还记得我那顶红布帽子吗？", "还记着我那顶系红布的帽子不？"],
  ["后悔站出来没？", "后悔当时站出来出头没？"],
  ["你怎么称呼以前一个班的人？", "现在碰见以前一个班的工友，你还怎么喊？"],
  ["现在再让你算一笔账，第一行写啥？", "要是再让你起草一笔账，第一行写啥？"],
  ["你说过最想安安静静吃顿饭。", "你以前说最想安安静静吃顿饭，吃上了吗？"],
  ["群里这么热闹？", "群里今天怎么这么热闹？"],
  ["这条旧皮带也舍不得换？", "这条旧皮带磨成这样，也舍不得换？"],
  ["事情过了还会生气吗？", "这事过去以后，想起还生气不？"],
  ["你要给当时的自己捎句话吗？", "要是能给当时的自己捎句话，你想说啥？"],
  ["拿到欠着的工资，那晚睡得好吗？", "欠着的工资到手那天，睡得踏实吧？"],
  ["到南边以后，早饭还吃得惯吗？", "去了南边，早饭还吃得惯不？"],
  ["合照发原图？", "合照给你发原图？"],
  ["群里怎么又喊你代表？", "群里怎么还喊你代表呢？"],
  ["我刚去食堂看了贴出来的账。以前饭点只顾找位子。", "我刚去工人食堂瞧了贴出来的账。以前饭点进去，满眼只顾着抢座。"],
  ["我到南边了。刚认床，夜里一翻身差点去摸原来的床头柜。", "我到南边落脚了。头晚认床，半夜一翻身差点去摸原来的床头柜。"],
  ["衣服还晾着吗？起风了。", "外头衣服还晾着呢？起风啦！"],
  ["听得到这声咯哒不？", "听得着这声“咯哒”不？"],
  ["你路过楼下帮我留意条花手绢。", "你待会儿路过楼下，帮我留神条花手绢啊。"],
  ["门垫别替我拍啊。", "门口那块垫子可别替我拍啊！"],
  ["外头灰大吗？", "外头今天灰大吗？"],
  ["你窗台上的湿布有什么用？", "你窗台缝里塞那条湿布管用吗？"],
  ["你一直住楼上不嫌爬楼累吗？", "天天住楼上，不嫌爬楼梯累啊？"],
  ["我能借块抹布吗？", "能跟您借块抹布用用吗？"],
  ["这么远也认得老郑？", "隔这么老远，一眼就认出老郑了？"],
  ["这个盆底怎么写了个“雨”？", "这盆底怎么拿笔写了个“雨”字？"],
  ["你耳朵真灵，楼下谁来了都知道。", "你耳朵可真尖，楼下谁进门都知道。"],
  ["这被角缝了几根红线？", "这被角怎么缝了好几根红线？"],
  ["照片里怎么全是手？", "你发这张照片里怎么全是手指头？"],
  ["你说借夹子，是大的小的？", "你说借衣夹，要大号还是小号？"],
  ["那天旧炉冒灰，我头一个惦记的居然是被子。", "那天旧炉子冒黑灰，我满脑子头一个惦记的居然是晾外头的被子。"],
  ["还带着手绢呀？", "还随身揣着手绢呀？"],
  ["花手绢找着啦。", "花手绢找着啦！"],
  ["我家楼下新换了个门轴。", "楼下那户新换了副门轴。"],
  ["你会做小布袋吗？我拆了条旧窗帘，舍不得扔。", "你会缝小布袋不？我刚拆了条旧窗帘，怪舍不得扔。"],
  ["今天我把被套套得四个角一次就对了。", "今儿我套被套，四个角一回就全对齐了！"],
  ["那盆雨水还在？", "门口接雨水那盆还在呢？"],
  ["你以前看楼下都是灰，现在先看什么？", "以前你往下看全是灰，现在先看啥？"],
  ["你家猫还爱踩窗台吗？", "你家猫还爱蹲窗台晒太阳吗？"],
  ["你还会上广场说话吗？", "以后有事儿，你还会去中城广场发言不？"],
  ["篮子放这儿不绊脚？", "菜篮子搁门口这儿不绊脚啊？"],
  ["我怎么每回跟你说话都想回去洗被子？", "怎么每回跟你聊完，我都想回去洗被子？"],
  ["你觉得城里的事能算有个结尾了吗？", "觉着城里这事，算有个收尾了吗？"],
  ["你手里那一串钥匙哪个是家门的？", "你手里那一大串钥匙，哪把开家门？"],
  ["今天又得擦窗台吗？", "今天还得擦窗台呢？"],
  ["前天你说晒被子晒忘了？", "前天你说晒被子晒忘啦？"],
  ["合影给我留一份？", "那张合影给我留一份？"],
  ["你又给我转天气预报？", "怎么又给我转天气预报？"],
  ["食堂贴账那天我真去了。", "食堂贴账那天，我还真跑去看了。"],
  ["今天我把白被单收回家，拿手抹一遍，手还是干净的。", "今儿把白被单收回屋，拿手背抹了一遍，手还是干干净净的。"],
  ["这儿能看见窗外。", "坐这儿正好能看见窗外。"],
]);

(function installLiweiStory() {
  const toolbar = seasonMapTest.root.querySelector("header");
  const beta = typeof LIWEI_RELEASE === "undefined";
  if (beta && !new URLSearchParams(location.search).has("liwei")) {
    const link = document.createElement("a");
    link.href = "?liwei=6";
    link.textContent = "栗尾市剧情内测 V6";
    toolbar.append(link);
    return;
  }
  const city = seasonMapTest.state.autumn,
    world = city.state,
    data = city.DATA;
  const scenes = LIWEI_SCRIPT,
    where = (id) => data.landmarks.find((p) => p.id === id);
  const expressions = {
    note: "happy",
    heart: "happy",
    friend: "happy",
    sweat: "embarrassed",
    anger: "angry",
    bang: "surprised",
    question: "confused",
    swirl: "dazed",
    focus: "focused",
    dots: "neutral",
    idea: "focused",
  };
  const models = new Map(data.npcNames.map((name, i) => {
    const look = doll.normalize(LIWEI_LOOKS[name]);
    return [name, { look, ramps: doll.rampsOf(look), cache: new Map(),
      kid: name === "老郑的孙子", ph: 791 * (i + 1), dist: 0, dir: 0 }];
  }));
  const glassesCue = "我：你银行的还是法院的？你别往里迈！";
  const glassesStep = scenes.S00.rows.indexOf(glassesCue);
  const ajianWardrobe = new Map(
    ["sunglasses", "flat_glasses", "scarf"].map(accessory => {
      const look = doll.normalize({ ...models.get("阿简").look, acc: [accessory] });
      return [accessory, { look, ramps: doll.rampsOf(look), cache: new Map() }];
    })
  );
  let glassesGestureAt = -Infinity;

  function ajianAccessory() {
    if (sim.place === "front" && !p.done.includes("S00")) {
      const step = p.chapter === "S00" ? p.index : 0;
      if (step < glassesStep || step === glassesStep && performance.now() - glassesGestureAt < 180)
        return "sunglasses";
    }
    if (p.chapter === "S03") return "flat_glasses";
    if (p.chapter === "S14") return "scarf";
    return null;
  }

  function frameFor(name, actor, restingPose) {
    const model = models.get(name);
    if (!model) return null;
    if (actor) {
      const last = model.position;
      const dx = last ? actor.x - last.x : 0, dy = last ? actor.y - last.y : 0;
      const distance = Math.hypot(dx, dy);
      model.v = last?.loc === actor.loc && distance > 0 && distance < 8;
      if (model.v) {
        model.dist += distance;
        if (dx) model.dir = Math.sign(dx);
        model.walkUntil = realClock + 0.09;
      } else if (!distance && model.walkUntil > realClock) model.v = true;
      model.position = actor;
    }
    const [frame, pose] = npcFrame(model);
    if (actor?.lookAt && !model.v) frame.look = actor.lookAt;
    if (active && name === speaker && expressions[face]) frame.expr = expressions[face];
    if (restingPose === "sleep") frame.expr = "sleepy";
    const accessory = name === "阿简" ? ajianAccessory() : null;
    if (name === "阿简" && active && p.chapter === "S00" && p.index === glassesStep &&
      performance.now() - glassesGestureAt < 360 && !reduceMotionUI) frame.wave = 1;
    return npcCanvas(ajianWardrobe.get(accessory) || model, frame, restingPose === "sit" ? "sit" : pose, false);
  }
  const heroReactions = {
    calm: ["fine", "平静"],
    curious: ["focused", "好奇"],
    eager: ["energized", "期待"],
    focused: ["focused", "专注"],
    determined: ["confident", "下定决心"],
    firm: ["focused", "态度坚定"],
    pensive: ["focused", "若有所思"],
    fascinated: ["focused", "惊讶地细看"],
    realized: ["inspired", "恍然大悟"],
    puzzled: ["dazed", "困惑"],
    surprised: ["dazed", "意外"],
    shocked: ["dazed", "震惊"],
    worried: ["tense", "担心"],
    wary: ["tense", "戒备"],
    alert: ["tense", "警觉"],
    tense: ["tense", "紧张"],
    concerned: ["tense", "担忧"],
    torn: ["tense", "犹豫"],
    uncertain: ["dazed", "没把握"],
    alarmed: ["scared", "惊慌"],
    scared: ["scared", "惊恐"],
    impatient: ["angry", "不耐烦"],
    frustrated: ["angry", "烦躁"],
    angry: ["angry", "生气"],
    wry: ["playful", "打趣"],
    playful: ["playful", "调侃"],
    unwell: ["uncomfortable", "不舒服"],
    weary: ["uncomfortable", "疲惫"],
    awkward: ["embarrassed", "有些难为情"],
    sad: ["sad", "难过"],
    disappointed: ["sad", "失落"],
    wistful: ["sad", "不舍"],
    hopeful: ["inspired", "抱有希望"],
    joyful: ["happy", "高兴"],
    relieved: ["happy", "松了一口气"],
    comforted: ["happy", "感到宽慰"],
    touched: ["happy", "被触动"],
  };
  const colors = {
    阿简: "#1c426d",
    程青: "#08746e",
    程铁山: "#98462b",
    老郑: "#725228",
    苏医生: "#745481",
    工人代表: "#495c89",
    楼上住户: "#a23e63",
    老郑的孙子: "#46713a",
    纸条: "#695c4e",
  };
  const ids = [
    "jian",
    "qing",
    "zhou",
    "doctor",
    "father",
    "mechanic",
    "child",
    "worker",
    "neighbor",
  ];
  const groups = [
    ["S00"],
    ["S01"],
    ["S02"],
    ["S03"],
    ["S04", "S05"],
    ["S06"],
    ["S07"],
    ["S08A", "S08B", "S08C"],
    ["S09"],
    ["S10"],
    ["S11"],
    ["S12"],
    ["visits"],
    ["note"],
    ["S14"],
  ];
  const fresh = () => ({
    scriptRevision: 6,
    done: [],
    completedDays: {},
    choices: {},
    ending: "",
    chapter: null,
    index: 0,
    evidence: [],
    departed: [],
    enrolled: false,
  });
  let p = fresh(),
    active = false,
    entrance = null,
    speaker = "",
    face = "",
    heroMood = null,
    cue = "",
    since = 0,
    pastActions = new Set(),
    timer = 0,
    flyNext = false,
    approaching = false,
    routeTo = null;
  const inCity = () => sim.place === "autumn_test";
  const unlocked = () => p.done.includes("S01");
  const jianAtDoor = () => sim.place === "front" && !unlocked() && !wiping;
  const lodging = () => where("hotel") && p.choices.S02 === 1 ? "hotel" : "detective_home";
  const firstLanding = () => inCity() && unlocked() && !p.done.includes("S02") && !p.chapter;
  const locked = () => firstLanding() || (inCity() && p.returning === "arrived") ||
    active || !!p.chapter ||
    approaching ||
    (sim.place === "front" && !city.modal.hidden) ||
    (inCity() && (!!world.goal?.storyChapter || world.goal?.storyWalk || !!routeTo));
  function next() {
    for (let keys of groups) {
      if (keys[0] === "S12") keys = ["S12" + p.ending];
      if (keys[0] === "visits") keys = [p.ending + "1", p.ending + "2"];
      const left = keys.filter((k) => !p.done.includes(k));
      if (left.length) return left;
    }
    return [];
  }
  const placeName = (k) => liweiLabel(where(scenes[k].loc)?.name || "家门口");
  const chapterTitle = (k) => liweiText("chapter." + k);
  const objective = () =>
    next()
      .map((k) => chapterTitle(k) + " · " + placeName(k))
      .join(" / ") || liweiLabel("栗尾市主线完结");
  const display = document.createElement("div");
  display.className = "liwei-controls";
  toolbar.after(display);
  const sceneText = document.createElement("div");
  sceneText.className = "liwei-caption";
  sceneText.hidden = true;
  view.parentElement.append(sceneText);
  const frontBtn = document.createElement("button");
  frontBtn.type = "button";
  frontBtn.className = "liwei-jian";
  frontBtn.hidden = true;
  view.parentElement.append(frontBtn);
  const style = document.createElement("style");
  style.textContent = `
 .liwei-controls{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.liwei-controls:empty{display:none}.liwei-jian{position:absolute;z-index:10;background:transparent!important;border:none!important;box-shadow:none!important;padding:0}.liwei-caption{position:absolute;top:4%;left:50%;transform:translateX(-50%);max-width:92%;width:max-content;box-sizing:border-box;padding:.2em .7em;border-radius:5px;z-index:16;text-align:center;color:#fff6dd;background:#302d38e8;font-weight:bold;pointer-events:none}.liwei-caption[hidden],.liwei-jian[hidden]{display:none}.liwei-caption.liwei-finale{top:50%;transform:translate(-50%,-50%);padding:.6em .85em;letter-spacing:.12em;background:linear-gradient(110deg,#271d35,#55415f,#302239);border:2px solid #ffe0a2;text-shadow:0 1px #43233b;box-shadow:0 0 14px #ffdc9a8a;color:#fff2cf}.liwei-caption.liwei-evidence{display:flex;gap:5px;background:#433638}.liwei-caption.liwei-evidence[hidden]{display:none}.liwei-evidence span{max-width:12em;padding:.35em;background:#f5ead1;color:#403b37;border:1px solid #b2976c}.liwei-caption button{font:inherit;pointer-events:auto;padding:.4em .7em}
 `;
  document.head.append(style);
  function portrait(label) {
    const name = label.split("（")[0],
      index = data.npcNames.indexOf(name);
    return {
      color: colors[name],
      id: "liwei-" + label + "-" + face,
      name: label.includes("头像") ? "程青（电话）" : label,
      anonymous: index < 0 || label.includes("头像"),
      portrait: () =>
        label.includes("头像") ? null : frameFor(name),
    };
  }
  let confirmChoice = null;
  const speech = createStorySpeech({
    view,
    speakerFor: portrait,
    onClose: () => {
      if (active) show();
    },
  });
  const saved = snapshot;
  snapshot = function () {
    const s = saved();
    s.liweiV4 = JSON.parse(JSON.stringify(p));
    return s;
  };
  const jianContactId="autumn_jian";
  const storyOnlyContact=id=>typeof id==="string"&&id.startsWith("autumn_")&&id!==jianContactId;
  const loadSocial=restoreSocial;
  restoreSocial=function(data,...args){
    if(!Array.isArray(data?.contacts))return loadSocial(data,...args);
    // Filter before restoring calls, guests and outings, which all resolve by contact ID.
    return loadSocial({
      ...data,
      contacts:data.contacts.filter(c=>!storyOnlyContact(c?.id)),
      homes:Object.fromEntries(Object.entries(data.homes||{}).filter(([id])=>!storyOnlyContact(id))),
    },...args);
  };
  function syncCastContacts() {
    const introduced=["S00","S03","S04","S05","S06","S11","S05","S04","S09"];
    const complete=p.done.includes("S14");
    p.metContacts ||= {};
    // This saved list also drives actors' appearances around town.
    const metJian=p.metContacts[jianContactId];
    for(const [i,id] of ids.entries()){
      if(complete||p.done.includes(introduced[i]))p.metContacts["autumn_"+id]=true;
    }
    if(p.metContacts[jianContactId]){
      const name=data.npcNames[0],model=models.get(name);
      let c=socialState.contacts.find(entry=>entry.id===jianContactId);
      if(!c&&!metJian&&!p.castContactsAdded){
        c={id:jianContactId,name,family:null,affinity:complete?50:20,metAt:sim.t,memories:[]};
        socialState.contacts.push(c);
      }
      if(c){c.look=model.look;c.child=model.kid;}
    }
    if(complete)p.castContactsAdded=true;
    contactsSig = "";
  }
  const restored = restore;
  restore = function (s) {
    stop();
    routeTo = null;
    approaching = false;
    p = Object.assign(fresh(), s?.liweiV4 || {});
    if (p.chapter || p.done.length) p.enrolled = true;
    const result = restored(s);
    if (s?.liweiV4 && s.liweiV4.scriptRevision !== 6 && scenes[p.chapter]) {
      const k = p.chapter;
      p.index = 0;
      p.departed = [];
      p.cueLoc = null;
      if (k === "S02" && world.inside && ["hotel", "detective_home"].includes(world.indoorSite)) {
        p.choices = {...p.choices, S02: world.indoorSite === "hotel" ? 1 : 0};
        p.index = rows().findIndex(row => row === "!进入事务所" || row === "!进入旅馆") + 1;
      } else if (k === "S11" && p.ending && p.choices.S11 != null) {
        p.index = rows().findIndex(row => row?.choices) + 1;
      } else {
        delete p.choices[k];
        if (k === "S09" && inCity()) relocate(scenes[k].loc);
      }
      if (k === "S02") p.lodgingPrompt = true;
    }
    const savedCity = s?.seasonMapTest?.place === "autumn_test" ? s.seasonMapTest.state : s?.testAutumn;
    if (data.town && savedCity?.layoutVersion !== data.layoutVersion && inCity() && p.chapter && !world.inside) {
      const loc = p.cueLoc || scenes[p.chapter]?.loc;
      if (where(loc)) relocate(loc);
    }
    syncCastContacts();
    refresh();
    return result;
  };
  STORY_HOLDS.push(locked);
  const oldStep = step;
  step = function (...args) {
    if (!locked()) return oldStep(...args);
  };
  const oldSocial = tickSocial;
  tickSocial = function (...args) {
    if (!locked()) return oldSocial(...args);
  };
  const oldLife = tickSocialLife;
  tickSocialLife = function (...args) {
    if (!locked()) return oldLife(...args);
  };
  const oldCall = canReceiveCall;
  canReceiveCall = function () {
    return !locked() && oldCall();
  };
  function checkpoint() {
    if (typeof booted !== "undefined" && booted) autoSave();
  }
  function button(parent, label, fn) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = liweiLabel(label);
    b.onclick = fn;
    parent.append(b);
    return b;
  }
  function refresh() {
    frontBtn.setAttribute("aria-label", liweiLabel("与阿简交谈"));
    frontBtn.hidden = !jianAtDoor();
    frontBtn.disabled = active;
    display.replaceChildren();
    if (active) return;
    if (p.chapter) {
      button(display, liweiText("resume", {quest:chapterTitle(p.chapter)}), () =>
        begin(p.chapter, true),
      );
      return;
    }
    if (inCity()) {
      for (const k of next())
        if (where(scenes[k].loc))
          button(display, chapterTitle(k) + " · " + placeName(k), () =>
            guide(k),
          );
      if (p.ending === "A" && p.done.includes("S12A"))
        button(display, "食堂公示", () => city.visit("canteen"));
    } else if (unlocked() && !wiping)
      button(
        display,
        sim.place === "airport_test" ? "乘机前往栗尾市" : "去机场 · 栗尾市",
        () =>
          throughDoor(
            sim.place === "airport_test" ? "autumn_test" : "airport_test",
          ),
      );
    else if (jianAtDoor())
      button(display, "与门外的阿简交谈", frontStart);
    if (unlocked()) RINGS.airportFlights[2] = ["airport:liwei", "栗尾市"];
  }
  function approachJian() {
    approaching = true;
    const feet = buddyFeet();
    sim.route = [
      [feet.x, feet.y],
      [185, feet.y],
    ];
    sim.s = 0;
    sim.target = Math.abs(185 - feet.x);
    sim.facing = 185 >= feet.x ? 1 : -1;
    const distance = sim.target,
      start = performance.now();
    frontBtn.disabled = true;
    const walk = (now) => {
      sim.s = distance * Math.min(1, (now - start) / 420);
      if (sim.s < distance) {
        requestAnimationFrame(walk);
        return;
      }
      sim.target = sim.s;
      approaching = false;
      begin("S00");
    };
    requestAnimationFrame(walk);
  }
  function frontStart() {
    if (!jianAtDoor() || storyWaitsForPhone()) return;
    if (!p.done.includes("S00") && !p.enrolled) {
      city.panel(
        "秋季长篇任务",
        "这会是一个比较长的故事，确定继续吗？",
        [
          [
            "开始",
            () => {
              p.enrolled = true;
              approachJian();
            },
          ],
          ["再等等"],
        ],
        {sceneConfirm:true},
      );
    } else begin(next()[0], !!p.chapter);
  }
  frontBtn.onclick = frontStart;
  const entry = toolbar.querySelector('[data-dest="autumn_test"]');
  if (beta) entry.textContent = "栗尾市剧情内测";
  if (beta) entry.onclick = () => {
    if (active || wiping) return;
    if (unlocked()) {
      if (!inCity())
        throughDoor(
          sim.place === "airport_test" ? "autumn_test" : "airport_test",
        );
      else refresh();
    } else if (sim.place === "front") frontStart();
    else throughDoor("front");
  };
  const pickFlight = ringPick;
  ringPick = function (id) {
    if (id === "airport:liwei" && unlocked()) {
      closeRing();
      throughDoor("autumn_test");
      return;
    }
    return pickFlight(id);
  };
  const reach = arriveAt;
  arriveAt = function (place) {
    const r = reach(place);
    if (place === "autumn_test") {
      world.stage = environment();
      if (p.returning) p.returning = "arrived";
    }
    refresh();
    return r;
  };
  let lastPlace = "";
  setInterval(() => {
    if (typeof booted === "undefined" || !booted) return;
    if (p.chapter && !active && !wiping && (inCity() || sim.place === "front")) begin(p.chapter, true);
    if (flyNext && sim.place === "airport_test" && !wiping) {
      flyNext = false;
      throughDoor("autumn_test");
    }
    const key = [sim.place, wiping, unlocked(), p.chapter, active].join("/");
    if (key !== lastPlace) {
      refresh();
      lastPlace = key;
    }
  }, 180);
  function environment() {
    if (p.done.includes("S11")) return p.ending === "B" && (p.visitTimePassed || p.done.includes("B1") || p.done.includes("B2")) ? 4 : 3;
    if (p.done.includes("S09")) return 3;
    return p.done.includes("S03") ? 1 : 0;
  }
  function guide(k) {
    if (active || wiping) return;
    if (!inCity()) {
      if (unlocked())
        throughDoor(
          sim.place === "airport_test" ? "autumn_test" : "airport_test",
        );
      else if (sim.place === "front") frontStart();
      else throughDoor("front");
      return;
    }
    window.autumnHome?.cancelActivity();
    const loc = scenes[k].loc;
    if (world.inside) {
      if (loc === world.indoorSite) return begin(k);
      routeTo = k;
      city.leave();
      return;
    }
    world.mapOpen = false;
    city.close();
    const spot = where(loc);
    city.goTo(spot.x, spot.y, { id: loc, storyChapter: k });
  }
  function exchange(id,channel) {
    const phase=p.done.includes("S14")?"after":"during", bank=LIWEI_CHATS[id][phase];
    const entries=bank[channel].slice();
    if(channel==="visit")entries.push(...bank.out);
    for(const row of bank.milestones||[]){
      if(row.channel===channel&&p.done.includes(row.done))entries.push(row.lines);
    }
    if(phase==="after"&&["in","out","meet"].includes(channel))
      entries.push(...(bank[p.ending+(channel==="in"?"In":"")]||[]));
    const key=[id,phase,channel].join("/"),history=p.chatHistory||={};
    const openings = LIWEI_CHAT_OPENINGS[id]?.[phase] ?? {};
    let seen=(history[key]||[]).map(line=>{
      const previous = LIWEI_CHAT_OPENING_REVISIONS.get(line) ?? line;
      return Object.prototype.hasOwnProperty.call(openings, previous) ? openings[previous] : previous;
    });
    let available=entries.filter(lines=>!seen.includes(lines[0]));
    if(!available.length){
      available=entries.filter(lines=>lines[0]!==seen.at(-1));seen=[];
    }
    const lines=pick(available);
    history[key]=[...seen,lines[0]];
    return lines.map((line,i)=>((i%2===0)===(channel==="in")?">":"")+line);
  }
  function phoneExchange(c,kind,incoming){
    if(!["call","text","video"].includes(kind)||c?.id!==jianContactId)return null;
    const lines=exchange("jian",incoming?"in":kind==="text"?"text":"out");
    return {title:lines[0].replace(/^>/,""),lines,early:true,liwei:true};
  }
  function smallTalk(id){
    const name=data.npcNames[ids.indexOf(id)];
    const lines=exchange(id,"meet").map(line=>line.startsWith(">")?[name,line.slice(1)]:["我",line]);
    city.talk(lines,null,false);
  }
  function meet(id,indoors=false) {
    if(active||!LIWEI_CHATS[id])return;
    const n=actors().find(v=>v.id===id);
    const loc=indoors?"detective_home":n?.loc;
    const quest=next().find(k=>scenes[k].loc===loc);
    if(quest&&(indoors||n?.mark))return begin(quest);
    if(!p.done.includes("S14")){
      const clue={jian:next().includes("S09")?"R02":next().includes("S11")?"R03":next()[0]?.startsWith("S12")?"R12":"R01",
        qing:"R05",zhou:"R04",doctor:"R07",father:"R06",neighbor:"R11"}[id];
      const gate={R01:"S07",R05:"S03",R04:"S04",R07:"S08C",R06:"S06",R11:"S03"}[clue];
      if(clue&&(!gate||p.done.includes(gate))&&!(clue==="R06"&&p.done.includes("S09")||clue==="R11"&&p.done.includes("S11")))return begin(clue);
    }
    smallTalk(id);
  }
  function proximity() {
    if (
      !inCity() ||
      active ||
      world.inside ||
      world.door ||
      wiping ||
      world.mapOpen ||
      p.chapter ||
      city.modalOpen
    )
      return;
    const k = next().find((id) => id === "S09" || id === "S08A");
    if (!k) return;
    const spot = where(k === "S09" ? "canteen" : "reeds");
    if (Math.hypot(world.x - spot.x, world.y - spot.y) < 8) begin(k);
  }
  function jianAtOffice() {
    return p.done.includes("S02") && p.done.includes("S03") && !p.done.includes("note") &&
      !next().some(k=>k==="S11"||k==="S12A"||k==="S12B"||k==="note");
  }
  function eventNotice(words) {
    if(active)return;
    speech.show("",words,{asNpc:true,variant:"event",last:true,advance:()=>speech.hide()});
  }
  function facilityChoices(id) {
    const options = [];
    const k = next().find(k => scenes[k].loc === id || (id === "reeds" && k === "S08A"));
    if (k) options.push([chapterTitle(k), () => begin(k)]);
    if (id === "canteen" && p.ending === "A" && p.done.includes("A1"))
      options.push(["查看当月公示", showAccounts]);
    return options;
  }
  function showAccounts() {
    city.panel("工人食堂 · 当月公示","旧炉已封。本月工资已发，除尘支出已列账，居民可向程青核对。",[["收起", null]]);
  }
  function siteChapter(id) {
    return next().find(k => scenes[k].loc === id ||
      k === "S11" && id === "mine_office" ||
      k === "S08A" && id === "reeds");
  }
  function site(id) {
    if (active) return true;
    const key = siteChapter(id);
    if (key) {
      begin(key);
      return true;
    }
    if (["canteen","plaza","detective_home","lookout","reeds"].includes(id)) return false;
    if (id === "airstrip" && p.done.includes("S14")) {
      city.panel("山顶停机坪", "航班已开放。", [
        ["返回小屋", () => throughDoor("home")],
        ["再逛逛", null],
      ]);
      return true;
    }
    if (id === "airstrip") {
      city.panel("山顶停机坪", "往返航班已开放。", [
        ["返回小屋", () => begin("R09")],
        ["再逛逛", null],
      ]);
      return true;
    }
    if (
      id === "notice" &&
      p.ending === "A" &&
      p.done.includes("A1")
    ) {
      showAccounts();
      return true;
    }
    const ambient = {
      hut: p.done.includes("S06") ? "R06" : "R08",
      mine_office: "R05",
      clinic: "R07",
    };
    if (ambient[id]) {
      const gate = {
        R05: "S03",
        R04: "S04",
        R07: "S08C",
        R06: "S06",
        R11: "S03",
      }[ambient[id]];
      if (
        (gate && !p.done.includes(gate)) ||
        (ambient[id] === "R06" && p.done.includes("S09")) ||
        (ambient[id] === "R11" && p.done.includes("S11"))
      ) {
        city.panel(where(id).name, objective(), [["收起", null]]);
        return true;
      }
      begin(ambient[id]);
      return true;
    }
    if (["townhall", "notice"].includes(id)) {
      city.panel(where(id).name, objective(), [["知道了", null]]);
      return true;
    }
    return false;
  }
  const nav = city.root.querySelector("[data-goal]");
  nav.onclick = () => {
    if (active) return;
    city.panel(
      "当前线索",
      objective(),
      next().map((k) => [placeName(k), () => guide(k)]),
    );
  };
  city.root.querySelector("[data-exit]").onclick = () => {
    if (!active) begin("R09");
  };
  function applyHeroMood(reaction) {
    heroMood = reaction ? heroReactions[reaction] : null;
    showFace(true);
  }
  function stop() {
    active = false;
    if (heroMood) applyHeroMood(null);
    confirmChoice = null;
    entrance?.cancel();
    entrance = null;
    clearTimeout(timer);
    speech.hide();
    sceneText.hidden = true;
    sceneText.replaceChildren();
    face = speaker = cue = "";
  }
  function putPhoneAway(message) {
    if (!remoteSocial) return;
    log(message, null, remoteSocial.said);
    remoteSocial = null;
    hidePeerSay(true);
  }
  function begin(k, resume = false) {
    if (active || !scenes[k] || wiping || phoneHolds()) return;
    if (inCity()) putPhoneAway("先收起手机，等办完事再聊。");
    if (storyWaitsForPhone()) return;
    // Cover the scene before changing its occupants. Dialogue and cue timers
    // start only after the reveal, including when resuming a saved chapter.
    const reveal = view.animate([
      {filter:"brightness(0)", offset:0},
      {filter:"brightness(0)", offset:0.52},
      {filter:"brightness(1)", offset:1},
    ], {duration:reduceMotionUI ? 240 : 520, fill:"both"});
    entrance = reveal;
    active = true;
    sayQueue.length = 0;
    clearTimeout(popSay._t);
    clearTimeout(popSay._t2);
    popSay.hidden = true;
    closeRing();
    if (inCity()) window.autumnHome?.cancelActivity();
    city.close();
    city.clearKeys();
    city.clearRoute();
    world.service = world.pose = null;
    if (!resume) {
      p.chapter = k;
      p.index = 0;
      p.departed = [];
      p.cueLoc = null;
      delete p.choices[k];
      if (k === "S02") p.lodgingPrompt = true;
    }
    pastActions = completedActions(rows());
    applyHeroMood(LIWEI_HERO_MOODS[k].opening);
    if (inCity() && (k === "note" || k === "S07") && (!world.inside || world.indoorSite !== "detective_home"))
      relocate("detective_home", true);
    refresh();
    checkpoint();
    reveal.onfinish = () => {
      if (entrance !== reveal) return;
      entrance = null;
      reveal.cancel();
      show();
    };
  }
  function rows(k = p.chapter, selected = p.choices[k]) {
    const out = [];
    for (const row of scenes[k].rows) {
      if (typeof row === "string") out.push(row);
      else if (row.choices) {
        out.push(row);
        out.push(...(row.paths[selected] || []));
      } else if (row.ending) out.push(...row.ending[p.ending === "B" ? 1 : 0]);
      else if (row.arrival) out.push(...row.arrival[p.choices.S01 || 0]);
    }
    return out;
  }
  function dialogue(row) {
    const at = row.indexOf(
      "：",
      row.includes("）") && row.indexOf("（") < row.indexOf("：")
        ? row.indexOf("）") + 1
        : 0,
    );
    return [
      row.slice(0, at),
      row.slice(at + 1).replace(/「玩家名字」|【玩家名字】/g, () => nameOf()),
    ];
  }
  function chapterLog(k) {
    const lines = [], selected = p.choices[k] ?? (k === "S11" && p.ending ? Number(p.ending === "B") : undefined);
    for (const row of rows(k, selected)) {
      if (row.choices) {
        lines.push([liweiLabel(row.speaker || "选择"), liweiLabel(row.prompt || "你怎么说？")]);
        const picked = row.choices[selected];
        if (picked) lines.push([">", liweiLabel(picked)]);
      } else if (!row.startsWith("!")) {
        const [label, words] = dialogue(row);
        lines.push([label === "我" ? nameOf() : label, words]);
      }
    }
    return lines.length ? [{ day: p.completedDays[k], title: liweiLabel("对话记录"), lines }] : [];
  }
  function advance() {
    if (!active) return;
    p.index++;
    checkpoint();
    show();
  }
  function choose(row, i) {
    if (!active || confirmChoice) return;
    const chapter = p.chapter;
    const commit = () => {
      p.choices[chapter] = i;
      if (chapter === "S11") p.ending = i ? "B" : "A";
      advance();
    };
    if (!row.confirm && chapter !== "S11") {
      commit();
      return;
    }
    const speaker = row.speaker || "广场";
    const shownAt = performance.now();
    const confirm = () => {
      // A double-click on the first menu can land on the confirmation button.
      if (confirmChoice !== confirm || performance.now() - shownAt < 300) return;
      confirmChoice = null;
      commit();
    };
    confirmChoice = confirm;
    applyHeroMood("focused");
    speech.show(liweiLabel(speaker), liweiLabel(row.confirm?.[i]) || liweiText("confirm", {choice:liweiLabel(row.choices[i])}), {
      asNpc: true,
      choices: [
        { label: liweiLabel(row.confirm ? "是的" : "确认"), on: confirm },
        { label: liweiLabel(row.confirm ? "我再想想" : "再想想"), on: () => {
          if (confirmChoice === confirm) show();
        }},
      ],
    });
  }
  function completedActions(sequence) {
    return new Set(sequence.slice(0,p.index).filter(row => typeof row === "string" && row.startsWith("!")));
  }
  function show() {
    if (entrance) return;
    confirmChoice = null;
    clearTimeout(timer);
    sceneText.hidden = true;
    sceneText.classList.remove("liwei-finale", "liwei-evidence");
    cue = "";
    const sequence = rows();
    pastActions = completedActions(sequence);
    const row = sequence[p.index];
    if (p.chapter === "S00" && row === glassesCue)
      glassesGestureAt = reduceMotionUI ? -Infinity : performance.now();
    if (!row) {
      finish();
      return;
    }
    // Rebuild from the selected path, so returning to a choice or reloading a
    // chapter lands on the same reaction even in a run of NPC dialogue.
    const {opening, cues} = LIWEI_HERO_MOODS[p.chapter];
    let reaction = opening;
    for (let i = p.index; i >= 0; i--) {
      const beat = sequence[i];
      const key = typeof beat === "string" ? beat : beat.choices[0];
      if (!Object.hasOwn(cues, key)) continue;
      reaction = cues[key];
      break;
    }
    applyHeroMood(reaction);
    if (row.choices) {
      speaker = row.speaker || "";
      face = "";
      speech.show(liweiLabel(row.speaker || "选择"), liweiLabel(row.prompt || "你怎么说？"), {
        asNpc: true,
        choices: row.choices.map((label, i) => ({
          label: liweiLabel(label),
          on: () => choose(row, i),
        })),
      });
      return;
    }
    if (row.startsWith("!")) {
      perform(row.slice(1));
      return;
    }
    const [label, words] = dialogue(row);
    speaker = label.split("（")[0];
    face = emotionFor(words);
    speech.show(speaker === "我" ? nameOf() : label, words, {
      asNpc: speaker !== "我",
      advance,
      last: p.index === rows().length - 1,
    });
  }
  const accents = {
    "您好，找这房子的主人。": "focus",
    "……？！": "bang",
    "你银行的还是法院的？你别往里迈！": "anger",
    "先说清楚，这套房没通过产权核查，抵押没生效。": "dots",
    "女儿查亲爹……拿我房子助兴呢？": "swirl",
    "飞机上挺好。你们这儿的空气……咳，咳咳！": "sweat",
    "我需要防毒面具！": "bang",
    小时候住隔壁呢: "friend",
    "打扰一下。两位叙旧能先等等吗，打印机都卡纸了": "swirl",
    "……简家那小子？": "idea",
    "我可还没说这是哪儿呢。": "focus",
    "别跑，口罩戴好。": "sweat",
    "是我填的。": "dots",
    "……挑哪家都一样。": "dots",
    "我给程青打电话（掏出手机）。": "focus",
    "第一个看不清，第二个……姓简？": "bang",
    "……先别翻了。说正事吧。": "dots",
    "爷爷，我渴了。这回的药还是上次那个甜的吗？": "question",
    "坏了，我孙子去外头买冰棍呢！": "bang",
    "……或者说我赌你会来问。": "dots",
    "真会算账啊。": "anger",
    "关了吧。": "focus",
    "留着吧。": "focus",
    "有存款。降压药记得吃。": "heart",
    "今天炖了排骨。": "note",
    "回见。": "dots",
    "我知道你想说什么。": "dots",
    "……也挺好的。现在住在这儿的人是你。": "heart",
    "我再吹会儿风。": "leaf",
    "你还真会找话题。": "note",
  };
  function emotionFor(line) {
    if (accents[line]) return accents[line];
    if (/节哀|抢救无效|对不起|……回见|一路顺风|没什么不能说/.test(line))
      return "sweat";
    if (/别往里迈|风凉话|别喊了|胡来|全赖|谁填的/.test(line)) return "anger";
    if (/……？！|吓得|房东让我|坏了|漏气|怎么还通着/.test(line)) return "bang";
    if (/？$/.test(line) && line.length < 18) return "question";
    if (/哈哈|大气呀|工资刚发|回来了|墙刷得挺白/.test(line)) return "note";
    if (/连饭都|撬不出|看花眼|谁也不接谁/.test(line)) return "swirl";
    if (/先别翻了|没什么为什么|两清了|把话说完整/.test(line)) return "dots";
    if (/签字|写清楚|算账|对过了/.test(line)) return "focus";
    if (/认出来|总算|难怪/.test(line)) return "idea";
    return "";
  }
  function relocate(loc, inside = false) {
    const pos = where(loc);
    world.inside = inside;
    if (inside) world.indoorSite = loc;
    city.syncHeight();
    world.x = inside ? 222 : pos.x;
    world.y = inside ? 108 : pos.y;
    city.clearRoute();
    city.snapCamera();
    p.cueLoc = loc;
  }
  const movementCues = /离开|进屋|登机|散场|走近|道别|栈桥|来到广场|跑进矿道/;
  function showEvent(words) {
    sceneText.hidden = true;
    speech.show("", words, {asNpc:true, variant:"event"});
  }
  function perform(action) {
    speech.hide();
    speaker = face = "";
    cue = action;
    since = performance.now();
    sceneText.replaceChildren();
    sceneText.hidden = false;

    if (action.startsWith("调查栈桥")) {
      button(sceneText, "查看木板下的管口", () => {
        showEvent("木板下藏着一根粗管，暗通矿池。");
        timer = setTimeout(advance, 1600);
      });
      return;
    }
    sceneText.textContent = action;
    if (["进入事务所", "进入旅馆", "送孩子去诊所", "矿道落石"].includes(action)) {
      sceneText.hidden = true;
      const fadeOut = view.animate([{filter:"brightness(1)"},{filter:"brightness(0)"}],
        {duration:reduceMotionUI ? 120 : 420, easing:"ease-in", fill:"forwards"});
      entrance = fadeOut;
      fadeOut.onfinish = () => {
        if (entrance !== fadeOut) return;
        if (action === "送孩子去诊所") relocate("clinic");
        else if (action !== "矿道落石") relocate(action === "进入旅馆" ? "hotel" : "detective_home", true);
        const falls = action === "矿道落石";
        const fadeIn = view.animate([{filter:"brightness(0)"},{filter:"brightness(1)"}],
          {delay:falls ? 390 : 160, duration:reduceMotionUI ? 160 : 560, easing:"ease-out", fill:"both"});
        entrance = fadeIn;
        fadeOut.cancel();
        fadeIn.onfinish = () => {
          if (entrance !== fadeIn) return;
          entrance = null;
          fadeIn.cancel();
          if (falls) {
            showEvent("把孩子扑开，石头砸在他刚才站的地方。");
            timer = setTimeout(advance, 1750);
          } else advance();
        };
      };
      return;
    }
    if (action === "数周后") {
      if (p.visitTimePassed) { advance(); return; }
      showEvent(action);
      timer = setTimeout(() => {
        p.visitTimePassed = true;
        world.stage = environment();
        advance();
      }, 1550);
      return;
    }
    if (action === "核对锅炉批号") {
      sceneText.classList.add("liwei-evidence");
      for (const label of ["旧领料单", "现役旧炉设备登记照片"]) {
        const paper = document.createElement("span");
        paper.textContent = label + " · 炉体批号一致";
        sceneText.append(paper);
      }
      sceneText.firstChild.remove();
      timer = setTimeout(advance, 2000);
      return;
    }
    if (action === "栗尾市主线剧情完结") {
      sceneText.classList.add("liwei-finale");
      sceneText.innerHTML='<i class="liwei-roll left" aria-hidden="true"></i><i class="liwei-roll right" aria-hidden="true"></i><span></span>';
      sceneText.querySelector("span").textContent=action;
      if (!reduceMotionUI) sceneText.animate([
        {"--unroll":".02",opacity:0},
        {"--unroll":".28",opacity:1,offset:.13,easing:"cubic-bezier(.3,.07,.3,1)"},
        {"--unroll":"1.04",opacity:1,offset:.41},
        {"--unroll":"1",opacity:1,offset:.49},
        {"--unroll":"1",opacity:1,offset:.86},
        {"--unroll":"1",opacity:0}
      ], {duration:4400,fill:"both"});
    }
    if (action === "维修队封住了尾矿管") p.cueLoc = "pier";
    if (action === "旧炉停运") world.stage = 3;
    if (action.startsWith("取得") || action.includes("已归档")) {
      if (!p.evidence.includes(action)) p.evidence.push(action);
    }
    if (action !== "栗尾市主线剧情完结") showEvent(action);
    const duration = action.includes("主线剧情完结")
      ? 4400
      : action.startsWith("取得")
        ? 1600
        : movementCues.test(action) ? 1850 : 1450;
    timer = setTimeout(() => {
      const leaving = {
        工人代表离开: "工人代表",
        老郑离开: "老郑",
        阿简离开: "阿简",
        程铁山进屋: "程铁山",
        程铁山登机: "程铁山",
        程青登机: "程青",
      }[action];
      if (leaving) p.departed.push(leaving);
      if (action === "诊所交接材料") p.departed.push("老郑", "老郑的孙子");
      advance();
    }, duration);
  }
  function finish() {
    const k = p.chapter;
    stop();
    p.chapter = null;
    p.index = 0;
    p.departed = [];
    p.cueLoc = null;
    if (!k.startsWith("R") && !p.done.includes(k)) {
      p.done.push(k);
      p.completedDays[k] = Math.floor(sim.t / 1440);
      log("任务完成 · " + scenes[k].title);
      gameAudio.sound("ui-result",.4,{tag:"liwei-complete"});
      world.stage = environment();
    }
    if (k === "R10" || k === "R13") p.returning = false;
    if (k === "R13") p.needsInvestigationBrief = false;
    syncCastContacts();
    if (k === "S14") {
      world.quest = 6;
      const jian = socialState.contacts.find(c => c.id === "autumn_jian");
      if (jian) {
        jian.affinity = Math.max(jian.affinity, 50);
        addSocialMemory(jian, "漫长的告别", "一起走过了栗尾市。");
      }
      showHint(liweiLabel("与阿简的好感度达到 50 · 已解锁侦探条纹大衣"));
    }
    sayQueue.length = 0;
    sayBusy = Math.max(sayBusy, realClock + 3);
    nextSay = Math.max(nextSay, realClock + 5);
    refresh();
    checkpoint();
    if (k === "S01" && !p.choices.S01) {
      flyNext = true;
      throughDoor("airport_test");
    }
    if (k === "S07" && p.choices.S07 === 1) p.needsInvestigationBrief = true;
    if (k === "R09" || (k === "S07" && p.choices.S07 === 1)) {
      p.returning = !p.done.includes("S14");
      throughDoor("home");
    }
  }
  const casting = {
    R01: [0], R02: [0], R03: [0], R04: [2], R05: [1], R06: [4],
    R07: [3], R08: [0], R09: [0], R10: [0], R11: [8], R12: [0], R13: [0],
    S02: [0],
    S03: [0, 1],
    S04: [0, 2, 7],
    S05: [0, 3, 6],
    S06: [0, 4],
    S07: [0],
    S08A: [0, 2],
    S08B: [0, 2, 6],
    S08C: [0, 3, 2, 6],
    S09: [0, 2, 8],
    S10: [0, 4],
    S11: [0, 1, 4, 2, 3, 7, 8, 6, 5],
    S12A: [0, 4, 1],
    S12B: [0, 1, 4],
    A1: [2],
    A2: [3],
    B1: [3, 6],
    B2: [2],
    note: [],
    S14: [0],
  };
  const plazaCrowd = (data.town?.residents || []).slice(0,10).map((look,i)=>{
    const name = "广场居民"+i;
    const normalized = doll.normalize(look);
    models.set(name,{look:normalized,ramps:doll.rampsOf(normalized),cache:new Map(),ph:i*791,dist:0,dir:0});
    return name;
  });
  function addPlazaCrowd(result,loc) {
    const occupied=[world,...result];
    const spots=[];
    for(const dy of [-18,14,-10,8,34])for(const dx of [-145,-112,-85,-59,-32,1,35,61,87,114,145]){
      const x=world.x+dx,y=world.y+dy,ground=city.nearest(x,y);
      if(!ground||ground.d>4 || occupied.some(a=>Math.abs(a.x-ground.x)<23&&Math.abs(a.y-ground.y)<22))continue;
      spots.push(ground);occupied.push(ground);
    }
    const started = cue==="居民来到广场" || pastActions.has("!居民来到广场");
    if(!started)return;
    const elapsed=performance.now()-since;
    for(const [i,point] of spots.slice(0,plazaCrowd.length).entries()){
      if(!reduceMotionUI&&cue==="居民来到广场"&&elapsed<130+i*95)continue;
      result.push({id:plazaCrowd[i],name:plazaCrowd[i],loc,x:point.x,y:point.y,lookAt:Math.sign(world.x-point.x)});
    }
  }
  function actors() {
    const result = [],
      used = new Set(),
      offsets = [-27, 26, -56, 55, -82, 79, -105, 105, -127];
    function actor(seed, loc, slot, mark, staged) {
      if (used.has(seed) || p.departed.includes(data.npcNames[seed])) return;
      if (!staged && (
        (p.done.includes("S12A") && seed === 4) ||
        (p.done.includes("S12B") && seed === 1) ||
        (p.done.includes("S14") && seed === 0)
      ))
        return;
      used.add(seed);
      const spot = where(loc);
      if (!spot) return;
      let x = (staged ? world.x : spot.x) + offsets[slot],
        y = (staged ? world.y : spot.y) + (slot % 3 === 2 ? 2 : 0);
      if (staged) {
        const elapsed = reduceMotionUI ? 2000 : Math.max(0,performance.now()-since);
        const progress = (action, delay=0) => {
          if (cue !== action) return pastActions.has("!"+action) ? 1 : 0;
          const t=Math.max(0,Math.min(1,(elapsed-delay)/1460));
          return t*t*(3-2*t);
        };
        const side = Math.sign(offsets[slot]);
        if (p.chapter === "S11") {
          if (slot >= 3) y -= slot % 2 ? 5 : 9;
          x += side * Math.round(34*(1-progress("居民来到广场",slot%3*90)));
          x += side * Math.round(58*progress("散场",slot%3*75));
        }
        if (p.chapter === "S08B" && seed === 6) {
          if (cue !== "孙子跑进矿道" && !pastActions.has("!孙子跑进矿道")) return;
          x += 48 * (1-progress("孙子跑进矿道"));
          if (cue === "矿道落石" || pastActions.has("!矿道落石")) x -= 18;
        }
        if (p.chapter === "S08A") x += side*Math.round(20*(1-progress("走上栈桥")));
        if (p.chapter === "S12B") {
          if (seed === 0) x = world.x - 43;
          if (seed === 1) x += 8 - Math.round(14*progress("程青走近主角")+41*progress("程青走近阿简"));
        }
        if (p.chapter === "S12A") {
          if (seed === 4) x = world.x + 54;
          if (seed === 1) x = world.x + 22 + Math.round(12*progress("父女道别"));
        }
        const name=data.npcNames[seed];
        if (cue === name+"登机" || cue === name+"离开" || cue === name+"进屋") {
          const direction = cue.endsWith("登机") ? 1 : side;
          const destination = cue === "程铁山进屋" ? where("hut").x : x+direction*42;
          const stride = x+(destination-x)*progress(cue);
          const end = Math.max(world.camX+12,Math.min(world.camX+330,stride));
          if (world.inside) x = end;
          else while(Math.abs(end-x)>.1){
            const candidate=x+Math.sign(end-x)*Math.min(4,Math.abs(end-x));
            if(city.nearest(candidate,y)?.d>3) break;
            x=candidate;
          }
        }
      }
      if (staged && !world.inside) x = Math.max(world.camX+12,Math.min(world.camX+330,x));
      if (data.town && !world.inside) {
        const footing=city.nearest(x,y);
        if (footing && footing.d>2) {
          x=footing.x;
          y=footing.y;
        }
      }
      result.push({
        id: ids[seed],
        name: data.npcNames[seed],
        seed,
        x,
        y,
        loc,
        mark,
        sitting: !staged && (Math.floor(world.streetTime / 26) + seed * 3) % 5 === 1,
      });
    }
    if (active && scenes[p.chapter]) {
      const loc = p.cueLoc || scenes[p.chapter].loc || "plaza",
        cast = p.chapter === "S09" && loc === "clinic" ? [0,2,6,3,1] : casting[p.chapter] || [];
      cast.forEach((seed, i) => actor(seed, loc, i, false, true));
      if (p.chapter === "S08A" && p.cueLoc === "pier") {
        actor(5, "pier", 2, false, true);
        actor(1, "pier", 3, false, true);
      }
      if (p.chapter === "S11") addPlazaCrowd(result,loc);
      const target = speaker === "我" ? world : result.find(n => n.name === speaker);
      for (const n of result) {
        if (target) n.lookAt = Math.sign((n === target ? world : target).x - n.x);
        else if (p.chapter === "S12A" && cue === "父女道别" && [1,4].includes(n.seed))
          n.lookAt = n.seed === 1 ? 1 : -1;
      }
      return result.sort((a,b) => a.y-b.y);
    }
    for (const k of next()) {
      const loc = scenes[k]?.loc;
      if (!where(loc)) continue;
      const seed = {
        S02: 0,
        S03: 1,
        S04: 2,
        S05: 3,
        S06: 4,
        S07: 0,
        S08A: 2,
        S08B: 2,
        S08C: 3,
        S09: 2,
        S10: 4,
        S11: 1,
        S12A: 4,
        S12B: 1,
        A1: 2,
        A2: 3,
        B1: 3,
        B2: 2,
        S14: 0,
      }[k];
      if (seed != null) actor(seed, loc, 0, p.enrolled ? "?" : "!", false);
    }
    ["detective_home", "mine_office", "canteen", "clinic", "hut"].forEach(
      (loc, seed) => {if(seed!==0 || jianAtOffice())actor(seed, loc, 0, false, false);},
    );
    for(const [seed,loc,slot] of [[5,"notice",0],[6,"canteen",1],[7,"mine_office",1],[8,"plaza",0]]){
      if(!p.metContacts?.["autumn_"+ids[seed]]||(seed===7&&p.ending==="B"&&p.done.includes("B2")))continue;
      actor(seed,loc,slot,false,false);
    }
    return result;
  }
  function draw(ctx, images) {
    const cast = actors();
    if (world.inside && active)
      for (const n of cast)
        ctx.drawImage(
          frameFor(n.name, n) || images.get(data.npcs[n.seed][0]),
          n.x - 10,
          n.y - 28,
        );
    if (active && face) {
      const target =
        speaker === "我" ? world : cast.find((a) => a.name === speaker);
      if (target) ctx.drawImage(emoteCanvas(face), target.x + 4, target.y - 43);
    }
  }
  // Draw on the same pavement layer and pixel grid as other pedestrians.
  const doorX = 209, doorFeet = 107;
  const streetPills = placeNpcPills;
  placeNpcPills = function () {
    if (active && sim.place === "front") clearNpcPills();
    else streetPills();
  };
  const drawStreetRace = drawMarathon;
  drawMarathon = function (ctx) {
    if (!(active && sim.place === "front")) drawStreetRace(ctx);
  };
  const drawStreetNpcs = drawNpcs;
  drawNpcs = function (ctx, layer) {
    if (!(active && sim.place === "front")) drawStreetNpcs(ctx, layer);
    if (!jianAtDoor()) return;
    const lane = heroGround != null && doorFeet > heroGround ? "backAhead" : "back";
    if (layer !== lane) return;
    const headY = doorFeet - DH + 1;
    ctx.drawImage(frameFor("阿简"), doorX - DW / 2, headY);
    if (!active) drawQuestMarker(ctx, doorX, headY, p.enrolled ? "?" : "!");
    const sx = view.clientWidth / W, sy = view.clientHeight / H;
    const buttonTop = active ? headY : headY - IMG.questMarker["!"].height - 4;
    Object.assign(frontBtn.style, {
      left: (view.offsetLeft + (doorX - DW / 2) * sx) + "px",
      top: (view.offsetTop + buttonTop * sy) + "px",
      width: DW * sx + "px", height: (doorFeet + 1 - buttonTop) * sy + "px",
    });
  };
  function drawSceneWeather(ctx) {
    if (!active || world.inside) return;
    const dust = p.chapter === "S09" && p.cueLoc !== "clinic" &&
      (cue === "旧炉喷出大量黄灰！" || pastActions.has("!旧炉喷出大量黄灰！"));
    const wind = p.chapter === "S14";
    if (!dust && !wind) return;
    const t = performance.now() / 1000, w = view.width, h = view.height;
    ctx.save();
    if (dust) {
      const alpha = cue === "旧炉喷出大量黄灰！" && !reduceMotionUI ?
        Math.min(1, (performance.now()-since)/600) : 1;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#b4924e70";
      ctx.fillRect(0, 0, w, h);
    }
    if (!reduceMotionUI) {
      ctx.fillStyle = dust ? "#e4bc7078" : "#e9dfbb8c";
      for (let i = 0; i < (dust ? 40 : 13); i++) {
        const x = (i * .618 + t * (dust ? .43 : .32)) % 1;
        const y = (i * .381 + .012 * Math.sin(t * 2 + i)) % 1;
        ctx.fillRect(Math.floor(x*w), Math.floor(y*h), Math.max(2,w/110)*(1+i%3), Math.max(1,h/145));
      }
    }
    ctx.restore();
  }
  const oldRender = renderOutside;
  renderOutside = function () {
    // A conversation begun before boarding cannot finish while the landing owns the clock.
    if (inCity() && (firstLanding() || p.returning === "arrived"))
      putPhoneAway("到栗尾市了，先收起手机。");
    if (firstLanding() && !wiping && world.loaded) {
      const strip = where("airstrip");
      if (world.inside || world.door || world.x !== strip.x || world.y !== strip.y) city.reset();
      begin("S02");
    }
    oldRender();
    if (inCity()) drawSceneWeather(vctx);
    if (sim.place === "front" && active && face) {
      const scale = view.width / 342,
        pt = buddyFeet();
      vctx.save();
      vctx.scale(scale, scale);
      vctx.drawImage(
        emoteCanvas(face),
        speaker === "我" ? pt.x + 4 : doorX + 4,
        speaker === "我" ? pt.y - 43 : doorFeet - 43,
      );
      vctx.restore();
    }
    proximity();
    if (routeTo && (!inCity() || (world.inside && !world.door && world.goal?.id !== "exit_inside"))) routeTo = null;
    if (routeTo && !world.inside && !world.door) {
      const target = routeTo;
      routeTo = null;
      guide(target);
    }
    if (inCity() && p.returning === "arrived" && !wiping && !active) {
      begin(p.needsInvestigationBrief ? "R13" : "R10");
      if (active) p.returning = false;
    }
  };
  const prevThrough = throughDoor;
  throughDoor = function (dest) {
    if (active) return;
    if (dest === "autumn_test") {
      if (!unlocked()) {
        showHint(liweiLabel("先去家门口见阿简"));
        return;
      }
      if (!world.loaded) {
        showHint(liweiLabel(city.loadError ? "栗尾市加载失败，请重启游戏后重试。" : "栗尾市正在加载，请稍后再试。"));
        return;
      }
    }
    return prevThrough(dest);
  };
  // Staging owns pointer input until the current cue finishes.
  view.parentElement.addEventListener(
    window.seasonMapTest?.pickEvent || "pointerdown",
    (e) => {
      if (active && e.target === view) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    },
    true,
  );
  toolbar.addEventListener(
    "click",
    (e) => {
      if (active) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  city.root.addEventListener(
    "click",
    (e) => {
      if (active) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  document.addEventListener(
    "keydown",
    (e) => {
      if (confirmChoice && e.repeat && (e.key === "Enter" || e.key === " ")) {
        e.stopImmediatePropagation();
        e.preventDefault();
        return;
      }
      if (
        active &&
        [
          "ArrowLeft",
          "ArrowRight",
          "ArrowUp",
          "ArrowDown",
          "a",
          "w",
          "s",
          "d",
        ].includes(e.key)
      ) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    },
    true,
  );
  questBoard.add(() => {
    if (!p.enrolled) return [];
    const completed = p.done.filter(k => scenes[k]).map(k => ({
      id: "liwei-" + k, group: "liwei", title: chapterTitle(k),
      place: liweiLabel("栗尾市"), done: true, end: liweiLabel("已完成"),
      get log() { return chapterLog(k); },
    }));
    const current = p.done.includes("S14") ? [] : next();
    return current.map((k) => ({
          id: "liwei-" + k,
          group: "liwei",
          title: chapterTitle(k),
          step: liweiText("visit", {place:placeName(k)}),
          place: liweiLabel("栗尾市"),
          log: p.evidence.map((title) => ({
            day: Math.floor(sim.t / 1440),
            title,
            lines: [],
          })),
          go: () => {
            if (active) return liweiLabel("正在对话");
            guide(k);
            return true;
          },
        })).concat(completed);
  });
  window.addEventListener("buddy:language", refresh);
  window.liweiStory = {
    locked,
    facilityChoices,
    eventNotice,
    jianAtOffice,
    lodging,
    objective,
    unlocked,
    actors,
    frameFor,
    phoneExchange,
    visitExchange(c){
      if(c?.id!==jianContactId)return null;
      const lines=exchange("jian","visit");
      return {title:lines[0],lines};
    },
    heroMood: () => active ? heroMood : null,
    heroExpression: () =>
      active && speaker === "我" ? expressions[face] : null,
    site,
    siteChapter,
    meet,
    draw,
    guide,
    begin,
    show,
    next,
    get progress() {
      return p;
    },
    get active() {
      return active;
    },
  };
  refresh();
})();
