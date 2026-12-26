// 雪松镇 · seasonal preview only. Coordinates/routes are transient. All rewards use
// the game's existing travel inventory and ledger. The guide and board share goals.
function makeCedar(drawHero){
 const canvas=document.createElement('canvas');canvas.width=342;canvas.height=196;
 const s={x:555,y:157,inside:false,camX:384,camY:10,time:0,loaded:false,facing:1,walk:false,iy:0};
 const art={},active=()=>sim.place==='winter_test',today=()=>Math.floor(sim.t/1440);
 Promise.all(Object.entries(CEDAR_ART).map(async([k,url])=>art[k]=await loadImg(url)))
  .then(()=>s.loaded=true).catch(err=>{console.error('雪松镇素材加载失败',err);showHint('雪松镇加载失败，请刷新后重试');});
 const X=()=>springFarm.X,F=()=>X().F;
 function book(){
  const b=lifeFlags.cedar??={quests:{},best:{},events:{},count:{},day:-1};
  if(b.day!==today())Object.assign(b,{day:today(),picked:{},sold:{},bought:{}});
  return b;
 }
 const seasons=['春','夏','秋','冬'];
 // A year is 56 game days. The two market days share the setting but have separate gifts.
 const days=[
  [0,4,'融冰钓会','fish','fish',1,'白桦鱼漂'],[0,11,'驯鹿散步日','sled','sled',1,'鹿角胸针'],
  [1,3,'鼠尾草花节','meadow','meadow',1,'花冠'],[1,10,'午夜太阳节','field','field',1,'太阳石'],
  [2,5,'松果丰收会','work','craft',1,'木刻小狐'],[2,12,'第一盏灯','camp','camp',1,'提灯'],
  [3,5,'北坡公开赛','ski','ski',7,'金雪板'],[3,8,'平安夜市集','fair','gift',1,'平安夜铃铛'],
  [3,9,'圣诞节市集','fair','gift',2,'圣诞水晶球'],[3,13,'冰上灯会','ice','ice',6,'冰晶星章']
 ];
 function date(){
  const {i,day}=seasonOf(sim.t),event=days.find(a=>a[0]===i&&a[1]===day),fest=i===3&&(day===8||day===9);
  return {i,day,event,fest,title:event?.[2]||('雪松镇 · '+seasons[i]+day),mode:fest?'noel':i===1?'bloom':'snow'};
 }
 const people=['松子','尤里','艾拉','托米','诺拉','英格','林姨','波波','莱夫','乔','西娅','凯',
   '菲恩','伊达','苏','山姆','茵茵','帕特','晴','罗伊','琪琪'].map((name,i)=>{
  const hair=['#8b503a','#d69657','#513f50','#926445','#dfb978','#463a40','#824145'][i%7];
  const top=['#b64647','#257873','#557ab0','#cb8a39','#965982','#4f654e'][i%6];
  const style=['buns','neat','braid','curly','bob','wave_long','updo','messy','part37','buzz','pony','long_side'][i%12];
  const look=doll.normalize({...doll.PRESETS[[1,3,7,8,9].includes(i%12)?'m':'f'],style,hair,top,bottom:i%2?'#464169':'#704151',acc:i%4===0?['bow']:[]});
  return {name,look,ramps:doll.rampsOf(look),cache:new Map()};
 });
 const goods=[
  ['松果',1,'雪松林'],['雪松枝',1,'雪松林'],['琥珀树脂',3,'雪松林'],['越橘',1,'苔原花圃'],['云莓',2,'苔原花圃'],
  ['鼠尾草',2,'夏季花圃'],['羽扇豆',2,'夏季花圃'],['北极罂粟',3,'夏季花圃'],['石南花',2,'苔原花圃'],
  ['石英',2,'采石坡'],['蓝晶石',4,'采石坡'],['月光石',5,'采石坡'],['银鳟',3,'湖边小屋'],['红点鲑',4,'湖边小屋'],
  ['白鲑',2,'湖边小屋'],['蓝背鲈',3,'湖边小屋'],['白桦皮',1,'雪原'],['鹿毛',1,'小鹿驿站'],
  ['风景邮票',2,'飞雪邮局'],['星空底片',3,'极光台 · 夜间'],['雪板徽章',3,'旗门赛'],['冰花',3,'冰上追星'],
  ['松枝花环',5,'木匠工坊'],['小木鹿',6,'木匠工坊'],['雪松香膏',7,'木匠工坊'],['蓝晶吊坠',8,'木匠工坊'],
  ['手绘明信片',6,'木匠工坊'],['越橘果酱',5,'木匠工坊'],['姜饼人',4,'圣诞市集'],['彩带',2,'圣诞市集'],
  ['驯鹿礼盒',9,'木匠工坊'],['北境相册',9,'木匠工坊'],...days.map(e=>[e[6],7,e[2]])
 ];
 // Inventory IDs persist across saves. Append new goods or events at the end of
 // their table and migrate this list explicitly if the catalogue changes.
 const itemIDs=new Map(goods.map(([name],i)=>[name,'cedar_'+i]));
 const key=name=>itemIDs.get(name);
 const qty=name=>F().inv[key(name)]||0;
 function gain(name,n=1){X().addItem(key(name),n);}
 function take(name,n=1){const inv=F().inv,k=key(name);inv[k]-=n;if(!inv[k])delete inv[k];}
 const coin=(n,note)=>X().record('coin','雪松镇 · '+note,n,'winter_test');
 const recipes=[
  ['松枝花环','雪松枝','松果'],['小木鹿','松果','鹿毛'],['雪松香膏','琥珀树脂','雪松枝'],
  ['蓝晶吊坠','蓝晶石','石英'],['手绘明信片','风景邮票','白桦皮'],['越橘果酱','越橘','云莓'],
  ['驯鹿礼盒','彩带','姜饼人'],['北境相册','星空底片','风景邮票']
 ];
 // id, title, destination, objective, threshold, lines, reward. No prerequisites.
 const quests=[
  ['pine','松鼠的冬粮','wood','松果',2,'那只松鼠又把松果埋我鞋里了','给它换个地方藏？','这回给它单独做了个小抽屉！',4],
  ['deer','谁在啃围巾','sled','sled',1,'快去看看小鹿！我围巾还在它嘴里呢','你倒是松手呀','松了。现在是条短围巾了',3],
  ['ella','早餐差一勺','work','越橘果酱',1,'吐司烤好了，果酱罐怎么空了','我去花圃摘点，工坊能熬吧','留了一片给你，边上有点焦哈',7],
  ['tom','掌心大的鹿','work','小木鹿',1,'我闺女想养头鹿，能不能帮忙做个小的','真的她能同意吗','她给起名了，说叫凑合',6],
  ['noa','寄给以后的我','work','手绘明信片',1,'邮局有邮票，雪原有桦树皮，能拼张明信片吗','写给谁呀','明年的我。看我还在不在这上班',6],
  ['ing','不太圆的月亮','rock','石英',2,'窗台上两块石头让猫给拨下去了','我去给你挑俩圆的','嗯，这次粘死了',5],
  ['lin','今晚不吃罐头','fish','fish',2,'天天吃鱼罐头，湖就在我家门口','等我钓两条试试','行啊！你等等，我起锅',5],
  ['bo','冰面上签个名','ice','ice',5,'我滑出来的是个八，你呢','我能捡五颗星就不错了','你看，刚刚这圈像不像土豆',5],
  ['leif','第六面旗','ski','ski',6,'我第一次滑就过了五道。敢不敢比比','那我就过六道','再来一局！刚才不算',6],
  ['jo','火堆旁的空位','camp','camp',1,'你知道篝火旁为啥空了个座吗','等谁呢','等你呀。烤棉花糖刚好剩一串',3],
  ['sia','花篮空了','meadow','石南花',1,'我插的花被鹿吃光了，你看它还盯着篮子','我帮你找点石南花','这次我挂门上。它总不能踮脚吧',4],
  ['kai','等灯都关了','view','星空底片',1,'听说你带相机了？我想给奶奶看看北边的夜空','晚上六点以后我去极光台','她刚才把照片放大了八回，说找到了咱家',6]
 ];
 const byId=Object.fromEntries(quests.map(q=>[q[0],q]));
 const have=q=>itemIDs.has(q[3])?qty(q[3]):book().count[q[3]]||0;
 const stateOf=id=>book().quests[id];
 const ready=q=>have(q)>=q[4];
 const mark=id=>!byId[id]||stateOf(id)?.done?null:!stateOf(id)?'!':ready(byId[id])?'?':null;
 let hover=null;
 const room=[
  ['bath','泡澡',30,140,43,34],['toilet','如厕',69,140,24,35],['stove','做饭',109,141,34,31],['table','用餐',150,141,42,27],
  ['door','外出',187,148,32,53],['phone','打给前台',207,116,16,20],['sofa','读书',234,140,42,50],['bed','睡觉',291,143,54,30]
 ].map(([id,name,x,y,w,h])=>({id,name,x,y,w,h}));
 const harvested=id=>!!book().picked[id];
 const land=cedarLandscape({canvas,s,art,drawHero,date,harvested,mark,visit,people,hovered:()=>hover});
 const {sites}=land;
 const sfx=id=>gameAudio.sound('cedar-'+id,id==='step'?.14:.46,{vary:true});
 const restoreNeed=(key,n)=>sim.needs[key]=clamp(sim.needs[key]+n);
 function count(key,n=1){
  const b=book(),d=date(),e=d.event;
  b.count[key]=(b.count[key]||0)+n;
  if(e&&key===e[4]&&n>=e[5]&&b.events[e[2]]!==today()){
   b.events[e[2]]=today();gain(e[6]);sfx('gift');
   log(e[2]+'，收到了'+e[6]+'！');return e[6];
  }
 }
 function panel(title,desc){
  input();const sheet=FarmUI.sheet(title,'cedar-sheet');
  const body=socialContent(sheet);
  if(desc)line(body,desc);
  return body;
 }
 function line(body,text){const p=document.createElement('p');p.textContent=text;body.append(p);return p;}
 function grid(body){const node=document.createElement('div');node.className='cedar-grid';body.append(node);return node;}
 function button(body,label,fn,off=false,icon){
  const b=document.createElement('button');b.textContent=label;b.type='button';b.className='fu-btn';b.disabled=off;
  if(icon)b.prepend(FarmUI.icon(key(icon)||icon));
  b.onclick=()=>{if(!active()||!b.isConnected||socialSheet.inert)return;input();fn();};body.append(b);return b;
 }
 function navigate(id){questBoard.close();closeSocialSheet();visit(id);}
 function guide(){
  const d=date(),body=panel('雪松镇 · '+seasons[d.i]+'季第 '+d.day+' 天',d.event?d.event[2]+'进行中，点节日条参加活动。':'点地点自动寻路，点小人可以回家。野外采集点每天刷新。');
  const map=document.createElement('canvas');map.width=300;map.height=72;map.className='cedar-map';body.append(map);
  const g=map.getContext('2d');land.overview(g,d.mode);
  const mx=x=>Math.round(x*300/land.wide),my=y=>Math.round(y*72/land.high);
  for(const o of [...land.objects].sort((a,b)=>a.y-b.y)){
   const im=art[d.mode+o.pic];
   if(im)g.drawImage(im,mx(o.x)-Math.floor(im.width/7),my(o.y)-Math.floor(im.height/3),Math.round(im.width/3.5),Math.round(im.height/3));
  }
  const me=s.inside?sites.inn:s;
  g.fillStyle='#773b4a';g.fillRect(mx(me.x)-3,my(me.y)-3,7,7);g.fillStyle='#ff6251';g.fillRect(mx(me.x)-2,my(me.y)-2,5,5);
  const box=grid(body);
  for(const k of ['inn','market','work','ski','ice','fish','fair','tower','post','bakery','guide','tree','wood','meadow','rock','sled','field','view','camp','cafe']){
   const b=button(box,sites[k].name,()=>navigate(k));
   const icon=art[d.mode+sites[k].pic];
   if(icon){const img=document.createElement('img');img.src=icon.src;img.alt='';b.prepend(img);}
   else b.prepend(FarmUI.icon(key(({ice:'冰花',ski:'雪板徽章',meadow:'石南花',rock:'蓝晶石',sled:'小木鹿',camp:'提灯',view:'星空底片',field:'北境相册'})[k])||'farm'));
  }
 }
 const tasks={fish:'钓鱼',ski:'通过旗门',ice:'收集星星',camp:'围炉',sled:'喂小鹿',field:'观察雪原',gift:'包对礼物',craft:'完成手作',meadow:'采花'};
 function goal(q){
  if(ready(q))return '交给'+sites[q[0]].name;
  return (tasks[q[3]]||q[3])+' '+have(q)+' / '+q[4]+' · '+sites[q[2]].name;
 }
 function storage(){FarmUI.computer('gift',X().pcState());}
 const speech=createStorySpeech({view,speakerFor:name=>people.find(p=>p.name===name),onClose:()=>speech.hide()});
 function smallTalk(id){
  const d=date(),o=sites[id];
  const chat=[
   ['雪地上这排小脚印是松鼠的，你猜旁边那排大的是谁的','我跟了半天，最后绕回我家了'],
   ['它就爱啃红色的，蓝围巾倒是没事','我才蹲下系个鞋带，帽子就没了'],
   ['今晚有空房，最里面那间安静','住店送早餐。你要是起得来就有'],
   ['锯末蹭一身，回家狗都嫌弃我','我小时候刻的第一只鹿，大家都管它叫狗'],
   ['帮我看看，邮戳是不是盖反了','这封写着寄给镇上最高的人，我得挨家量去吗'],
   ['猫今天没打碎东西。今天还没过完','石英得对着光看，里面有条小彩虹'],
   ['水面上那些小泡泡，看见没？鱼在那儿','你先别动！刚才有条大的'],
   ['我摔了个屁股墩，旁边有人以为我在谢幕','你先走，我再绕一圈。真就一圈'],
   ['膝盖放松，别跟雪板较劲','滑下来的时候好快，上去怎么这么久啊'],
   ['要焦一点的还是软一点的？','刚才风一吹，我这边净吃烟了'],
   ['我留了几朵压在书里，翻到哪页都有花','刚才有只蜜蜂追着我跑，原来头发上别着花'],
   ['拍照先关闪光灯。上次拍出来全是我的手','你说星星会不会也看我们啊']
  ];
  const list=chat[quests.findIndex(q=>q[0]===id)];
  if(d.fest)list.push('快去市集，树底下还有你的礼物呢');
  else if(d.i===1)list.push('花圃那边开得正好，要去看看吗');
  const history=book().chats??={};
  const n=history[o.id]||0;history[o.id]=n+1;
  return list[n%list.length];
 }
 function talk(id){
  const q=byId[id],st=stateOf(id),o=sites[id];
  const choices=[];
  function option(label,action){
   choices.push({label,on:()=>{
    speech.hide();if(!active()||stateOf(id)!==st)return;
    input();action();
   }});
  }
  function reply(who,text){
   restoreNeed('social',16);
   speech.show(who,text,{last:true,advance:()=>speech.hide(),asNpc:who===o.name});
  }
  if(!st)option(q[6],()=>{
   book().quests[id]={done:false,log:[{day:today(),title:'接下委托',lines:[[o.name,q[5]],[nameOf(),q[6]]]}]};
   reply(nameOf(),q[6]);log('接下了'+o.name+'的委托「'+q[1]+'」。');
  });
  else if(!st.done&&ready(q))option(tasks[q[3]]?'告诉对方好消息':'交付 '+q[3]+' × '+q[4],()=>{
   if(st.done||!ready(q))return;
   if(!tasks[q[3]])take(q[3],q[4]);
   st.done=true;st.log.push({day:today(),title:'完成委托',lines:[[o.name,q[7]]]});
   reply(o.name,q[7]);coin(q[8],q[1]);sfx('coin');log('完成了「'+q[1]+'」，收到 '+q[8]+' 丢丢币。');
  });
  else if(!st.done)option('带我去'+sites[q[2]].name,()=>navigate(q[2]));
  option('聊一会儿',()=>reply(o.name,smallTalk(id)));
  option('先走啦',()=>{});
  speech.show(o.name,st?.done?q[7]:q[5],{asNpc:true,choices});
 }
 // A single till for both the tablet and the stall. Recheck stock and the
 // daily allowance at the time of sale, including after a day rolls over.
 function sale(k,n=0){
  const item=goods[Number(k.slice(6))];if(!item||key(item[0])!==k)return;
  const [name,p]=item,b=book(),sold=b.sold[name]||0;
  const price=p+(name===goods[today()%18][0]?2:0)+(date().fest?1:0);
  const limit=Math.min(qty(name),5-sold);
  if(!n)return {price,limit};
  n=Math.min(n,limit);
  if(n<=0)return;
  take(name,n);b.sold[name]=sold+n;coin(price*n,'卖出'+name+' × '+n);sfx('coin');
 }
 function market(){
  const hot=goods[today()%18][0];
  const body=panel('松果集市 · '+F().coins+' 丢丢币','今天高价收'+hot+'。每种限收 5 件，和丢丢平板共用额度。');
  button(body,'打开仓库',storage,false,'basket');
  const box=grid(body);
  for(const [name] of goods){
   const n=qty(name);if(!n)continue;
   const {price,limit}=sale(key(name));
   button(box,name+' × '+n+'\n'+(!limit?'今日已满':'卖 '+price+' 币'),()=>{
    sale(key(name),1);market();
   },!limit,name);
  }
  if(!box.childElementCount)line(body,'还没带货来，去林子里捡点松果吧。');
 }
 function workshop(){
  const body=panel('木匠工坊','两份材料做一件成品。缺材料可以去产地找。');
  const items=grid(body);items.classList.add('cedar-recipes');
  for(const [name,a,b] of recipes){
   const enough=qty(a)&&qty(b);
   button(items,name+'\n'+a+' × '+qty(a)+' ＋ '+b+' × '+qty(b),()=>{
    if(!qty(a)||!qty(b))return;
    take(a);take(b);gain(name);sfx('craft');const reward=count('craft');
    log('做了'+name+'。');workshop();showHint('做成了'+name+(reward?'，还拿到'+reward:''));
   },!enough,name);
  }
  const sources=grid(body);
  for(const [name] of goods.slice(0,19)){
   if(!recipes.some(r=>r.includes(name))||qty(name))continue;
   const k={松果:'wood',雪松枝:'wood',琥珀树脂:'wood',鹿毛:'sled',蓝晶石:'rock',石英:'rock',白桦皮:'field',风景邮票:'post',越橘:'meadow',云莓:'meadow'}[name];
   if(k)button(sources,'找'+name,()=>navigate(k),false,name);
  }
 }
 function calendar(){
  const d=date(),body=panel('旧钟楼 · 节日历','每季 14 天。活动当天达标就送当年的纪念品，每天限领一次。冬季第 8、9 天是圣诞市集。');
  for(const e of days){
   const now=e===d.event,won=book().events[e[2]]===today();
   button(body,(now?'今天  ':'')+seasons[e[0]]+e[1]+'　'+e[2]+' · '+(won?'已领取':tasks[e[4]]+' × '+e[5]+' ／ '+e[6]),()=>navigate(e[3]),!now,e[6]);
  }
 }

 function activity(kind){
  const d=date();
  if(kind==='gift'&&!d.fest)return calendar();
  if(kind==='ice'&&d.i===1)return showHint('湖水化开啦，到湖边小屋钓鱼吧');
  cedarRound(kind,{best:book().best[kind]||0,panel,button,art,mode:d.mode,sfx,finish:(k,n)=>{
   const b=book(),record=n>(b.best[k]||0),loot=[];
   if(record)b.best[k]=n;
   const medal=count(k,n);
   if(k==='fish')for(let i=0;i<n;i++)loot.push(pick(['银鳟','白鲑','红点鲑','蓝背鲈']));
   else if(k==='gift'&&n)loot.push('姜饼人','彩带');
   else if(n>=3)loot.push(k==='ski'?'雪板徽章':'冰花');
   for(const item of loot)gain(item);
   if(medal)loot.push(medal);
   const title={ski:'通过旗门',fish:'钓到鱼',ice:'收集星星',gift:'包好礼物'}[k]+' × '+n;
   restoreNeed('fun',n?18:6);
   const body=panel(record?'新纪录！':'本轮结束',title+(loot.length?'　得到 '+loot.join('、'):''));
   const box=grid(body);button(box,'再来一局',()=>activity(k),false,{ski:'雪板徽章',ice:'冰花',gift:'驯鹿礼盒',fish:'银鳟'}[k]);button(box,'回到小镇',closeSocialSheet,false,'farm');
   log('在雪松镇'+title+'。');
  }});
 }
 function collect(id,loot,desc){
  if(harvested(id))return showHint('今天来过了，明天再来吧');
  book().picked[id]=true;
  loot.forEach(a=>gain(a));const extra=count(id);if(extra)loot.push(extra);
  sfx('catch');restoreNeed('fun',5);showSay(desc);const note='得到 '+loot.join('、');showHint(note);log(desc+' '+note+'。');
 }
 const menus={
  post:[['风景邮票',2,key('风景邮票')],['桦皮信纸',2,key('白桦皮'),'白桦皮']],
  cafe:[['热可可',2,'milk',18],['云莓苏打',2,'orange',16]],
  bakery:[['肉桂卷',3,'basket',30],['黑麦三明治',4,'hay',45]]
 };
 function shop(id){
  const items=menus[id].map(([name,cost,icon,v],index)=>({
   id,index,name,cost,icon,off:(book().bought[name]||0)>=3?'已售罄':'',
   info:id==='post'?'存入仓库':'饱腹 +'+v,line:'今天还剩 '+(3-(book().bought[name]||0))+' 份'
  }));
  if(id==='post')items.push({id,index:-1,name:'给自己寄张明信片',cost:0,icon:key('手绘明信片'),
   off:book().mail!=null?'已寄出':'',line:qty('手绘明信片')?'明天就到':'去工坊做一张'});
  FarmUI.shop('cedar_buy',sites[id].name+' · 挑点什么',F().coins,[{group:'小镇商店',items}],pickFrom('buddy'));
 }
 function buy({id,index}){
  if(index===-1){
   if(book().mail!=null)return;
   if(!qty('手绘明信片'))return navigate('work');
   take('手绘明信片');book().mail=today()+1;log('给明天的自己寄了一张明信片。');return;
  }
  const [name,n,,v]=menus[id][index],sold=book().bought[name]||0;
  if(F().coins<n||sold>=3)return;
  book().bought[name]=sold+1;coin(-n,name);
  if(id==='post')gain(v||name);else{restoreNeed('hunger',v);restoreNeed('fun',6);}
  sfx('coin');showSay(id==='post'?'邮戳盖得真好看':'嗯……再来一口');
 }
 function treeGift(){
  closeSocialSheet();
  collect('tree',date().fest?['姜饼人','彩带']:['松果'],'这份归我啦');
 }
 function interact(id){
  const {i,fest,event}=date();
  if(byId[id])return talk(id);
  if(id.startsWith('wild'))return collect(id,[pick(i===1?['鼠尾草','羽扇豆','北极罂粟','石南花','云莓']:['松果','越橘','白桦皮','琥珀树脂','石南花'])],'咦，差点踩到了！');
  switch(id){
   case 'inn':return enter();
   case 'work':return workshop();
   case 'market':return market();
   case 'guide':return guide();
   case 'tower':return calendar();
   case 'cafe':case 'bakery':case 'post':return shop(id);
   case 'fish':case 'ski':case 'ice':return activity(id);
   case 'fair':case 'tree':{
    const body=panel(fest?'圣诞市集':event?.[2]||'雪松广场',fest?'记住礼物的顺序，赢姜饼和彩带。今天摆摊每件多收 1 币。':'钟楼上贴着本年的活动安排。');
    const box=grid(body);
    if(fest)button(box,'帮忙包礼物',()=>activity('gift'),false,'驯鹿礼盒');
    else if(event)button(box,'参加今天的活动',()=>navigate(event[3]),false,event[6]);
    button(box,fest?'拆树下的礼物':'捡一颗松果',treeGift,harvested('tree'),fest?'姜饼人':'松果');
    button(box,'节日历',calendar,false,'北境相册');button(box,'逛集市',()=>navigate('market'),false,'basket');return;
   }
   case 'wood':return collect(id,['松果','松果','雪松枝','琥珀树脂'],'捡了一兜，走路直响');
   case 'meadow':return collect(id,['石南花','云莓','越橘',...(i===1?['鼠尾草','羽扇豆','北极罂粟']:[])],i===1?'紫色的那一片全是鼠尾草！':'雪底下还有越橘诶');
   case 'rock':return collect(id,['石英','石英','蓝晶石',...(Math.random()<.33?['月光石']:[])],'这块透着光呢');
   case 'field':return collect(id,['白桦皮','白桦皮'],'脚印一直通到林子里了');
   case 'sled':if(!harvested(id))restoreNeed('social',8);return collect(id,['鹿毛'],'慢点吃！手套可不能吃');
   case 'view':if(hour()>=6&&hour()<18)return showHint('晚上 6 点到早上 6 点可以拍星空');return collect(id,['星空底片'],'拍到了！这张得洗出来');
   case 'camp':{
    const body=panel('篝火营地','坐一会儿，等棉花糖烤到两面金黄。');
    button(body,'烤棉花糖',()=>{
     closeSocialSheet();restoreNeed('energy',10);restoreNeed('social',12);
     collect(id,['云莓'],'刚好还有个空位');
    },harvested(id));return;
   }
  }
 }
 // Cache the walk mask, then breadth-first search eight directions. Snap blocked
 // targets to the nearest reachable cell. No diagonal shortcuts across a wall.
 const cols=214,rows=41,step=6,base=120;
 const gx=k=>k%cols*step,gy=k=>base+Math.floor(k/cols)*step;
 const walkable=new Uint8Array(cols*rows);
 for(let k=0;k<walkable.length;k++){
  const x=gx(k),y=gy(k);
  walkable[k]=x>=12&&x<=1272&&y<=354&&!land.lake(x,y)&&!land.fence(x,y)&&
   !land.objects.some(o=>o.r&&Math.abs(x-o.x)<o.r+4&&y>=o.y-(o.pic.startsWith('house')?35:11)&&y<=o.y+3);
 }
 function path(x,y){
  let best=Infinity,start=0;
  for(let k=0;k<walkable.length;k++)if(walkable[k]){
   const d=(gx(k)-s.x)**2+(gy(k)-s.y)**2;
   if(d<best){best=d;start=k;}
  }
  const prev=new Int16Array(walkable.length).fill(-1),queue=[start];
  prev[start]=start;let end=start;best=Infinity;
  for(let i=0;i<queue.length;i++){
   const k=queue[i],d=(gx(k)-x)**2+(gy(k)-y)**2;
   if(d<best){best=d;end=k;if(best<=9)break;}
   for(const j of [1,-1,cols,-cols,cols+1,cols-1,-cols+1,-cols-1]){
    if(!walkable[k+j]||prev[k+j]!==-1)continue;
    if(Math.abs(j)!==1&&Math.abs(j)!==cols){
     const v=j>0?cols:-cols;if(!walkable[k+v]||!walkable[k+j-v])continue;
    }
    prev[k+j]=k;queue.push(k+j);
   }
  }
  const points=[];
  for(let k=end;;k=prev[k]){
   points.push({x:gx(k),y:gy(k)});if(k===start)break;
  }
  return points.reverse();
 }
 let route=[],onArrival=null,idle=0,footfall=0;
 function input(){idle=0;}
 function stop(){
  route=[];s.walk=false;s.target=null;onArrival=null;s.pose=null;s.iy=0;s.hideHero=false;input();
 }
 function move(x,y,after){
  stop();seasonHouse.explore();sim.queue=[];sim.chosen=null;
  route=s.inside?[{x:Math.max(15,Math.min(327,x)),y:145}]:path(x,y);
  onArrival=after;s.target=route.at(-1);
 }
 function camera(){
  s.camX=s.inside?0:Math.max(0,Math.min(land.wide-342,Math.round(s.x-171)));
  s.camY=s.inside?0:Math.max(0,Math.min(land.high-196,Math.round(s.y-147)));
 }
 function swap(inside,after){
  stop();hover=null;seasonHouse.explore();
  sceneEdge(()=>{
   if(!active())return;
   Object.assign(s,{inside,x:inside?187:477,y:inside?145:148});camera();
   if(after)after();
  });
 }
 function enter(after){swap(true,after);}
 function visit(id,after){
  if(!active()||wiping||sim.mode==='down')return;
  if(s.inside)return move(187,145,()=>swap(false,()=>visit(id,after)));
  const o=sites[id];if(!o)return;
  const x=id==='ice'?884:o.x+(byId[id]?(s.x<o.x?-17:17):0),y=id==='ice'?239:o.y+(byId[id]?0:13);
  move(x,y,()=>{s.facing=o.x<s.x?-1:1;(after||(()=>interact(id)))();});
 }
 const acts={bath:'bath',toilet:'toilet',stove:'cook',table:'eat',bed:'sleep',sofa:'read'};
 const needs={hunger:'stove',energy:'bed',bladder:'toilet',hygiene:'bath',fun:'sofa',social:'phone'};
 function use(id,source,item){
  const auto=source==='auto';
  if(id==='table'&&!homeMeal())id='stove';
  if(!s.inside)return visit('inn',()=>enter(()=>use(id,source,item)));
  const o=room.find(r=>r.id===id);if(!o)return;
  if(id==='stove'&&!auto&&!item)return seasonHouse.furnitureMenu(id,[91,110,36,30]);
  move(id==='table'?161:id==='stove'?121:o.x,145,()=>{
   if(id==='door')return swap(false);
   if(id==='phone'){
    showSay(pick(['早饭想吃什么？我帮你留一份','房里冷吗？我给你找条毯子','上回有人把房卡夹书里了，找了一晚上']), '艾拉：',people[2]);
    restoreNeed('social',30);return;
   }
   s.facing=['table','stove','toilet'].includes(id)?-1:1;
   s.iy=({bath:-18,toilet:-10,table:-9,sofa:-10,bed:-10})[id]||0;
   seasonHouse.start(acts[id],{auto,item});
  });
 }
 function care(k){
  if(!active()||s.target||seasonHouse.busy()||wiping||sim.mode==='down')return;
  if(needs[k])use(k==='hunger'&&homeMeal()?'table':needs[k],'auto');
 }
 function tick(dt,real=0){
  if(dt>0){
   s.time+=real;
   let left=dt*WALK*(s.inside?1:1.65);
   if(route.length){
    while(route.length&&left>0){
     const p=route[0],dx=p.x-s.x,dy=p.y-s.y,dist=Math.hypot(dx,dy);
     if(Math.abs(dx)>.1)s.facing=Math.sign(dx);
     if(dist<=left){s.x=p.x;s.y=p.y;route.shift();left-=dist;}
     else{s.x+=dx*left/dist;s.y+=dy*left/dist;left=0;}
    }
    s.walk=!!route.length;
    if(!s.inside&&s.time>=footfall){sfx('step');footfall=s.time+.38;}
    if(!s.walk){const fn=onArrival;stop();fn?.();}
   }else if(!seasonHouse.busy()&&!ringOf&&!questBoard.isOpen&&!remoteSocial){
    s.iy=0;idle+=real;
    const low=Object.entries(sim.needs).sort((a,b)=>a[1]-b[1])[0];
    if(low[1]<25)care(low[0]);
    else if(idle>=20&&(hour()>=22.5||hour()<5)&&sim.needs.energy<85)care('energy');
    else if(idle>=20){
     idle=0;
     if(s.inside)use('sofa','auto');
     else move(s.x+(Math.random()-.5)*150,s.y+(Math.random()-.5)*85);
    }
   }
   const b=book();
   if(b.mail!=null&&b.mail<=today()){
    delete b.mail;gain('风景邮票');log('昨天寄的明信片到了。背面写着「记得吃早饭」。');showSay('这字真眼熟啊');
   }
  }
  camera();land.render();
 }
 function hit(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y))return null;
  if(!s.inside&&land.lake(x,y))return sites.ice;
  const hitSprite=!s.inside&&land.hit(x,y);
  if(hitSprite)return hitSprite;
  const mode=date().mode;
  const list=s.inside?room:land.objects.filter(o=>o.pic!=='npc'&&!art[mode+o.pic]);
  return list.filter(o=>o.name&&o.pic!=='lake'&&!(o.pic==='wild'&&harvested(o.id))&&
   Math.abs(x-o.x)<=o.w/2+2&&y>=o.y-o.h-(mark(o.id)?20:0)&&y<=o.y+4)
   .sort((a,b)=>b.y-a.y)[0];
 }
 function pickPoint(x,y){
  const o=hit(x,y);hover=null;
  if(!o)return move(x,y);
  if(s.inside)return use(o.id);
  visit(o.id);
 }
 function restore(){
  stop();speech.hide();hover=null;footfall=0;camera();
 }
 function reset(){
  Object.assign(s,{x:555,y:157,inside:false,time:0,facing:1});restore();
  if(!book().arrived){book().arrived=true;log('到了雪松镇，点小人打开地图或平板，任务里能接委托。');}
 }
 function leave(){
  if(!active()||wiping||sim.mode==='down')return;
  stop();speech.hide();closeRing();closeSocialSheet();questBoard.close();throughDoor('home');
 }
 function install(){
  window.addEventListener('keydown',e=>{
   if(!active()||wiping||cardHolds()||ringOf||questBoard.isOpen||sim.mode==='down'||e.ctrlKey||e.metaKey||e.altKey||
      e.target.closest?.('input,textarea,select,button,[contenteditable]'))return;
   const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(!v||s.inside&&v[1])return;
   e.preventDefault();e.stopImmediatePropagation();
   if(!e.repeat||!s.target)move(s.x+v[0]*24,s.y+v[1]*24);
  },true);
  for(const [name,price,where] of goods){
   const icon=key(name);
   FARM_UI_ART.icons[icon]=CEDAR_ART[icon];
   X().ITEMS[icon]={name,price,icon,line:'雪松镇 · '+where};
  }
  questBoard.add(()=>!lifeFlags.cedar?[]:quests.filter(q=>active()||stateOf(q[0])).map(q=>{
   const id=q[0],e=stateOf(id);
   return {id:'cedar_'+id,title:q[1],group:e?'side':'cedar-offer',offer:!e,place:'雪松镇',kind:'scroll',done:!!e?.done,
    step:e?(e.done?'':goal(q)):'找'+sites[id].name+' · '+(tasks[q[3]]||q[3])+' × '+q[4]+' · '+q[8]+' 币',
    end:q[7],log:e?.log||[],go:()=>{if(!active())return '先搭飞机到雪松镇吧';navigate(!e||ready(q)?id:q[2]);}};
  }));
  const oldToday=festToday;
  festToday=function(){
   if(!active())return oldToday();
   const d=date();
   return d.event?{name:d.title,season:d.i,day:d.day,island:true,announce:()=>log('雪松镇 · 今天是'+d.title+'。')}:null;
  };
  for(const e of days){
   const [season,,name,place,task,n,prize]=e,market=place==='fair';
   const action=(label,fn)=>[label,'fn',()=>{if(active()&&date().event===e)fn();}];
   FB_MOTIFS[name]=market?['tree','star','snow']:season===1?['flower','star']:['snow','star'];
   FEST_BAR[name]=[...(market?['#99445c','#d56b59']:season===1?['#397969','#62aca4']:['#40588a','#769dc2']),
    tasks[task]+' × '+n+'，领'+prize,action(market?'去市集':tasks[task],()=>navigate(place)),
    ...(market?[action('拆礼物',()=>{questBoard.close();visit('tree',()=>{if(active()&&date().event===e)treeGift();});})]:[]),action('节日历',calendar)];
  }
  const oldRing=openRing,oldPick=ringPick,oldCommand=command,oldChoose=chooseOutside,oldStart=startAct,oldHome=homeFor,oldRed=redNeed;
  openRing=function(which){
   if(!active()||which!=='away')return oldRing.apply(this,arguments);
   input();const keep=RINGS.away;
   RINGS.away=[['name',null,'label'],['cedar:map','小镇地图'],['cedar:tasks','任务'],...(!F().unlocked?[['cedar:storage','丢丢平板电脑']]:[]),['cedar:inn','回旅店'],['phone','玩手机 ▸','more'],['cedar:home','回家']];
   try{return oldRing.apply(this,arguments);}finally{RINGS.away=keep;}
  };
  ringPick=function(id){
   if(active()&&id==='sf:pc'){closeRing();return storage();}
   if(!active()||!id.startsWith('cedar:'))return oldPick.apply(this,arguments);
   closeRing();({map:guide,tasks:()=>questBoard.open(),storage,inn:()=>s.inside?showHint('已经在旅店啦'):visit('inn'),home:leave})[id.slice(6)]();
  };
  const mapAct={cook:'stove',eat:'table',snack:'table',sleep:'bed',bath:'bath',wash:'bath',toilet:'toilet',read:'sofa',tv:'sofa'};
  command=function(id,item){
   if(active()){
    input();if(id==='cedar_buy')return buy(item);if(id==='go_home')return leave();
    if(mapAct[id])return use(mapAct[id],'menu',item);
   }
   return oldCommand.apply(this,arguments);
  };
  chooseOutside=function(){return active()?'season_explore':oldChoose.apply(this,arguments);};
  homeFor=function(k){if(active())return care(k);return oldHome.apply(this,arguments);};
  redNeed=function(){return active()?null:oldRed.apply(this,arguments);};
  startAct=function(id){
   if(!active())return oldStart.apply(this,arguments);
   if(id.startsWith('phone_')){
    if(['phone_game','phone_feed'].includes(id))stop();
    return oldStart.apply(this,arguments);
   }
   if(mapAct[id])return use(mapAct[id],'auto');
   if(!seasonHouse.busy())seasonHouse.explore();
  };
 }
 return {canvas,renderCanvas:land.output,state:s,reset,restore,tick,pick:pickPoint,sale,visit,use,leave,install,
  setResolution:land.setResolution,clearKeys(){},setWeather:land.setWeather,
  hover(x,y){
   hover=hit(x,y);canvas.title=hover?.name||'';
   return !!hover;
  }};
}
window.cedarTown.install();
