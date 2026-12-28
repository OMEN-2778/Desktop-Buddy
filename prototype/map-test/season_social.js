// 季节地图里的社交（owner 2026-11-06）：
//  - 社交低了她自己拿手机打电话、发消息、视频（主世界的 remoteSocial 聊天，边走边聊），不回旅舍/农舍；
//  - 草帽湾的电话、消息、视频有岛上的话题（没有电脑、晒黑、潜水……）；家里养了宠物时会说想它；
//  - 季节地图里不能邀请朋友或爸妈过来，也不能去朋友家、约出门：海岛/山谷太远了。
// 茵菲谷自己的电话话题在 spring_talk.js（spring_story.js 换话题），这里只补“想宠物”“没电脑”。
(function(){
 const PLACES=['spring_test','summer_test','autumn_test','winter_test'],inSeason=()=>PLACES.includes(sim.place),inBay=()=>sim.place==='summer_test';
 const hasPet=()=>typeof petState!=='undefined'&&petState.pets?.some(p=>p.status!=='lost');
 // ---------------------------------------------------------------- 草帽湾的话题 (">" = the other person)
 const BAY_TALK={
  mom:[
   {"title":"晒黑了","lines":[">海边紫外线强，防晒霜和遮阳帽有没有好好带着？","都有带着呢妈，我出门前还特意照镜子检查了一遍。",">那就好，晒伤了晚上睡觉可难受，记得多喝点水。","知道啦，手里正捧着大水壶呢！"]},
   {"title":"吃得惯吗","lines":[">住的民宿干净不？晚上潮不潮呀？","房间干爽得很，推开窗就能看见一片白沙滩，特别治愈。",">听着妈就放心了，一个人出门在吃住上别委屈自己。"]},
   {"title":"别游太远","lines":[">看你照片里笑得那么开心，海湾那边挺好玩的吧？","超好玩！白天看海踩浪，晚上还能听见远处的潮声。",">你平时太忙了，难得松快几天，多拍些照片留念。","等回去我挑几张洗出来，摆在客厅相框里！"]},
   {"title":"照片怎么那么糊","lines":[">海边的小吃虽然香，生冷的东西可别贪嘴吃太多。","放心吧妈，我都挑热乎现做的吃，今天还喝了海带汤呢。",">热汤暖胃，这样最稳妥，晚上早点回屋休息。"]},
   {title:'别带贝壳',lines:['>回来别带一堆贝壳，家里没地方放。','就几个。','>上回你也说就几个。','这回真的就几个。']},
   {"title":"睡得好吗","lines":[">路上东西都收好了吧？手机电量随时留一点。","充电宝一直揣在包里，随时都能接到你的电话。",">那就好，有什么好玩的新鲜事再发消息跟妈说。"]}],
  dad:[
   {"title":"能钓鱼不","lines":[">海湾那边风大不大？晚上出门记得披件薄外套。","白天晒得很暖和，傍晚海风吹着可舒服了，我有带外套呢。","爸你别光顾着操心我，谷里这几天降温了吗？",">还行，我刚把院子里的柴火收好，你玩得尽兴点。"]},
   {"title":"学冲浪","lines":[">听你妈说你跑海边度假去了，那边海鲜新鲜不？","刚在码头吃了一顿烤鱼，鲜得眉毛都要掉了！",">哈哈，听着就馋人，少喝冰的，别把肠胃折腾坏了。","遵命，我这就换成热椰奶！"]},
   {"title":"椰子多少钱","lines":[">海岛上信号还挺稳的，你这两天睡得踏实吗？","听着浪声入睡特别助眠，每天都一觉到天亮。","爸，等有空我也带你和妈来海湾住两天！",">好啊，等秋收忙完了咱们就计划计划。"]},
   {"title":"信号不好","lines":[">出门在外注意安全，下水玩别往深的地方游。","放心啦爸，我就沿着浅滩踩踩水、捡捡贝壳。",">那行，捡到漂亮的贝壳记得带几个回来给老爸瞧瞧。"]},
   {title:'晒伤了没',lines:['>后背晒伤了没？','有点，一碰就疼。','>芦荟，掰开往上抹。','这儿到处都是芦荟。','>那还等啥。']}],
  friend:[
   {"title":"工位上看海","lines":[">你居然真去海湾吹海风了，我隔着屏幕都闻到咸味儿了！","哈哈，这里的太阳晒得人懒洋洋的，简直不想动弹。",">帮我多吸两口海风，顺便拍几张海鸥发我解解馋！","没问题，待会儿就给你直播海鸥抢薯条。"]},
   {"title":"帮我看个文件","lines":[">海岛的晚风是不是特别适合发呆？你现在在干嘛呢？","刚买了一杯冰镇椰子，坐在木栈道上看船灯。",">听起来也太惬意了，回来记得给我带点海边特产！","早就帮你盯好一家贝壳风铃店了，包你满意。"]},
   {"title":"带点特产","lines":[">听说海湾那边晚上有集市，你去逛了吗？","逛了一圈，小灯串挂得满街都是，还有人在路边唱歌。",">哇，光听描述我都心动了，替我多玩一会儿！"]},
   {"title":"海里有啥","lines":[">你去海边这几天，有没有晒黑两个度呀？","我有乖乖涂防晒！顶多算晒出一点健康小麦色。",">哈哈，等你回来我要拿着色卡当场验货。","行，那我这几天再认真打打伞！"]},
   {"title":"啥时候回来","lines":[">度假充完电感觉怎么样，是不是满血复活了？","电量直接拉到百分百，连做梦都是蓝色的海。",">太好了，难得彻底放松，就别急着想工作上的事啦。"]}],
  video:[
   {"title":"让我看看海","lines":[">把镜头转过去点，让我也看看你身后的大海！","看！刚好一阵白浪卷过来，亮晶晶的吧？",">哇，阳光照在水面上像撒了碎金子，画面太美啦！","等会儿日落了我再给你打视频，云彩会变成粉紫色的。"]},
   {"title":"你黑了","lines":[">喂喂，海风呼呼的，你那边声音好有度假氛围！","哈哈，我戴着草帽正沿着海岸线溜达呢，看得清吗？",">看得清！气色比前阵子亮堂多了，继续好好玩吧！"]}]};
 // 想宠物 (only when she has one at home)
 const PET_TALK={
  mom:[{"title":"宠物谁管","lines":[">你去海边玩，{宠物}在家有人按时喂饭吗？","妈放心，好朋友每天都去照看{宠物}，还会发消息跟我汇报呢。",">那就好，小家伙通人性，回去可得好好抱抱它。"]}],
  dad:[{"title":"宠物胖了没","lines":[">对了，家里那只{宠物}最近乖不乖？你出门它没闹脾气吧？","有朋友帮我照看着呢，听说{宠物}吃得好睡得香，一点没挑食。",">哈哈，那就好，回头你带它来谷里撒撒欢。"]}],
  friend:[{"title":"想{宠物}了","lines":[">快夸夸我，今天{宠物}可配合了，梳毛的时候眯着眼睛直哼哼！","哇，{宠物}平时可傲娇了，看来是真的把你当自己人啦。","等我回去一定给你们俩都带海边小礼物！"]},
   {"title":"它记得我吗","lines":[">刚才我叫你名字，{宠物}立刻竖起耳朵往门口瞅，怪想你的。","听得我心都要化了，替我摸摸{宠物}的小脑袋吧！",">已经代你摸了三下，还顺便拍了张呆萌照发给你。"]}]};
 // 茵菲谷 extras for its own pool: no computer here
 const SPRING_EXTRA={friend:[{title:'没电脑',lines:['>你那儿有电脑吗','只有个平板，信号时有时无','>那我发你的视频你看了没','转了十分钟圈，没出来','>那你回来再看吧']}]};
 const mood=(name,emo='happy')=>({name,emo,pts:2,min:120});
 let n=0;const tag=(t,place,who,name='聊了聊家常')=>{t.id=`season_talk_${place}_${who}_${n++}`;t.mood=ML[t.id]=mood(name);return t;};
 for(const [who,list]of Object.entries(BAY_TALK))list.forEach(t=>tag(t,'bay',who));
 for(const [who,list]of Object.entries(PET_TALK))list.forEach(t=>tag(t,'pet',who,'想宠物了'));
 if(typeof SPRING_TALK!=='undefined')for(const [who,list]of Object.entries(SPRING_EXTRA)){list.forEach(t=>tag(t,'spring',who));(SPRING_TALK[who]||=[]).push(...list);}
 const seenOf=key=>((lifeFlags.talkSeen||={})['season_'+key]||=[]);
 function freshFrom(pool,key){const seen=seenOf(key);let ok=pool.map((t,i)=>i).filter(i=>!seen.includes(i));if(!ok.length){seen.length=0;ok=pool.map((t,i)=>i);}const i=pick(ok);seen.push(i);return pool[i];}
 const oldChat=chatItem;chatItem=function(kind,who,via,contactId){
  const it=oldChat.apply(this,arguments);
  if(it?.talk?.liwei||!inSeason()||!['call','text','video'].includes(kind)||!it?.talk)return it;
  const c=contactId&&socialState.contacts.find(x=>x.id===contactId),key=c?.family||(c?'friend':who);
  let t=null;
  if(hasPet()&&PET_TALK[key]&&Math.random()<.18)t=freshFrom(PET_TALK[key],'pet_'+key);
  else if(inBay()&&Math.random()<.7){const pool=kind==='video'&&key==='friend'?[...BAY_TALK.friend,...BAY_TALK.video]:BAY_TALK[key];if(pool)t=freshFrom(pool,'bay_'+key+(kind==='video'?'_v':''));}
  if(!t)return it;
  const pet=hasPet()?petName():'',f=s=>s.replaceAll('{宠物}',pet),title=f(t.title);
  it.talk.end=it.talk.end.replace(it.talk.title,title);Object.assign(it.talk,{title,lines:t.lines.map(f),mood:t.mood,id:t.id});if(c)c.lastTopic=title;return it;};
 // ---------------------------------------------------------------- 宠物快跑了（owner 2026-11-10）
 // the first time a pet would run off while she is in 茵菲谷 / 草帽湾 it stays: her closest friend let themselves in with the
 // spare key and filled the bowls. A quest-style bubble says so; 「我马上回家」 flies her home as soon as nothing else is on.
 let rescueTalk=null,homeAsked=false;
 // owner 2026-11-10: while she is in a season map her pets at home get by slower (1/3), and the first time any need of a pet
 // drops under 5 her closest friend drops by, sorts it and texts her (once per need, per pet)
 window.petAwaySlow=()=>inSeason()?1/3:1;
 const HELP={hunger:["已经按时给{宠物}添满粮碗和清水啦，它吃得干干净净，胃口好极了！","刚给{宠物}喂完加餐小零食，它舔着嘴满足得不行，完全没饿着！","{宠物}的饭点我盯着呢，热乎乎的一顿刚下肚，小肚子圆滚滚的！"],
  energy:["刚把软垫拍松给{宠物}铺好，它蜷成一团睡得正香，精神养得足足的！","今天让{宠物}晒了会儿太阳又歇了一觉，醒来活蹦乱跳的，精力满满！"],
  company:["今天陪{宠物}在屋里玩了好久丢球，它开心得尾巴一直摇个不停！","我刚顺路去陪{宠物}聊了会儿天、挠了挠下巴，它一点都没觉得孤单。","放心玩吧，我带了小玩具逗{宠物}玩了一下午，它现在粘我得很呢！"]};
 const THANKS=["真的太谢谢你帮忙照看啦，有你在我玩得特别安心！","辛苦你专门跑一趟，等我回到家一定请你吃顿大餐！","多亏有你搭把手，这份心意我牢牢记在心里啦！"];
 window.petLowHelp=(p,k)=>{if(!inSeason()||!HELP[k])return false;p.helped??={};if(p.helped[k])return false;p.helped[k]=true;
  const f=socialState.contacts.filter(c=>!c.family&&!c.child&&!String(c.id).startsWith('bay_')).sort((a,b)=>(b.affinity??0)-(a.affinity??0))[0];
  const who=f?contactName(f):'邻居',line=pick(HELP[k]).replaceAll('{宠物}',p.name||'小家伙');
  setTimeout(()=>{try{gameAudio?.sound?.('bell',.2,{gap:4});}catch(e){}if(!storyLocked()&&!asleep())showSay(line,who+'：',f||null);
   log(`${who}发来消息：帮忙照看了家里的${p.name||'宠物'}。`,null,[[who+'：',line],[nameOf()+'：',pick(THANKS)]]);},0);
  return true;};
 window.petRescue=p=>{if(!inSeason()||p.rescued)return false;p.rescued=true;
  p.needs.hunger=Math.max(p.needs.hunger,90);p.needs.company=Math.max(p.needs.company,50);p.needs.energy=Math.max(p.needs.energy,50);petState.feeder=900;
  const f=socialState.contacts.filter(c=>!c.family&&!c.child&&!String(c.id).startsWith('bay_')).sort((a,b)=>(b.affinity??0)-(a.affinity??0))[0];
  rescueTalk={who:f?contactName(f):'邻居',name:p.name};log(`${rescueTalk.who}用备用钥匙进了家门，给${p.name}添满了粮。`);return true;};
 setInterval(()=>{try{
  if(!rescueTalk||!inSeason()||!speed||storyLocked()||cardHolds()||wiping||sim.mode==='down'||asleep()||springFarm.speech.open)return;
  const r=rescueTalk;rescueTalk=null;const sp=springFarm.speech;
  if(window.idleDesk?.blocks('choices'))return;
  sp.show(r.who,'你一定是忘记喂你的小宠物了，所以原谅我拿了你家的备用钥匙，给你的小家伙们放满了粮食。',{special:true,choices:[
   {label:'多谢！我会注意的',on:()=>{sp.hide();speak('回头得好好谢谢人家',true);}},
   {label:'我马上回家！',on:()=>{sp.hide();homeAsked=true;}}]});
 }catch(e){console.warn('pet rescue',e);}},1000);
 // 「我马上回家」: leave as soon as no story / event / card is going on
 setInterval(()=>{try{
  if(!homeAsked)return;if(!inSeason()){homeAsked=false;return;}
  if(!speed||storyLocked()||cardHolds()||wiping||sim.mode==='down'||springFarm.speech.open||socialBusy()||typeof remoteSocial!=='undefined'&&remoteSocial)return;
  homeAsked=false;closeRing();if(sim.place==='spring_test')infeiHome.leave();else if(sim.place==='winter_test')cedarTown.leave();else ringPick('bay:leave');
 }catch(e){console.warn('pet rescue home',e);}},1000);
 // ---------------------------------------------------------------- 社交低了：拿手机找人聊（像主世界一样，不回屋）
 const ctl=()=>seasonMapTest.ctl();
 const wet=()=>{if(!inBay())return false;const c=ctl(),s=c.state;return !s.inside&&!s.market&&(window.summerFloat?.surfing||window.summerLife?.under?.()||c.deep(s.x));};
 let nextTry=0,lastChat=0;
 // owner 2026-11-10: while 爸妈 are right there in 茵菲谷 they do not phone or video her (and she does not phone them)
 const parentsHere=()=>sim.place==='spring_test'&&!!window.seasonParents?.here?.().length;
 const oTalk=startContactTalk;startContactTalk=function(id,kind,incoming){const c=socialState.contacts.find(c=>c.id===id);if(c?.family&&['mom','dad'].includes(c.id)&&parentsHere())return false;return oTalk.apply(this,arguments);};
 function phoneSomeone(){
  if(!inSeason()||remoteSocial||sim.mode==='down'||asleep()||wiping||cardHolds()||socialBusy()||storyLocked())return false;
  if(seasonHouse.busy()&&['bath','toilet','season_shower','sleep'].includes(sim.act))return false;
  if(wet())return false;
  const h=hour(),night=h>=22||h<8;
  const friends=socialState.contacts.filter(c=>!c.family&&!c.child&&!String(c.id).startsWith('bay_')&&!contactWithHero(c.id)&&(c.affinity??0)>=10);
  const family=socialState.contacts.filter(c=>c.family&&!contactWithHero(c.id)&&!(parentsHere()&&['mom','dad'].includes(c.id)));   // at night only a text (soak test 2026-11-09: no friends yet + no family at night = social ran down to 14)
  const list=[...family.map(c=>[c,c.id==='mom'?3:1.5]),...friends.map(c=>[c,1])];if(!list.length)return false;
  let r=Math.random()*list.reduce((a,x)=>a+x[1],0),c=list[0][0];for(const [x,w]of list)if((r-=w)<0){c=x;break;}
  const kind=c.family?(night?'text':Math.random()<.75?'call':'text'):night?'text':weighted([['text',3],['video',1.5],['call',1.5]]);
  return startContactTalk(c.id,kind);}
 setInterval(()=>{try{
  if(!inSeason()||!speed||sim.t<nextTry)return;
  if(sim.place==='autumn_test'&&(!ctl().canPlan()||ctl().state.service||window.autumnHome?.busy()))return;
  // owner 2026-11-10: she should reach for the phone by herself here, not only when social is red
  if(sim.needs.social<45){nextTry=sim.t+20;if(phoneSomeone())nextTry=sim.t+90;}
  else if(sim.needs.social<75&&sim.t-lastChat>200&&Math.random()<.5){nextTry=sim.t+30;if(phoneSomeone()){lastChat=sim.t;nextTry=sim.t+90;}}
 }catch(e){console.warn('season social',e);}},1000);
 // a red social need: never into the house for it, the phone instead
 const oHome=homeFor;homeFor=function(k){if(inSeason()&&k==='social'){phoneSomeone();return;}return oHome.apply(this,arguments);};
 // the ring: 玩手机 ▸ in the season maps too
 const oOpen=openRing;openRing=function(which,at){
  if(which==='away'&&inSeason()&&!RINGS.away.some(r=>r[0]==='phone')){const keep=RINGS.away,i=keep.findIndex(r=>r[0]==='pat');RINGS.away=[...keep.slice(0,i+1),['phone','玩手机 ▸','more'],...keep.slice(i+1)];try{return oOpen.apply(this,arguments);}finally{RINGS.away=keep;}}
  return oOpen.apply(this,arguments);};
 // phone acts picked from the ring: the call runs alongside whatever she is doing (as at home); 刷动态 / 手游 right where she stands
 const oStart=startAct;startAct=function(name,quiet){
  if(inSeason()&&['phone_call','phone_video','phone_text'].includes(name)){
   if(!remoteSocial){const item=sim.chosen?.act===name?sim.chosen.item:pickItem(name);remoteSocial={item,i:0,wait:.5,said:[]};log(item.talk.start);}
   sim.chosen=null;sim.player=false;return;}
  if(inSeason()&&['phone_feed','phone_game'].includes(name)){if(sim.place==='autumn_test'&&!sim.player&&!ctl().canPlan())return;if(wet()){showHint('在水里玩不了手机');return;}const c=ctl();c.state.target=null;seasonHouse.start(name,{auto:!sim.player});seasonMapTest.state.autoAt=sim.t+1e6;return;}
  return oStart.apply(this,arguments);};
 setInterval(()=>{if(!inSeason())return;const c=ctl();if(['phone_feed','phone_game'].includes(sim.act)&&sim.mode==='act'&&c?.state.target){seasonHouse.explore();seasonMapTest.state.autoAt=sim.t;}},300);
 // ---------------------------------------------------------------- nobody comes here, nobody is visited from here
 const far=()=>sim.place==='winter_test'?'还在雪松镇呢，回去再约':inBay()?'草帽湾在海岛上，离得太远了':sim.place==='autumn_test'?'栗尾市太远了，回去再约':'茵菲谷在山里，离得太远了';
 const oInvite=inviteHome;inviteHome=function(id,proactive){if(inSeason()){const c=socialState.contacts.find(c=>c.id===id);
   if(proactive&&c){const where=sim.place==='winter_test'?'雪松镇':inBay()?'草帽湾':sim.place==='autumn_test'?'栗尾市':'茵菲谷',text=`我在${where}呢，回去再约你！`;showSay(text);log(`${contactName(c)}想来家里坐坐，可我还在${where}，约了回去再见。`);}
   else visitNotice('暂时不能邀请',far()+'，回去再约吧。');return false;}
  return oInvite.apply(this,arguments);};
 const oVisit=requestFriendVisit;requestFriendVisit=function(id,incoming){if(inSeason()){showHint(far()+'，回去再去做客吧。');return false;}return oVisit.apply(this,arguments);};
 const oOut=openFriendOuting;openFriendOuting=function(id){if(inSeason()){showHint(far()+'，回去再约出门吧。');return;}return oOut.apply(this,arguments);};
 const oOffer=canOfferFriendVisit;canOfferFriendVisit=function(c){return !inSeason()&&oOffer.apply(this,arguments);};
 const oFam=familyMayOfferVisit;familyMayOfferVisit=function(c){return !inSeason()&&oFam.apply(this,arguments);};
 const oActs=openContactActions;openContactActions=function(id){const r=oActs.apply(this,arguments);
  if(inSeason())for(const b of contactActions.querySelectorAll('button')){if(!['outing','visit','invite'].includes(b.dataset.action))continue;
   b.setAttribute('aria-disabled','true');b.title=far();b.setAttribute('aria-label',`${b.textContent}：${b.title}`);b.querySelector('small')?.remove();b.append(Object.assign(document.createElement('small'),{textContent:'太远了'}));}
  return r;};
})();
