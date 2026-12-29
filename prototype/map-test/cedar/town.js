// 雪松镇 · seasonal preview only. Coordinates/routes are transient. All rewards use
// the game's existing travel inventory and ledger. The guide and board share goals.
function cedarSign(key,vars){return buddyI18n.text('signsTravel.'+key,vars);}
// Only translate the displayed name. Quests and NPC sprites use the original name.
function cedarSpot(o){
 if(!o?.name)return '';
 const id=o.id.startsWith('wildCoast')?'coast':o.id.startsWith('wild')?'wild':o.id;
 return cedarSign('spot.'+id);
}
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
  [0,4,'融冰钓会','fish','fish',1,'白桦鱼漂','冰刚裂开，林姨就把折椅搬出去了。','钓上 1 条鱼'],[0,11,'驯鹿散步日','sled','sled',1,'鹿角胸针','鹿从山上来了。把围巾系紧些。','喂一次驯鹿'],
  [1,3,'鼠尾草花节','meadow','meadow',1,'花冠','街角的花店今天歇业。老板娘自己也去摘花了。','去花圃采花'],[1,10,'午夜太阳节','field','field',1,'太阳石','太阳不肯下山，镇上人把晚饭带去了雪原。','去雪原看白夜'],
  [2,5,'松果丰收会','work','craft',1,'木刻小狐','托米把长凳搬出来了。今天谁都能试试手艺。','在工坊做一件东西'],[2,12,'第一盏灯','camp','camp',1,'提灯','傍晚四点，乔在营地点了今年第一盏灯。','烤一串棉花糖'],
  [3,5,'北坡公开赛','ski','ski',7,'金雪板','莱夫一早就上了山。他说今天可不能再摔了。','一趟滑过 7 道旗门'],[3,8,'平安夜市集','fair','gift',1,'平安夜铃铛','邮车就要开了，还有几个包裹没系上彩带。','一局包好 1 份礼物'],
  [3,9,'圣诞节市集','fair','gift',2,'圣诞水晶球','钟楼敲过了。树下还有一堆礼物，来搭把手吧。','一局包好 2 份礼物'],[3,13,'冰上灯会','ice','ice',6,'冰晶星章','湖边亮灯了。波波说，冰上的星星也算一盏。','一趟捡 6 颗星']
 ];
 const festivalTitle=e=>({'融冰钓会': '开河第一竿', '驯鹿散步日': '鹿群下山的早晨', '鼠尾草花节': '鼠尾草开了', '午夜太阳节': '白夜野餐', '松果丰收会': '木匠铺开门日', '第一盏灯': '点灯的傍晚', '北坡公开赛': '北坡杯', '冰上灯会': '月牙湖灯夜'})[e[2]]||e[2];
 function date(){
  const {i,day}=seasonOf(sim.t),event=days.find(a=>a[0]===i&&a[1]===day),fest=i===3&&(day===8||day===9);
  return {i,day,event,fest,title:event?festivalTitle(event):('雪松镇 · '+seasons[i]+day),mode:fest?'noel':i===1?'bloom':'snow'};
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
  ['松果',1,'雪松林'],['雪松枝',1,'雪松林'],['琥珀树脂',3,'雪松林'],['越橘',1,'山脚花圃'],['云莓',2,'山脚花圃'],
  ['鼠尾草',2,'山脚花圃 · 夏天'],['羽扇豆',2,'山脚花圃 · 夏天'],['北极罂粟',3,'山脚花圃 · 夏天'],['石南花',2,'山脚花圃'],
  ['石英',2,'采石坡'],['蓝晶石',4,'采石坡'],['月光石',5,'采石坡'],['银鳟',3,'湖边小屋或老栈桥'],['红点鲑',4,'湖边小屋或老栈桥'],
  ['白鲑',2,'湖边小屋或老栈桥'],['蓝背鲈',3,'湖边小屋或老栈桥'],['白桦皮',1,'雪原'],['鹿毛',1,'驯鹿围场'],
  ['风景邮票',2,'海湾邮局'],['星空底片',3,'极光台 · 夜间'],['雪板徽章',3,'极速滑雪'],['冰花',3,'滑冰摘星'],
  ['松枝花环',5,'木匠工坊'],['小木鹿',6,'木匠工坊'],['雪松香膏',7,'木匠工坊'],['蓝晶吊坠',8,'木匠工坊'],
  ['手绘明信片',6,'木匠工坊'],['越橘果酱',5,'木匠工坊'],['姜饼人',4,'圣诞市集'],['彩带',2,'圣诞市集'],
  ['驯鹿礼盒',9,'木匠工坊'],['北境相册',9,'木匠工坊'],...days.map(e=>[e[6],7,festivalTitle(e)])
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
  ['pine','松鼠房客','wood','松果',2,'昨晚有个房客没付钱。松鼠，住在我那只左脚的靴子里。','我拿两颗松果，给它换个地方？','它搬了。搬去了右脚那只。',4],
  ['deer','尤里的围巾','sled','sled',1,'瞧见那头鹿了吗？围巾是我的。我们已经僵持一刻钟了。','我去喂它。你趁机往回拽。','好极了。现在这条围巾刚够我女儿戴。',3],
  ['ella','早餐到十一点','work','越橘果酱',1,'今天是我头一回睡过头。等我下楼，越橘酱就剩瓶盖上那点了。','工坊有口小锅。我去熬一罐。','你坐靠窗那儿。我去拿黄油，面包还热着呢。',7],
  ['tom','一头小小的鹿','work','小木鹿',1,'我答应女儿，星期六牵头鹿回来。她妈问，鹿睡哪儿？','木头的行吗？我会做。','她说行。你瞧，她已经铺好床了。火柴盒。',6],
  ['noa','明年此时','work','手绘明信片',1,'每年我都收到同一个人的明信片。今年还缺一张，手绘的最好。','我来画。寄给谁呢？','给我自己。去年的我说，今年准搬去南方。哈。',6],
  ['ing','窗台上那两块','rock','石英',2,'猫把窗台上的石英推下去了。两块，隔了五分钟。','我去坡上挑两块来。','你把它们摆上吧。我想知道，它是不是故意的。',5],
  ['lin','林姨的鱼汤','fish','fish',2,'我把洋葱切了，奶油也倒了。你说，我是不是忘了买鱼？','还来得及。我去钓两条。','汤好了。盛一碗吧，鱼尾巴归我，我喜欢那一截。',5],
  ['bo','冰上的星星','ice','ice',5,'他们在冰面上撒了星星。去年我捡了四颗，第五颗滑进了芦苇里。','那我试试，凑齐五颗。','岸上我妈都站起来了。她还以为是我呢。',5],
  ['leif','莱夫的第五道旗','ski','ski',6,'第五道旗往后是什么样？我每回都在那里摔跤。','我过六道，回来告诉你。','还有旗啊。唉，我就知道。',6],
  ['jo','两根树枝','camp','camp',1,'我削了两根树枝。你要长的那根吗？短的容易烤着袖口。','好。一起烤棉花糖吧。','外头焦了？我就爱吃焦的。咱俩换一串。',3],
  ['sia','星期五的花','meadow','石南花',1,'我爸每星期五带一枝石南花回家。今天他坐的船晚点了。','我去采一枝，赶在晚饭前。','妈说今天的花开得格外好。别告诉我爸。',4],
  ['kai','奶奶家的北窗','view','星空底片',1,'奶奶搬去城里了。她来信问，北边那几颗星还在老地方吗？','天黑了，我上极光台拍一张。','她回信了。星星都在。她问，谁家又盖高了一层？',6]
 ];
 const byId=Object.fromEntries(quests.map(q=>[q[0],q]));
 const have=q=>itemIDs.has(q[3])?qty(q[3]):book().count[q[3]]||0;
 const stateOf=id=>book().quests[id];
 const ready=q=>have(q)>=q[4];
 const mark=id=>!byId[id]||stateOf(id)?.done?null:!stateOf(id)?'!':ready(byId[id])?'?':null;
 let hover=null;
 const inn=cedarLodge(s,art,drawHero),{room}=inn;
 const harvested=id=>!!book().picked[id];
 // These IDs describe patterns and furniture, never inventory stacks.
 // A purchase buys a reusable design. Old completed quests count too.
 const commissions={pine:'stocking',deer:'wreath',ella:'table',tom:'chair',noa:'hearts',ing:'clock',
  lin:'rug',bo:'flake',leif:'lights',jo:'hearth',sia:'bouquet',kai:'star'};
 const shopPrices={fir:8,bed:10,sofa:9,door:7,shelf:6,boxes:4,pine:4};
 const secrets={print:'西岬灯塔下的石头旁',globe:'月牙湖东岸的雪堆边',bells:'北坡缆车的山脚下'};
 const {paint,catalog}=workshop.interiors;
 const design=k=>catalog['yule_'+k];
 const titleOf=k=>design(k)?.name||paint.patterns['yule_'+k]+'墙纸';
 function owned(k){return !!lifeFlags.cedar?.decor?.['yule_'+k];}
 function stamp(k){
  const b=book();b.decor??={};b.decor['yule_'+k]=true;
 }
 function sample(k){
  const spec=design(k);
  if(spec){const img=document.createElement('img');img.alt='';img.src=spec.src;return img;}
  const c=paint.canvas(32,24);paint.paperSample(c.getContext('2d'),'wine','yule_'+k);return c;
 }
 let awardTimer;
 const award=document.createElement('div');award.className='cedar-award';award.hidden=true;
 award.setAttribute('role','status');document.getElementById('widget').append(award);
 function announce(k){
  const title=titleOf(k),path=design(k)?'装修房屋 › 圣诞':'装修房屋 › 墙纸 › 花纹';
  award.replaceChildren(sample(k));
  const copy=document.createElement('div'),b=document.createElement('b');
  b.textContent='带回家了 · '+title;copy.append(b,document.createElement('br'),path);award.append(copy);
  overHouse(award);award.hidden=false;
  clearTimeout(awardTimer);awardTimer=setTimeout(()=>award.hidden=true,4900);
  sfx('gift');log('拿到了「'+title+'」，回家在「'+path+'」里就能找到。');
 }
 function grant(k){
  if(owned(k))return;
  stamp(k);announce(k);
 }
 function restoreDecor(){
  const missing=Object.entries(commissions).filter(([id,k])=>stateOf(id)?.done&&!owned(k));
  for(const [,k] of missing)stamp(k);
  if(missing.length)log('红莓旅店寄来了 '+missing.length+' 张图样。以前帮镇上办过的事，他们都记着。回家装修就能用了。');
 }
 function designs(){
  const keys=[...Object.keys(shopPrices),...Object.values(commissions),...Object.keys(secrets)];
  const body=panel('圣诞家饰 · '+keys.filter(owned).length+' / '+keys.length,
   '有 '+F().coins+' 丢丢币。拿到图样，回家装修时想摆几件都行。墙纸在「花纹」里。');
  const box=grid(body);box.classList.add('cedar-recipes');
  for(const k of keys){
   const price=shopPrices[k],done=owned(k);
   const quest=Object.keys(commissions).find(id=>commissions[id]===k);
   const hint=done?'已带回家':price?'买图样 · '+price+' 币':quest?'帮'+sites[quest].name+' · '+byId[quest][1]:secrets[k];
   const b=button(box,titleOf(k)+'\n'+hint,()=>{
    if(owned(k))return;
    if(quest)return navigate(stateOf(quest)&&!ready(byId[quest])?byId[quest][2]:quest);
    if(!price||F().coins<price)return;
    coin(-price,'圣诞家饰 · '+titleOf(k));grant(k);designs();
   },done||(!quest&&(!price||F().coins<price)));
   b.prepend(sample(k));b.dataset.design=k;
  }
 }
 const land=cedarLandscape({canvas,s,art,drawHero,date,harvested,inn,owned,mark,visit,people,hovered:()=>hover});
 const {sites}=land;
 const sfx=id=>gameAudio.sound('cedar-'+id,id==='step'?.14:.46,{vary:true});
 const restoreNeed=(key,n)=>sim.needs[key]=clamp(sim.needs[key]+n);
 function count(key,n=1){
  const b=book(),d=date(),e=d.event;
  b.count[key]=(b.count[key]||0)+n;
  if(e&&key===e[4]&&n>=e[5]&&b.events[e[2]]!==today()){
   b.events[e[2]]=today();gain(e[6]);sfx('gift');
   log(festivalTitle(e)+'，收到了'+e[6]+'！');return e[6];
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
 // Keep the current map, scroll position, button focus and handlers across language changes.
 const signLabels=new WeakMap();
 const eventSign=(e,k)=>cedarSign('event.'+e[0]+'.'+e[1]+'.'+k);
 function signPanel(title,desc){
  const body=panel(title(),desc()),sheet=body.parentElement;
  signLabels.set(sheet.querySelector('h3'),title);
  signLabels.set(body.querySelector('p'),desc);
  signLabels.set(sheet.querySelector('.social-sheet-close'),()=>uiLabel('关闭'));
  return body;
 }
 function signButton(body,label,...args){
  const b=button(body,label(),...args);
  signLabels.set(b,label);
  return b;
 }
 window.addEventListener('buddy:language',()=>{
  if(!active())return;
  canvas.title=cedarSpot(hover);
  view.title=canvas.title;
  for(const el of socialSheet.querySelectorAll('h3,p,button')){
   const label=signLabels.get(el);
   if(label)el.lastChild.nodeValue=label();
  }
 });
 function guide(){
  const d=date(),body=signPanel(()=>cedarSign('map.title',{season:uiLabel(seasons[d.i]),day:d.day}),
   ()=>d.event?eventSign(d.event,'hint'):cedarSign('map.hint'));
  const map=document.createElement('canvas');map.width=300;map.height=72;map.className='cedar-map';body.append(map);
  const g=map.getContext('2d');land.overview(g,d.mode);
  const mx=x=>Math.round((x-land.west)*300/land.wide),my=y=>Math.round(y*72/land.high);
  for(const o of [...land.objects].sort((a,b)=>a.y-b.y)){
   const im=art[d.mode+o.pic];
   if(im)g.drawImage(im,mx(o.x)-Math.floor(im.width/7),my(o.y)-Math.floor(im.height/3),Math.round(im.width/3.5),Math.round(im.height/3));
  }
  const me=s.inside?sites.inn:s;
  g.fillStyle='#773b4a';g.fillRect(mx(me.x)-3,my(me.y)-3,7,7);g.fillStyle='#ff6251';g.fillRect(mx(me.x)-2,my(me.y)-2,5,5);
  const box=grid(body);
  signButton(box,()=>cedarSign('map.decor'),designs,false,'驯鹿礼盒');
  for(const k of ['inn','market','work','ski','beacon','quay','ice','fish','fair','tower','post','bakery','guide','tree','wood','meadow','rock','sled','field','view','camp','cafe']){
   const b=signButton(box,()=>cedarSpot(sites[k]),()=>navigate(k));
   const icon=art[d.mode+sites[k].pic];
   if(icon){const img=document.createElement('img');img.src=icon.src;img.alt='';b.prepend(img);}
   else b.prepend(FarmUI.icon(key(({quay:'银鳟',ice:'冰花',ski:'雪板徽章',meadow:'石南花',rock:'蓝晶石',sled:'小木鹿',camp:'提灯',view:'星空底片',field:'北境相册'})[k])||'farm'));
  }
 }
 const tasks={fish:'钓鱼',ski:'过旗门',ice:'捡星星',camp:'烤棉花糖',sled:'喂驯鹿',field:'看白夜',gift:'包礼物',craft:'做手工',meadow:'采花'};
 function goal(q){
  if(ready(q))return (tasks[q[3]]?'回去找':'交给')+sites[q[0]].name;
  return (tasks[q[3]]||q[3])+' '+have(q)+' / '+q[4]+' · '+sites[q[2]].name;
 }
 function storage(){FarmUI.computer('gift',X().pcState());}
 const speech=createStorySpeech({view,speakerFor:name=>people.find(p=>p.name===name),onClose:()=>speech.hide()});
 // Wait, four everyday lines, Christmas and summer. The quest key survives dialogue edits.
 const voices={
  pine:['有松果吗？我不敢把靴子脱在门口了。','门口只剩一只靴子。别急，那只在炉子边。','松鼠过冬存了多少吃的，我不知道。我的榛子倒是一个也没剩。','我试过跟着脚印走。走了半天，到家了。','嘘。听见了吧？房顶上又开饭了。','每年圣诞节我都挂两只袜子。有一只专门装松果。','夏天它可不认得我。秋天再说吧。'],
  deer:['它肯吃东西了吗？我胳膊都酸了。','我给每头鹿都起了名。它们听到桶响才回头。','别把手套搁栏杆上。上星期有位先生就这么干了。','早晨它们跑出去一里地。吃饭倒是一头没少。','有一头怕打雷。说真的，我也是。','昨晚数鹿数了三遍。少的那头在我背后。','热起来了。鹿在换毛，我也把毛衣脱了。'],
  ella:['有越橘酱了吗？我的咖啡都喝到第三壶了。','楼上最里头那间很静。除非海鸥来了。','要是水管响，你敲两下。隔壁老先生会敲回来。','厨房的钟快七分钟。别告诉客人，我得有空喝杯咖啡。','我把枕头拿去晒了。今晚会有股海的味道。','旅店满了。连我弟弟也只好睡在熨衣房。','窗帘拉严些。六月的太阳可不知道人要睡觉。'],
  tom:['那头小木鹿，能塞进大衣口袋吗？','我爸留下来的刨子，用着还挺顺手。比我岁数大。','别拍我肩膀。锯末会掉进咖啡里。','我头一回刻鹿，母亲把它摆在狗窝旁边。','这张椅子吱呀了二十年。真修好了，倒有点儿不习惯。','今年做了十一匹木马。第十二匹我想留着。','门得留条缝。燕子在工坊里有家。'],
  noa:['明信片画好了吗？邮车今天来得晚。','镇上有三个叫奥拉的人。好在他们太太的笔迹不一样。','我喜欢周一。周末攒的信一齐到了。','这封信只写了「红屋顶」。你抬头数数看。','船开走以后，邮局里就只听得见钟了。','小孩寄给圣诞老人的信，贴的邮票总是倒着的。','暑假到了。外婆们寄来的包裹里十有八九是泳裤。'],
  ing:['找到两块石英了吗？猫还坐在那儿等。','我的猫不喜欢你。别介意，它也不喜欢我。','对着光看。这里头，像不像一小片海？','那块灰石头我捡了两回。第二回是在洗衣机里。','别看这石头小，揣一兜试试。','给猫买了只毛毡窝。它很喜欢那个纸箱。','我把窗子开了。猫这回倒知道小心了。'],
  lin:['两条鱼就够。汤锅没你想的那么大。','你看那圈水纹。慢点儿……唉，算了。','小时候我坐这儿，脚还够不着水。','他说鱼有这么长。我见过他那只锅，放不下。','黑面包要抹厚厚一层黄油。医生不在，你抹吧。','鲱鱼腌好了。街对面都知道了。','我把鞋脱了。水还是跟二月一样凉。'],
  bo:['捡到几颗了？我帮你数着，五颗就行。','刚才我摔了一跤。岸上还有人鼓掌呢。','右脚这只鞋是哥哥的。左脚？也是他的。','我说再滑一圈，通常是说再滑五圈。','我想学倒着滑。你帮我看着点儿树。','今年的礼物一晃就响。八成又是冰鞋。','湖都化开了。要我说，夏天可真长。'],
  leif:['第六道旗看清了吗？我眼镜起雾了。','腿弯一点。对。别跟那副板子赌气。','下山只消一小会儿。排缆车够吃两顿早饭。','昨天我爸穿着旧大衣，把我们全赢了。','摔下去的时候，记得把嘴闭上。别问我怎么知道的。','我在第一班缆车上拆的礼物。手套正合适。','山脚下都穿短袖了。北坡上还有雪。'],
  jo:['火还旺着呢。你的棉花糖烤了吗？','你往这边挪挪。烟专挑客人熏。','我弟弟说他会生火。嗯，他带了个打火机。','壶嘴一响就叫我。我有点儿困了。','这条毯子上有个小洞。脚趾头别伸进去。','我在火边温了些苹果汁。小心，杯把烫。','昨晚在这儿坐到半夜。天一直没肯黑。'],
  sia:['石南花找着了吗？船还没靠岸。','我把花夹在字典里。现在想不起来夹在哪个字底下。','鹿来过了。它倒是只吃最贵的那一排。','别急着站起来。你围巾上有只瓢虫。','我爸认得每一艘船。问他花名，他只会说，蓝的。','门上的花环歪了。我爸说，是风干的。','紫色那片是羽扇豆。年年都往路中间挤。'],
  kai:['拍着星星了吗？奶奶下封信就要来催了。','照相的时候你不必笑。我数到二就拍了。','海鸥飞进了镜头。相片洗出来倒比原先好。','我爸年轻时留过胡子。我有底片，他不承认。','灯塔亮起来以前，有几分钟海和天是一个颜色。','家里拍合照，一年比一年往后退。人多了。','夏天可真费胶卷。到晚上十点还有光。'],
 };
 function smallTalk(id){
  const d=date(),v=voices[id],history=book().chats??={};
  const n=history[id]||0;history[id]=n+1;
  if(n%3===0&&(d.fest||d.i===1))return v[d.fest?5:6];
  return v[1+n%4];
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
  else if(!st.done&&ready(q))option(tasks[q[3]]?'办好了':'交付 '+q[3]+' × '+q[4],()=>{
   if(st.done||!ready(q))return;
   if(!tasks[q[3]])take(q[3],q[4]);
   st.done=true;st.log.push({day:today(),title:'完成委托',lines:[[o.name,q[7]]]});
   reply(o.name,q[7]);coin(q[8],q[1]);grant(commissions[id]);log('完成了「'+q[1]+'」，收到 '+q[8]+' 丢丢币。');
  });
  else if(!st.done)option('带我去'+sites[q[2]].name,()=>navigate(q[2]));
  option(st?.done?'再聊一句':'聊一会儿',()=>reply(o.name,smallTalk(id)));
  option('先走啦',()=>{});
  speech.show(o.name,st?.done?smallTalk(id):st?voices[id][0]:q[5],{asNpc:true,choices});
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
  const body=panel('松果集市 · '+F().coins+' 丢丢币','今天缺'+hot+'，每件多给 2 币。摊上和平板合算，每样一天收 5 件。');
  const links=grid(body);button(links,'打开仓库',storage,false,'basket');button(links,'圣诞家饰',designs,false,'驯鹿礼盒');
  const box=grid(body);
  for(const [name] of goods){
   const n=qty(name);if(!n)continue;
   const {price,limit}=sale(key(name));
   button(box,name+' × '+n+'\n'+(!limit?'今日已满':'卖 '+price+' 币'),()=>{
    sale(key(name),1);market();
   },!limit,name);
  }
  if(!box.childElementCount)line(body,'口袋空着呢。林子里刚落了些松果，摊主肯收。');
 }
 function craftBench(){
  const body=panel('木匠工坊','托米把工具留在桌上了。每样材料各用一份，缺的在下面找。');
  const items=grid(body);items.classList.add('cedar-recipes');
  for(const [name,a,b] of recipes){
   const enough=qty(a)&&qty(b);
   button(items,name+'\n'+a+' × '+qty(a)+' ＋ '+b+' × '+qty(b),()=>{
    if(!qty(a)||!qty(b))return;
    take(a);take(b);gain(name);sfx('craft');const reward=count('craft');
    log('做了'+name+'。');craftBench();showHint('做成了'+name+(reward?'，还拿到'+reward:''));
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
  const d=date(),body=signPanel(()=>cedarSpot(sites.tower),()=>cedarSign('calendar.hint'));
  for(const e of days){
   const now=e===d.event,won=book().events[e[2]]===today();
   signButton(body,()=>(now?cedarSign('calendar.today'):'')+
    cedarSign('calendar.day',{season:uiLabel(seasons[e[0]]),day:e[1],title:eventSign(e,'title')})+'\n'+
    (won?cedarSign('calendar.claimed'):eventSign(e,'task')+' · '+goodsName(key(e[6]),e[6])),()=>navigate(e[3]),!now,e[6]);
  }
 }

 function activity(kind,coast=false){
  const d=date();
  if(kind==='gift'&&!d.fest)return calendar();
  if(kind==='ice'&&d.i===1)return showHint('湖冰早化了。去湖边小屋借根钓竿吧。');
  cedarRound(kind,{coast,best:book().best[kind]||0,panel,button,art,mode:d.mode,sfx,finish:(k,n,frame)=>{
   const b=book(),record=n>(b.best[k]||0),loot=[];
   if(record)b.best[k]=n;
   const medal=count(k,n);
   if(k==='fish')for(let i=0;i<n;i++)loot.push(pick(['银鳟','白鲑','红点鲑','蓝背鲈']));
   else if(k==='gift'&&n)loot.push('姜饼人','彩带');
   else if(n>=3)loot.push(k==='ski'?'雪板徽章':'冰花');
   for(const item of loot)gain(item);
   if(medal)loot.push(medal);
   const title={ski:'滑过 '+n+' 道旗门',fish:'钓到鱼 '+n+' 条',ice:'捡到 '+n+' 颗星星',gift:'包好 '+n+' 份礼物'}[k];
   restoreNeed('fun',n?18:6);
   const body=panel((record?'新纪录 · ':'')+title);
   socialSheet.classList.add('cedar-play','cedar-'+k);
   body.classList.add('cedar-round','cedar-result');
   const stage=document.createElement('div');stage.className='cedar-stage';body.append(stage);
   frame.className='';frame.removeAttribute('style');frame.onpointerdown=frame.onpointermove=null;
   stage.append(frame);
   if(loot.length){
    const prizes=document.createElement('div');prizes.className='cedar-loot';body.append(prizes);
    for(const item of new Set(loot)){
     const reward=document.createElement('span'),total=loot.filter(v=>v===item).length;
     reward.append(FarmUI.icon(key(item)),item+(total>1?' × '+total:''));
     reward.style.animationDelay=prizes.children.length*65+'ms';prizes.append(reward);
    }
   }else line(body,{fish:'鱼又钻回水底了。换个地方试试？',gift:'邮车还没走，来得及再包一回。',ski:'过三道旗门，就能领一枚雪板徽章。',ice:'再绕一圈？一趟捡三颗星，就能带走一朵冰花。'}[k]);
   const box=document.createElement('div');box.className='cedar-foot';body.append(box);
   button(box,'回到小镇',closeSocialSheet,false,'farm');button(box,'再来一局',()=>activity(k,coast),false,{ski:'雪板徽章',ice:'冰花',gift:'驯鹿礼盒',fish:'银鳟'}[k]);
   log('在雪松镇'+title+'。');
  }});
 }
 function collect(id,loot,desc){
  if(harvested(id))return showHint('今天这份已经拿了。明早再来吧。');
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
   info:id==='post'?'存入仓库':'饱腹 +'+v,line:'还剩 '+(3-(book().bought[name]||0))+' 份'
  }));
  if(id==='post')items.push({id,index:-1,name:'寄给明天的自己',cost:0,icon:key('手绘明信片'),
   off:book().mail!=null?'已寄出':'',line:qty('手绘明信片')?'搭今晚的邮车，明早到':'去木匠工坊画一张'});
  FarmUI.shop('cedar_buy',cedarSpot(sites[id]),F().coins,[{group:({post:'邮局柜台',cafe:'今天喝点什么？',bakery:'刚出炉'})[id],items}],pickFrom('buddy'));
 }
 function buy({id,index}){
  if(index===-1){
   if(book().mail!=null)return;
   if(!qty('手绘明信片'))return navigate('work');
   take('手绘明信片');book().mail=today()+1;log('明信片投进了红邮筒。收件人那一栏，写的是自己的名字。');return;
  }
  const [name,n,,v]=menus[id][index],sold=book().bought[name]||0;
  if(F().coins<n||sold>=3)return;
  book().bought[name]=sold+1;coin(-n,name);
  if(id==='post')gain(v||name);else{restoreNeed('hunger',v);restoreNeed('fun',6);}
  sfx('coin');showSay(({风景邮票:'是西边那座灯塔。连窗台上的鸟也印上去了。',桦皮信纸:'闻一闻，还有点儿树皮的味道。',热可可:'哎，等一下。眼镜上全是雾。',云莓苏打:'有一颗云莓卡在吸管里了。',肉桂卷:'最里头那一圈，我总是留到最后。',黑麦三明治:'酸黄瓜掉了。好在掉在盘子里。'})[name]);
 }
 function treeGift(){
  closeSocialSheet();
  collect('tree',date().fest?['姜饼人','彩带']:['松果'],date().fest?'袋子上有我的名字。谁还记得我喜欢姜饼？':'这颗落进了我的兜帽里。');
 }
 function interact(id){
  const {i,fest,event}=date();
  if(byId[id])return talk(id);
  if(id.startsWith('find_'))return grant(id.slice(5));
  if(id.startsWith('wild'))return collect(id,[pick(i===1?['鼠尾草','羽扇豆','北极罂粟','石南花','云莓']:['松果','越橘','白桦皮','琥珀树脂','石南花'])],pick(['瞧，靴子旁边还有一个。','这得装进另一个口袋了。','得把手套摘了才捡得起来。']));
  switch(id){
   case 'beacon':
    return collect(id,['风景邮票'],'看，邮票上的灯塔。窗子比我想的小。');
   case 'quay':return activity('fish',true);
   case 'inn':return enter();
   case 'work':return craftBench();
   case 'market':return market();
   case 'guide':return guide();
   case 'tower':return calendar();
   case 'cafe':case 'bakery':case 'post':return shop(id);
   case 'fish':case 'ski':case 'ice':return activity(id);
   case 'fair':case 'tree':{
    const body=signPanel(()=>fest?cedarSign('fair.name'):event?eventSign(event,'title'):cedarSpot(sites.fair),
     ()=>event?eventSign(event,'hint')+(fest?cedarSign('fair.bonus'):''):cedarSign('fair.hint'));
    const box=grid(body);
    if(fest)signButton(box,()=>cedarSign('fair.wrap'),()=>activity('gift'),false,'驯鹿礼盒');
    else if(event)signButton(box,()=>cedarSign('fair.join'),()=>navigate(event[3]),false,event[6]);
    signButton(box,()=>cedarSign('map.decor'),designs,false,'驯鹿礼盒');
    signButton(box,()=>cedarSign(fest?'fair.unwrap':'fair.cone'),treeGift,harvested('tree'),fest?'姜饼人':'松果');
    signButton(box,()=>cedarSign('fair.calendar'),calendar,false,'北境相册');
    signButton(box,()=>cedarSign('fair.shop'),()=>navigate('market'),false,'basket');return;
   }
   case 'wood':return collect(id,['松果','松果','雪松枝','琥珀树脂'],'怪不得一路上咔哒咔哒的。兜里装了这么多松果。');
   case 'meadow':return collect(id,['石南花','云莓','越橘',...(i===1?['鼠尾草','羽扇豆','北极罂粟']:[])],i===1?'袖口上全是鼠尾草的味道。':'雪底下的越橘，尝起来像冰沙。');
   case 'rock':return collect(id,['石英','石英','蓝晶石',...(Math.random()<.33?['月光石']:[])],'对着太阳一照，里头有条细细的白线。');
   case 'field':return collect(id,['白桦皮','白桦皮'],'风把桦树皮卷起来了。像一封信。');
   case 'sled':if(!harvested(id))restoreNeed('social',8);return collect(id,['鹿毛'],'慢点儿，先生。那根是我的拇指。');
   case 'view':if(hour()>=6&&hour()<18)return showHint('等到傍晚六点吧。早上六点以前都能拍到星星。');return collect(id,['星空底片'],'咔嚓。也不知道我刚才有没有屏住呼吸。');
   case 'camp':{
    const body=panel('篝火营地','乔把长树枝递给你。火堆旁有个空位，毯子还是暖的。');
    button(body,'烤棉花糖',()=>{
     closeSocialSheet();restoreNeed('energy',10);restoreNeed('social',12);
     collect(id,['云莓'],'烫。……嗯，再给我一颗云莓。');
    },harvested(id));return;
   }
  }
 }
 // Cache the walk mask, then breadth-first search eight directions. Snap blocked
 // targets to the nearest reachable cell. No diagonal shortcuts across a wall.
 const step=6,cols=land.wide/step,rows=41,base=120;
 const gx=k=>land.west+k%cols*step,gy=k=>base+Math.floor(k/cols)*step;
 const walkable=new Uint8Array(cols*rows);
 for(let k=0;k<walkable.length;k++){
  const x=gx(k),y=gy(k);
  walkable[k]=x>=land.west+12&&x<=land.west+land.wide-12&&y<=354&&!land.atSea(x,y)&&!land.lake(x,y)&&!land.fence(x,y)&&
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
  route=s.inside?[{x:Math.max(15,Math.min(327,x)),y:inn.floor}]:path(x,y);
  onArrival=after;s.target=route.at(-1);
 }
 function camera(){
  s.camX=s.inside?0:Math.max(land.west,Math.min(land.west+land.wide-342,Math.round(s.x-171)));
  s.camY=s.inside?0:Math.max(0,Math.min(land.high-196,Math.round(s.y-147)));
 }
 function swap(inside,after){
  stop();hover=null;seasonHouse.explore();
  sceneEdge(()=>{
   if(!active())return;
   Object.assign(s,{inside,x:inside?inn.door:477,y:inside?inn.floor:148});camera();
   if(after)after();
  });
 }
 function enter(after){swap(true,after);}
 function visit(id,after){
  if(!active()||wiping||sim.mode==='down')return;
  if(s.inside)return move(inn.door,inn.floor,()=>swap(false,()=>visit(id,after)));
  const o=sites[id];if(!o)return;
  const x=id==='ice'?884:o.x+(byId[id]?(s.x<o.x?-17:17):0),y=id==='ice'?239:id==='quay'?o.y:o.y+(byId[id]?0:13);
  move(x,y,()=>{s.facing=o.x<s.x?-1:1;(after||(()=>interact(id)))();});
 }
 const acts={bath:'bath',toilet:'toilet',stove:'cook',table:'eat',bed:'sleep',sofa:'read'};
 const needs={hunger:'stove',energy:'bed',bladder:'toilet',hygiene:'bath',fun:'sofa',social:'phone'};
 function use(id,source,item){
  const auto=source==='auto';
  if(id==='table'&&!homeMeal())id='stove';
  if(!s.inside)return visit('inn',()=>enter(()=>use(id,source,item)));
  const o=room.find(r=>r.id===id);if(!o)return;
  if(id==='stove'&&!auto&&!item)return seasonHouse.furnitureMenu(id,[o.x-o.w/2,o.y-o.h,o.w,o.h]);
  move(id==='stove'?o.x+12:o.x,inn.floor,()=>{
   if(id==='door')return swap(false);
   if(id==='fridge')return seasonHouse.start('snack',{auto,item});
   if(id==='fir'){showSay('这颗小星星一闪一闪的。是我小时候那种灯。');restoreNeed('fun',6);return;}
   if(id==='phone'){
    showSay(pick(['喂？是我，艾拉。早饭给你留着。咖啡得重新煮了。','海风从窗缝里钻进来了？把床尾那条毯子卷起来，堵在窗边。','要是找不到钥匙，翻翻床头那本书。上一位客人就夹在第九页。']), '艾拉：',people[2]);
    restoreNeed('social',30);return;
   }
   s.facing=['table','stove','toilet'].includes(id)?-1:1;
   s.iy=({bath:-5,toilet:-5,table:-5,sofa:-5,bed:-10})[id]||0;
   seasonHouse.start(acts[id],{auto,item});
  });
 }
 function care(k){
  if(!active()||s.target||seasonHouse.busy()||wiping||sim.mode==='down')return;
  if(needs[k])use(k==='hunger'&&homeMeal()?'table':needs[k],'auto');
 }
 // Only time actually spent under an open sky counts. Persist the timer with
 // the scene, so saving or opening a menu never forces a new fly-by.
 function sleighClock(real){
  const d=date();
  if(!d.fest||d.day!==9){delete s.sleigh;return;}
  if(!s.sleigh||s.sleigh.day!==today())s.sleigh={day:today(),wait:25+Math.random()*60};
  if(s.inside||s.camY>=45||!real)return;
  const a=s.sleigh;
  if(a.flight==null){
   a.wait-=real;
   if(a.wait<=0)a.flight=0;
  }else if((a.flight+=real)>10.6){
   delete a.flight;a.wait=115+Math.random()*145;
  }
 }
 function tick(dt,real=0){
  if(dt>0){
   s.time+=real;sleighClock(real);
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
    delete b.mail;gain('风景邮票');log('邮车送来一张明信片。背面写着「明天的我，请替我多吃一个肉桂卷。」');showSay('好吧。既然是我自己请的。');
   }
  }
  camera();land.render();
 }
 function hit(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y))return null;
  if(!s.inside&&land.pier(x,y))return sites.quay;
  if(!s.inside&&land.lake(x,y))return sites.ice;
  const hitSprite=!s.inside&&land.hit(x,y);
  if(hitSprite)return hitSprite;
  const mode=date().mode;
  const list=s.inside?room:land.objects.filter(o=>o.pic!=='npc'&&!art[mode+o.pic]);
  return list.filter(o=>o.name&&!(o.pic==='ornament'&&owned(o.id.slice(5)))&&o.pic!=='lake'&&o.pic!=='quay'&&!(o.pic==='wild'&&harvested(o.id))&&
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
  stop();speech.hide();hover=null;footfall=0;award.hidden=true;restoreDecor();
  if(s.inside){s.y=inn.floor;s.iy=({bath:-5,toilet:-5,eat:-5,read:-5})[sim.act]||0;}
  camera();
 }
 function reset(){
  Object.assign(s,{x:555,y:157,inside:false,time:0,facing:1});restore();
  if(!book().arrived){book().arrived=true;log('到雪松镇了。点小人看地图，镇上谁有事找你，记在「任务」里。');}
 }
 function leave(){
  if(!active()||wiping||sim.mode==='down')return;
  stop();award.hidden=true;speech.hide();closeRing();closeSocialSheet();questBoard.close();throughDoor('home');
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
    step:e?(e.done?'':goal(q)):'找'+sites[id].name+' · '+(tasks[q[3]]||q[3])+' × '+q[4]+' · '+q[8]+' 币和'+titleOf(commissions[id]),
    end:q[7],log:e?.log||[],go:()=>{if(!active())return '得先坐飞机回雪松镇。';navigate(!e||ready(q)?id:q[2]);}};
  }));
  const oldToday=festToday;
  festToday=function(){
   if(!active())return oldToday();
   const d=date();
   return d.event?{name:d.title,season:d.i,day:d.day,island:true,announce:()=>log(d.title+' · '+d.event[7])}:null;
  };
  for(const e of days){
   const [season,,,place,task,,prize]=e,name=festivalTitle(e),market=place==='fair';
   const action=(label,fn)=>[label,'fn',()=>{if(active()&&date().event===e)fn();}];
   FB_MOTIFS[name]=market?['tree','star','snow']:season===1?['flower','star']:['snow','star'];
   FEST_BAR[name]=[...(market?['#99445c','#d56b59']:season===1?['#397969','#62aca4']:['#40588a','#769dc2']),
    e[8]+'，领'+prize,action(market?'去市集':tasks[task],()=>navigate(place)),
    ...(market?[action('拆礼物',()=>{questBoard.close();visit('tree',()=>{if(active()&&date().event===e)treeGift();});})]:[]),action('节日日历',calendar)];
  }
  const oldRing=openRing,oldPick=ringPick,oldCommand=command,oldChoose=chooseOutside,oldStart=startAct,oldHome=homeFor,oldRed=redNeed;
  openRing=function(which){
   if(!active()||which!=='away')return oldRing.apply(this,arguments);
   input();const keep=RINGS.away;
   RINGS.away=[['name',null,'label'],['cedar:map',cedarSign('map.link')],['cedar:tasks','任务'],...(!F().unlocked?[['cedar:storage','丢丢平板电脑']]:[]),['cedar:inn',cedarSign('map.inn')],['phone','玩手机 ▸','more'],['cedar:home','回家']];
   try{return oldRing.apply(this,arguments);}finally{RINGS.away=keep;}
  };
  ringPick=function(id){
   if(active()&&id==='sf:pc'){closeRing();return storage();}
   if(!active()||!id.startsWith('cedar:'))return oldPick.apply(this,arguments);
   closeRing();({map:guide,tasks:()=>questBoard.open(),storage,inn:()=>s.inside?showHint('已经在红莓旅店了。'):visit('inn'),home:leave})[id.slice(6)]();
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
  forecast:land.forecast,setResolution:land.setResolution,clearKeys(){},setWeather:land.setWeather,
  hover(x,y){
   hover=hit(x,y);canvas.title=cedarSpot(hover);
   return !!hover;
  }};
}
window.cedarTown.install();
