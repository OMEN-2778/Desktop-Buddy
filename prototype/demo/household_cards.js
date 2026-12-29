// Each pair contains Simplified Chinese and US English. A speaks first.
// Parent/child and sibling scenes put the parent or older sibling first.
// IDs are also used for saved histories and repeat prevention.
const FAMILY_CARDS = [
  {id:"fc_clock", rel:"parent", scene:"home", tone:"warm",
   lines:[["{B}，这个钟怎么慢了五分钟？","{B}, why is this clock five minutes slow?"],["我调的，想跟你再玩一会儿","I set it back. I wanted five more minutes with you."]],
   choice:{prompt:["{A}手里还捏着拧到一半的发条。","{A} stops winding the clock."], options:[
     {"label":["再陪五分钟","Five more minutes"],"result":["时间调回去了。{A}拿了副牌，自己定了个五分钟的闹钟。","Clock fixed. {A} grabbed a deck of cards and set a five-minute timer."],"bond":3,"need":"social"},
     {"label":["把明天留给彼此","Make plans for tomorrow"],"result":["日历上多了半小时，{B}拿红笔圈了三遍。","Half an hour went on the calendar. {B} circled it three times in red."],"bond":4,"need":"fun"}
   ]}},
  {id:"fc_pocket", rel:"parent", scene:"any", tone:"warm",
   lines:[["{B}，兜里鼓鼓的，装啥了","What's in that pocket, {B}?"],["给你的，先闭眼","It's for you. Close your eyes."]],
   choice:{prompt:["{B}把一样凉凉的东西塞进了{A}手心。","{B} slips something cold into {A}'s palm."], options:[
     {"label":["闭眼猜","Take a guess"],"result":["“大钻石？”“差一点，玻璃珠。”","“A huge diamond?” “So close. It's a marble.”"],"bond":2,"need":"fun"},
     {"label":["认真收好","Put it away safely"],"result":["那颗玻璃珠进了首饰盒。{B}隔一会儿就来确认一下。","The marble went in the jewelry box. {B} kept checking on it."],"bond":4,"need":"social"}
   ]}},
  {id:"fc_first_try", rel:"parent", scene:"any", tone:"warm",
   lines:[["要帮忙吗，{B}","Want a hand, {B}?"],["别别别，快成了","No, wait! I've almost got it!"]],
   choice:{prompt:["鞋带已经打成了好几个死结。","Those shoelaces are a mess of knots."], options:[
     {"label":["坐旁边等","Sit and wait"],"result":["一只鞋系好了。{B}抬起另一只脚：“这个归你。”","One shoe down. {B} held out the other foot. “Your turn.”"],"bond":3,"need":"social"},
     {"label":["拿自己的鞋示范","Use your own shoe"],"result":["{A}放慢动作，反倒忘了下一步。还是{B}提醒的。","Going slow made {A} forget a step. {B} had to point it out."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_bad_day", rel:"parent", scene:"any", tone:"warm",
   lines:[["{B}，今天不太顺啊？","Rough day, {B}?"],["嗯，先别问了","Yeah. Can we not talk about it yet?"]],
   choice:{prompt:["{B}往旁边挪了挪，空出个位置。","{B} scoots over to make room."], options:[
     {"label":["坐下陪一会儿","Just sit together"],"result":["没过多久，{B}自己开口了。“其实吧，今天……”","A minute later, {B} started in. “So here's what happened…”"],"bond":4,"need":"social"},
     {"label":["去拿条毯子","Grab a blanket"],"result":["毯子盖了两个人。{B}靠在{A}肩上眯了会儿。","One blanket, two people. {B} dozed off on {A}'s shoulder."],"bond":3,"need":"energy"}
   ]}},
  {id:"fc_knock", rel:"parent", scene:"home", tone:"bicker",
   lines:[["我就进来拿个东西","I'm just grabbing something."],["你又没敲门！","You didn't knock! Again!"]],
   choice:{prompt:["{A}的手还搭在门把上。","{A} still has a hand on the doorknob."], options:[
     {"label":["退回去敲一遍","Back up and knock"],"result":["“请进。”门一开，{B}还装模作样地问了句“您找谁？”","“Come in!” {B} opened the door. “Do you have an appointment?”"],"bond":3,"need":"social"},
     {"label":["下次一定","Promise to next time"],"result":["{B}把东西递出来，顺手贴了张“请敲门”。","{B} handed it over and put up a little “Please knock” sign."],"bond":-1,"need":"social"}
   ]}},
  {id:"fc_pic", rel:"parent", scene:"any", tone:"fun",
   lines:[["{B}，笑一个，拍完了给你看","{B}, smile! I'll show you after."],["你每次都眨眼","You're the one who always blinks."]],
   choice:{prompt:["定时自拍还剩三秒。","Three seconds left on the selfie timer."], options:[
     {"label":["一起闭眼","Eyes shut!"],"result":["这次倒是很齐。两个人都拿去当了头像。","Perfect timing for once. They both made it their profile pic."],"bond":2,"need":"fun"},
     {"label":["让{B}指挥","Let {B} direct"],"result":["“看我看我！”照片里，{A}正笑着看身旁的{B}。","“Look at me!” The photo caught {A} grinning at {B}."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_alarm", rel:"parent", scene:"morning", tone:"fun",
   lines:[["{B}，怎么闹钟响了你都不动","How did you sleep through that, {B}?"],["你自己按掉三次了","You hit snooze three times."]],
   choice:{prompt:["距离出门还有十分钟。","Ten minutes till they have to leave."], options:[
     {"label":["各自收拾","Split up"],"result":["两人同时回房拿外套，又同时打了个哈欠。","They went back for their jackets and yawned in perfect sync."],"bond":2,"need":"energy"},
     {"label":["比谁先到门口","Race to the door"],"result":["{B}赢了。{A}跑了个来回，还顺手捎上了两人的包。","{B} won. {A} made a pit stop for both bags."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_lunchbox", rel:"parent", scene:"morning", tone:"warm",
   lines:[["{B}，饭盒里还空了个角","{B}, still got a little room in here."],["别再塞西兰花了啊","Please don't say more broccoli."]],
   choice:{prompt:["最后一格装点什么？","What goes in the last compartment?"], options:[
     {"label":["留块煎蛋","A piece of omelet"],"result":["{B}夹起煎蛋，底下还藏着一小朵西兰花。","Under the omelet, {B} found one tiny piece of broccoli."],"bond":3,"need":"hunger"},
     {"label":["放张小纸条","A lunch note"],"result":["纸上写着“今天没有西兰花”。背面画了一个。","“No broccoli today.” There was a drawing of one on the back."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_hair", rel:"parent", scene:"morning", tone:"fun",
   lines:[["这撮头发怎么压不下去","That little bit just won't stay down."],["它比我先起的","It's been up longer than I have."]],
   choice:{prompt:["再过一会儿就要出门了。","Time to head out soon."], options:[
     {"label":["别个小夹子","Try a clip"],"result":["夹子不够用，{A}的头发也翘着一撮。","They needed a second clip. {A} had a cowlick too."],"bond":3,"need":"social"},
     {"label":["干脆都梳起来","Style it up"],"result":["{B}给{A}也梳了一个。俩人顶着同款发型出了门。","{B} gave {A} a matching look. Off they went."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_quiet", rel:"parent", scene:"evening", tone:"warm",
   lines:[["{B}，今天想听点什么","What do you want to hear tonight, {B}?"],["讲讲你小时候呗","Tell me about when you were little."]],
   choice:{prompt:["{A}想起两件一直没好意思说的事。","{A} remembers two slightly embarrassing stories."], options:[
     {"label":["怕黑那次","Scared of the dark"],"result":["“所以你现在还留盏灯？”“嗯，咱俩都用得上。”","“Is that why we have a night-light?” “Yeah. For both of us.”"],"bond":3,"need":"energy"},
     {"label":["闯祸那次","The time I got caught"],"result":["听完{A}在墙上画画的事，{B}默默看了眼沙发背后。","After hearing how {A} drew on the walls, {B} glanced behind the couch."],"bond":4,"need":"social"}
   ]}},
  {id:"fc_remote", rel:"parent", scene:"tv", tone:"fun",
   lines:[["{B}，说好只看一集啊","{B}, just one episode. Deal?"],["那你怎么点下一集了","Then why'd you hit next?"]],
   choice:{prompt:["片头已经开始了。","The opening credits are rolling."], options:[
     {"label":["看完片头就关","Just the theme song"],"result":["两人从头唱到尾，最后一句谁都没唱对。","They sang the whole thing and both blew the last line."],"bond":3,"need":"fun"},
     {"label":["存着明天看","Save it for tomorrow"],"result":["关了电视，{A}还在问“你觉得那人到底走没走？”","TV off. {A} was still asking, “Do you think they actually left?”"],"bond":2,"need":"energy"}
   ]}},
  {id:"fc_tutorial", rel:"parent", scene:"pc", tone:"fun",
   lines:[["{B}，这个照片怎么发原图啊","How do I send the full-size photo, {B}?"],["来，鼠标给我","Here, give me the mouse."]],
   choice:{prompt:["{B}刚接过鼠标，{A}就拿出了笔记本。","{B} takes the mouse. {A} pulls out a notepad."], options:[
     {"label":["一步一步教","Go step by step"],"result":["{A}终于发对了。第一张原图，是{B}睡着流口水的照片。","{A} did it! A full-resolution shot of {B} drooling in bed."],"bond":3,"need":"social"},
     {"label":["录个小教程","Record a demo"],"result":["录屏前三秒，清清楚楚一声“哎，录上了吗？”","The video starts with a very loud “Wait, is this thing on?”"],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_saves", rel:"parent", scene:"pc", tone:"bicker",
   lines:[["这小房子是我昨天盖的","I built that little house yesterday."],["啊？我以为可以拆","Oh. I thought I could tear it down."]],
   choice:{prompt:["游戏里的房子只剩一扇门了。","Just the door is still standing in the game."], options:[
     {"label":["一起找存档","Find an old save"],"result":["房子救回来了。{B}给自己的存档起名叫“拆这个”。","House restored. {B} named the other save “Wreck this one.”"],"bond":2,"need":"social"},
     {"label":["原地重建","Build from scratch"],"result":["这回{A}砌墙，{B}装了十二扇窗。","{A} put up the walls. {B} installed twelve windows."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_soft_egg", rel:"parent", scene:"meal", tone:"warm",
   lines:[["{B}，今天这碗面你来尝尝","{B}, tell me how the noodles are."],["等下，这怎么有俩蛋","Wait, how come I got two eggs?"]],
   choice:{prompt:["{A}碗里一个也没有。","There isn't a single egg in {A}'s bowl."], options:[
     {"label":["夹回去一个","Give one back"],"result":["{A}笑着接了过去，还给{B}舀了勺汤。","{A} smiled, took the egg, and ladled more broth for {B}."],"bond":3,"need":"hunger"},
     {"label":["分半个给对方","Split one"],"result":["“一人一半。”{B}把第二个也分了半个。","“Half for me, half for you.” {B} split the other one too."],"bond":4,"need":"social"}
   ]}},
  {id:"fc_dumpling", rel:"parent", scene:"meal", tone:"fun",
   lines:[["褶子要这样捏","Pinch the edges like this."],["我这个像不像恐龙","Does mine look like a dinosaur?"]],
   choice:{prompt:["{B}捏的饺子已经长出一条尾巴。","One of {B}'s dumplings has a tail."], options:[
     {"label":["再捏只小的","Make a baby dino"],"result":["两只恐龙下了锅，捞起来的时候还牵着手。","The two dinos went in together and came out holding hands."],"bond":3,"need":"fun"},
     {"label":["赶紧封口","Seal it up"],"result":["馅儿保住了。{B}先把尾巴蘸了点醋。","Not a bit of filling leaked. {B} dipped the tail in vinegar first."],"bond":2,"need":"hunger"}
   ]}},
  {id:"fc_taste", rel:"parent", scene:"meal", tone:"warm",
   lines:[["{B}，小时候你可爱吃这个了","{B}, you used to love these."],["那会儿我还爱吃纸呢","I used to eat paper too."]],
   choice:{prompt:["{A}手里还举着一筷子青菜。","{A} is still holding out a bite of greens."], options:[
     {"label":["换个做法","Try garlic instead"],"result":["蒜末一炒，{B}主动添了两筷子。","A little garlic changed everything. {B} went back for more."],"bond":3,"need":"hunger"},
     {"label":["问问现在爱吃啥","Ask what's good now"],"result":["{A}把答案记进了手机，还加了颗星。","{A} saved the answer in a note and starred it."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_torch", rel:"parent", scene:"sleep", tone:"warm",
   lines:[["还没睡啊，{B}？","Still up, {B}?"],["我在看最后一页","I'm on the last page."]],
   choice:{prompt:["被窝里亮着小手电，书签才夹到一半。","A light glows under the covers. The bookmark is halfway in."], options:[
     {"label":["读完这页再睡","Finish this page"],"result":["{B}把最后一行读了两遍，第二遍都在打哈欠。","{B} read the last line twice, yawning through the second try."],"bond":3,"need":"energy"},
     {"label":["一起猜结局","Guess the ending"],"result":["两个人赌上了明天早上最后一片吐司。","They bet the last slice of tomorrow's toast on it."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_blanket", rel:"parent", scene:"sleep", tone:"warm",
   lines:[["{B}，你叫我啦？","Did you call me, {B}?"],["刚才梦里你没等我","You left without me in my dream."]],
   choice:{prompt:["{B}抓着{A}的袖口没松手。","{B} is holding on to {A}'s sleeve."], options:[
     {"label":["再坐一会儿","Stay a little"],"result":["袖子慢慢松了，{A}又多坐了五分钟。","The grip loosened. {A} stayed another five minutes anyway."],"bond":3,"need":"social"},
     {"label":["约好梦里在哪等","Pick a meeting spot"],"result":["“那就在卖冰激凌的地方等。”“说定了啊。”","“Meet me by the ice cream truck.” “You promise?”"],"bond":2,"need":"energy"}
   ]}},
  {id:"fc_drawing", rel:"parent", scene:"clean", tone:"warm",
   lines:[["{B}，这叠画还要吗","Keeping all these drawings, {B}?"],["你猜哪张是你","Guess which one's you."]],
   choice:{prompt:["{A}在一堆画里找到了两个熟面孔。","Two familiar faces catch {A}'s eye."], options:[
     {"label":["选穿围裙的","The one in an apron"],"result":["猜对了，围裙上的小黄点是昨天溅的蛋黄。","Right! The yellow dot was yesterday's egg yolk spill."],"bond":3,"need":"social"},
     {"label":["选戴眼镜的","The one with glasses"],"result":["“那是电饭锅。”“它为什么戴眼镜？”","“That's the rice cooker.” “Why does it have glasses?”"],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_tidy", rel:"parent", scene:"clean", tone:"bicker",
   lines:[["{B}，说好的自己收呢","{B}, I thought you were picking up."],["我有在收啊","I am!"]],
   choice:{prompt:["{B}把地上的东西全搬到了椅子上。","{B} has moved everything from the floor to a chair."], options:[
     {"label":["计时三分钟","Set a timer"],"result":["计时一响，最后一只袜子飞进了洗衣篮。","At the buzzer, one last sock sailed into the hamper."],"bond":1,"need":"fun"},
     {"label":["一起分一分","Sort it together"],"result":["{A}认领了半椅子的东西。{B}抱起胳膊等道歉。","Half that stuff belonged to {A}. {B} folded both arms and waited for an apology."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_bucket", rel:"parent", scene:"rain", tone:"fun",
   lines:[["{B}，外面雨小点了","{B}, it's letting up."],["那我能踩了吗","Can I jump in it now?"]],
   choice:{prompt:["{B}穿好雨靴，盯上了最大的水坑。","Boots on, {B} has eyes on the biggest puddle."], options:[
     {"label":["示范一下","Show how it's done"],"result":["{A}一脚下去，{B}倒是干的，自己湿了半条裤腿。","{B} stayed dry. {A} got a whole pant leg soaked."],"bond":3,"need":"fun"},
     {"label":["从小的开始","Start small"],"result":["两人一人踩一边，最后还是踩到了中间。","They started at opposite edges and met in the middle."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_pet_voice", rel:"parent", scene:"pet", tone:"fun",
   lines:[["它刚才说什么了","What was that supposed to mean?"],["它说今天我可以晚点睡","It said I get to stay up late."]],
   choice:{prompt:["宠物抬起头，正好又叫了一声。","The pet looks up and makes another sound."], options:[
     {"label":["请继续翻译","Keep translating"],"result":["“它说还有一件事，明天不用早起。”","“Oh, and one more thing. No getting up early tomorrow.”"],"bond":3,"need":"fun"},
     {"label":["换{A}来翻译","Let {A} translate"],"result":["“它说先给它挠挠。”这回小家伙主动凑了过来。","“First, a little scratch.” The pet leaned right in for that one."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_album", rel:"parent", scene:"weekend", tone:"warm",
   lines:[["{B}，看，这是你小时候","{B}, that's you as a baby."],["我那会儿就这么爱皱眉？","Have I always frowned like that?"]],
   choice:{prompt:["相册里还夹着一张没标日期的照片。","There's one loose photo with no date on it."], options:[
     {"label":["听听照片的来历","Hear the story"],"result":["拍照前一秒，{B}的点心被路过的鸟叼走了。","A bird stole {B}'s snack one second before the picture."],"bond":4,"need":"social"},
     {"label":["照着再拍一张","Recreate it"],"result":["皱眉倒是很像，没撑过三秒就笑场了。","Spot-on frown. It lasted all of three seconds before the giggles."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_bike", rel:"parent", scene:"park", tone:"warm",
   lines:[["我扶着呢，{B}，放心骑","I've got you, {B}. Keep pedaling."],["不许撒手啊","Don't let go!"]],
   choice:{prompt:["车子稳了，{A}已经有点跟不上。","The bike is steady. {A} is running out of breath."], options:[
     {"label":["先问能不能松手","Ask before letting go"],"result":["“行！”{B}骑出去一小段，回来第一句是“看见没！”","“Okay!” One short ride later, {B} came back yelling, “Did you see me?”"],"bond":4,"need":"social"},
     {"label":["先练怎么停","Practice stopping"],"result":["两人练了八次，停得最准的那次正好在小卖部门口。","Eight tries. The cleanest stop was right by the snack stand."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_kiosk", rel:"parent", scene:"mall", tone:"fun",
   lines:[["{B}，扭一次就走啊","{B}, one capsule, then we're going."],["你上次也这么说的","That's what you said last time."]],
   choice:{prompt:["扭出来的是{A}一直想要的那款。","It's the exact toy {A} has been hoping for."], options:[
     {"label":["挂在{A}的包上","Clip it to {A}'s bag"],"result":["回家一路上，响一声，{A}就低头看一眼。","Every little jingle got a happy glance from {A}."],"bond":2,"need":"fun"},
     {"label":["约好轮流保管","Take turns keeping it"],"result":["{B}当场排好值班表，周末让它在家休息。","{B} made a schedule on the spot. The toy gets weekends off."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_corner", rel:"parent", scene:"street", tone:"warm",
   lines:[["{B}，这条路你认识吗","Know the way from here, {B}?"],["认识，跟我走！","Yep. Follow me!"]],
   choice:{prompt:["路口到了，{B}指了指面包店。","At the corner, {B} points to a bakery."], options:[
     {"label":["让{B}带路","Follow {B}"],"result":["{B}果然没走错，还特意绕过了那只爱叫的大狗。","Exactly right. {B} even took the route around the barky dog."],"bond":3,"need":"social"},
     {"label":["交换一下角色","Play the lost kid"],"result":["{A}假装迷路，{B}牵起手，嘱咐了三遍别乱跑。","{A} played lost. {B} took a hand and said “Don't wander off” three times."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_ticket", rel:"parent", scene:"trip", tone:"warm",
   lines:[["票收好啦，{B}？","Got your ticket, {B}?"],["票背面能画画吗","Can I draw on the back?"]],
   choice:{prompt:["{B}想留个纪念。","{B} wants a little souvenir."], options:[
     {"label":["画沿途的风景","Sketch the view"],"result":["窗外闪过去一头牛。票上只来得及画个屁股。","A cow went by. All that made it onto the ticket was the rump."],"bond":3,"need":"fun"},
     {"label":["写给以后的自己","Leave a little note"],"result":["“下次还要跟{A}一起出来。”下面按了两个人的指印。","“Next time I'm bringing {A} again.” Two thumbprints underneath."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_garden", rel:"parent", scene:"spring", tone:"warm",
   lines:[["{B}，猜猜这是什么苗","Know what's growing here, {B}?"],["先说好，我猜错不许笑","Promise you won't laugh if I'm wrong."]],
   choice:{prompt:["地里刚冒出两片小叶子。","Two little leaves are poking out of the soil."], options:[
     {"label":["让{B}先猜","Let {B} guess"],"result":["“饺子？”{A}真忍住了，赶紧低头系鞋带。","“Dumplings?” {A} kept a straight face by bending down to tie a shoe."],"bond":2,"need":"fun"},
     {"label":["去问种地的人","Ask the farmer"],"result":["原来是韭菜。{B}点点头：“那也算半个饺子。”","Chives. {B} nodded. “So, half a dumpling.”"],"bond":3,"need":"social"}
   ]}},
  {id:"fc_tide", rel:"parent", scene:"summer", tone:"fun",
   lines:[["{B}，水都快到脚边了","{B}, the water's almost here."],["快救我的城堡！","Save my castle!"]],
   choice:{prompt:["沙堡的大门被浪冲跑了。","A wave just took out the sandcastle gate."], options:[
     {"label":["挖条护城河","Dig a moat"],"result":["水灌进来，{B}顺势宣布改开海滨浴场。","The water rushed in. {B} promptly opened a beach resort."],"bond":3,"need":"fun"},
     {"label":["退后看一会儿","Sit back and watch"],"result":["小浪拍掉最后一座塔，两人给它鼓了个掌。","A little wave took the last tower. They gave it a round of applause."],"bond":2,"need":"energy"}
   ]}},
  {id:"fc_leaves", rel:"parent", scene:"autumn", tone:"warm",
   lines:[["{B}，你一直捡叶子干嘛","What's with all the leaves, {B}?"],["找一片跟你手一样大的","I need one as big as your hand."]],
   choice:{prompt:["袋子都快装满了，还没找着。","The bag is nearly full. Still no match."], options:[
     {"label":["拿几片拼起来","Piece some together"],"result":["一片当手心，五片当手指。{B}还给它戴了个草戒指。","One palm, five fingers. {B} even added a ring made of grass."],"bond":3,"need":"social"},
     {"label":["换成比脚印","Try footprints"],"result":["俩人蹲在路边，拿叶柄给一只落叶小鞋系鞋带。","They crouched by the curb, lacing up a little leaf shoe with stems."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_snow", rel:"parent", scene:"winter", tone:"fun",
   lines:[["{B}，手套怎么少了一只","Where's your other mitten, {B}?"],["借给它了","Somebody needed it."]],
   choice:{prompt:["小雪人头上戴着{B}的手套。","The snowman is wearing {B}'s mitten as a hat."], options:[
     {"label":["把手揣进大人口袋","Share a coat pocket"],"result":["回去的路上，两只手在{A}的口袋里比了五局猜拳。","On the way back, they played five rounds of rock paper scissors in {A}'s pocket."],"bond":3,"need":"social"},
     {"label":["用松果换","Trade for a pine cone"],"result":["手套拿回来了，雪人头顶多了个冲天辫。","Mitten recovered. The snowman's new hairdo sticks straight up."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_split", rel:"siblings", scene:"home", tone:"bicker",
   lines:[["{B}，你切，我先选","{B}, you cut, I pick."],["上次也是你先选！","You picked first last time!"]],
   choice:{prompt:["蛋糕上只有一颗草莓。","One strawberry on the whole cake."], options:[
     {"label":["连草莓一起切","Cut through the berry"],"result":["两半一样大，{B}拿尺量过了。","Perfect halves. {B} checked with a ruler."],"bond":3,"need":"social"},
     {"label":["草莓换奶油","Trade for frosting"],"result":["{A}挑走草莓，{B}得到了四朵奶油花。","{A} got the berry. {B} got all four frosting flowers."],"bond":1,"need":"hunger"}
   ]}},
  {id:"fc_nosy", rel:"siblings", scene:"home", tone:"bicker",
   lines:[["{B}，你在我本子上写字了？","Did you write in my notebook, {B}?"],["我帮你批改了一下","I graded it for you."]],
   choice:{prompt:["{A}的日记旁边多了个大大的“阅”。","There's a big check mark in {A}'s diary."], options:[
     {"label":["说清楚不能偷看","Set a boundary"],"result":["{B}认真道了歉。后来借橡皮都先敲门。","{B} apologized. Even borrowing an eraser got a knock after that."],"bond":3,"need":"social"},
     {"label":["没收红笔","Confiscate the pen"],"result":["{B}在自己本子上用蓝笔写了份检讨，给自己打了满分。","{B} wrote an apology in blue ink and gave it an A+."],"bond":1,"need":"fun"}
   ]}},
  {id:"fc_phone", rel:"siblings", scene:"home", tone:"fun",
   lines:[["{B}，找我干嘛？我就在隔壁","{B}, why text me? I'm right next door."],["我懒得喊","Didn't feel like yelling."]],
   choice:{prompt:["{B}又发来一条两秒钟的语音。","Another two-second voice message from {B}."], options:[
     {"label":["也回条语音","Send one back"],"result":["两个房间先后响起一模一样的“干嘛”。","The same “What?” played in both rooms, a beat apart."],"bond":3,"need":"fun"},
     {"label":["走过去问","Walk over"],"result":["{B}举着打不开的零食袋，眼巴巴地看着{A}。","{B} held out a stubborn bag of chips and gave {A} the look."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_dent", rel:"siblings", scene:"any", tone:"warm",
   lines:[["你刚哭过，{B}？","Were you crying, {B}?"],["没啊，眼睛进东西了","No. I got something in my eye."]],
   choice:{prompt:["{B}吸了吸鼻子。","{B} sniffles."], options:[
     {"label":["递张纸，先不问","Offer a tissue"],"result":["等抽完第三张，{B}小声说了句“你能陪我会儿吗”。","Three tissues later, {B} whispered, “Can you stay a bit?”"],"bond":4,"need":"social"},
     {"label":["做个鬼脸","Make a face"],"result":["{B}笑出个鼻涕泡，追着{A}要封口。","{B} blew a snot bubble laughing and chased {A}. “Don't you dare tell anyone!”"],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_borrow", rel:"siblings", scene:"any", tone:"bicker",
   lines:[["{B}，你身上这件好眼熟啊","{B}, that shirt looks familiar."],["可能咱俩眼光一样","Maybe we've got the same taste."]],
   choice:{prompt:["领口还缝着{A}的名字。","That's {A}'s name sewn into the collar."], options:[
     {"label":["借到今天为止","Just for today"],"result":["晚上衣服叠得方方正正，还附了一张手写借条。","The shirt came back neatly folded with a handwritten IOU."],"bond":2,"need":"social"},
     {"label":["当场换回来","Trade shirts"],"result":["换完才发现，{A}穿的也是{B}的。","Turns out {A} had been wearing {B}'s shirt the whole time."],"bond":0,"need":"fun"}
   ]}},
  {id:"fc_password", rel:"siblings", scene:"home", tone:"fun",
   lines:[["{B}，说暗号才能进","{B}, password?"],["是我啊！","It's me!"]],
   choice:{prompt:["房门开了一条缝。","The door cracks open."], options:[
     {"label":["给点提示","Give a hint"],"result":["“咱俩最怕听见的那句。”“你俩过来一下。”门开了。","“The words we both dread.” “You two. In here. Now.” The door opened."],"bond":3,"need":"social"},
     {"label":["从门缝塞张纸","Slip a note under"],"result":["纸上画着一张门票，有效期写着“到吃饭前”。","A hand-drawn ticket. Valid until dinner."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_teeth", rel:"siblings", scene:"morning", tone:"fun",
   lines:[["{B}，你刷牙哼的什么歌","What were you humming just now, {B}?"],["你猜，猜对了算你厉害","Bet you can't guess."]],
   choice:{prompt:["{B}又含着一嘴泡泡哼了一遍。","{B} tries again through a mouthful of foam."], options:[
     {"label":["胡猜一首","Wild guess"],"result":["{A}报了个洗发水广告。居然还真是。","{A} guessed the shampoo commercial. Nailed it."],"bond":2,"need":"fun"},
     {"label":["刷完一起唱","Sing it after rinsing"],"result":["刚唱到副歌，两个人都只会啦啦啦。","They made it to the chorus. Then it was all la la la."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_bathroom", rel:"siblings", scene:"morning", tone:"bicker",
   lines:[["{B}——你好了没啊","You done in there, {B}?"],["快了快了","Almost!"]],
   choice:{prompt:["这是{A}听到的第四个“快了”。","That's the fourth “almost” {A} has heard today."], options:[
     {"label":["门口坐着等","Pull up a chair"],"result":["门一开，{B}看见{A}端着一碗粥坐在外面。","{B} opened the door to find {A} sitting there with a bowl of porridge."],"bond":1,"need":"energy"},
     {"label":["定个轮班表","Make a schedule"],"result":["{B}同意明天让{A}先用，条件是把发梳还回来。","{A} gets first dibs tomorrow. In exchange, {B} wants that hairbrush back."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_scary", rel:"siblings", scene:"evening", tone:"warm",
   lines:[["{B}，你不是说你不怕吗","{B}, thought you weren't scared."],["我来看看你怕不怕","I'm checking on you."]],
   choice:{prompt:["走廊里又响了一声。","Another thump in the hall."], options:[
     {"label":["手拉手去看","Go hand in hand"],"result":["拖把倒了。两个人约好这事谁也别提。","Just the mop falling over. Neither of them will be bringing this up again."],"bond":4,"need":"social"},
     {"label":["隔着门问一句","Call out to it"],"result":["“谁啊？”隔了几秒，{B}捏着嗓子答了句“我”。","“Who's there?” A long pause. Then {B}, in a tiny voice. “Me.”"],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_charger", rel:"siblings", scene:"evening", tone:"bicker",
   lines:[["{B}，给我充一下，剩百分之三","{B}, can I plug in? I'm at three percent."],["巧了，我只剩百分之二","Cool. I'm at two percent."]],
   choice:{prompt:["只找到一根充电线。","There's only one charger in sight."], options:[
     {"label":["都先放下","Put both phones down"],"result":["桌上两部手机都没电了，俩人倒聊得挺起劲。","Both phones died on the table. The conversation kept going."],"bond":2,"need":"energy"},
     {"label":["轮流充十分钟","Ten minutes each"],"result":["{B}设好计时器。一转头，发现另一根线就在{A}手边。","{B} set a timer and spotted another cord right by {A}'s elbow."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_receipt", rel:"siblings", scene:"meal", tone:"fun",
   lines:[["{B}，今天该谁洗碗？","Whose night is it for dishes, {B}?"],["你啊，我有证据","Yours. I've got proof."]],
   choice:{prompt:["{B}掏出了一张泛黄的值日表。","{B} produces a yellowed chore chart."], options:[
     {"label":["核对日期","Check the date"],"result":["去年的。{B}默默卷起了袖子。","Last year's chart. {B} quietly rolled up both sleeves."],"bond":2,"need":"social"},
     {"label":["从今天起重新排","Start a new chart"],"result":["谁也没逃掉。一个洗，一个擦，七分钟收工。","Nobody got out of it. One washed, one dried. Done in seven."],"bond":2,"need":"energy"}
   ]}},
  {id:"fc_wings", rel:"siblings", scene:"meal", tone:"warm",
   lines:[["来，{B}，刚给你留的鸡翅","Here, {B}. Saved you a wing."],["你没咬过吧","You didn't take a bite, right?"]],
   choice:{prompt:["{A}气得差点把鸡翅夹回来。","{A} almost takes the wing back."], options:[
     {"label":["赶紧道谢","Say thanks, quick"],"result":["“谢谢！”{B}还把碗里最脆的锅巴夹给了{A}。","“Thanks!” {B} gave {A} the crispiest bit of rice in return."],"bond":3,"need":"hunger"},
     {"label":["哄一下","Lay it on thick"],"result":["{B}连说八遍“你最好了”。{A}没忍住，笑了。","{B} said “You're the best!” eight times. {A} finally cracked a smile."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_skewers", rel:"siblings", scene:"meal", tone:"fun",
   lines:[["{B}，你刚点的是不辣吧","{B}, you ordered mild, right?"],["对啊，怎么了","Yeah. Why?"]],
   choice:{prompt:["烤串刚上桌，两人同时伸手去拿牛奶。","The skewers arrive. Both reach for the milk."], options:[
     {"label":["先一人一口","A sip each"],"result":["喝完再仔细看，原来蘸料拿反了。","Two gulps later, they noticed they'd switched dipping sauces."],"bond":2,"need":"hunger"},
     {"label":["让给{B}","Let {B} have it"],"result":["{B}赶紧又拿了一杯，{A}已经在啃白馒头了。","By the time {B} grabbed another glass, {A} was halfway through a plain bun."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_sports", rel:"siblings", scene:"tv", tone:"bicker",
   lines:[["等等，{B}，我看眼比分","Wait, {B}. Let me check the score."],["上回你一眼看了半场","Last time you watched half the game."]],
   choice:{prompt:["遥控器被两个人一人攥住一头。","They each have one end of the remote."], options:[
     {"label":["广告时切台","Switch on ads"],"result":["广告刚结束，{B}还在追问那一球到底进没进。","Commercials over, {B} was still asking if that shot went in."],"bond":3,"need":"fun"},
     {"label":["手机看文字直播","Read live updates"],"result":["{A}没再抢遥控器，改成每隔五秒报一次比分。","{A} gave up the remote and announced the score every five seconds."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_dub", rel:"siblings", scene:"tv", tone:"fun",
   lines:[["电视怎么没声了","Where'd the sound go?"],["正好，我配那个反派","Perfect. I'll play the bad guy."]],
   choice:{prompt:["屏幕里两个人正在激烈争论。","Two people on TV are having it out."], options:[
     {"label":["给他们配音","Dub the scene"],"result":["本来是场商战，硬被配成了争最后一根烤肠。","A corporate takeover turned into a fight over the last hot dog."],"bond":4,"need":"fun"},
     {"label":["猜他们在说什么","Read their lips"],"result":["{A}猜分手，{B}猜欠钱。开了声音，原来在谈天气。","{A} guessed a breakup. {B} guessed a loan. Sound back on. It was the weather."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_controls", rel:"siblings", scene:"pc", tone:"fun",
   lines:[["{B}，这局你选哪边？","Which side are you on, {B}?"],["靠窗那边，离零食近","Window side. Closer to the snacks."]],
   choice:{prompt:["双人游戏刚开局，俩人又抢同一个角色。","They both want the same player in a two-player game."], options:[
     {"label":["输的人先选","Loser picks first"],"result":["第一回合两个人都拼命往坑里跳。","Round one was a race to see who could fall off the map first."],"bond":2,"need":"fun"},
     {"label":["换成合作模式","Switch to co-op"],"result":["一个负责跑，一个负责跳。过完第一关，俩人手心全是汗。","One ran, one jumped. Four sweaty palms later, level one was clear."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_printer", rel:"siblings", scene:"pc", tone:"warm",
   lines:[["{B}，你这作业什么时候交","When's this thing due, {B}?"],["还有……二十分钟","In… twenty minutes."]],
   choice:{prompt:["打印机咔嗒一响，没纸了。","The printer clicks. Out of paper."], options:[
     {"label":["一起找纸","Hunt for paper"],"result":["{A}把自己的画纸拿了出来。作业交上去还有一圈小花边。","{A} sacrificed some drawing paper. The homework got a floral border."],"bond":4,"need":"social"},
     {"label":["先发电子版","Send the file first"],"result":["提交完还有十八分钟。{B}头一歪，靠着{A}睡着了。","Eighteen minutes to spare. {B} fell asleep against {A}."],"bond":2,"need":"energy"}
   ]}},
  {id:"fc_snore", rel:"siblings", scene:"sleep", tone:"fun",
   lines:[["昨晚谁打呼噜了？","Who was snoring last night?"],["反正我睡着了，没听见","I was asleep. Didn't hear a thing."]],
   choice:{prompt:["{A}说自己有录音。","{A} claims to have a recording."], options:[
     {"label":["放来听听","Play it"],"result":["先是呼噜，然后有人说梦话喊了声“别吵”。两人都沉默了。","A snore, then a sleepy “Quiet!” Neither wanted to claim either voice."],"bond":2,"need":"fun"},
     {"label":["今晚早点睡","Get to bed early"],"result":["两人抢着先睡着，倒真比平时早睡了半小时。","They raced to fall asleep. Both were out half an hour early."],"bond":3,"need":"energy"}
   ]}},
  {id:"fc_flashlight", rel:"siblings", scene:"sleep", tone:"warm",
   lines:[["睡不着就敲两下墙，{B}","Tap twice if you're still awake, {B}."],["咚咚","Knock knock."]],
   choice:{prompt:["熄灯好一阵了，屋里还响个不停。","The lights are out. The tapping hasn't stopped."], options:[
     {"label":["换成小声聊天","Whisper instead"],"result":["{B}说起明天紧张的事，{A}一直听到没了下文。","{B} talked about tomorrow's jitters until the words trailed off. {A} listened."],"bond":3,"need":"social"},
     {"label":["编一套暗号","Invent a code"],"result":["敲三下代表“饿了”。家里连响了六下。","Three taps for “hungry.” Six taps in a row."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_cushion", rel:"siblings", scene:"clean", tone:"fun",
   lines:[["今天必须挪开沙发","We're moving this couch today."],["能不能明天再挪","Can it wait till tomorrow?"]],
   choice:{prompt:["沙发底下露出一角包装纸。","A corner of a wrapper pokes out."], options:[
     {"label":["一起抬","Lift together"],"result":["一共扫出来八张糖纸，两人各认了四张。","Eight candy wrappers. They owned up to four apiece."],"bond":3,"need":"social"},
     {"label":["先用扫把探探","Try a broom"],"result":["扫出来一张纸条。“藏这儿肯定找不到。”","Out came a note. “They'll never look here.”"],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_umbrella", rel:"siblings", scene:"rain", tone:"bicker",
   lines:[["{B}，伞都歪到你那边去了！","{B}, you're hogging the umbrella!"],["你走得太远了啊","You're way over there!"]],
   choice:{prompt:["两个人各湿了一边肩膀。","One wet shoulder apiece."], options:[
     {"label":["挽着胳膊走","Link arms"],"result":["伞总算够大了。就是俩人老踩着对方的脚。","Plenty of room now. They kept stepping on each other's shoes, though."],"bond":3,"need":"social"},
     {"label":["换个人撑","Swap who holds it"],"result":["走到路口，两个人的肩膀对称地湿透了。","By the corner, all four shoulders were equally soaked."],"bond":1,"need":"fun"}
   ]}},
  {id:"fc_trick", rel:"siblings", scene:"pet", tone:"fun",
   lines:[["快看，{B}，我教会它握手了","Look, {B}! I taught it to shake!"],["那你试试不拿零食","Now try it without a treat."]],
   choice:{prompt:["小家伙绕过{A}，径直朝{B}走去。","The pet walks right past {A} to {B}."], options:[
     {"label":["让{B}试试","Let {B} try"],"result":["{B}刚伸手，小家伙就把下巴搁上去了。","As soon as {B} held out a hand, a little chin settled into it."],"bond":3,"need":"fun"},
     {"label":["夸夸它","Give some praise"],"result":["听见“真乖”，它伸出一只爪子碰了碰{A}。","One “Good job!” later, a paw reached out to pat {A}."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_costume", rel:"siblings", scene:"weekend", tone:"fun",
   lines:[["我说穿得正式点","I said dress nice."],["领带都系上了还不行？","What? I'm wearing a tie!"]],
   choice:{prompt:["{B}把领带系在了睡衣外面。","{B} is wearing a tie over pajamas."], options:[
     {"label":["照着来一套","Match the look"],"result":["两人系着领带，穿着拖鞋，拍了张很严肃的合照。","Ties on, slippers on. Dead serious family portrait."],"bond":3,"need":"fun"},
     {"label":["帮忙搭一身","Pick an outfit"],"result":["折腾半天终于换好了。出门前，{B}偷穿了{A}的外套。","After three outfit changes, {B} snuck out in {A}'s jacket."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_race", rel:"siblings", scene:"park", tone:"fun",
   lines:[["还敢跟我比赛吗，{B}","Think you can beat me now, {B}?"],["让你三秒","I'll give you a head start."]],
   choice:{prompt:["两人准备比谁先到湖边。","First one to the lake wins."], options:[
     {"label":["倒着数三秒","Count down from three"],"result":["刚喊三，{B}就跑了。{A}追了半圈讨说法。","On “three,” {B} took off. {A} chased after, demanding a recount."],"bond":3,"need":"fun"},
     {"label":["改比慢走","Slowest wins"],"result":["两个人挪了十步，在同一张长椅上歇了下来。","Ten tiny steps later, both took a break on the same bench."],"bond":2,"need":"energy"}
   ]}},
  {id:"fc_mirror", rel:"siblings", scene:"mall", tone:"fun",
   lines:[["{B}，他们又说咱俩长得像","{B}, they said we look alike again."],["明明我好看一点","I'm clearly the cute one."]],
   choice:{prompt:["试衣镜前，俩人凑到了一块。","They stand side by side at the fitting room mirror."], options:[
     {"label":["互换表情","Trade faces"],"result":["{B}一学{A}皱眉，{A}立刻说“我才没这样”。","{B} nailed {A}'s frown. {A} protested, “I don't do that!”"],"bond":2,"need":"fun"},
     {"label":["互相夸一句","One compliment each"],"result":["“你眼睛好看。”“谢谢，跟你一样。”","“I like your eyes.” “Thanks. Got them from you.”"],"bond":3,"need":"social"}
   ]}},
  {id:"fc_stoop", rel:"siblings", scene:"street", tone:"warm",
   lines:[["{B}，小时候你就在这儿摔过","{B}, you wiped out right here once."],["你当时还笑我！","You laughed at me!"]],
   choice:{prompt:["路边的台阶好像变矮了。","Those steps look smaller now."], options:[
     {"label":["补一句对不起","Apologize at last"],"result":["{B}说早忘了，接着准确报出了当时摔掉的第几颗牙。","{B} had “totally forgotten” but knew exactly which tooth came out."],"bond":4,"need":"social"},
     {"label":["重演一下","Act it out"],"result":["这回{A}负责假摔，{B}笑够了才伸手拉人。","This time {A} took the pretend fall. {B} finished laughing before offering a hand."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_window", rel:"siblings", scene:"trip", tone:"fun",
   lines:[["{B}，说好回程我坐窗边","{B}, I get the window on the way back."],["你一上车就睡觉","You'll be asleep in a minute."]],
   choice:{prompt:["车窗外已经能看见远处的山了。","Mountains are coming into view."], options:[
     {"label":["按约定换座","Honor the deal"],"result":["{A}真的睡着了。{B}替人拍了整整一相册的山。","Out like a light. {B} saved a whole album of mountain pictures for {A}."],"bond":3,"need":"social"},
     {"label":["两人挤着看","Share the view"],"result":["两个人同时哈了口气，在玻璃上画了两只猪头。","They fogged up the window and drew two little pig faces."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_line", rel:"siblings", scene:"spring", tone:"fun",
   lines:[["{B}，你抓着线呢吧？","{B}, you have the string, right?"],["有啊，风筝呢？","Yeah. Where's the kite?"]],
   choice:{prompt:["断掉的风筝落在不远处的草地上。","The kite came loose and landed in a field nearby."], options:[
     {"label":["冲过去捡","Race to get it"],"result":["{B}先捡到风筝，{A}捡到了跑掉的鞋。","{B} got the kite first. {A} retrieved a runaway shoe."],"bond":3,"need":"fun"},
     {"label":["带着线轴去修","Take the spool along"],"result":["两人打了个结，风筝又飞起来了。这回一人握一边线轴。","One knot later, the kite was up again. Two hands on the spool this time."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_flip_flop", rel:"siblings", scene:"summer", tone:"fun",
   lines:[["{B}，怎么就你那双好好的","{B}, how come yours are fine?"],["谁让你把拖鞋当铲子","You used yours as a shovel!"]],
   choice:{prompt:["{A}的拖鞋断了一根带子。","A strap on {A}'s flip-flop came off."], options:[
     {"label":["拿海草绑一下","Try seaweed"],"result":["绑得倒挺好看。{A}刚走一步，海草就散了。","Pretty knot. {A} took one step and the seaweed came undone."],"bond":2,"need":"fun"},
     {"label":["一起光脚走","Go barefoot together"],"result":["俩人拎着拖鞋，顺着凉凉的湿沙走了好远。","Shoes in hand, they followed the cool, wet sand for ages."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_map", rel:"siblings", scene:"autumn", tone:"bicker",
   lines:[["这家店咱们路过几次了","How many times have we passed that shop?"],["我数着呢，才三次","Only three. I'm counting."]],
   choice:{prompt:["{B}手里的地图又转了半圈。","{B} turns the map upside down again."], options:[
     {"label":["让{A}带路","Follow {A}"],"result":["第四次路过的时候，店里的人主动出来指了路。","On pass number four, the shopkeeper came out to give directions."],"bond":2,"need":"social"},
     {"label":["进去歇会儿","Take a break inside"],"result":["点了两杯喝的，抬头才发现要找的店就在楼上。","Two drinks later, they spotted the place they wanted. Upstairs."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_trail", rel:"siblings", scene:"winter", tone:"fun",
   lines:[["跟着我的脚印走，{B}","Step in my footprints, {B}."],["你腿能不能短点啊","Could you have shorter legs, please?"]],
   choice:{prompt:["{B}得跳一下才能踩进下一个雪坑。","{B} has to hop to reach the next footprint."], options:[
     {"label":["换{B}在前面","Let {B} lead"],"result":["{B}故意迈小碎步。{A}跟得直打晃。","{B} took the tiniest steps. {A} wobbled trying to keep up."],"bond":3,"need":"fun"},
     {"label":["肩并肩走","Walk side by side"],"result":["回头一看，两排脚印中间还穿过一串小爪印。","Behind them, a line of little paw prints crossed both trails."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_voice", rel:"partners", scene:"any", tone:"warm",
   lines:[["{B}，你怎么还存着这个","{B}, you still have this?"],["你第一次给我打电话，紧张得呀","Your first call to me. You were so nervous."]],
   choice:{prompt:["{B}翻出一条很早以前的语音留言。","{B} digs up an old voicemail."], options:[
     {"label":["一起听完","Play the whole thing"],"result":["里面的{A}说了四次“喂”。现在的{B}回了四次“在”。","Four nervous hellos from past {A}. {B} whispered “I'm here” four times."],"bond":4,"need":"social"},
     {"label":["录一条新的","Leave a new one"],"result":["这回{A}只说了三个字。“想你啦。”","This time {A} kept it short. “I miss you.”"],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_notes", rel:"partners", scene:"home", tone:"warm",
   lines:[["{B}，桌上这花谁送的？","Who sent these flowers, {B}?"],["卡片背面写着呢","Check the back of the card."]],
   choice:{prompt:["卡片上画着一张歪歪扭扭的笑脸。","There's a crooked smiley face on the card."], options:[
     {"label":["假装猜不到","Play dumb"],"result":["{A}故意念了三个名字，{B}急得现场补签了名。","After three wrong guesses from {A}, {B} grabbed a pen and signed it."],"bond":3,"need":"fun"},
     {"label":["给画上添一笔","Add a little sketch"],"result":["笑脸旁边多了一张笑脸，脸颊挨在一起。","Now there are two smiley faces, cheek to cheek."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_wrong_size", rel:"partners", scene:"home", tone:"fun",
   lines:[["{B}，我给你买了件衣服","{B}, I got you a shirt."],["这……是不是小了点","Isn't it a little small?"]],
   choice:{prompt:["打开袋子才发现，里面是给玩偶穿的。","It's doll-sized. Literally."], options:[
     {"label":["给玩偶换上","Dress the doll"],"result":["{B}认真给玩偶扣上扣子。“还挺衬我的。”","{B} buttoned up the doll. “This color really suits me.”"],"bond":2,"need":"social"},
     {"label":["找订单看看","Check the order"],"result":["商品名叫“宽松大码”。{A}把页面往下一拉，适合二十厘米玩偶。","“Oversized fit,” it said. {A} scrolled down. For eight-inch dolls."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_pause", rel:"partners", scene:"any", tone:"bicker",
   lines:[["{B}，刚才我话还没说完呢","{B}, I wasn't done talking."],["对不起，我以为你说完了","Sorry. I thought you were."]],
   choice:{prompt:["两个人都安静了下来。","They both go quiet."], options:[
     {"label":["把刚才的话说完","Finish the thought"],"result":["{A}说完，{B}等了好一阵才问“现在可以抱一下吗？”","{A} finished. {B} waited a beat. “Can I give you a hug now?”"],"bond":3,"need":"social"},
     {"label":["缓一缓再谈","Take a breather"],"result":["各自冷静了十分钟。{B}端来两杯水，坐回原来的位置。","Ten minutes later, {B} came back with water for two and sat down again."],"bond":2,"need":"energy"}
   ]}},
  {id:"fc_breakfast", rel:"partners", scene:"morning", tone:"warm",
   lines:[["我以为你还在睡","I thought you were asleep."],["我也以为你还在睡","I thought you were asleep!"]],
   choice:{prompt:["两人一人提着两份早饭撞在门口。","They meet at the door, each carrying breakfast for two."], options:[
     {"label":["吃个大早饭","Have a feast"],"result":["豆浆喝不下了，{B}把吸管递给{A}。","One last sip of soy milk. {B} passed the straw to {A}."],"bond":3,"need":"hunger"},
     {"label":["留一半睡个回笼觉","Save half and snooze"],"result":["早饭分成两顿，觉也分成了两段。","Two breakfasts, two rounds of sleep. Pretty good morning."],"bond":3,"need":"energy"}
   ]}},
  {id:"fc_haircut", rel:"partners", scene:"evening", tone:"fun",
   lines:[["{B}，我今天有哪儿不一样？","Notice anything different, {B}?"],["等一下，我把眼镜戴上","Hang on. Let me get my glasses."]],
   choice:{prompt:["{A}特意转了半圈。","{A} does a slow half turn."], options:[
     {"label":["猜发型","New haircut?"],"result":["只剪短了一点点。{A}背过去偷笑，还是被发现了。","Just a tiny trim. {A} turned away to hide a smile. Too late."],"bond":3,"need":"social"},
     {"label":["凑近点看","Get a closer look"],"result":["距离近到鼻尖碰鼻尖，{B}把问题忘了。","Their noses touched. {B} forgot the question."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_bites", rel:"partners", scene:"meal", tone:"fun",
   lines:[["你尝一口我的，{B}","Try a bite of mine, {B}."],["咱俩点的不一样吗","Didn't we order the same thing?"]],
   choice:{prompt:["两碗一模一样的面，{A}坚称自己的更香。","Identical noodle bowls. {A} insists one smells better."], options:[
     {"label":["互换试试","Trade bowls"],"result":["换完以后，{A}又觉得对面那碗香了。","They switched. Now {A} wants the other bowl again."],"bond":3,"need":"hunger"},
     {"label":["闭眼盲猜","Blind taste test"],"result":["{B}猜中了。那碗的葱全被挑出来了。","{B} got it. Someone had picked out every scallion."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_tv_kiss", rel:"partners", scene:"tv", tone:"warm",
   lines:[["这段怎么又倒回来了","Did you rewind this part?"],["刚才光顾着看你了","I was watching you instead."]],
   choice:{prompt:["屏幕上两个人就要牵手了。","The couple on TV is about to hold hands."], options:[
     {"label":["也牵一下","Reach for a hand"],"result":["电影早就放完了，手还牵着。","Credits long gone. Still holding hands."],"bond":4,"need":"social"},
     {"label":["照着演一遍","Reenact the scene"],"result":["两人一块儿伸出右手，郑重其事地握了个手。","Two right hands reached out. A very formal handshake followed."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_wallpaper", rel:"partners", scene:"pc", tone:"warm",
   lines:[["{B}，你桌面怎么是我睡着的照片","Why is your wallpaper a photo of me asleep, {B}?"],["我挑了张最可爱的","I picked the cutest one."]],
   choice:{prompt:["{A}看见了枕头上的口水印。","{A} spots a drool stain on the pillow."], options:[
     {"label":["裁掉枕头","Crop the pillow out"],"result":["放大以后，脸上的枕头印更明显了。","Zooming in really brought out the pillow creases."],"bond":2,"need":"fun"},
     {"label":["现拍一张合照","Take a new selfie"],"result":["两个人挤进了镜头。{B}把新照片也设成了锁屏。","Both squeezed into the shot. {B} made it the lock screen too."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_side", rel:"partners", scene:"sleep", tone:"fun",
   lines:[["借我一条胳膊，{B}","Can I borrow your arm, {B}?"],["昨天那条现在还有点麻","Yesterday's is still kinda numb."]],
   choice:{prompt:["{A}往枕头边挪了挪。","{A} scoots closer to the pillow."], options:[
     {"label":["换个抱枕","Offer a cushion"],"result":["{A}抱着枕头秒睡，{B}终于能自在翻身了。","{A} was out cold with the cushion. {B} could finally roll over."],"bond":3,"need":"energy"},
     {"label":["改成拉手","Hold hands instead"],"result":["手指头勾着手指头。半夜醒来还勾着。","Pinkies hooked together. Still hooked at midnight."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_excuse", rel:"friends", scene:"any", tone:"warm",
   lines:[["{B}，待会儿给我打个电话呗","Can you call me in a bit, {B}?"],["是不是想提前溜？","Need an excuse to leave?"]],
   choice:{prompt:["{A}在不太熟的群里被拉去聚餐了。","A group {A} barely knows is planning dinner."], options:[
     {"label":["帮忙排练","Rehearse an excuse"],"result":["两人对了三遍台词，电话接通还是笑场了。","Three rehearsals. The second the call connected, they both cracked up."],"bond":4,"need":"social"},
     {"label":["直接婉拒","Just say no"],"result":["{A}发了句“今天想休息”。群里跟着冒出四个“我也是”。","“Taking tonight off,” wrote {A}. Four people replied, “Same.”"],"bond":3,"need":"energy"}
   ]}},
  {id:"fc_bargain", rel:"friends", scene:"any", tone:"fun",
   lines:[["{B}，你帮我看看，这句话怎么回","{B}, help. What do I text back?"],["先别按发送！","Don't hit send yet!"]],
   choice:{prompt:["对方问“在吗”，{A}已经打了三行。","The incoming text says “Hey.” {A}'s reply is three lines long."], options:[
     {"label":["就回个“在”","Just say hey"],"result":["对面发来一条帮忙砍价的链接。白紧张了。","It was a referral link for a discount. All that stress for nothing."],"bond":3,"need":"fun"},
     {"label":["先等等看","Wait for more"],"result":["等来一句“不好意思，发错人了”。{B}缓缓放下了眼镜。","“Sorry, wrong person.” {B} very slowly took off the reading glasses."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_pep", rel:"friends", scene:"home", tone:"warm",
   lines:[["我明天上台，手现在就抖了","I'm onstage tomorrow. My hands are already shaking."],["这样，{A}，我当观众，你来一遍","Try it on me, {A}. I'll be your audience."]],
   choice:{prompt:["{B}已经搬好了小板凳。","{B} pulls up a stool."], options:[
     {"label":["来场正式彩排","Full dress rehearsal"],"result":["第一次磕巴了，第二次顺了。第三次{B}起立鼓掌。","A stumble, then a clean run. Take three got a standing ovation from {B}."],"bond":4,"need":"social"},
     {"label":["先表演怎么谢幕","Practice a big finish"],"result":["{A}弯腰一鞠躬，{B}激动得把整包纸巾当花献了。","{A} took a bow. {B} presented a whole pack of tissues as a bouquet."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_early", rel:"friends", scene:"morning", tone:"fun",
   lines:[["{B}，明早晨跑，谁不来谁请客","{B}, morning run tomorrow. First one to bail buys breakfast."],["那我请什么好？","So, what do you want to eat?"]],
   choice:{prompt:["两人还没定几点集合。","They haven't even picked a time."], options:[
     {"label":["睡醒了再约","Text when awake"],"result":["两条“醒了”同时发出去，已经快吃午饭了。","Both “I'm up” texts landed at once. Almost lunchtime."],"bond":3,"need":"energy"},
     {"label":["跑去买早饭","Run to breakfast"],"result":["这趟跑了三分钟，排队买烧饼花了二十分钟。","Three minutes of running. Twenty in line for hot sesame flatbread."],"bond":2,"need":"hunger"}
   ]}},
  {id:"fc_bad_text", rel:"friends", scene:"evening", tone:"warm",
   lines:[["我是不是把话说重了，{B}","Was I a little harsh, {B}?"],["嗯，有一点点","Yeah. A little."]],
   choice:{prompt:["{A}把刚才那条消息来回读了好几遍。","{A} keeps rereading the same message."], options:[
     {"label":["现在就打电话","Call now"],"result":["电话那头刚好也在打过来。俩人都听到忙音，先笑了。","They called each other at the same time. Two busy signals broke the tension."],"bond":4,"need":"social"},
     {"label":["先写下来","Write a draft"],"result":["{B}帮忙删了六句解释。剩下那句“对不起”，{A}自己发了。","{B} cut six lines of excuses. {A} sent the two words left. “I'm sorry.”"],"bond":3,"need":"energy"}
   ]}},
  {id:"fc_recipe", rel:"friends", scene:"meal", tone:"fun",
   lines:[["你说按感觉放就行的","You said to go by feel."],["也没让你整瓶倒啊！","Not the whole bottle!"]],
   choice:{prompt:["醋放多了，厨房里都是酸味。","That's a lot of vinegar. The kitchen smells like pickles."], options:[
     {"label":["多加两份面","More noodles"],"result":["拌出一大盆凉面，正好够两个人吃到饱。","One enormous bowl of cold noodles, just enough to stuff them both."],"bond":3,"need":"hunger"},
     {"label":["改做蘸料","Make a dipping sauce"],"result":["加了蒜和辣椒，{B}提议明天开个饺子摊。","Some garlic, some chili. {B} wants a dumpling stand by tomorrow."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_pause_tv", rel:"friends", scene:"tv", tone:"fun",
   lines:[["{B}，我去接杯水，你给我停一下","{B}, pause it while I grab water?"],["我手指头都按上去了","My finger's on the button."]],
   choice:{prompt:["画面停在了一个特别奇怪的表情上。","The show freezes on a truly unfortunate face."], options:[
     {"label":["模仿给对方看","Do the face"],"result":["{A}端着水回来，差点一口喷在地毯上。","{A} came back and nearly did a spit take all over the rug."],"bond":3,"need":"fun"},
     {"label":["给这幕起个名","Caption it"],"result":["“听说周六要早起的我。”{A}点了点头，深有同感。","“Me hearing I have to get up early Saturday.” {A} felt that."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_stream", rel:"friends", scene:"pc", tone:"fun",
   lines:[["{B}，咱俩开个电台怎么样","We should start a radio show, {B}."],["听众呢？","For who?"]],
   choice:{prompt:["麦克风亮着，第一期还没想好聊什么。","The mic is on. They need a topic."], options:[
     {"label":["互相采访","Interview each other"],"result":["第一个问题“你怎么认识我的”，两人说出了完全不同的版本。","“How'd we meet?” Two completely different stories."],"bond":3,"need":"fun"},
     {"label":["给十年后的彼此","Record a time capsule"],"result":["录到最后，{B}追问了一句“我们还住得这么近吗？”","Right at the end, {B} asked, “Do we still live this close?”"],"bond":3,"need":"social"}
   ]}},
  {id:"fc_sleepover", rel:"friends", scene:"sleep", tone:"warm",
   lines:[["哎，{B}，最后一个问题","Okay, {B}, one last question."],["这已经是第四个了","That's the fourth last question."]],
   choice:{prompt:["{A}小声问“以后搬远了还常见吗？”","“Will we still hang out if I move away?” asks {A}."], options:[
     {"label":["约定固定的一天","Pick a standing date"],"result":["每月第一个周末。两人在被窝里设好了提醒。","First weekend of the month. Two reminders set under the covers."],"bond":3,"need":"energy"},
     {"label":["说清楚有多近","Do the math"],"result":["“坐两趟车就到。你不来我就去找你。”","“It's two buses. If you don't come over, I'll come to you.”"],"bond":4,"need":"social"}
   ]}},
  {id:"fc_throwback", rel:"friends", scene:"clean", tone:"warm",
   lines:[["{B}，你看这张票根！","{B}, look at this ticket stub!"],["咱俩那次坐反方向的？","From when we went the wrong way?"]],
   choice:{prompt:["票根已经褪色，日期快看不清了。","The date is fading away."], options:[
     {"label":["翻相册核对","Check the photos"],"result":["还找到了两人在终点站一脸茫然的合照。","They found a photo of themselves at the last stop, looking completely lost."],"bond":3,"need":"social"},
     {"label":["补画路线","Draw the route"],"result":["{B}在拐错的路口标上了“从这儿开始好玩”。","{B} marked the wrong turn. “Here's where it got good.”"],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_labels", rel:"roommates", scene:"home", tone:"fun",
   lines:[["{B}，杯子也要贴名字？","{B}, you're labeling our mugs?"],["上回又喝错了嘛","I grabbed yours again."]],
   choice:{prompt:["桌上还剩两张姓名贴。","Two labels left on the table."], options:[
     {"label":["给共用的也贴上","Label shared stuff"],"result":["电饭锅归“大家”，锅盖归“用完洗一下”。","The rice cooker belongs to “Everyone.” The lid belongs to “Wash me.”"],"bond":2,"need":"social"},
     {"label":["给室友贴一张","Tag the roommate"],"result":["{B}背后贴着“本屋唯一会修水龙头的人”。","The label on {B}'s back reads “Only one here who can fix a faucet.”"],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_plants", rel:"roommates", scene:"home", tone:"warm",
   lines:[["{B}，你是不是也浇水了","Did you water this too, {B}?"],["你也浇了？","Wait, you did?"]],
   choice:{prompt:["花盆底下的碟子快满了。","The saucer under the plant is almost full."], options:[
     {"label":["挂牌轮班","Make a watering chart"],"result":["今天那格画了两滴水。明天那格写着“谁都不许”。","Two drops for today. Tomorrow's square says “Nobody.”"],"bond":3,"need":"social"},
     {"label":["一人一盆","One plant each"],"result":["两盆花排排坐。{A}给自己的取名叫“挺住”。","Two pots in a row. {A} named one “Hang in There.”"],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_package", rel:"roommates", scene:"home", tone:"fun",
   lines:[["{B}，那个快递是你的？","Is that box yours, {B}?"],["我以为是你买的","I thought you ordered it."]],
   choice:{prompt:["纸箱大得快把门堵上了。","The box nearly blocks the door."], options:[
     {"label":["看收件人","Read the label"],"result":["写着两人的名字。是之前凑单买的一箱抽纸。","Both names. They'd gone in on a year's supply of tissues."],"bond":2,"need":"fun"},
     {"label":["先抬进屋","Haul it inside"],"result":["俩人一使劲，差点把整箱纸巾举过头顶。","One big lift nearly sent the box of tissues over their heads."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_keys", rel:"roommates", scene:"morning", tone:"bicker",
   lines:[["{B}，我钥匙呢？","{B}, where are my keys?"],["你看你手里","Check your hand."]],
   choice:{prompt:["{A}手里确实有串钥匙。","{A} is, in fact, holding keys."], options:[
     {"label":["试试开门","Try the lock"],"result":["开不了。那是{B}的自行车钥匙。","No luck. {B}'s bike keys."],"bond":2,"need":"social"},
     {"label":["摸另一个口袋","Try the other pocket"],"result":["找到了。{B}默默伸出手等着拿回自己的钥匙。","Found them. {B} silently held out a hand for the other set."],"bond":2,"need":"energy"}
   ]}},
  {id:"fc_noise", rel:"roommates", scene:"evening", tone:"bicker",
   lines:[["小点声行吗，{B}","Could you turn that down, {B}?"],["我戴着耳机呢","I've got headphones on!"]],
   choice:{prompt:["{B}低头一看，耳机线没插。","{B} looks down. Headphones unplugged."], options:[
     {"label":["插好，再道歉","Plug in and apologize"],"result":["总算清静了。{A}靠上沙发就睡着了。","Finally quiet. {A} fell asleep on the couch."],"bond":3,"need":"energy"},
     {"label":["问听到哪儿了","How much did you hear?"],"result":["“从你跟着唱第二遍开始。”{B}的脸红到了耳根。","“From the second time you sang along.” {B} went red to the ears."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_leftovers", rel:"roommates", scene:"meal", tone:"bicker",
   lines:[["{B}，我炒饭呢","{B}, where's my fried rice?"],["上头写着随便吃啊","The lid said “help yourself.”"]],
   choice:{prompt:["那个盖子本来是另一盒的。","The lid belonged to a different container."], options:[
     {"label":["补一份","Make a fresh batch"],"result":["新炒饭里有三只大虾。{A}决定这事就算了。","Three big shrimp in the new batch. {A} called it even."],"bond":2,"need":"hunger"},
     {"label":["划分冰箱","Divide up the fridge"],"result":["上层归{A}，下层归{B}，中间谁先看见算谁的。","Top shelf for {A}, bottom for {B}. Middle shelf is fair game."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_subtitles", rel:"roommates", scene:"tv", tone:"fun",
   lines:[["{B}，看球还是看剧","Game or drama tonight, {B}?"],["你能忍住不剧透吗","Can you go a night without spoilers?"]],
   choice:{prompt:["{A}已经看过大结局了。","{A} has seen the finale."], options:[
     {"label":["递零食","Pass the chips"],"result":["每次{A}要开口，{B}就递过去一片薯片。","Every time {A} opened up to talk, {B} offered another chip."],"bond":3,"need":"fun"},
     {"label":["先看比赛","Watch the game"],"result":["轮到{B}憋着了，手机上的比分比电视快十秒。","Now {B} had to bite back spoilers. The score app was ten seconds ahead."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_wifi", rel:"roommates", scene:"pc", tone:"fun",
   lines:[["{B}，你改了无线密码？","Did you change the Wi-Fi password, {B}?"],["嗯，好记得很","Yeah, it's super easy."]],
   choice:{prompt:["{A}已经试了五次。","{A} has tried five times."], options:[
     {"label":["再念一遍","Say it again"],"result":["原来密码真的叫“好记得很”。","The password was literally “supereasy.”"],"bond":2,"need":"fun"},
     {"label":["扫个码","Share the QR code"],"result":["连上了。{A}顺手把二维码贴在路由器上。","Connected. {A} taped the code to the router."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_vibrate", rel:"roommates", scene:"sleep", tone:"bicker",
   lines:[["{B}，能不能少定俩闹钟","Can you lose a couple alarms, {B}?"],["怕起不来嘛","I might sleep through them."]],
   choice:{prompt:["{B}手机上五分钟一个闹钟。","An alarm every five minutes on {B}'s phone."], options:[
     {"label":["改成振动","Switch to vibrate"],"result":["手机挪到软垫上，桌子终于不跟着响了。","A cushion under the phone stopped the whole desk from buzzing."],"bond":2,"need":"energy"},
     {"label":["约好叫醒对方","Offer a wake-up call"],"result":["{A}学了声闹铃。{B}坐得笔直：“你别学了，我起！”","{A} did a perfect alarm impression. {B} shot upright. “I'm up! Stop!”"],"bond":3,"need":"social"}
   ]}},
  {id:"fc_fridge", rel:"roommates", scene:"clean", tone:"fun",
   lines:[["{B}，这罐东西什么时候买的","{B}, how old is this jar?"],["比咱俩认识得早吧","I think it predates us."]],
   choice:{prompt:["冰箱里翻出一罐过期的酱。","An expired jar of sauce turns up in the fridge."], options:[
     {"label":["拍照留念再扔","One last photo"],"result":["{B}给照片加了黑白滤镜。两人郑重送走了它。","{B} added a black-and-white filter. They gave the jar a proper send-off."],"bond":3,"need":"fun"},
     {"label":["换罐新的","Replace it"],"result":["新酱拌了两碗饭。{A}在瓶盖写上了今天的日期。","Fresh sauce over two bowls of rice. {A} dated the lid this time."],"bond":2,"need":"hunger"}
   ]}},
  {id:"fc_puzzle", rel:"any", scene:"home", tone:"fun",
   lines:[["怎么还少一片","Still short a piece?"],["刚才数过了啊","We just counted them!"]],
   choice:{prompt:["拼图只缺最中间那一块。","A gap right in the middle of the puzzle."], options:[
     {"label":["画一块补上","Draw a new piece"],"result":["画完{B}一站起来，原来那块从裤子上掉了。","As {B} stood up to admire the drawing, the missing piece fell off a pant leg."],"bond":3,"need":"fun"},
     {"label":["检查盒底","Check the box"],"result":["找到了，跟盒底一个色。两人互相推让着要对方拼最后一块。","Same color as the box. They spent a minute insisting the other do the honors."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_accent", rel:"any", scene:"any", tone:"fun",
   lines:[["你说这句我听听，{B}","Say that again, {B}."],["你又想学我说话！","You're doing my voice again!"]],
   choice:{prompt:["{A}刚发现{B}有个口头禅。","{A} just caught on to {B}'s catchphrase."], options:[
     {"label":["数数出现几次","Start counting"],"result":["一共五次，里面有三次是{A}自己说的。","Five times. Three of them came from {A}."],"bond":3,"need":"social"},
     {"label":["互相模仿","Trade impressions"],"result":["两人同时往椅背一靠，连叹气声都一模一样。","They leaned back at the same time. Even the sighs matched."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_envelope", rel:"any", scene:"home", tone:"warm",
   lines:[["{B}，这信封上写的谁啊","{B}, who's this envelope for?"],["写着“十年后的我”","It says “Me in ten years.”"]],
   choice:{prompt:["离约定的时间还差一天。","Just one day left to wait."], options:[
     {"label":["放到明天早上","Wait till tomorrow"],"result":["信封搁在了显眼的地方。路过的人都要看一眼。","They left it out in plain sight. Every trip past earned it another look."],"bond":3,"need":"social"},
     {"label":["先猜猜内容","Make predictions"],"result":["两个人各写了一张猜想，明天一起拆。","Two predictions went into a second envelope for tomorrow."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_coin", rel:"any", scene:"home", tone:"fun",
   lines:[["正面你赢，反面我赢","Heads you win, tails I win."],["行，抛吧","Okay, flip it."]],
   choice:{prompt:["硬币滚进了柜子底下。","The coin rolls under a cabinet."], options:[
     {"label":["趴下找","Get down and look"],"result":["摸出两枚，一正一反。白忙活了。","Two coins came out. One heads, one tails. Back to square one."],"bond":2,"need":"fun"},
     {"label":["换成猜拳","Rock paper scissors"],"result":["出了七次一样的，两人决定算平手。","Seven matching throws. They called it a draw."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_awkward", rel:"any", scene:"any", tone:"warm",
   lines:[["{B}，这事要不先放放？","Can we put this on hold, {B}?"],["我也有点说不下去了","Yeah, I'm running out of words."]],
   choice:{prompt:["一场小争执让两个人都有点累。","That little argument wore them both out."], options:[
     {"label":["各自歇会儿","Take some space"],"result":["安静了一会儿，{A}回来把歪掉的坐垫拍平了。","A quiet minute later, {A} came back and straightened the cushions."],"bond":2,"need":"energy"},
     {"label":["先谢谢对方听完","Acknowledge the effort"],"result":["“谢谢你听我讲完。”“你说的我会再想想。”","“Thanks for hearing me out.” “I'll think about what you said.”"],"bond":4,"need":"social"}
   ]}},
  {id:"fc_toast", rel:"any", scene:"morning", tone:"fun",
   lines:[["{B}，闻见没，有点糊味","{B}, smell something burning?"],["哎呀我的面包！","Oh, my toast!"]],
   choice:{prompt:["吐司机弹出来两片深褐色的面包。","Two very dark slices pop up."], options:[
     {"label":["刮掉焦边","Scrape the edges"],"result":["边都切完了，剩下两小块一口一个。","After trimming the edges, each slice was exactly one bite."],"bond":2,"need":"hunger"},
     {"label":["再烤两片","Start over"],"result":["这次两个人守着烤，到点了还是被吓得一哆嗦。","They watched the whole time. Both jumped at the pop anyway."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_parcel", rel:"any", scene:"morning", tone:"warm",
   lines:[["我出门了啊，{B}","I'm heading out, {B}."],["你少拿了一样东西","You're forgetting something."]],
   choice:{prompt:["{A}摸了摸口袋，钥匙手机都在。","Keys, phone. {A} has both."], options:[
     {"label":["回头问问","Turn around"],"result":["{B}举着一把伞。楼下已经有雨点了。","{B} held up an umbrella. The first drops were already hitting the sidewalk."],"bond":3,"need":"social"},
     {"label":["开玩笑说带上你","“Am I forgetting you?”"],"result":["{B}当真了，一手拿伞一手穿鞋。","{B} took that as an invitation. Umbrella in one hand, shoe in the other."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_power", rel:"any", scene:"evening", tone:"fun",
   lines:[["停电了？","Did we lose power?"],["楼下也黑了","Downstairs too."]],
   choice:{prompt:["手电筒刚照亮一面白墙。","A flashlight lights up a blank wall."], options:[
     {"label":["看窗外","Look out the window"],"result":["几扇窗先后亮起来，两人趴在窗边吹了会儿风。","Windows lit up one by one. They stayed by the breeze a bit longer."],"bond":3,"need":"energy"},
     {"label":["比个手影","Try shadow puppets"],"result":["“这兔子挺像的。”“……我比的是螃蟹。”","“Nice bunny!” “…It's a crab.”"],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_even_song", rel:"any", scene:"evening", tone:"warm",
   lines:[["{B}，这歌你听过吧","{B}, you know this song, right?"],["我只记得前两句","Just the first two lines."]],
   choice:{prompt:["隔壁传来一段熟悉的旋律。","A familiar tune drifts in from next door."], options:[
     {"label":["一起想歌名","Find the title"],"result":["搜了半天没搜着。{B}一说是哪个广告，两人都想起来了。","No luck searching. Then {B} remembered the commercial and it clicked for both."],"bond":3,"need":"social"},
     {"label":["安静听完","Just listen"],"result":["最后一个音落下，{A}才发现自己还在打着拍子。","The last note faded. {A} was still tapping along."],"bond":3,"need":"energy"}
   ]}},
  {id:"fc_noodle", rel:"any", scene:"meal", tone:"fun",
   lines:[["{B}，你点的什么馅的","What filling did you get, {B}?"],["忘了，掰开看看","No idea. Let's find out."]],
   choice:{prompt:["最后一个包子和前面的都不太像。","The last bun looks different."], options:[
     {"label":["从中间掰开","Break it in half"],"result":["流沙馅的。两人手忙脚乱地拿勺接住了。","Runny custard! Two spoons swooped in just in time."],"bond":3,"need":"hunger"},
     {"label":["一人猜一种","Guess first"],"result":["一个猜肉，一个猜菜。咬下去是甜的。","Pork or veggies? One bite settled it. Dessert."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_vow", rel:"partners", scene:"married", tone:"warm",
   lines:[["咱们结婚那天你说反了一句话","You got one line backward at our wedding."],["你还记着呢！","You still remember that?"]],
   choice:{prompt:["{B}捂住了脸。","{B} hides behind both hands."], options:[
     {"label":["再说一遍","Try the vows again"],"result":["“这次说对了。”“那再亲一次？”","“Got it right this time.” “So, another kiss?”"],"bond":4,"need":"social"},
     {"label":["找出录像","Play the video"],"result":["说反话的是{A}。{B}把那三秒连放了五遍。","It was {A} who flubbed the line. {B} replayed those three seconds five times."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_anniversary", rel:"partners", scene:"married", tone:"warm",
   lines:[["纪念日想怎么过，{B}？","Any anniversary wishes, {B}?"],["我想重过第一次约会","I want our first date again."]],
   choice:{prompt:["第一次约会有一半时间在排队。","Half that first date was spent waiting in line."], options:[
     {"label":["还去吃那一家","Same little restaurant"],"result":["两人记得对方当时点了什么，偏偏忘了自己的。","They both remembered each other's orders. Neither remembered their own."],"bond":3,"need":"hunger"},
     {"label":["把当时的话补上","Say what got left out"],"result":["“那天说顺路是骗你的。我绕了好远。”","“I lied about it being on my way. I took the long way just to see you.”"],"bond":4,"need":"social"}
   ]}},
  {id:"fc_ring", rel:"partners", scene:"married", tone:"fun",
   lines:[["{B}，结婚戒指是不是有点松了","{B}, is your wedding ring a little loose?"],["你也发现了？","You noticed too?"]],
   choice:{prompt:["{B}从口袋里摸出收好的戒指。","{B} pulls the ring safely out of a pocket."], options:[
     {"label":["挂到项链上","Put it on a chain"],"result":["{A}帮着扣了三次，第四次才对准那个小扣。","It took {A} four tries to get that tiny clasp closed."],"bond":2,"need":"fun"},
     {"label":["约好去改尺寸","Plan a fitting"],"result":["两人顺便约了个午饭。“那也算一次约会吧？”","They made lunch plans too. “That counts as a date, right?”"],"bond":3,"need":"social"}
   ]}},
  {id:"fc_house_name", rel:"partners", scene:"married", tone:"fun",
   lines:[["{B}，我们家要不要也起个名字","{B}, should we give our place a name?"],["可以啊，不能用谐音梗","Okay, but no puns."]],
   choice:{prompt:["{A}划掉了刚写好的三个名字。","{A} crosses out three names right away."], options:[
     {"label":["用两人爱吃的","Pick favorite foods"],"result":["“烧麦和布丁之家”以全票通过。","“House of Dumplings and Pudding” won by a unanimous vote."],"bond":3,"need":"fun"},
     {"label":["拿名字各取一半","Combine their names"],"result":["越念越像一家修理铺。两口子笑了半天也没舍得换。","It sounded like a repair shop. They laughed too hard to change it."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_plus_one", rel:"partners", scene:"married", tone:"warm",
   lines:[["{B}，咱俩上次单独出去是啥时候","{B}, when was our last real date?"],["去超市那次算吗","Does the grocery store count?"]],
   choice:{prompt:["{A}翻了半天日历。","{A} scrolls back through the calendar."], options:[
     {"label":["空出一个下午","Block off an afternoon"],"result":["{B}把日历上的“买菜”改成了“跟{A}约会”。","{B} changed “Groceries” to “Date with {A}.”"],"bond":4,"need":"social"},
     {"label":["就现在吧","How about now?"],"result":["两杯温水，一人一边靠着。连手机都没拿出来。","Two glasses of water and a good long cuddle. Neither reached for a phone."],"bond":3,"need":"energy"}
   ]}},
  {id:"fc_birthday_cap", rel:"parent", scene:"newborn", tone:"warm",
   lines:[["你出生那天戴的帽子还在呢","I still have the hat you wore when you were born."],["我的脑袋才这么大？","My head was that tiny?"]],
   choice:{prompt:["小帽子刚好套住{B}的拳头。","The little hat just fits over {B}'s fist."], options:[
     {"label":["说说当时的事","Tell the story"],"result":["{A}记得帽子滑下来盖住了眼睛，扶正了三次。","{A} remembered nudging the hat back up three times so it wouldn't cover those eyes."],"bond":3,"need":"social"},
     {"label":["给玩偶试戴","Try it on a stuffed toy"],"result":["玩偶脑袋太大，最后戴在了耳朵上。","Too big a head. The toy ended up wearing the hat on one ear."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_first_word", rel:"parent", scene:"newborn", tone:"fun",
   lines:[["{B}，记得你第一次开口说什么吗","Remember your first word, {B}?"],["你不是说我只会哭吗","Didn't you say all I did was cry?"]],
   choice:{prompt:["{A}翻出了一段录音。","{A} finds an old recording."], options:[
     {"label":["开大声音听","Turn up the volume"],"result":["听了六遍。{B}坚称自己说的是“饭”。","Six listens later, {B} insists the word was “food.”"],"bond":3,"need":"fun"},
     {"label":["听录音的后半段","Skip to the end"],"result":["录音里的{A}比孩子还激动，一个劲儿说“再说一遍！”","In the background, {A} was practically yelling, “Say it again!”"],"bond":3,"need":"social"}
   ]}},
  {id:"fc_name_story", rel:"parent", scene:"newborn", tone:"warm",
   lines:[["你出生前我想了好多名字","I had a whole list of names for you."],["差点叫啥？","What did I almost get called?"]],
   choice:{prompt:["那张纸还夹在字典里。","The list is still tucked in a dictionary."], options:[
     {"label":["念念备选","Read the runners-up"],"result":["念到第三个，{B}突然答了一声“到！”","Three names in, {B} suddenly called out, “Present!”"],"bond":4,"need":"social"},
     {"label":["把头名留给玩偶","Name a stuffed toy"],"result":["{B}抱起玩偶喊了两遍，回头的却是{A}。","{B} called the toy's new name twice. It was {A} who turned around."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_arrival_day", rel:"parent", scene:"adopted", tone:"warm",
   lines:[["{B}，还记得你搬来的第一天吗","{B}, remember the day you moved in?"],["你比我还紧张","You were more nervous than I was."]],
   choice:{prompt:["{B}提议每年这天都一起做点什么。","{B} wants a little tradition for the day each year."], options:[
     {"label":["让{B}来定","Let {B} plan it"],"result":["“一起散步，想走多远走多远。”{A}点头，伸出了手。","“A walk together. As far as we want.” {A} nodded and held out a hand."],"bond":4,"need":"social"},
     {"label":["重做第一顿饭","Make that first meal"],"result":["那天的面煮软了。{B}特意叮嘱这次也要软一点。","The noodles were overcooked that day. {B} asked for them extra soft again."],"bond":3,"need":"hunger"}
   ]}},
  {id:"fc_album_start", rel:"parent", scene:"adopted", tone:"warm",
   lines:[["{B}，你的相册从哪一页开始？","{B}, where should your album start?"],["我想把以前的事也放进去","I want the stuff from before I came here too."]],
   choice:{prompt:["{B}选了本厚厚的相册。","{B} picks out an extra-thick album."], options:[
     {"label":["听{B}讲，帮忙写","Write as {B} tells it"],"result":["{A}写了一整页，留出最后一行让{B}签名。","{A} filled a page, leaving the last line for {B}'s signature."],"bond":4,"need":"social"},
     {"label":["把记得的画下来","Draw a memory"],"result":["第一页画了一条小路。{B}慢慢添上了路边的小店。","A path on the first page. Little by little, {B} added the shops along it."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_school_tree", rel:"parent", scene:"adopted", tone:"warm",
   lines:[["{B}，这张家庭树怎么还空着","{B}, still working on the family tree?"],["格子不够，我想画的人好多","Not enough boxes for everyone I want on there."]],
   choice:{prompt:["{B}拿着笔琢磨了半天。","{B} turns the pencil over, thinking."], options:[
     {"label":["再拼一张纸","Tape on another sheet"],"result":["纸一直铺到桌边，{B}一个一个给{A}介绍。","The paper stretched across the table. {B} introduced everyone to {A}."],"bond":4,"need":"social"},
     {"label":["换个画法","Try a different layout"],"result":["{B}画了张大圆桌，想念的人都坐在一起。","{B} drew a big round table with a seat for everyone they missed."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_detective", rel:"any", scene:"tv", tone:"fun",
   lines:[["凶手肯定是他","It's gotta be him."],["他刚才已经被抓了","They already arrested him."]],
   choice:{prompt:["案子还有十分钟就揭晓。","Ten minutes till the big reveal."], options:[
     {"label":["押个冷门","Pick a long shot"],"result":["{B}指了指路人。居然猜中了。","{B} pointed to a random passerby. Right on the money."],"bond":2,"need":"fun"},
     {"label":["从头捋线索","Compare notes"],"result":["线索理清了，结局也错过了。两人又倒回去看。","They worked it out just in time to miss the ending. Rewind!"],"bond":3,"need":"social"}
   ]}},
  {id:"fc_folders", rel:"any", scene:"pc", tone:"fun",
   lines:[["{B}，你这个文件夹里是什么","What's in this folder, {B}?"],["应该是很重要的东西","Probably something important."]],
   choice:{prompt:["文件夹名字叫“别删！真的别删！”","The folder says “DO NOT DELETE. SERIOUSLY.”"], options:[
     {"label":["一起打开","Open it together"],"result":["全是之前没洗出来的合照。幸好没删。","All those photos they never got printed. Good call keeping them."],"bond":3,"need":"social"},
     {"label":["看看创建时间","Check the date"],"result":["三年前的今天建的。里面只有一张生日蛋糕的配方。","Three years ago today. All it held was a birthday cake recipe."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_creak", rel:"any", scene:"sleep", tone:"fun",
   lines:[["{B}，又响了一下","{B}, there it is again."],["你先别翻身","Hold still a second."]],
   choice:{prompt:["床板发出一声轻响。","A bed slat creaks."], options:[
     {"label":["调整枕头","Move the pillow"],"result":["垫好了，安静了。{B}轻轻说了声晚安。","One little adjustment. Silence. A quiet good night from {B}."],"bond":3,"need":"energy"},
     {"label":["试着打个拍子","Try a beat"],"result":["吱，吱吱。{A}刚跟着拍了两下手，床突然不响了。","Squeak, squeak squeak. Two claps from {A} and the bed quit the band."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_laundry", rel:"any", scene:"clean", tone:"fun",
   lines:[["这衣服咋缩水了","Did this shrink?"],["{A}，你看，俩袖子都不一样长了！","{A}, look at the sleeves! One's shorter!"]],
   choice:{prompt:["刚洗好的毛衣短了一截。","The sweater came out a size smaller."], options:[
     {"label":["改成靠垫套","Make a pillow cover"],"result":["新靠垫有两条胳膊，正好能抱住{A}。","A pillow with two arms. Just right for a hug from {A}."],"bond":3,"need":"fun"},
     {"label":["试试重新定型","Try reshaping it"],"result":["两人各拉一边，最后又一块儿蹲下量袖口。","One on each end. Then both crouched down to compare cuffs."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_window_rain", rel:"any", scene:"rain", tone:"warm",
   lines:[["雨怎么越下越大了","Is it raining harder?"],["先别急着走","Let's wait a bit."]],
   choice:{prompt:["窗上两道水珠正往下滑。","Two drops start rolling down the glass."], options:[
     {"label":["看雨发会儿呆","Watch the rain"],"result":["雨慢慢小了，两人谁也没催谁。","The rain eased up. Neither was in a rush."],"bond":3,"need":"energy"},
     {"label":["一人押一滴","Pick a drop"],"result":["赢的那滴快到底时，和另一滴合在了一起。","The leader merged with the other drop right at the finish."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_cardboard", rel:"any", scene:"pet", tone:"fun",
   lines:[["新玩具它看都不看","It hasn't touched the new toy."],["你看纸箱里","Check the box."]],
   choice:{prompt:["一截尾巴从纸箱里露了出来。","A tail sticks out of the box."], options:[
     {"label":["纸箱开个窗","Cut a little window"],"result":["箱子刚放回去，小脑袋就从窗口探了出来。","The box hit the floor and a little face popped out the window."],"bond":3,"need":"fun"},
     {"label":["把玩具放进去","Put the toy inside"],"result":["过了两秒，玩具被一爪子拍了出来。","Two seconds later, a paw batted the toy right back out."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_name_test", rel:"any", scene:"pet", tone:"fun",
   lines:[["{B}，你一喊它就来？","Does it come when you call, {B}?"],["那得看我手里有什么","Depends on what I'm holding."]],
   choice:{prompt:["小家伙竖起了耳朵。","A pair of ears perks up."], options:[
     {"label":["只叫名字","Just call its name"],"result":["它磨蹭了半天，还是把爪子搭在了{B}的脚上。","It took a while, but a paw finally landed on {B}'s foot."],"bond":3,"need":"social"},
     {"label":["捏响包装袋","Crinkle a wrapper"],"result":["两人都没看清它怎么跑过来的。","Neither of them saw how it got there so fast."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_bus", rel:"any", scene:"weekend", tone:"warm",
   lines:[["今天去哪儿，{B}？","Where to today, {B}?"],["咱俩上周也没想好","We never figured it out last week either."]],
   choice:{prompt:["这次连备选地都没列。","They don't even have a shortlist."], options:[
     {"label":["按站名挑","Pick a bus stop by name"],"result":["两人同时挑中了听起来有好吃的那站。","They both picked the stop that sounded like it had good food."],"bond":3,"need":"fun"},
     {"label":["先歇够再说","Decide after a nap"],"result":["再睁眼的时候，下午茶都快赶不上了。","By the time they woke up, they'd almost missed the afternoon snack."],"bond":3,"need":"energy"}
   ]}},
  {id:"fc_ducks", rel:"any", scene:"park", tone:"fun",
   lines:[["那只鸭子在等谁啊","Who's that duck waiting for?"],["等一下，好像在等我们","Hang on. I think it's us."]],
   choice:{prompt:["两人走一步，鸭子也走一步。","Every step they take, the duck takes one too."], options:[
     {"label":["学它摇摆","Waddle along"],"result":["鸭子没什么反应。旁边散步的人倒是跟着摇了两步。","The duck didn't care. A passerby joined in for two steps."],"bond":3,"need":"fun"},
     {"label":["坐下来让路","Sit and let it pass"],"result":["身后一排小鸭慢悠悠地过去了。原来挡着人家了。","A line of ducklings filed past. They'd been blocking the way."],"bond":2,"need":"energy"}
   ]}},
  {id:"fc_sample", rel:"any", scene:"mall", tone:"fun",
   lines:[["{B}，你吃出来什么味儿了吗","What flavor was that, {B}?"],["我只吃出来冰了","All I got was cold."]],
   choice:{prompt:["试吃摊前的口味标签贴反了。","The sample stand has the flavors mixed up."], options:[
     {"label":["再尝一口","Taste it again"],"result":["这次尝出姜味了。两人同时皱起了鼻子。","Ginger this time. Two noses wrinkled at once."],"bond":3,"need":"hunger"},
     {"label":["问摊主","Ask the vendor"],"result":["摊主自己尝了一口，把两张标签又换了回来。","One taste and the vendor switched the labels back."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_musician", rel:"any", scene:"street", tone:"warm",
   lines:[["刚才那段真好听","That sounded so good."],["再听一首？","One more?"]],
   choice:{prompt:["街头乐手在问大家想听什么。","A street musician is taking requests."], options:[
     {"label":["让{B}来点","Let {B} request one"],"result":["{B}只哼了两句，对方就接上了。","Two notes from {B} and the musician picked it right up."],"bond":3,"need":"fun"},
     {"label":["把机会让给路人","Let someone else pick"],"result":["旁边的人点了一首老歌，{A}发现{B}居然也会唱。","Someone picked an old favorite. To {A}'s surprise, {B} knew every word."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_postcard", rel:"any", scene:"trip", tone:"warm",
   lines:[["{B}，明信片寄给谁？","Who's the postcard for, {B}?"],["寄回家怎么样","How about sending it home?"]],
   choice:{prompt:["背面只剩两行空白。","Just two lines of space left."], options:[
     {"label":["各写一句","One line each"],"result":["第一行说“想家”，第二行说“还想再玩两天”。","Line one. “Miss home.” Line two. “Could use two more days here.”"],"bond":4,"need":"social"},
     {"label":["合画一张小像","Draw each other"],"result":["{A}忘了画耳朵，{B}补了两只比脸还大的。","{A} forgot the ears. {B} added a pair bigger than the face."],"bond":2,"need":"fun"}
   ]}},
  {id:"fc_petal", rel:"any", scene:"spring", tone:"warm",
   lines:[["别动，{B}，头发上有东西","Hold still, {B}. There's something in your hair."],["虫子吗？！","A bug?!"]],
   choice:{prompt:["一片粉色花瓣落在了{B}头顶。","A pink petal landed on {B}'s head."], options:[
     {"label":["轻轻拿下来","Lift it off"],"result":["{B}接过花瓣，夹进了随身带的本子里。","{B} slipped the petal between two notebook pages."],"bond":3,"need":"social"},
     {"label":["拍张照给{B}看","Show {B} a photo"],"result":["一阵风吹过，照片里俩人都落了满头花。","One gust later, both heads were covered in petals for the photo."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_scarecrow", rel:"any", scene:"spring", tone:"fun",
   lines:[["它那件格子衫我也有","I have that same plaid shirt."],["你俩站一起我看看","Go stand next to it."]],
   choice:{prompt:["田边的稻草人戴着一顶旧帽子。","A scarecrow in an old hat stands by the field."], options:[
     {"label":["模仿它的姿势","Strike the same pose"],"result":["{A}刚把胳膊举平，一只麻雀就飞来停在了稻草人头上。","{A} stretched both arms out. A sparrow perched on the scarecrow's head."],"bond":3,"need":"fun"},
     {"label":["给它扶正帽子","Straighten the hat"],"result":["帽檐下面露出一张笑脸，{B}也跟着笑了。","A smile peeked out from under the brim. {B} smiled back."],"bond":2,"need":"social"}
   ]}},
  {id:"fc_wave", rel:"any", scene:"summer", tone:"fun",
   lines:[["{B}，拍到我跳起来了吗","Did you catch my jump, {B}?"],["拍到了，只有脚","Yep. Just your feet."]],
   choice:{prompt:["海浪还没退，{A}就想再来一次。","The wave hasn't receded and {A} wants another try."], options:[
     {"label":["开连拍","Use burst mode"],"result":["拍了二十张，最喜欢的还是那张只有脚的。","Twenty shots. The favorite was still the one with just feet."],"bond":3,"need":"fun"},
     {"label":["交换位置","Switch places"],"result":["{B}刚起跳，一朵浪花把两人都浇湿了。","{B} jumped just as a wave splashed them both."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_melon", rel:"any", scene:"summer", tone:"warm",
   lines:[["西瓜冰要化了，{B}！","Our watermelon ice is melting, {B}!"],["勺子去哪儿了","Where's the spoon?"]],
   choice:{prompt:["摊主只给了两根吸管。","The vendor gave them two straws."], options:[
     {"label":["搅成冰沙","Stir it into a slush"],"result":["一口下去，{A}捂住额头，{B}也捂住了。","One big sip. Brain freeze for both {A} and {B}."],"bond":3,"need":"hunger"},
     {"label":["找片阴凉再吃","Head for the shade"],"result":["树下凉快多了。两个人一直坐到冰全化了。","So much cooler under the tree. They stayed till the last bit of ice melted."],"bond":2,"need":"energy"}
   ]}},
  {id:"fc_stamp", rel:"any", scene:"autumn", tone:"warm",
   lines:[["{B}，这个印章怎么是倒的","{B}, is this stamp upside down?"],["你把本子转过来试试","Try turning your book around."]],
   choice:{prompt:["旅行本上刚盖了个栗尾市的章。","A fresh stamp from Liwei City in the travel journal."], options:[
     {"label":["另起一页","Start a fresh page"],"result":["{A}扶着本子，{B}稳稳盖了一个。","{A} held the book flat. {B} got a perfect print."],"bond":3,"need":"social"},
     {"label":["补一幅倒影","Turn it into a reflection"],"result":["添上几道水纹，倒着的城变成了河里的倒影。","A few ripples turned the upside-down city into a reflection in the water."],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_chestnut", rel:"any", scene:"autumn", tone:"fun",
   lines:[["这个袋子好烫","This bag's hot!"],["给我吧，{A}，我替你拿会儿","Hand it over, {A}. I'll carry it for a bit."]],
   choice:{prompt:["新出锅的炒栗子还冒着热气。","Steam rises off the roasted chestnuts."], options:[
     {"label":["吹凉了再吃","Cool them off first"],"result":["{A}剥一个，{B}吃一个。第三个终于轮到{A}。","{A} peeled, {B} ate. {A} finally got the third one."],"bond":3,"need":"hunger"},
     {"label":["轮流暖手","Take turns warming up"],"result":["纸袋在两双手里传了三趟，栗子也刚好能入口。","Three passes between cold hands. Just right to eat now."],"bond":3,"need":"social"}
   ]}},
  {id:"fc_ice", rel:"any", scene:"winter", tone:"fun",
   lines:[["你会滑冰吗，{B}？","Can you skate, {B}?"],["会一点，主要会停","A little. Mostly stopping."]],
   choice:{prompt:["冰面上，两个人都紧抓着栏杆。","Both have a tight grip on the rink railing."], options:[
     {"label":["扶着对方走","Hold on to each other"],"result":["挪完半圈，两人小声商量着怎么转弯。","Half a lap in, they held a quiet conference on how to turn."],"bond":4,"need":"social"},
     {"label":["请{B}示范急停","Ask {B} to demonstrate"],"result":["{B}往雪堆里一坐。“就这么停。”","{B} sat right down in a snowbank. “That's how.”"],"bond":3,"need":"fun"}
   ]}},
  {id:"fc_scarf", rel:"any", scene:"winter", tone:"warm",
   lines:[["过来，{B}，围巾分你一半","Here, {B}. Take half my scarf."],["那咱俩得走一样快","We'll have to match our steps."]],
   choice:{prompt:["围巾够长，就是转弯有点费劲。","Plenty of scarf. Corners might be tricky."], options:[
     {"label":["慢慢走","Go slow"],"result":["两人贴着走了一小段，鼻尖总算暖和了。","A short walk shoulder to shoulder. Two warm noses at last."],"bond":3,"need":"energy"},
     {"label":["一人喊口令","Call out the turns"],"result":["“向左！”俩人面对面，往不同的左边迈了一步。","“Left!” Facing each other, they stepped in opposite directions."],"bond":3,"need":"social"}
   ]}},
];
