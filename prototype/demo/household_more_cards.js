// Portable encounters for any household pair. A opens, B replies.
const FAMILY_EXTRA_CARDS = [
  {id:'fextra_backwards',rel:'any',scene:'any',tone:'fun',
   lines:[['{B}，你能倒着念自己的名字吗？','{B}, can you say your name backward?'],['能啊。你能倒着念我的吗？','Yeah. Can you say mine backward?']],
   choice:{prompt:['{A}张了三次嘴，第一声就不对。','Three tries. {A} is still stuck on the first sound.'],options:[
     {label:['写下来念','Write it out'],result:['{A}在手心里写了又念，{B}偷偷照着念了一遍。','{A} sounded it out on a palm. {B} quietly followed along.'],bond:2,need:'social'},
     {label:['放倒放录音','Play it in reverse'],result:['录音一倒过来，谁都听不出是自己的名字了。','In reverse, neither one could recognize their own name.'],bond:3,need:'fun'}
   ]}},
  {id:'fextra_countdown',rel:'any',scene:'any',tone:'fun',
   lines:[['来，比比谁数十秒最准','Let’s see who can count off ten seconds.'],['{A}，你不许偷看时间啊','No peeking at the time, {A}.']],
   choice:{prompt:['两个人同时闭上眼。怎么计时？','Both close their eyes. How should they keep time?'],options:[
     {label:['心里默数','Count silently'],result:['{A}刚喊停，{B}就说还差一秒。计时器上正好九秒。','{A} called time. “One second early,” said {B}. The timer read nine seconds.'],bond:2,need:'fun'},
     {label:['按节拍点头','Nod to a beat'],result:['眼一睁，两颗脑袋还在同一个节拍上点。','When they opened their eyes, both heads were still bobbing in sync.'],bond:3,need:'social'}
   ]}},
  {id:'fextra_goodnews',rel:'any',scene:'any',tone:'warm',
   lines:[['你刚差点跟我说什么？','What were you about to tell me?'],['算了，{A}，就件很小的事','Never mind, {A}. It’s tiny.']],
   choice:{prompt:['{B}嘴上说算了，眼里还有点期待。','{B} says to forget it but still looks hopeful.'],options:[
     {label:['小事也想听','Tiny counts'],result:['{B}第一次独自认对了路。{A}让下次走前面带路。','{B} found the way alone for the first time. {A} asked for a guide next time.'],bond:4,need:'social'},
     {label:['交换一件小事','Trade little wins'],result:['{A}讲了自己缝上纽扣的经过。{B}笑着开了口。','{A} told the story of sewing on a button. {B} smiled and opened up.'],bond:3,need:'fun'}
   ]}},
  {id:'fextra_tiebreak',rel:'any',scene:'any',tone:'bicker',
   lines:[['{B}，你刚才是不是慢出了一拍？','{B}, did you throw a little late?'],['你这剪刀都快出成布了！','Your scissors were halfway to paper!']],
   choice:{prompt:['一局石头剪刀布，谁也不服谁。','Neither accepts the result of rock, paper, scissors.'],options:[
     {label:['背对背再来','Play back to back'],result:['转身一看，两人都出了石头。这回倒没人有意见。','They turned around to two rocks. Nobody argued this time.'],bond:2,need:'social'},
     {label:['各自宣布获胜','Claim two wins'],result:['{B}不认这笔账。{A}只好自己给自己鼓了掌。','{B} wasn’t buying it. {A} gave a solo round of applause.'],bond:-1,need:'fun'}
   ]}},
  {id:'fextra_namecloud',rel:'any',scene:'any',tone:'fun',
   lines:[['{B}，你觉得哪两个字特别好听？','{B}, what’s a word you love saying?'],['咕噜。怎么了？','Bubble. Why?']],
   choice:{prompt:['{A}想给两人的小队起个名字。','{A} wants a team name for the two of them.'],options:[
     {label:['就叫咕噜队','Team Bubble'],result:['试喊一遍队名，{B}的肚子竟然跟着响了。','When they tried the new team cheer, {B}’s stomach joined in.'],bond:2,need:'fun'},
     {label:['各取一半','Mix two words'],result:['{A}贡献了“呼呼”。咕呼队连喊三遍，越喊越困。','{A} suggested “snooze.” Three cheers for Team Snoozle and both were yawning.'],bond:3,need:'energy'}
   ]}},
  {id:'fextra_soundtrack',rel:'any',scene:'any',tone:'fun',
   lines:[['干吗我走一步你就哼一声？','Why do you hum every time I take a step?'],['{A}，我在给你配出场音乐呢','That’s your entrance music, {A}.']],
   choice:{prompt:['{B}已经把前奏哼了两遍。','{B} has hummed the intro twice.'],options:[
     {label:['慢动作出场','Go in slow motion'],result:['{A}的脚还悬在半空，{B}已经换了三口气。','{B} had to take three breaths before {A} put that foot down.'],bond:3,need:'fun'},
     {label:['给对方也配一个','Return the favor'],result:['轮到{B}，{A}一口气哼出了整段小号独奏。','For {B}’s entrance, {A} hummed an entire trumpet solo in one breath.'],bond:4,need:'social'}
   ]}},
  {id:'fextra_twisted',rel:'any',scene:'any',tone:'warm',
   lines:[['{B}，你怎么不走了？','{B}, what’s the holdup?'],['脚有点麻。等一下就好','My foot’s asleep. Give me a minute.']],
   choice:{prompt:['{B}试着动了动脚趾。','{B} gingerly wiggles a few toes.'],options:[
     {label:['伸只手扶着','Offer a hand'],result:['{B}扶住{A}站了一会儿。等麻劲过去，走起路来总算自然了。','{B} held on to {A} until the tingling eased up. Walking felt normal again.'],bond:4,need:'energy'},
     {label:['原地讲个小故事','Tell a quick story'],result:['{A}讲到最精彩的地方，{B}已经忘了是哪只脚麻。','By the best part of {A}’s story, {B} couldn’t remember which foot it was.'],bond:3,need:'social'}
   ]}},
  {id:'fextra_handwriting',rel:'any',scene:'any',tone:'fun',
   lines:[['{B}，你换只手写字给我看看','{B}, try writing with your other hand.'],['先说好，不许拿去给别人看','Promise you won’t show anybody.']],
   choice:{prompt:['{B}把笔换了只手，等着出题。','{B} switches hands and waits for a challenge.'],options:[
     {label:['写个最简单的字','An easy word'],result:['{B}写了个“一”。{A}看了半天，问这是上坡还是下坡。','{B} wrote “hill.” {A} wanted to know which way was uphill.'],bond:2,need:'fun'},
     {label:['两个人一起签名','Sign together'],result:['两行名字歪得很整齐。{A}把纸折好，当作今天的纪念。','The signatures leaned at exactly the same angle. {A} folded up the page as a keepsake.'],bond:3,need:'social'}
   ]}},
  {id:'fextra_blink',rel:'any',scene:'any',tone:'fun',
   lines:[['{B}，你能只挑起一边眉毛吗？','{B}, can you raise just one eyebrow?'],['能。你先告诉我现在动了几边','Sure. Tell me how many are moving.']],
   choice:{prompt:['{B}的两只眉毛纹丝不动，鼻子倒是皱了。','Neither eyebrow moves. {B}’s nose, on the other hand, is wiggling.'],options:[
     {label:['老实说是鼻子','Point out the nose'],result:['{B}决定改教{A}动鼻子。这个倒是一学就会。','{B} offered {A} a nose-wiggling lesson instead. That took one try.'],bond:3,need:'social'},
     {label:['闭上一只眼再看','Try with one eye'],result:['{A}也跟着把脸皱成了一团。两人互相看了一眼，笑了。','Now {A} was scrunching up too. One look at each other and they lost it.'],bond:2,need:'fun'}
   ]}},
  {id:'fextra_twofacts',rel:'any',scene:'any',tone:'warm',
   lines:[['有件事我猜你肯定不知道','Bet there’s something you don’t know about me.'],['{A}，你先说是好事还是坏事','Good news or bad news, {A}?']],
   choice:{prompt:['{A}想说件一直没好意思承认的事。','{A} has a small confession to make.'],options:[
     {label:['承认会怕黑','Admit fear of the dark'],result:['{B}说自己也怕。今后谁先到，谁就把灯开着。','{B} admitted it too. Whoever gets there first will leave a light on.'],bond:4,need:'social'},
     {label:['说说偷偷学的本事','Show a secret skill'],result:['{A}能把舌头卷成三瓣。{B}试了半天，只能卷一瓣。','{A} could fold a tongue into a clover. {B} managed a single loop.'],bond:2,need:'fun'}
   ]}},
  {id:'fextra_serial',rel:'any',scene:'any',tone:'fun',
   lines:[['{B}，这个数字你记得住吗？','{B}, can you remember this number?'],['十位数？给我五秒','Ten digits? Give me five seconds.']],
   choice:{prompt:['{A}在手机上随手敲了一串数字。','{A} types a random string of digits on the phone.'],options:[
     {label:['分成几组记','Break it into chunks'],result:['{B}一口气全背了出来。出题的{A}反倒得看屏幕核对。','{B} rattled them all off. Even {A} had to check the screen.'],bond:2,need:'fun'},
     {label:['编个顺口溜','Make up a rhyme'],result:['两人唱了半天。数字忘了，顺口溜里那只鸭子倒记得很清楚。','They forgot the digits but remembered every detail about the duck in the rhyme.'],bond:3,need:'social'}
   ]}},
  {id:'fextra_openmouth',rel:'any',scene:'any',tone:'fun',
   lines:[['你看着我干吗？','Why are you staring at me?'],['{A}，刚有个哈欠憋回去了，你再打一个','{A}, I almost yawned. Do that again.']],
   choice:{prompt:['{B}还在等。打哈欠能传回来吗？','{B} is waiting. Can they pass a yawn back and forth?'],options:[
     {label:['假装打一个','Fake a yawn'],result:['假的打到一半变成真的了。{B}也跟着打了一个。','The fake yawn turned real halfway through. {B} caught it too.'],bond:2,need:'energy'},
     {label:['故意咬紧牙关','Keep a straight face'],result:['{A}越忍越困。最后两人同时张嘴，又同时指着对方笑。','Even {A} couldn’t hold back. They yawned in sync, pointed at each other and laughed.'],bond:3,need:'fun'}
   ]}},
  {id:'fextra_seam',rel:'any',scene:'any',tone:'warm',
   lines:[['{B}，你袖口上有根线','{B}, there’s a thread on your cuff.'],['先别拽。上次一拽，越拽越长','Don’t pull. Last time it just kept going.']],
   choice:{prompt:['小线头有点扎手。','The loose end is scratchy.'],options:[
     {label:['先往里折一下','Fold it under'],result:['{A}帮忙把袖口卷了一道。{B}说这样两边不齐，又卷了另一边。','{A} rolled up one cuff. {B} did the other to match.'],bond:3,need:'social'},
     {label:['打个小结','Tie a knot'],result:['两人一起捏着线头打了个结。{B}活动手腕，终于不扎了。','They tied a tiny knot together. {B} flexed a wrist. No more scratching.'],bond:2,need:'energy'}
   ]}},
  {id:'fextra_riddlewalk',rel:'any',scene:'any',tone:'fun',
   lines:[['{B}，猜猜我正在看什么，红色的','{B}, I spy something red.'],['你等下，让我先看看你眼睛往哪儿瞟','Hang on. Let me see where you’re looking.']],
   choice:{prompt:['{A}被盯得忍不住想眨眼。','Under all that scrutiny, {A} needs to blink.'],options:[
     {label:['给个大小提示','Hint at the size'],result:['“比指甲还小。”{B}找到了，就在手机的录音键上。','“Smaller than a fingernail.” {B} spotted the record button on the phone.'],bond:2,need:'fun'},
     {label:['故意往天上看','Look straight up'],result:['{B}跟着抬头看了好久。得知答案是手机上的红点，气得要求换人出题。','{B} looked up for ages. A red dot on the phone? Time to switch roles.'],bond:-1,need:'social'}
   ]}},
  {id:'fextra_howmany',rel:'any',scene:'any',tone:'fun',
   lines:[['我脑子里有个数。你来猜','I’m thinking of a number. Guess.'],['{A}，这次不能猜到一半又改啊','No changing it halfway through, {A}.']],
   choice:{prompt:['范围是一到一百。{B}只有七次机会。','It’s between one and a hundred. {B} gets seven guesses.'],options:[
     {label:['每次猜中间的数','Go down the middle'],result:['{B}刚试到第五次就中了。{A}偷偷把这招记下了。','{B} got it on guess five. {A} made a mental note of that trick.'],bond:3,need:'fun'},
     {label:['猜一个特别的日子','Try a special date'],result:['{B}猜了两人初次见面那天的日期。{A}没想到对方还记得。','{B} tried the day they met. {A} was touched it hadn’t been forgotten.'],bond:4,need:'social'}
   ]}},
  {id:'fextra_huff',rel:'any',scene:'any',tone:'bicker',
   lines:[['{B}，你刚学我说话了吧？','{B}, were you copying me?'],['你刚学我说话了吧？','Were you copying me?']],
   choice:{prompt:['{B}连尾音都模仿得一模一样。','{B} even nails the little rise at the end.'],options:[
     {label:['突然说句好听的','Slip in a compliment'],result:['{A}夸了句“你今天真好看”。{B}愣了一下，笑着原样奉还。','“You look good today,” said {A}. After a pause, {B} smiled and said it right back.'],bond:4,need:'social'},
     {label:['来段绕口令','Try a tongue twister'],result:['“四是四，十是……”还没轮到{B}，{A}自己先说岔了。','“She sells sea…” {A} tripped up before {B} even got a turn.'],bond:2,need:'fun'}
   ]}},
  {id:'fextra_jinx',rel:'any',scene:'any',tone:'fun',
   lines:[['我刚想说的你也想到了？','Were you thinking the same thing?'],['{A}，咱俩连上一句都是一起说的','{A}, we even said the last part at the same time.']],
   choice:{prompt:['两人决定再试一句，看看有多默契。','One more try. How well can they read each other?'],options:[
     {label:['说一种水果','Name a fruit'],result:['两人同时喊出“火龙果”，连停顿的地方都一样。','Both shouted “dragon fruit,” with the exact same pause between the words.'],bond:3,need:'fun'},
     {label:['喊最想见的人','Call out a name'],result:['{A}和{B}同时喊出了对方的名字。','{A} and {B} called out each other’s names.'],bond:4,need:'social'}
   ]}},
  {id:'fextra_backstory',rel:'any',scene:'any',tone:'warm',
   lines:[['{B}，你还记得自己学会的第一个本事吗？','{B}, what’s the first trick you ever learned?'],['我能把鞋带系成死结','I could tie a shoelace so tight nobody could undo it.']],
   choice:{prompt:['{B}说到这里，自己先笑了。','{B} can’t get any further without laughing.'],options:[
     {label:['问后来怎么解的','Ask how it came loose'],result:['原来折腾了好半天，最后是把脚从鞋里拔出来的。','After all that tugging, the foot came out of the shoe first.'],bond:3,need:'fun'},
     {label:['互教一种新结','Swap knot tricks'],result:['{A}教了个活结，{B}教了个解都解不开的。','{A} taught a slipknot. {B} taught one that might last forever.'],bond:2,need:'social'}
   ]}},
  {id:'fextra_booktitle',rel:'any',scene:'any',tone:'fun',
   lines:[['要是今天写成一本书，叫什么好？','If today were a book, what would the title be?'],['{A}，得看你写到哪儿了','Depends how far you got, {A}.']],
   choice:{prompt:['{A}打开备忘录，准备记下书名。','{A} opens a notes app to save the title.'],options:[
     {label:['《再睡五分钟》','Five More Minutes'],result:['{B}抢着写了第二章，叫《怎么又过了一小时》。','{B} claimed chapter two. “Where Did That Hour Go?”'],bond:3,need:'energy'},
     {label:['《今天碰见你》','Then I Ran Into You'],result:['{B}说这本书自己也要署名，毕竟少了谁都写不成。','{B} wanted a spot on the cover too. It took two to make that story.'],bond:4,need:'social'}
   ]}},
  {id:'fextra_sum',rel:'any',scene:'any',tone:'bicker',
   lines:[['你刚说七八多少来着？','What’s seven times eight again?'],['{A}，你一问我倒不确定了','Well now I’m second-guessing it, {A}.']],
   choice:{prompt:['{B}想了半天，手指都快不够用了。','{B} is running out of fingers.'],options:[
     {label:['从七七往后算','Start at seven sevens'],result:['四十九再加七。两人一起喊出了五十六。','Forty-nine plus seven. They called out fifty-six together.'],bond:2,need:'social'},
     {label:['把计算器给对方','Hand over a calculator'],result:['{B}一把按出答案，又反过来考{A}十三乘十七。','{B} punched in the answer, then asked {A} for thirteen times seventeen.'],bond:1,need:'fun'}
   ]}},
  {id:'fextra_thanks',rel:'any',scene:'any',tone:'warm',
   lines:[['{B}，上次你帮我解围，我还没谢你呢','{B}, I never thanked you for bailing me out.'],['哪次啊？','Which time?']],
   choice:{prompt:['{A}想起不止一回。','More than one memory comes to mind for {A}.'],options:[
     {label:['忘词那回','For the forgotten line'],result:['{B}原来早就背熟了那段，一见{A}张不开嘴，马上接上了。','{B} knew the whole thing by heart and jumped in the second {A} froze.'],bond:4,need:'social'},
     {label:['认错人那回','For the mix-up'],result:['{B}承认当时也认错了人，只好装作在跟{A}打招呼。','{B} had mistaken the same stranger for a friend and waved at {A} to cover it up.'],bond:3,need:'fun'}
   ]}},
  {id:'fextra_hangnail',rel:'any',scene:'any',tone:'warm',
   lines:[['手指怎么了？一直举着','Why are you holding your finger up?'],['{A}，帮我看一眼，有根小刺吗？','{A}, can you check for a splinter?']],
   choice:{prompt:['{B}指尖上有个细得看不清的小点。','There’s a tiny speck on {B}’s fingertip.'],options:[
     {label:['打开手机放大看','Zoom in'],result:['屏幕里出现一小段黑线头。{B}轻轻一吹，它就飞了。','The screen showed a stray black thread. One puff from {B} and off it went.'],bond:3,need:'social'},
     {label:['换个亮点的角度','Find better light'],result:['{A}一看就乐了。是片亮闪闪的碎纸，翻过来还是金色的。','{A} grinned. Just a speck of shiny confetti, gold on the other side.'],bond:2,need:'fun'}
   ]}},
  {id:'fextra_favor',rel:'any',scene:'any',tone:'warm',
   lines:[['{B}，能帮我记住一句话吗？','{B}, can you remember something for me?'],['好啊。什么话？','Sure. What is it?']],
   choice:{prompt:['{A}最近总是话到嘴边又忘记。','{A} keeps forgetting things right before saying them.'],options:[
     {label:['提醒我别熬夜','Remind me to turn in'],result:['{B}当场打了个哈欠。光是提起睡觉就已经困了。','{B} yawned on the spot. Talking about sleep was enough.'],bond:2,need:'energy'},
     {label:['提醒我谢谢你','Remind me to say thanks'],result:['{B}立刻提醒了一遍。{A}也立刻道了谢。','{B} gave the reminder right away. {A} said thanks just as fast.'],bond:4,need:'social'}
   ]}},
  {id:'fextra_melody',rel:'any',scene:'any',tone:'fun',
   lines:[['{B}，你知道我刚在哼哪首歌吗？','{B}, do you know what tune I was humming?'],['你只哼了一个音！','You gave me one note!']],
   choice:{prompt:['{B}要求再多给一点线索。','{B} asks for one more clue.'],options:[
     {label:['比画歌名','Act out the title'],result:['{A}在空中画了个圆，{B}把带月亮的歌名猜了个遍。','{A} drew a circle in the air. {B} guessed every song title with a moon in it.'],bond:3,need:'fun'},
     {label:['说出在哪听的','Say where it played'],result:['一听是在等电话接通时听到的，{B}也跟着哼出了下一句。','The second {B} heard it was hold music, the next part came right back.'],bond:2,need:'social'}
   ]}},
  {id:'fextra_concert',rel:'any',scene:'any',tone:'fun',
   lines:[['{B}，你拍两下手，我接着拍','{B}, clap twice. I’ll take it from there.'],['你可别越拍越快','Don’t speed up on me.']],
   choice:{prompt:['第二轮已经有点跟不上了。','By round two they’re falling out of sync.'],options:[
     {label:['改成轮流加一下','Add one clap per turn'],result:['拍到第八下，{A}手都拍红了。{B}把最后一下换成了击掌。','By eight, {A} had red palms. {B} made the last one a high five.'],bond:3,need:'fun'},
     {label:['一个人打拍子','Pick a timekeeper'],result:['{B}稳稳打拍，{A}总算把中间那段跟上了。','{B} kept the beat. {A} finally nailed the middle part.'],bond:2,need:'social'}
   ]}},
  {id:'fextra_tellpast',rel:'any',scene:'any',tone:'warm',
   lines:[['如果能给昨天的自己捎句话呢？','What would you tell yesterday’s you?'],['{A}，限制几个字？','How many words do I get, {A}?']],
   choice:{prompt:['{B}举着手机，像是马上就要发过去。','{B} has the phone out, ready to hit send.'],options:[
     {label:['只能说一句','One sentence'],result:['{B}打下“明天没你想的那么难”。{A}说这句今天也能用。','{B} typed “Tomorrow’s easier than you think.” {A} liked it for today too.'],bond:4,need:'social'},
     {label:['只许两个字','Two words'],result:['{A}写了“早睡”。{B}写了“收到”，又小声补了一句“尽量”。','{A} wrote “Sleep early.” {B} replied “Got it,” then quietly added “I’ll try.”'],bond:3,need:'energy'}
   ]}},
  {id:'fextra_cap',rel:'any',scene:'any',tone:'bicker',
   lines:[['{B}，你怎么又把我的名字写错了？','{B}, did you misspell my name again?'],['我手滑，你看我自己名字也错了','My finger slipped. Look, mine’s wrong too.']],
   choice:{prompt:['{B}手忙脚乱地按着删除键。','{B} fumbles for the backspace key.'],options:[
     {label:['慢点，一起校对','Check both names'],result:['名字改对了。{A}顺手帮忙删了句尾多出来的十个问号。','Both names fixed. {A} also deleted ten extra question marks at the end.'],bond:3,need:'social'},
     {label:['用错名叫一声','Try the new name'],result:['{B}说这名字听起来太怪，立刻把两处都改对了。','{B} hated the sound of it and fixed both typos right away.'],bond:-1,need:'fun'}
   ]}},
  {id:'fextra_lipread',rel:'any',scene:'any',tone:'fun',
   lines:[['{B}，你猜我刚才说的是什么？','{B}, what did I just say?'],['你光动嘴没出声啊','You just moved your lips.']],
   choice:{prompt:['{A}想考考{B}看口型的本事。','{A} wants to see how well {B} can read lips.'],options:[
     {label:['慢慢再说一遍','Mouth it slowly'],result:['{A}说的是“出去玩”，{B}读成了“吃鱼丸”。两件事倒也不冲突。','{A} said “go out.” {B} saw “doughnut.” They could always do both.'],bond:3,need:'fun'},
     {label:['换个人猜','Switch roles'],result:['{B}一张嘴，{A}就认出了自己的名字。','The instant {B} started, {A} recognized a familiar name.'],bond:2,need:'social'}
   ]}},
  {id:'fextra_luckyday',rel:'any',scene:'any',tone:'warm',
   lines:[['今天有遇到什么好事吗？','Anything good happen today?'],['{A}，刚才那件算不算？','Does that thing just now count, {A}?']],
   choice:{prompt:['{B}刚好接住了差点掉到地上的手机。','{B} just caught a phone inches from the ground.'],options:[
     {label:['夸夸反应快','Praise the catch'],result:['{B}得意地把空手接手机的动作又演了一遍。这次手机留在口袋里。','{B} proudly reenacted the catch. This time the phone stayed in a pocket.'],bond:3,need:'fun'},
     {label:['问有没有吓一跳','Check in'],result:['{B}说手还在抖。{A}陪着缓了一会儿，心跳才慢下来。','{B} still had shaky hands. {A} stayed close until the pounding settled down.'],bond:4,need:'energy'}
   ]}},
  {id:'fextra_silentminute',rel:'any',scene:'any',tone:'warm',
   lines:[['{B}，刚刚是不是太闹了？','{B}, was that a bit much?'],['嗯。我想安静一小会儿','Yeah. I could use some quiet.']],
   choice:{prompt:['{B}揉了揉耳朵。','{B} rubs both ears.'],options:[
     {label:['安静陪一会儿','Sit quietly together'],result:['两人谁也没说话。过了一阵，{B}先轻轻说了声谢谢。','Neither said a word for a while. Then {B} whispered a thank-you.'],bond:4,need:'energy'},
     {label:['先留点空间','Give some space'],result:['{A}往旁边挪开几步。{B}缓过来后主动招了招手。','{A} stepped away. Once things settled down, {B} gave a little wave to come back.'],bond:2,need:'social'}
   ]}},
  {id:'fextra_wordban',rel:'any',scene:'any',tone:'fun',
   lines:[['{B}，敢不敢挑战十句不说“我”？','{B}, think you can go ten sentences without saying “I”?'],['我当然……等一下，重来！','I can… Wait, start over!']],
   choice:{prompt:['{B}头一句就输了。','{B} is out on the very first word.'],options:[
     {label:['改成两人合作','Make it a team game'],result:['{A}说了五句，{B}说了五句。其中四句在问“还剩几句”。','{A} and {B} got five each. Four were “How many more?”'],bond:3,need:'social'},
     {label:['换个禁用词','Ban a different word'],result:['这次禁说“好”。{A}刚提议，{B}立刻答了声“好”。','The new word was “okay.” As soon as {A} suggested it, {B} said “Okay.”'],bond:2,need:'fun'}
   ]}},
  {id:'fextra_pace',rel:'any',scene:'any',tone:'bicker',
   lines:[['你怎么又落后了？','You’re falling behind again.'],['{A}，你一步顶我两步啊','{A}, I take two steps for every one of yours.']],
   choice:{prompt:['两个人一比步幅，还真差了一截。','A quick check reveals a real difference in stride.'],options:[
     {label:['让后面的人领路','Let the other lead'],result:['{B}走到前面。{A}跟着放慢脚步，两人又能边走边聊了。','{B} led the way. {A} slowed down, and they could talk as they walked again.'],bond:4,need:'social'},
     {label:['试试齐步走','March in step'],result:['{A}喊了一声“左”，两个人齐齐伸出了右脚。','“Left!” called {A}. Both right feet went forward.'],bond:3,need:'fun'}
   ]}},
  {id:'fextra_mindmap',rel:'any',scene:'any',tone:'fun',
   lines:[['{B}，你闭上眼，想一个苹果','{B}, close your eyes and picture an apple.'],['等等，我脑子里只有苹果两个字','Hang on. I just see the word “apple.”']],
   choice:{prompt:['{A}好奇两个人想到的东西能差多远。','{A} wonders what else they picture differently.'],options:[
     {label:['换成一片海','Try the ocean'],result:['{A}想到了浪花。{B}说先听见了海鸥叫。','{A} pictured whitecaps. {B} heard seagulls first.'],bond:3,need:'fun'},
     {label:['换成家','Try home'],result:['这回两人都先想到了对方开门的样子。','This time both pictured the other opening the door.'],bond:4,need:'social'}
   ]}},
  {id:'fextra_spelling',rel:'any',scene:'any',tone:'fun',
   lines:[['我在你手心写个字，你猜得着吗？','Could you guess a letter traced on your palm?'],['{A}，轻点。我怕痒','Go easy, {A}. I’m ticklish.']],
   choice:{prompt:['{B}摊开手，已经在憋笑了。','{B} holds out a hand and tries not to laugh.'],options:[
     {label:['写个圆圆的','Something round'],result:['{A}刚画了半圈，{B}就猜了个“零”。结果是个笑脸。','As {A} traced a circle, {B} guessed “O.” It turned out to be a smiley face.'],bond:3,need:'fun'},
     {label:['换到手背上','Use the back instead'],result:['手背不痒。{B}一下就猜出了那个“小”字。','No tickles there. {B} got the letter S on the first try.'],bond:2,need:'social'}
   ]}},
  {id:'fextra_blackout',rel:'any',scene:'any',tone:'warm',
   lines:[['我有点想不起刚要说什么了','I forgot what I was about to say.'],['{A}，你刚才说到“要是”','{A}, you got as far as “what if.”']],
   choice:{prompt:['{B}也帮着回想起来。','{B} tries to jog a memory.'],options:[
     {label:['把话题往前倒','Back up a little'],result:['聊回三分钟前那件事，{A}想起来了。原来是想约{B}一起去看日出。','Three minutes back in the conversation, {A} remembered. It was an invitation for {B} to watch the sunrise together.'],bond:4,need:'social'},
     {label:['让对方接下去','Let the other finish'],result:['{B}接了句“要是能睡到自然醒就好了”。{A}完全赞成。','“What if we slept in for once?” suggested {B}. {A} was all for it.'],bond:2,need:'energy'}
   ]}},
  {id:'fextra_tinynews',rel:'any',scene:'any',tone:'fun',
   lines:[['{B}，今天轮到你播报家里新闻了','{B}, you’re up for the family news.'],['请问本台今天有几位观众？','How many viewers do we have today?']],
   choice:{prompt:['{A}清清嗓子，准备客串一回主持人。','{A} gives a little cough and gets ready to cohost.'],options:[
     {label:['一位忠实观众','One loyal viewer'],result:['{B}对唯一的观众进行了专访。主题是今天最想吃什么。','{B} interviewed the entire audience about what sounded good for dinner.'],bond:3,need:'social'},
     {label:['现在开始直播','Go live on the spot'],result:['{A}举起手当镜头。{B}当场播报了“主持人忘词”这条快讯。','{A} held up a pretend camera. {B} broke the news that the anchor had forgotten the script.'],bond:3,need:'fun'}
   ]}},
];
