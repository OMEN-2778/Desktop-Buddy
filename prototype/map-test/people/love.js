window.loveBook=(()=>{
 const states={none:'朋友',off:'只做朋友',crush:'我喜欢对方',secret:'对方喜欢我',both:'暧昧',dating:'恋人',ex:'前任'};
 const options={auto:'随性格',bold:'主动',slow:'慢热',quiet:'含蓄'};
 const allowed=c=>!!c&&!c.family&&!c.child&&!c.forgotten&&!/^(bay_|autumn_|dad$|mom$)/.test(c.id)&&['friend','new'].includes(c.kin||'friend');
 const status=c=>allowed(c)&&Object.hasOwn(states,c.love?.stage)?c.love.stage:'none';
 const partner=()=>socialState.contacts.find(c=>status(c)==='dating');
 const pair=c=>look.gender===c.look.gender?(look.gender==='m'?'mm':'ff'):'mf';
 const style=c=>c.love?.style&&c.love.style!=='auto'?c.love.style:personalityOf(c).social>30?'bold':personalityOf(c).social<-30?'slow':'quiet';
 const label=c=>({dating:'♡ 恋人',both:'暧昧',crush:'心动',ex:'前任'})[status(c)];
 function set(c,stage,mode='auto'){
   if(!allowed(c)){delete c.love;return;}
   if(stage==='dating'&&partner()&&partner()!==c)return;
   if(c.love?.stage!==stage)c.love={stage,since:sim.t,trust:stage==='dating'?60:20,seen:{},history:c.love?.history||[],spark:0};
   c.love.style=mode;contactsSig='';
 }
 function restore(c,s){
   const r=s.love;
   if(!allowed(c)||!r||!Object.hasOwn(states,r.stage))return;
   set(c,r.stage,Object.hasOwn(options,r.style)?r.style:'auto');
   if(!c.love)return;
   for(const k of ['since','trust','spark','last','lastCall','start','lastTalk','dateDay'])if(Number.isFinite(r[k]))c.love[k]=r[k];
   for(const k of ['place','returned'])if(Object.hasOwn(loveTrips,r[k]))c.love[k]=r[k];
   for(const k of ['asked','fight','declined'])c.love[k]=!!r[k];
   c.love.history=Array.isArray(r.history)?r.history.slice(-256).filter(t=>typeof t==='string'&&t.length<240):[];
   if(r.seen&&typeof r.seen==='object')for(const [key,v] of Object.entries(r.seen))if(Array.isArray(v)&&/^[a-z_0-9]+$/.test(key)&&!key.startsWith('_'))c.love.seen[key]=v.filter(Number.isInteger).slice(-20);
 }
 function edit(p,field){
   if(!['friend','new'].includes(p.role))return;
   const box=field('心意与相处');
   for(const [key,title,list] of [['stage','感情关系',states],['style','表达方式',options]]){
     const el=document.createElement('select');el.ariaLabel=title;
     for(const [v,t] of Object.entries(list))el.add(new Option(t,v,false,p[key]===v));
     el.onchange=()=>{p[key]=el.value;p.changed=true;};box.append(el);
   }
 }
 function travel(c){
   const r=c.love;
   if(!r||status(c)!=='dating')return;
   if(loveTrips[sim.place]){
     if(r.place!==sim.place){r.place=sim.place;r.start=sim.t;delete r.returned;}
   }else if(r.place&&sim.place==='home'){
     r.returned=r.place;delete r.place;
     addSocialMemory(c,'回家了','离开了'+Math.floor((sim.t-r.start)/60)+'小时。终于不用隔着电话说晚安了。');
   }
 }
 const everyday=Object.values(loveDays).flatMap(rows=>rows.split('\n'));
 // Use the actual dialogue as the identity across channels. Old numeric pools remain readable.
 function fresh(r,priority,extra=[]){
   const used=r.history||=[];
   const seen=new Set(used);
   const available=priority.filter(t=>!seen.has(t));
   const other=extra.filter(t=>!seen.has(t));
   const eligible=new Set([...priority,...extra]);
   const text=available.length?pick(available):other.length?pick(other):used.find(t=>eligible.has(t));
   r.history=[...used.filter(t=>t!==text),text].slice(-256);
   return text;
 }
 const back={spring_test:'你回来啦！鞋呢？|门外，泥还没洗|那我先抱人。',summer_test:'回来了？让我听听|听什么？|终于没有风声了。',autumn_test:'第一件事想干嘛？|给你看照片|先看你，照片等会儿。'};
 function topic(c,kind){
   const r=c.love,s=status(c);
   if(s==='both')return fresh(r,[...loveFlirt,'今天也没什么事|那怎么想起找我？|昨天也没事，你不是也找我了吗','你跟谁都聊到这么晚吗？|那倒没有|哦，那我再晚一点睡'],everyday.slice(0,100));
   if(s!=='dating')return;
   travel(c);
   if(r.fight)return fresh(r,[...loveRepair,'刚才的话我想了想|嗯|等咱俩都消消气，再好好说吧。']);
   if(loveTrips[sim.place]){
     const d=sim.t-r.start+1e-7,n=d<360?0:d<2880?1:d<10080?2:3;
     return fresh(r,loveTrips[sim.place][n],[...(n?loveAway:[]),...everyday]);
   }
   if(r.returned){const text=back[r.returned];delete r.returned;return text;}
   const k=pair(c),rows=lovePairs[k].slice(2);
   const channel={
    text:['发错了|一个爱心也能发错？|嗯，少发了两个','你打了半天字怎么就一个嗯|刚才打的是想你|那现在呢|还是想你'],
    call:['别挂，听得见吗？|嗯，你在干什么？|没干什么，就想听你应一声','我刚刚笑出声了|我还没讲到好笑的地方|我知道，听你自己憋笑更好玩'],
    video:['镜头往下一点|这样？|再往下。刚才一直在跟你家天花板聊天','你怎么不说话|在截图|等一下！刚才那张删掉！'],
    visit:['借我靠一下|肩膀麻了怎么办？|我换一边','刚才在看我啊？|嗯|那我转过来，让你看清楚点']
   };
   return fresh(r,[...rows,...channel[kind],{slow:'那个……|嗯？|刚刚有点想你。其实也不止刚刚。',bold:'想我没？|你先说|想啊，所以来找你了。',quiet:'吃饭没？|吃了。还有事吗？|有。想你。'}[style(c)]],everyday);
 }
 const lines=t=>t.split('|').map((s,i)=>i%2?s:'>'+s);
 const chat=chatItem;
 chatItem=function(kind){
   const item=chat.apply(this,arguments);
   if(!['text','call','video'].includes(kind)||!item?.talk)return item;
   const c=socialState.contacts.find(x=>x.id===item.contactId);
   if(!c)return item;
   const t=topic(c,kind);if(!t)return item;
   const title=t.split('|')[0];
   Object.assign(item.talk,{lines:lines(t),end:item.talk.end.replace(item.talk.title,title),title,id:c.love.fight?null:'heart_talk',mood:c.love.fight?null:ML.heart_talk});
   c.lastTopic=title;return item;
 };
 ML.heart_talk={name:'听见熟悉的回应',emo:'happy',pts:1,min:80};
 ML.heart_date={name:'喜欢的人也喜欢我',emo:'happy',pts:4,min:240};
 const visit=peopleBook.visitExchange;
 peopleBook.visitExchange=function(c,host){
   const t=c&&topic(c,'visit');if(!t)return visit(c,host);
   return {title:t.split('|')[0],lines:t.split('|').map((x,i)=>i%2===Number(host)?'>'+x:x)};
 };
 function tick(){
   const c=partner();if(c)travel(c);
 }
 function completed(c){
   if(c?.love?.declined||!allowed(c)||partner()||status(c)==='off'||status(c)==='ex'||c.affinity<55)return;
   if(!c.love)set(c,'none');
   const r=c.love;
   if(sim.t-(r.lastTalk??-Infinity)<720)return;
   r.lastTalk=sim.t;r.spark++;
   if(r.spark>=({bold:2,quiet:3,slow:5})[style(c)]&&['none','crush'].includes(r.stage)){
     r.stage=r.stage==='crush'?'both':'secret';contactsSig='';
   }
 }
 function offer(c){
   return !partner()&&['secret','both'].includes(status(c))&&!c.love.declined&&c.affinity>=55;
 }
 const incidents=[
 '约好的电影|{人}先看完了你们约好一起看的电影。|介意，直说|「对不起，我记成另一部了。」|让对方陪着再看一遍|全程都有人帮忙挡住吓人的画面。',
 '没等到电话|说好九点通话，{人}等到十点。|解释一下|聊开了，下次晚了会先说一声。|说对方太计较|电话那头安静了好久。',
 '空着的周末|{人}想留一天自己待着。|各玩各的|晚上交换了今天拍的照片。|不停追问理由|「我只是累了，怎么还要写申请啊？」',
 '旧车票|{人}在口袋里翻出第一次见面那天的车票。|夹进书里|有人在背面偷偷画了两颗心。|拍下来留念|照片里还拍到了两根紧挨着的小指。'
 ];
 const chance=peopleBook.chance,resolve=peopleBook.resolve;
 peopleBook.chance=function(service,state){
   if(service||sim.place!=='home'||remoteSocial||socialState.guest||cnyPresent()||hour()<8||hour()>=22)return chance(service,state);
   const c=partner()||socialState.contacts.find(offer);
   if(!c||contactWithHero(c.id)||Math.random()>.6)return chance(service,state);
   const confess=offer(c),r=c.love;
   const rows=confess?['有句话想说|{人}：「我喜欢你。想问问你，愿不愿意跟我在一起？」|我也喜欢你|电话那边传来一声很轻的「耶」。|还是做朋友吧|「好，谢谢你告诉我。」']:r.fight?['那天的事|{人}想和你重新聊聊上次的争执。|听听对方的感受|总算把没说完的话说完了。|再给我点时间|约好改天再聊。']:incidents;
   const available=rows.map((_,i)=>i).filter(i=>!state.seen.includes('heart_'+c.id+'_'+rows[i].split('|')[0]));
   const i=available.length?pick(available):Math.floor(sim.t/1440)%rows.length;
   const [title,text,a,x,b,y]=rows[i].split('|');
   const choice=(label,text,result)=>{const o={text,need:{social:2},friendship:1,heart:result};return {label,out:[o,o]};};
   return {n:'heart_'+c.id+'_'+title,kinId:c.id,title,text:text.replace('{人}',()=>contactName(c)),a:choice(a,x,confess?'yes':r.fight?'peace':'good'),b:choice(b,y,confess?'no':r.fight?'wait':i===1||i===2?'fight':'good')};
 };
 peopleBook.resolve=function(card){
   const c=socialState.contacts.find(x=>x.id===card.cd.kinId),a=card.o.heart;
   if(!a||!c)return resolve(card);
   if(a==='yes'&&offer(c))start(c);
   if(a==='no')set(c,'off',c.love.style);
   if(status(c)==='dating'){
     if(a==='peace'||a==='fight')c.love.fight=a==='fight';
     c.love.trust=clamp(c.love.trust+(a==='fight'?-15:a==='wait'?0:5));
   }
   resolve(card);
 };
 function start(c){
   set(c,'dating',c.love.style);addMood('heart_date',{words:false});
   addSocialMemory(c,'在一起了','今天开始，可以大大方方地牵手了。');
 }
 function open(id){
   const c=socialState.contacts.find(x=>x.id===id);
   if(!allowed(c)||storyLocked()||card||wiping||asleep()||remoteSocial||phoneCall.phase!=='idle'||document.querySelector('dialog[open]')){showHint('稍后再聊吧。');return;}
   if(!c.love)set(c,'none');
   const box=document.createElement('dialog');box.className='kin hearts';
   box.innerHTML='<header><b>我们的故事</b><button>关闭</button></header><section><canvas width="40" height="40"></canvas> ♥ <canvas width="40" height="40"></canvas></section><h3></h3><p></p><nav></nav><article></article>';
   document.body.append(box);
   const $=s=>box.querySelector(s);
   drawContactAvatar($('canvas'),{look});drawContactAvatar($('canvas:last-child'),c);
   box.onkeydown=e=>e.stopPropagation();
   box.onclose=()=>box.remove();$('button').onclick=()=>box.close();
   function button(label,fn){
     const b=document.createElement('button');b.textContent=label;
     b.onclick=()=>{gameAudio.sound('ui-message',.25);fn();};$('nav').append(b);
   }
   function render(note){
     const r=c.love,s=status(c),near=!loveTrips[sim.place]&&contactWithHero(id);
     $('h3').textContent=nameOf()+' × '+contactName(c)+' · '+(label(c)||contactRelation(c));
     $('p').textContent=note||(s==='dating'?(r.fight?'上次的话还没说完。':'在一起的第 '+(1+Math.floor(Math.max(0,sim.t-r.since)/1440))+' 天'):'有些话，想单独说给你听。');
     $('nav').replaceChildren();$('article').replaceChildren();
     for(const m of (c.memories||[]).slice(-8).reverse()){
       const p=document.createElement('p');p.textContent=m.title+' · '+m.text;$('article').append(p);
     }
     function remember(title,text){
       if(!reduceMotionUI&&near&&status(c)==='dating'){
         box.querySelectorAll('canvas').forEach((el,i)=>el.animate([{transform:'none'},{transform:'translateX('+(i?-15:15)+'px) translateY(-3px)',offset:.4},{transform:'none'}],{duration:680,easing:'ease-out'}));
       }
       addSocialMemory(c,title,text);log(contactName(c)+' · '+title+'　'+text);render(text);}
     if(!near)button('发消息',()=>{box.close();playerCall=true;try{startContactTalk(id,'text');}finally{playerCall=false;}});
     if(s==='off'){if(!note)$('p').textContent='做朋友也很好。';return;}
     if(s!=='dating'){
       if(partner())return;
       if(!['crush','both'].includes(s))button(s==='ex'?'还放不下':'有点心动',()=>{
         set(c,s==='secret'?'both':'crush',r.style);remember('心动','有点想知道，对方是不是也喜欢我。');
       });
       else button('表白',async()=>{
         if(!await kinAsk('说出口？','我喜欢你。要不要试着在一起？','告诉对方'))return;
         if(c.affinity>=(s==='both'?45:style(c)==='slow'?85:70)&&!r.declined){start(c);render('「嗯。我刚还在想，要怎么跟你说呢。」');}
         else {set(c,'off',r.style);remember('说出口了','「我还是想和你做朋友。」');}
       });
       return;
     }
     if(!loveTrips[sim.place]&&!near)button(friendOutingState?.id===id?'取消约定':'约会',()=>{box.close();openFriendOuting(id);});
     if(r.fight)button('聊聊那天的事',()=>{r.fight=false;r.trust=clamp(r.trust+5);remember('和好了','「我当时其实很难过。谢谢你愿意听我说完。」');});
     else if(near){
       const [name,text]=lovePairs[pair(c)];
       const day=Math.floor(sim.t/1440);
       const plans={
         park:['长椅上只剩一个空位','一起坐草地','回去时，两个人轮流帮对方拍掉背后的草屑。','再逛一圈','刚好遇上了傍晚出来遛弯的小狗。'],
         beach:['靠岸的船鸣了声笛','对着海喊名字','喊到第二遍，有个同名的路人回了头。','把声音录下来','录音里，汽笛声后面跟着一句很小声的「喜欢你」。'],
         mall:['照相亭只剩最后一张相纸','好好拍一张','两个人都紧张得像在拍证件照。','做鬼脸','照片出来一看，只有我做了鬼脸！'],
         home:['电视遥控器找不到了','掀开沙发垫','找到了。还找到一枚硬币，和一颗没人敢吃的糖。','靠着聊会儿','从午饭聊到小时候，谁也没想起来要开电视。'],
         bar:['店里换了首老歌','一起哼','副歌前两个人都忘了词，默契地喝了一口饮料。','问问歌名','原来我们都把这首歌收藏过。'],
         disco:['下一首是慢歌','伸出手','第一步就踩到了对方的鞋。还好，第二步扯平了。','坐一会儿','两双鞋在桌子底下打起了拍子。']
       };
       const choices=plans[sim.place]?[plans[sim.place],...loveDates[sim.place]]:[];
       const key='date_'+sim.place;
       const plan=choices[(r.seen[key]?.[0]||0)%choices.length];
       if(plan&&r.dateDay!==day)button('约会小事',()=>{
         $('p').textContent=plan[0];$('nav').replaceChildren();
         for(const i of [1,3])button(plan[i],()=>{r.seen[key]=[(r.seen[key]?.[0]||0)+1];r.dateDay=day;r.trust=clamp(r.trust+4);remember(plan[0],plan[i+1]);});
       });
       for(const [title,reply] of [['牵手','手心碰了两下，终于牵住了。'],['抱一会儿','「好。等一下，我先把手里的东西放下。」'],[name,text.replaceAll('|',' / ')]]){
         button(title,()=>{
           if(sim.t-(r.last??-Infinity)<30)return render('先这样待一会儿吧。');
           if(r.trust<45&&title!=='牵手')return render('「今天就牵牵手，好不好？」');
           r.last=sim.t;r.trust=clamp(r.trust+2);remember(title,reply);
         });
       }
     }
     button('分手',async()=>{
       if(!await kinAsk('结束这段关系？','相处过的日子仍会留在经历里。','确认分手',true))return;
       set(c,'ex',r.style);remember('分开了','各自回到了自己的生活里。');
     });
   }
   render();box.showModal();gameAudio.sound('ui-open',.4);
 }
 return {allowed,status,restore,set,edit,label,open,tick,completed,partner,offer};
})();
