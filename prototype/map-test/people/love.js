window.loveBook=(()=>{
 const states={none:'朋友',off:'只做朋友',crush:'我喜欢对方',secret:'对方喜欢我',both:'暧昧',dating:'恋人',ex:'前任'};
 const options={auto:'随性格',bold:'主动',slow:'慢热',quiet:'含蓄'};
 const allowed=c=>!window.household?.unavailable&&!!c&&!c.family&&!c.child&&!c.forgotten&&!window.household?.resident?.(c.id)&&!/^(bay_|autumn_|dad$|mom$)/.test(c.id)&&['friend','new'].includes(c.kin||'friend');
 const status=c=>allowed(c)&&Object.hasOwn(states,c.love?.stage)?c.love.stage:'none';
 const partner=()=>socialState.contacts.find(c=>status(c)==='dating');
 // A wedding is committed by the household confirmation, after bed selection.
 // The ordinary dating menu remains available even when nobody can move in.
 function canPropose(c){
   return status(c)==='dating'&&!c.love.fight&&window.household?.canMarryIn?.(c.id);
 }
 function marriageButton(button){
   button.dataset.action='marry-in';
   if(!window.household.full)return;
   button.disabled=true;
   button.setAttribute('aria-disabled','true');
   button.title=buddyI18n.text('household.full');
   button.append(Object.assign(document.createElement('small'),{className:'contact-unavailable',textContent:button.title}));
 }
 const pair=c=>look.gender===c.look.gender?(look.gender==='m'?'mm':'ff'):'mf';
 const style=c=>c.love?.style&&c.love.style!=='auto'?c.love.style:personalityOf(c).social>30?'bold':personalityOf(c).social<-30?'slow':'quiet';
 const label=c=>({dating:'♡ 恋人',both:'暧昧',crush:'心动',ex:'前任'})[status(c)];
 function set(c,stage,mode='auto'){
   if(!allowed(c)){delete c.love;return;}
   if(stage==='dating'&&partner()&&partner()!==c)return;
   if(c.love?.stage!==stage)c.love={stage,since:sim.t,trust:stage==='dating'?60:20,points:({dating:80,both:40,crush:20,secret:15,ex:10})[stage]||0,questions:c.love?.questions||0,seen:{},history:c.love?.history||[],spark:0,asked:false,fight:false,declined:false};
   c.love.style=mode;contactsSig='';
 }
 function restore(c,s){
   const r=s.love;
   if(!allowed(c)||!r||!Object.hasOwn(states,r.stage))return;
   set(c,r.stage,Object.hasOwn(options,r.style)?r.style:'auto');
   if(!c.love)return;
   for(const k of ['points','questions','earned','earnedDay','retryAt'])if(Number.isFinite(r[k]))c.love[k]=Math.max(0,Math.floor(r[k]));
   c.love.points=clamp(c.love.points);
   for(const k of ['since','trust','spark','last','lastCall','start','lastTalk','dateDay'])if(Number.isFinite(r[k]))c.love[k]=r[k];
   for(const k of ['place','returned'])if(Object.hasOwn(loveTrips,r[k]))c.love[k]=r[k];
   for(const k of ['asked','fight','declined'])c.love[k]=!!r[k];
   c.love.history=Array.isArray(r.history)?r.history.slice(-2304).filter(t=>typeof t==='string'&&t.length<240):[];
   if(r.seen&&typeof r.seen==='object')for(const [key,v] of Object.entries(r.seen))if(Array.isArray(v)&&/^[a-z_0-9]+$/.test(key)&&!key.startsWith('_'))c.love.seen[key]=v.filter(Number.isInteger).slice(key==='moments'?-100:-20);
 }
 function edit(p,field){
   if(!['friend','new'].includes(p.role))return;
   const box=field(fateText('romance'));
   for(const [key,list] of [['stage',states],['style',options]]){
     const el=document.createElement('select');el.ariaLabel=fateText(key);
     for(const v of Object.keys(list))el.add(new Option(fateText(key+'.'+v),v,false,p[key]===v));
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
   // Rotate situations before drawing another branch of the same exchange.
   const recent=used.slice(-48);
   const openings=new Set(recent.map(t=>t.split('|')[0]));
   const endings=new Set(recent.map(t=>t.slice(t.indexOf('|'))));
   const situations=new Set(recent.map(t=>loveThreads.scenes.get(t)).filter(n=>n!=null));
   const candidates=available.concat(other);
   const varied=candidates.filter(t=>!situations.has(loveThreads.scenes.get(t))&&!openings.has(t.split('|')[0]));
   const different=candidates.filter(t=>!openings.has(t.split('|')[0])&&!endings.has(t.slice(t.indexOf('|'))));
   const choices=varied.length?varied:different.length?different:candidates;
   const preferred=choices.filter(t=>priority.includes(t));
   const text=choices.length?pick(preferred.length?preferred:choices):used.find(t=>eligible.has(t));
   r.history=[...used.filter(t=>t!==text),text].slice(-2304);
   return text;
 }
 const back={spring_test:'你回来啦！鞋呢？|门外，泥还没洗|那我先抱人。',summer_test:'回来了？让我听听|听什么？|终于没有风声了。',autumn_test:'第一件事想干嘛？|给你看照片|先看你，照片等会儿。'};
 function topic(c,kind){
   const r=c.love,s=status(c);
   if(s==='both')return fresh(r,[...loveFlirt,...moreLove.flirt,'今天也没什么事|那怎么想起找我？|昨天也没事，你不是也找我了吗','你跟谁都聊到这么晚吗？|那倒没有|哦，那我再晚一点睡'],[...everyday.slice(0,100),...moreLove.daily]);
   if(s!=='dating')return;
   travel(c);
   if(r.fight)return fresh(r,[...loveRepair,...moreLove.repair,'刚才的话我想了想|嗯|等咱俩都消消气，再好好说吧。']);
   if(loveTrips[sim.place]){
     const d=sim.t-r.start+1e-7,n=d<360?0:d<2880?1:d<10080?2:3;
     return fresh(r,loveTrips[sim.place][n].concat(moreLove.trip[sim.place][n]),[...(n?[...loveAway,...moreLove.away]:[]),...everyday,...moreLove.daily]);
   }
   if(r.returned){const text=fresh(r,[back[r.returned],...moreLove.back[r.returned]]);delete r.returned;return text;}
   const k=pair(c),rows=lovePairs[k].slice(2).concat(moreLove.pairs[k]);
   const channel={
    text:['发错了|一个爱心也能发错？|嗯，少发了两个','你打了半天字怎么就一个嗯|刚才打的是想你|那现在呢|还是想你'],
    call:['别挂，听得见吗？|嗯，你在干什么？|没干什么，就想听你应一声','我刚刚笑出声了|我还没讲到好笑的地方|我知道，听你自己憋笑更好玩'],
    video:['镜头往下一点|这样？|再往下。刚才一直在跟你家天花板聊天','你怎么不说话|在截图|等一下！刚才那张删掉！'],
    visit:['借我靠一下|肩膀麻了怎么办？|我换一边','刚才在看我啊？|嗯|那我转过来，让你看清楚点']
   };
   return fresh(r,[...rows,...channel[kind],...moreLove.media[kind],{slow:'那个……|嗯？|刚刚有点想你。其实也不止刚刚。',bold:'想我没？|你先说|想啊，所以来找你了。',quiet:'吃饭没？|吃了。还有事吗？|有。想你。'}[style(c)]],[...everyday,...moreLove.daily]);
 }
 const lines=(t,firstOther=true)=>t.split('|').flatMap((s,i)=>
   s.split('¦').map(v=>(i%2===0)===firstOther?'>'+v:v));
 const chat=chatItem;
 chatItem=function(kind){
   const item=chat.apply(this,arguments);
   if(!['text','call','video'].includes(kind)||!item?.talk)return item;
   const c=socialState.contacts.find(x=>x.id===item.contactId);
   if(!c||writing)return item;
   const t=topic(c,kind);if(!t)return item;
   const title=t.split(/[|¦]/)[0];
   Object.assign(item.talk,{lines:lines(t),end:item.talk.end.replace(item.talk.title,title),title,id:c.love.fight?null:'heart_talk',mood:c.love.fight?null:ML.heart_talk});
   c.lastTopic=title;return item;
 };
 ML.heart_talk={name:'听见熟悉的回应',emo:'happy',pts:1,min:80};
 ML.heart_date={name:'喜欢的人也喜欢我',emo:'happy',pts:4,min:240};
 const visit=peopleBook.visitExchange;
 peopleBook.visitExchange=function(c,host){
   const t=c&&topic(c,'visit');if(!t)return visit(c,host);
   return {title:t.split(/[|¦]/)[0],lines:lines(t,!host)};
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
   return score(c)>=70&&sim.t>=(c.love.retryAt||0)&&!partner()&&['secret','both'].includes(status(c))&&!c.love.declined&&c.affinity>=55;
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
   const rows=confess?['有句话想说|{人}：「我喜欢你。想问问你，愿不愿意跟我在一起？」|我也喜欢你|电话那边传来一声很轻的「耶」。|还是做朋友吧|「好，谢谢你告诉我。」']:r.fight?['那天的事|{人}想和你重新聊聊上次的争执。|听听对方的感受|总算把没说完的话说完了。|再给我点时间|约好改天再聊。']:[...incidents,...moreLove.incidents,...loveMoments.cards()];
   const available=rows.map((_,i)=>i).filter(i=>!state.seen.includes('heart_'+c.id+'_'+rows[i].split('|')[0]));
   const i=available.length?pick(available):Math.floor(sim.t/1440)%rows.length;
   const [title,text,a,x,b,y]=rows[i].split('|');
   const choice=(label,text,result)=>{const o={text,need:{social:2},friendship:result==='fight'?-1:result==='good'?1:0,heart:result};return {label,out:[o,o]};};
   return {n:'heart_'+c.id+'_'+title,kinId:c.id,title,text:text.replace('{人}',()=>contactName(c)),a:choice(a,x,confess?'yes':r.fight?'peace':'good'),b:choice(b,y,confess?'no':r.fight?'wait':i===1||i===2?'fight':'wait')};
 };
 peopleBook.resolve=function(card){
   const c=socialState.contacts.find(x=>x.id===card.cd.kinId),a=card.o.heart;
   if(!a||!c)return resolve(card);
   if(a==='yes'&&offer(c))start(c);
   if(a==='no')set(c,'off',c.love.style);
   if(status(c)==='dating'){
     if(a==='peace'||a==='fight')c.love.fight=a==='fight';
     c.love.points=clamp(score(c)+(a==='fight'?-5:a==='peace'?3:a==='good'?1:0));
     c.love.trust=clamp(c.love.trust+(a==='fight'?-15:a==='wait'?0:5));
   }
   contactsSig='';addMood('reply_'+(a==='fight'?'hurt':a==='wait'||a==='no'?'quiet':'close'),{words:false,diary:false});
   resolve(card);
 };
 function start(c){
   set(c,'dating',c.love.style);addMood('heart_date',{words:false});
   addSocialMemory(c,'在一起了','今天开始，可以大大方方地牵手了。');
 }
 function dialogueFor(c,m){
   if(m.dialogue?.length)return m.dialogue;
   // Before speaker flags were saved, heart actions joined the turns with full-width spaces.
   if(!m.text.includes('　'))return;
   if(Object.values(courtTalk.actions).some(([title])=>title===m.title)){
     for(const row of c.love.history||[]){
       const turns=lines(row,false).map(t=>[t.startsWith('>'),t.replace(/^>/,'')]);
       const text=turns.map(t=>t[1]).join('　');
       if(m.text===text||m.text.startsWith(text+' · '))return turns;
     }
     return;
   }
   return loveMoments.savedTurns(m);
 }
 function renderHistory(list,c){
   list.replaceChildren();
   const records=(c.memories||[]).slice(-40);
   for(const memory of records){
     const turns=dialogueFor(c,memory);
     if(!turns){
       const note=document.createElement('small');
       note.textContent=memory.title+' · '+memory.text;
       list.append(note);
       continue;
     }
     for(const [other,text] of turns){
       const bubble=document.createElement('div');
       bubble.className=other?'theirs':'mine';
       bubble.setAttribute('aria-label',(other?contactName(c):nameOf())+'：'+text);
       bubble.textContent=text;
       list.append(bubble);
     }
   }
   if(!records.length)list.append(Object.assign(document.createElement('small'),{textContent:'还没聊过天'}));
   requestAnimationFrame(()=>{list.scrollTop=list.scrollHeight;});
 }
 function open(id){
   const c=socialState.contacts.find(x=>x.id===id);
   if(!allowed(c)||storyLocked()||card||wiping||asleep()||(remoteSocial&&!automaticRemote())||phoneCall.phase!=='idle'||document.querySelector('dialog[open]')){showHint('稍后再聊吧。');return;}
   if(!c.love)set(c,'none');
   const box=document.createElement('dialog');box.className='kin hearts romance-log';
   box.innerHTML='<header><b>浪漫总览</b><button>关闭</button></header><section><canvas width="40" height="40"></canvas><i class="pixel-heart" aria-hidden="true"></i><canvas width="40" height="40"></canvas></section><h3></h3><div class="heart-stats"></div><p></p><nav></nav><article aria-label="聊天记录" tabindex="0"></article>';
   document.body.append(box);
   const $=s=>box.querySelector(s);
   $('header b').textContent=uiLabel('浪漫总览');
   $('header button').textContent=uiLabel('关闭');
   $('article').ariaLabel=uiLabel('聊天记录');
   drawContactAvatar($('canvas'),{look});drawContactAvatar($('canvas:last-child'),c);
   box.onkeydown=e=>e.stopPropagation();
   box.oncancel=e=>{e.preventDefault();kinDismiss(box);};$('button').onclick=()=>kinDismiss(box);
   function button(label,fn){
     const b=document.createElement('button');b.textContent=uiLabel(label);
     b.onclick=()=>{gameAudio.sound('ui-message',.25);fn();};$('nav').append(b);
     return b;
   }
   function render(note){
     const r=c.love,s=status(c),near=!loveTrips[sim.place]&&contactWithHero(id);
     $('h3').textContent=nameOf()+' × '+contactName(c)+' · '+uiLabel(label(c)||contactRelation(c));
     const stats=$('.heart-stats');stats.replaceChildren();
     bars(stats,null,c);
     $('p').textContent=note||uiLabel(s==='dating'?(r.fight?'上次的话还没说完。':hudText('together',{n:1+Math.floor(Math.max(0,sim.t-r.since)/1440)})):partner()?'已经有恋人了。':sim.t<r.retryAt?'给彼此一点时间，过一天再聊。':score(c)<70?'再多了解彼此一点，等时机到了再说吧。':'想把心里话告诉对方吗？');
     $('nav').replaceChildren();
     renderHistory($('article'),c);
     function remember(title,text){
       if(!reduceMotionUI&&near&&status(c)==='dating'){
         box.querySelectorAll('canvas').forEach((el,i)=>el.animate([{transform:'none'},{transform:'translateX('+(i?-15:15)+'px) translateY(-3px)',offset:.4},{transform:'none'}],{duration:680,easing:'ease-out'}));
       }
       addSocialMemory(c,title,text);log(contactName(c)+' · '+title+'　'+text);render(text);}

     if(s==='off'){if(!note)$('p').textContent=uiLabel('做朋友也很好。');return;}
     if(s!=='dating'){
       if(partner())return;
       if(canConfess(c))button('表白',()=>confess(c,render));
       return;
     }
     if(!loveTrips[sim.place]&&!near)button(friendOutingState?.id===id?'取消约定':'约会',async()=>{await kinDismiss(box);openFriendOuting(id);});
     if(r.fight)button('聊聊那天的事',()=>{r.fight=false;r.points=clamp(r.points+3);contactsSig='';r.trust=clamp(r.trust+5);remember('和好了','「我当时其实很难过。谢谢你愿意听我说完。」');});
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
       const choices=plans[sim.place]?[plans[sim.place],...loveDates[sim.place],...moreLove.dates[sim.place]]:[];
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
     if(canPropose(c))marriageButton(button(fateText('marryIn'),async()=>{
       await kinDismiss(box);
       window.household.propose(id);
     }));
     button('更多',()=>{
       $('nav').replaceChildren();
       button('返回',()=>render());
       button('分手',async()=>{
       if(!await kinAsk('结束这段关系？','相处过的日子仍会留在经历里。','确认分手',true))return;
       set(c,'ex',r.style);remember('分开了','各自回到了自己的生活里。');
       });
       $('nav').firstElementChild.focus();
     });
   }
   const list=$('article');
   let followLatest=true,layoutWidth,layoutHeight;
   list.onscroll=()=>{
     // Zooming can dispatch scroll before ResizeObserver with the old scroll position.
     if(list.clientWidth===layoutWidth&&list.clientHeight===layoutHeight){
       followLatest=list.scrollHeight-list.scrollTop-list.clientHeight<3;
     }
   };
   const resize=new ResizeObserver(()=>{
     layoutWidth=list.clientWidth;
     layoutHeight=list.clientHeight;
     if(followLatest)list.scrollTop=list.scrollHeight;
   });
   box.onclose=()=>resize.disconnect();
   render();
   box.showModal();
   list.scrollTop=list.scrollHeight;
   resize.observe(list);
   gameAudio.sound('ui-open',.4);
 }
 let writing=false;
 const score=c=>c?.love?.points||0;
 const degree=n=>n<10?'萌芽':n<40?'渐近':n<70?'亲近':'深厚';
 function bars(host,old,c){
   const wrap=document.createElement('span');wrap.className='heart-stats-row';
   const meters=[['友谊',Math.round(c.affinity)]];
   if(allowed(c))meters.push(['感情',score(c)]);
   for(const [name,n] of meters){
     const row=document.createElement('span');row.textContent=uiLabel(name);
     const track=document.createElement('i');track.append(document.createElement('b'));
     track.firstChild.style.width=n+'%';row.append(track);row.ariaLabel=uiLabel(name)+' · '+uiLabel(degree(n));wrap.append(row);
   }
   if(old){old.remove();host.classList.add('love-contact');host.ariaLabel+=meters.map(([name,n])=>'，'+name+degree(n)).join('');}
   host.append(wrap);
 }
 const canConfess=c=>allowed(c)&&sim.t>=(c.love?.retryAt||0)&&!partner()&&status(c)!=='off'&&score(c)>=70;
 function menu(c,page){
   if(!allowed(c))return [];
   const s=status(c),mate=partner(),base=[['overview','浪漫总览']];
   if(s==='off'||mate&&mate!==c||c.love?.fight)return base;
   const list=Object.entries(courtTalk.actions).filter(([key,[title,min]])=>score(c)>=min&&(s!=='dating'||key!=='single')).map(([k,[title]])=>['heart-'+k,title]);
   if(canConfess(c))base.push(['heart-confess','表白']);
   if(page==='moreLove')return [...list.slice(4),['love','上一页']];
   return [...list.slice(0,4),...(list.length>4?[['moreLove','更多心意']]:[]),...base];
 }
 function odds(c){
   const f=score(c)/100,bias={bold:.05,slow:-.05,quiet:0}[style(c)];
   const limit=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
   return {cool:limit(.62-.64*f-bias,.03,.7),awkward:limit(.38-.34*f-bias,.03,.48),
     accept:limit(.38+(f-.7)*1.45+(c.affinity-40)*.004+bias,.1,.97)};
 }
 async function confess(c,render=showHint){
   if(!canConfess(c)||!await kinAsk('说出口？','我喜欢你。要不要试着在一起？','告诉对方')||!canConfess(c))return;
   if(Math.random()<odds(c).accept&&!c.love.declined){start(c);render('「嗯。我刚还在想，要怎么跟你说呢。」');}
   else {c.love.retryAt=sim.t+1440;render(pick(['「我想再多了解你一点，先慢慢来，好吗？」','「我还没想好。能给我一点时间吗？」','「我很喜欢跟你待在一起。至于交往……让我想想。」']));addSocialMemory(c,'表白','对方还想再相处一阵子。');}
 }
 function act(id,key){
   const c=socialState.contacts.find(x=>x.id===id);
   if(!allowed(c)||!['love','moreLove'].some(p=>menu(c,p).some(([a])=>a==='heart-'+key)))return;
   const near=contactWithHero(id)&&!loveTrips[sim.place];
   if(card||(remoteSocial&&!automaticRemote())||storyLocked()||wiping||asleep()||sim.mode==='down'||phoneCall.phase!=='idle'||(!near&&contactTalkUnavailable(true)))return showHint('等忙完再聊吧。');
   if(near||key==='confess')yieldAmbientSpeech();
   if(key==='confess')return confess(c);
   if(!c.love)set(c,'none');
   const r=c.love,[title,min,gain,rows]=courtTalk.actions[key],type=style(c);
   let pool=rows,change=gain;
   const {cool,awkward}=odds(c),roll=Math.random();
   if(key==='single')pool=r.questions?courtTalk.again:roll<cool?courtTalk.coolSingle:score(c)>=40&&roll>.55?courtTalk.warmSingle:courtTalk.single[type];
   if(key==='type')pool=roll<cool?courtTalk.coolType:score(c)>=40&&roll>.6?courtTalk.warmType:courtTalk.types[type];
   if(gain&&roll<awkward){
     change=Math.random()<.5?-2:0;
     pool=key==='flirt'?courtTalk.miss:rows.map((row,i)=>row.split('|')[0]+'|'+['啊……我一下不知道说什么。','嗯。我们先聊点别的吧。','我今天没太多心情聊这个。','哦……我刚刚走神了。','这话我有点接不住。','等一下，咱俩是不是聊得有点快了？'][i%6]);
   }
   const canAsk=key==='missYou'&&change>0&&!near&&!r.fight&&loveMoments.eligible(c)&&loveMoments.canVisit(c);
   const script=lines(fresh(r,pool),false).map(t=>canAsk?t:t.replace('我在看车次啊 等一下','我在翻咱俩的合照啊 等一下'));
   function done(){
     if(c.love!==r)return;
     if(key==='single')r.questions++;
     const day=Math.floor(sim.t/1440);
     if(r.earnedDay!==day){r.earnedDay=day;r.earned=0;}
     const before=r.points;
     r.points=clamp(before+Math.min(change,Math.max(0,20-r.earned)));
     const delta=r.points-before;r.earned+=Math.max(0,delta);
     if(!['dating','off'].includes(r.stage)){
       if(r.points>=40)r.stage='both';
       else if(r.points>=20)r.stage='crush';
       else if(['both','crush'].includes(r.stage))r.stage='none';
     }
     c.lastContact=sim.t;contactsSig='';
     const note=delta>0?'好像又亲近了一点。':delta<0?'这句好像没接住。':gain?change>0?'今天已经很亲近了':'有点尴尬…':'';
     if(note)showHint(note);
     addSocialMemory(c,title,script.map(v=>v.replace(/^>/,'')).join('　')+(note?' · '+note:''),script.map(v=>[v.startsWith('>'),v.replace(/^>/,'')]));
   }
   const askOver=canAsk&&(script.some(t=>t.includes('看车次'))||Math.random()<.35);
   if(near){
     const box=document.createElement('dialog');box.className='kin hearts';
     box.innerHTML='<header><b></b></header><article></article><button class="mint">聊完了</button>';
     box.querySelector('b').textContent=title;
     script.forEach(t=>{const p=document.createElement('p');p.textContent=(t.startsWith('>')?contactName(c):nameOf())+'：'+t.replace(/^>/,'');box.querySelector('article').append(p);});
     box.onkeydown=e=>e.stopPropagation();box.oncancel=e=>{e.preventDefault();kinDismiss(box);};box.querySelector('button').onclick=()=>kinDismiss(box);box.onclose=done;document.body.append(box);box.showModal();return;
   }
   writing=true;playerCall=true;
   try{
     if(!startContactTalk(id,'text')||!remoteSocial)return;
     Object.assign(remoteSocial.item.talk,{title,lines:script,end:'和'+contactName(c)+'聊了聊。',id:null,mood:null});
     remoteSocial.romance=()=>{
       done();
       if(askOver&&c.love===r)queueMicrotask(()=>{
         if(sim.place==='home'&&canReceiveCall())loveMoments.show(c,'visit', 'missYou');
       });
     };
   }finally{writing=false;playerCall=false;}
 }

 function incoming(eligible){
   if(cardHolds()||contactPrivacyBreak()||Math.random()>.52)return false;
   const people=eligible.filter(loveMoments.eligible);
   if(!people.length)return false;
   const c=pick(people);
   if(Math.random()<.42)return requestIncomingCall(c.id,'heartCall');
   if(!loveMoments.show(c,'text'))return false;
   c.lastIncoming=sim.t;return true;
 }
 function dateMoment(c,st){
   if(!['dating','both'].includes(status(c))||c.love.fight||st.phase!=='active'||sim.place!==st.dest||
      !st.count||st.seen.includes('date-choice')||phoneCall.phase!=='idle'||mallVisitInside())return false;
   if(!loveMoments.show(c,'date',sim.place))return false;
   st.seen.push('date-choice');st.nextTalk=realClock+20;return true;
 }
 return {incoming,dateMoment,respond:loveMoments.show,bars,menu,act,score,odds,allowed,status,restore,set,edit,label,open,tick,completed,partner,offer,canPropose,marriageButton};
})();
