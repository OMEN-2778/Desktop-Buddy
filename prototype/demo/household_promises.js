// One exchange per entry. Keep the same wording if a save resumes mid-conversation.
const FAMILY_PROMISES = [
  {
    promise:['我忙完来找你，行吗？','Can I come by when I’m done?'],
    wait:['行，我等着','Sure. I’ll wait for you.'],
    back:['好了，我能专心听了','Okay, you’ve got my full attention.'],
    missed:['我都打算不等你了','I’d pretty much given up waiting.'],
    sorry:['对不起，我来晚了','I’m sorry I’m late.'],
    space:['今天先聊到这儿吧？','Can we leave it here for today?'],
    nod:['嗯，先这样吧','Yeah, let’s leave it there.']
  },
  {
    promise:['给我点时间，我待会儿来','Give me a bit. I’ll be back.'],
    wait:['那你得记着来啊','Okay. Remember to come back.'],
    back:['你看，我记着呢。你说','See? I remembered. Go ahead.'],
    missed:['我还当你忘得一干二净了','I thought it slipped your mind completely.'],
    sorry:['是我没看好时间，抱歉','I lost track of time. Sorry.'],
    space:['改天有空再说？','Maybe another day?'],
    nod:['好啊，等有空了','Sure, when we’ve got time.']
  },
  {
    promise:['等我腾出手就来，好不好？','I’ll come by when I’m free, okay?'],
    wait:['好，我不催你','Okay. I won’t rush you.'],
    back:['忙完啦，刚才想跟我说什么？','All done. What did you wanna tell me?'],
    missed:['我说不催，也没说能一直等呀','I said no rush. I didn’t mean forever.'],
    sorry:['对不起，让你等太久了','Sorry that took me so long.'],
    space:['我们都歇歇，改天聊吧','Let’s take a break for now.'],
    nod:['也行，我正想歇会儿','Sure. I could use a break.']
  },
  {
    promise:['我这儿还差一点。弄完就来','Almost done. I’ll come find you.'],
    wait:['那我再等等','Then I’ll wait a bit.'],
    back:['好了，轮到咱俩了','Okay, now it’s just us.'],
    missed:['你说的“一点”还真不少','So much for “almost done.”'],
    sorry:['抱歉，刚才把话说早了','Sorry. I spoke too soon.'],
    space:['要不留到下次再说？','Save it for next time?'],
    nod:['嗯，留着吧','Okay, I’ll save it.']
  },
  {
    promise:['我答应你，忙完一定过来','I’ll be back. I promise.'],
    wait:['说话算数哦','I’m holding you to that.'],
    back:['说好了要来的，我来啦','Told you I’d be back. Here I am.'],
    missed:['你答应了的，我才一直等','I only waited because you promised.'],
    sorry:['我说到没做到，对不起','I didn’t follow through. Sorry.'],
    space:['这会儿先不聊了，好吗？','Can we put this on hold?'],
    nod:['那好吧，下次再说','All right. Some other time.']
  },
  {
    promise:['你等我一会儿？我来找你','Wait a bit? I’ll come to you.'],
    wait:['嗯，就等一会儿哦','Okay. Just a little bit.'],
    back:['来了，没让你等太久吧？','Here I am. Hope that wasn’t too long.'],
    missed:['这一会儿够长的啊','That was one long “little bit.”'],
    sorry:['抱歉，害你一直等','I’m sorry I made you wait.'],
    space:['今天不太凑巧，改天吧','Bad timing. Another day?'],
    nod:['好吧，那我先忙我的','Okay, I’ll do my own thing.']
  },
  {
    promise:['让我收个尾就来陪你','Let me finish, then I’m all yours.'],
    wait:['行啊，那我可等着了','Okay. I’ll be waiting.'],
    back:['总算能过来陪你了。你说','Finally got a minute for you. Go ahead.'],
    missed:['我以为你早就忙完了','I thought you were done ages ago.'],
    sorry:['对不起，没赶上','Sorry I wasn’t here sooner.'],
    space:['先缓一缓再聊？','Can we pause this for now?'],
    nod:['嗯，缓缓也好','Yeah, a pause sounds good.']
  },
  {
    promise:['我过会儿再来听你说，成吗？','Can I come back for this in a bit?'],
    wait:['成，我留着等你','Sure. I’ll save it for you.'],
    back:['这回能从头听了','I’m ready to hear it from the top.'],
    missed:['再等下去，我自己都快忘了','Any longer and I’d forget what I wanted to say.'],
    sorry:['是我拖太久了，对不起','I took too long. I’m sorry.'],
    space:['咱们换个时候聊？','Try another time?'],
    nod:['好，换个时候','Yeah, let’s do that.']
  },
  {
    promise:['{B}，我待会儿就来找你','I’ll come find you in a bit, {B}.'],
    wait:['嗯，我听见啦。等你','Got it. I’ll wait.'],
    back:['{B}，我过来啦。刚才怎么了？','Hey, {B}. I’m here. What’s up?'],
    missed:['我一直以为你马上就来了','I kept thinking you’d be here any second.'],
    sorry:['对不起，让你白等了','Sorry I left you hanging.'],
    space:['要不今天先算了？','Let’s call it a day?'],
    nod:['好吧，今天先不说了','Okay. Let’s skip it today.']
  },
  {
    promise:['等我把手头的事做完就过来','I’ll be over once I’m done.'],
    wait:['行，你忙完再来','Sure, finish up first.'],
    back:['我把事都办完了。刚才说到哪儿？','I’m all done. What were we saying?'],
    missed:['我左等右等，你才来','I kept waiting and waiting. Now you’re here.'],
    sorry:['抱歉，我该早点过来的','Sorry. I should’ve come sooner.'],
    space:['今天顾不上了，改天呢？','Today’s a little tight. Rain check?'],
    nod:['嗯，那就改天','Yeah, rain check.']
  },
  {
    promise:['稍等我一下，我回来找你','Hang on. I’ll come back for you.'],
    wait:['好，你回来叫我','Okay. Let me know when you’re back.'],
    back:['我回来了。刚才那句再说一遍？','I’m back. Say that last part again?'],
    missed:['我等了半天也没听见你叫我','I kept waiting to hear you call me.'],
    sorry:['对不起，我回来晚了','Sorry I got back so late.'],
    space:['我们另找时间说吧？','How about some other time?'],
    nod:['行，不急这一会儿','Sure. It can wait.']
  },
  {
    promise:['等我忙完，咱俩单独聊','I’ll be back. Just us two.'],
    wait:['嗯，我想跟你单独说','Okay. I’d like that.'],
    back:['好了，就咱俩。你说吧','Okay, just us. I’m listening.'],
    missed:['好不容易能跟你说句话，你又没来','I finally get a chance to talk to you and you don’t show.'],
    sorry:['让你失望了。对不起','I let you down. I’m sorry.'],
    space:['等咱俩都方便再聊？','Talk when we’re both free?'],
    nod:['也好，方便了再说','That works. When we’re both free.']
  },
  {
    promise:['我记着这事，过会儿来找你','I won’t forget. I’ll come by.'],
    wait:['好啊，那我等你来','All right. I’ll wait for you.'],
    back:['还记得咱们没说完的事呢','I remember we weren’t done talking.'],
    missed:['你说记着的，我还一直盼着呢','You said you’d remember. I was looking forward to it.'],
    sorry:['对不起，我耽搁了','Sorry I got held up.'],
    space:['这事儿咱们改天接着说？','Pick this up some other time?'],
    nod:['行，反正我记得','Okay. I’ll remember it anyway.']
  },
  {
    promise:['等我忙过这阵就来','I’ll be over in a little while.'],
    wait:['嗯，我先等一等','Okay, I can wait a little.'],
    back:['好了，不用等了。我来听听','Okay, no more waiting. Let’s hear it.'],
    missed:['早知道这么久，我就不干等了','If I’d known, I wouldn’t have sat around waiting.'],
    sorry:['抱歉，耽误你这么久','Sorry I took up your time.'],
    space:['今天先放一放，行不行？','Can we set this aside today?'],
    nod:['好，放放也行','Sure. It can sit for a bit.']
  },
  {
    promise:['给我一小会儿，我还回来','Give me a minute. I’ll be back.'],
    wait:['行，我等你忙完','Okay, I’ll wait till you finish.'],
    back:['嗨，我来接着听了','Hey. Ready for the rest.'],
    missed:['你说等一下，我可真等了','You said a minute. It’s been a lot of minutes.'],
    sorry:['对不住，没按说好的来','Sorry I wasn’t here on time.'],
    space:['我们先各忙各的？','Do our own thing for now?'],
    nod:['好，那就先各忙各的','Okay. We can do that.']
  },
  {
    promise:['我忙好就过去，等我啊','I’ll be there when I’m done.'],
    wait:['知道啦，我等你','Gotcha. I’ll wait.'],
    back:['我过来了。还有空跟我说吗？','Here I am. Still got time to talk?'],
    missed:['我刚刚才决定不等你了','I’d just decided to stop waiting for you.'],
    sorry:['对不起，差点错过你','I’m sorry I nearly missed you.'],
    space:['现在有点赶，咱们改天吧','I’m rushed. Another time?'],
    nod:['那改天慢慢说','Yeah. When we’re not in a rush.']
  },
  {
    promise:['这会儿走不开，忙完我来','I’m tied up. I’ll come by after.'],
    wait:['行，那我等会儿再跟你说','Okay. I’ll tell you when you get here.'],
    back:['现在有空了。刚才怎么了？','I’ve got time now. What’s up?'],
    missed:['你可算有空了，我等得都没脾气了','Oh, now you’re free? I’ve been waiting forever.'],
    sorry:['抱歉，我来得太迟了','Sorry I showed up so late.'],
    space:['咱俩下回碰上再聊？','Talk next time we get a chance?'],
    nod:['嗯，下回碰上再聊','Okay, next chance we get.']
  },
  {
    promise:['等会儿我来找你，你别跑远啊','I’ll come get you. Stay close?'],
    wait:['不跑远。我等你来','I’ll be nearby. Waiting for you.'],
    back:['找着你啦。接着说吧','Found you. Go on.'],
    missed:['我没跑远，倒是你不见了','I stayed close. You’re the one who disappeared.'],
    sorry:['是我没按时来，对不起','That’s on me. Sorry I was late.'],
    space:['先到这儿，咱们以后再聊？','Stop here and talk another time?'],
    nod:['好，那我先不打扰你','Okay. I’ll let you get back to it.']
  },
  {
    promise:['我听到了，待会儿回来细说','I hear you. I’ll be back to talk.'],
    wait:['好，你来我再接着说','Okay. I’ll go on when you get back.'],
    back:['我想听你再说一遍','Could you say that again for me?'],
    missed:['你也太久没回来了，我都不想说了','You took so long I almost didn’t wanna talk anymore.'],
    sorry:['对不起，没能及时回来','I’m sorry I didn’t make it back.'],
    space:['咱先停在这儿，好不好？','Is it okay if we stop here?'],
    nod:['嗯，停这儿吧','Yeah. Here’s fine.']
  },
  {
    promise:['我会过来的，再等我一会儿','I’ll be there. Give me a bit.'],
    wait:['嗯，我信你，再等会儿','Okay, I believe you. I’ll wait.'],
    back:['让你等了。我听着呢','Thanks for waiting. I’m listening.'],
    missed:['{A}，说好来找我的呀','{A}, you said you’d come find me.'],
    sorry:['是我说话没算数，对不起','I broke my word. I’m sorry.'],
    space:['改天再把这事儿聊完？','Finish this another day?'],
    nod:['可以，反正也不赶','Sure. No rush on this.']
  },
  {
    promise:['等我一下，待会儿我先来找你','Wait for me. I’ll come find you.'],
    wait:['好，那我就不去找你了','Okay. I’ll let you come to me.'],
    back:['还好赶上了，刚才要说什么？','Glad I caught you. What was it?'],
    missed:['我就该自己去找你的','I should’ve just come looking for you.'],
    sorry:['对不起，我让你久等了','Sorry to keep you waiting.'],
    space:['要不今天就先这么着？','How about we leave it at that?'],
    nod:['嗯，就这么着吧','Mm-hm. Let’s leave it at that.']
  },
  {
    promise:['有件事得先弄好，完了我来','One thing first. Then I’ll come by.'],
    wait:['那我等你弄好','Okay, I’ll wait on you.'],
    back:['刚才那件事弄好了。你说','That’s taken care of. Go ahead.'],
    missed:['就这一件事，弄了这么久啊？','One thing took all that time?'],
    sorry:['是啊。抱歉，让你等了','Yeah. Sorry for the wait.'],
    space:['今儿先不说这个了？','Can we come back to this someday?'],
    nod:['好，我先不提了','Okay, I’ll drop it for now.']
  },
  {
    promise:['让我先忙完，我会回来听的','Let me finish. I’ll come listen.'],
    wait:['那咱说好了，我等着你','It’s a deal. I’ll wait.'],
    back:['我这边好了，你刚才说什么？','I’m ready now. What were you saying?'],
    missed:['你还来呀？我都没指望了','Oh, you came? I’d pretty much given up.'],
    sorry:['对不起，让你等得没底了','Sorry I left you wondering.'],
    space:['这次有点不方便，改天说？','Not a great time. Maybe later?'],
    nod:['嗯，下次找个方便的时候','Sure. When it works better for us.']
  },
  {
    promise:['我过会儿找你，咱俩再聊聊','I’ll come talk to you in a bit.'],
    wait:['好，那我等等看','Okay. I’ll wait a while.'],
    back:['好了，咱俩能好好聊了','Now we can actually talk.'],
    missed:['要不是想跟你聊，我早不等了','I only waited this long ’cause I wanted to talk to you.'],
    sorry:['是我晚了。对不住啊','Sorry. I’m the one who’s late.'],
    space:['我们下回有空再聊好吗？','Catch up next time we’re free?'],
    nod:['行，下回再聊这个','Sure. We’ll save this for then.']
  },
  {
    promise:['等会儿我过来陪你，嗯？','I’ll be over to keep you company.'],
    wait:['嗯，我等你过来','Okay. I’ll wait for you to come over.'],
    back:['我来陪你啦。刚刚想说什么？','I’m here with you. What was it?'],
    missed:['刚才想让你陪的时候，你一直没来','I wanted company earlier. You never came.'],
    sorry:['对不起，刚才没能来陪你','Sorry I wasn’t here for you.'],
    space:['先各自歇会儿，改天再说？','Take a breather and talk another day?'],
    nod:['好，我也想自己待会儿','Okay. I could use a minute alone.']
  },
  {
    promise:['我正忙，完事一定来找你','I’m busy, but I’ll come by after.'],
    wait:['好，可别忙着忙着忘了','Okay. Don’t get so busy you forget.'],
    back:['我没忘吧！来，接着聊','See? I remembered. Let’s talk.'],
    missed:['我猜你真的忙忘了','I guess you did get too busy to remember.'],
    sorry:['对不起，是我疏忽了','I’m sorry. I messed up.'],
    space:['这会儿抽不开身，换天聊？','Can’t swing it now. Another day?'],
    nod:['那等不忙了再说','Sure. When things slow down.']
  },
  {
    promise:['待会儿我来，咱慢慢说','I’ll be back so we can take our time.'],
    wait:['行，我等你，不赶','Okay, I’ll wait. No hurry.'],
    back:['现在不赶了。说来听听？','No rush now. Tell me?'],
    missed:['说好慢慢聊的，怎么是我慢慢等啊','I thought we’d take our time talking, not waiting.'],
    sorry:['让你干等了，对不起','I’m sorry you had to wait around.'],
    space:['我不想匆匆说两句，改天吧','I’d hate to rush this. Another day?'],
    nod:['好呀，那就不用急着说了','Yeah. No need to rush through it.']
  },
  {
    promise:['得再等一小会儿，我就过来','I’ll be over in just a bit.'],
    wait:['好，我先等你一下','Sure, I can wait a minute.'],
    back:['好啦，刚刚那事儿你再跟我说说','Okay, tell me about that again?'],
    missed:['我中间看了好多次时间','I kept checking the time.'],
    sorry:['晚了这么多，真抱歉','I’m so sorry it took this long.'],
    space:['先不往下聊了，改天行吗？','Mind if we save this for later?'],
    nod:['行，先说这么多','No problem. That’s it for now.']
  },
  {
    promise:['这边忙完我回来，咱说定了','I’ll come back when I’m done. Deal?'],
    wait:['说定了，我等你','Deal. I’ll wait.'],
    back:['我来赴约啦。你刚才说？','Here, as promised. You were saying?'],
    missed:['明明都说定了，你还这么晚','We had a deal. You’re really late.'],
    sorry:['对不起，我没准时来','I’m sorry I wasn’t on time.'],
    space:['改天再说吧，今天不急','Maybe some other day. No rush.'],
    nod:['嗯，今天就先到这儿','Okay, that’s all for today.']
  },
  {
    promise:['我想听啊，过会儿就来','I do wanna hear it. I’ll be back.'],
    wait:['哦，好，那我等你回来','Oh, okay. I’ll wait till you’re ready.'],
    back:['我回来了，你说，我听','I’m back. Go ahead, I’m listening.'],
    missed:['你不来，我还当你不想听了','You took so long I thought you’d changed your mind.'],
    sorry:['是我耽误了，对不起','My fault. Sorry I took so long.'],
    space:['今儿说不了，换一天吧？','Can we skip today? Maybe another time?'],
    nod:['好啦，换天再说','All right. Some other day.']
  },
  {
    promise:['等我空下来，我就来陪你','I’ll join you as soon as I can.'],
    wait:['嗯，我等你空下来','Yeah, I’ll wait till you’re free.'],
    back:['这会儿我的时间归你了','Okay, my time’s yours now.'],
    missed:['我刚才可等了你好久啊','I waited a long time for you.'],
    sorry:['抱歉，没早点来陪你','Sorry I didn’t get here sooner.'],
    space:['咱们先到这儿，改天说吧','I’ll let you go. Another day?'],
    nod:['好，那咱们改天再说','Okay, we can talk another day.']
  },
  {
    promise:['我先去忙，待会儿来找你','I’ll wrap up and come find you.'],
    wait:['好啊，我就在这附近等','Okay. I’ll wait close by.'],
    back:['忙好啦，刚刚你说什么来着？','All wrapped up. Say that one more time?'],
    missed:['我在这附近转了好几圈都没等到你','I made a few laps around here waiting for you.'],
    sorry:['真对不起，我没赶过来','I’m sorry I didn’t get here in time.'],
    space:['等下次有空再说吧？','Leave it till we’ve got time?'],
    nod:['也行，那就不赶这次了','That’s fine. No need to squeeze it in.']
  },
];
