// Only the selected character runs the full game controller. This scheduler
// uses the same clock, floor geometry and furniture as the foreground game.
function householdLife(c){
  const {get,hero,others,model:m,rules,tr,beds,inHome,times}=c;
  const stories=[...FAMILY_STORIES,...FAMILY_SPOUSE_STORIES,...FAMILY_CARDS,...FAMILY_EXTRA_CARDS], deck=householdDeck(stories),byId=deck.byId;
  const speech=makeNpcPill(document.getElementById('widget'));speech.hidden=true;
  const heads=new Map(), sprites=new Map(), trail=new Map();
  let talk=null, party=null, lastPlace=sim.place, shared=false;
  const busyActions=['bath','toilet','sleep'];
  // One current household feeling per resident. It participates in the
  // original mood system without converting an argument into a collapse.
  const feelings={
    connected:['聊得投缘','happy',2,100],light:['一起笑出声','playful',3,95],
    snubbed:['有点被冷落','sad',3,150],disappointed:['等了好久','sad',4,150],
    sorry:['没赶上约定','sad',2,90],cross:['刚拌过嘴','angry',3,105],
    heard:['有人认真听','happy',3,150],reunited:['说开了','happy',4,140],
    close:['有你陪着','happy',4,210],newlywed:['今天结婚啦','happy',5,480]
  };
  for(const [key,[name,emo,pts,min]] of Object.entries(feelings)){
    ML['house_'+key]={name,emo,pts,min,noCollapse:true,fixedDuration:true};
  }
  function feel(p,key){
    const id='house_'+key;
    if(p===hero()){
      for(const k of Object.keys(feelings))moods.delete('house_'+k);
      addMood(id,{words:false,diary:false});
      lifeT=-1;
    }else{
      p.moods=p.moods.filter(([k,m])=>!k.startsWith('house_')&&(m.until==null||m.until>sim.t));
      p.moods.push([id,{t:sim.t,until:sim.t+ML[id].min}]);
    }
  }
  function changeBond(e,by,key,second=key){
    if(e.kind==='partners'){
      const affection=key==='light'?Math.min(1,by):key==='close'?by+1:by;
      e.heart=clamp((e.heart??e.bond)+affection);
    }
    e.bond=clamp(e.bond+by);
    if(key)feel(get(e.a),key);
    if(second)feel(get(e.b),second);
  }
  const invalidate=id=>{sprites.delete(id);heads.delete(id);};
  const homeNow=p=>inHome() || !p.travel;
  const action=p=>p===hero()?sim.act:p.act;
  const asleep=p=>action(p)==='sleep' && (p===hero()?sim.mode:p.mode)==='act';
  const coords=p=>p===hero()?here():p;
  const apart=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  // IDs keep increasing after a move-out. Bedtime and spawn points use a bounded slot.
  const num=p=>c.state.members.indexOf(p);
  const item=id=>c.plan.items.find(i=>i.id===id);
  function point(id){
    const p=get(id);
    if(!p||p.work||!inHome()||asleep(p)||busyActions.includes(action(p)))return null;
    const {x,y}=coords(p);return {x,y};
  }
  function inRoom(f,x,end){
    return others().some(p=>!asleep(p)&&FLOOR_Y[f]===p.y&&p.x>=x&&p.x<end);
  }
  function occupied(q,except){
    return others().some(p=>p!==except&&!asleep(p)&&(apart(q,p)<9||p.goal&&apart(q,p.goal)<9));
  }
  function release(p){
    p.act=null;p.mode='idle';p.until=sim.t+3;p.dy=0;
    delete p.goal;delete p.path;delete p.item;delete p.pet;
  }
  function place(p){
    const door=c.plan.items.find(i=>m.spec(i).role==='front_door');
    const doorX=m.center(door),sign=doorX<W/2?1:-1;
    const dx=[0,22,-22,44,-44,66][num(p)]*sign;
    release(p);p.x=doorX+(doorX+dx<14||doorX+dx>W-14?(66+Math.abs(dx))*sign:dx);
    p.y=FLOOR_Y[door.floor];p.until=sim.t+2+num(p)*1.6;
  }
  function sprite(p){
    if(!sprites.has(p.id))sprites.set(p.id,{look:p.look,ramps:doll.rampsOf(p.look),cache:new Map(),kid:p.kid});
    return sprites.get(p.id);
  }
  function face(p){
    if(asleep(p))return 'asleep';
    const n=p.needs;
    if(threads.mark(p)==='sad')return 'sad';
    if(p.upset>sim.t)return 'angry';
    if(n.energy<28)return 'dazed';
    if(n.hunger<24||n.bladder<15||n.hygiene<30)return 'uncomfortable';
    if(n.social<35)return 'sad';
    const feeling=p.moods.find(([id,m])=>id.startsWith('house_')&&m.until>sim.t);
    if(feeling)return ML[feeling[0]].emo;
    if(n.fun<35)return 'bored';
    return ['dance','play','pet','chat','duet'].includes(action(p))?'playful':n.fun>67?'happy':'fine';
  }
  const effects={
    eat:{hunger:2.4},sleep:{energy:.32},wash:{hygiene:3.8},toilet:{bladder:8},
    read:{fun:1.2},tv:{fun:1.4},computer:{fun:1.25},dance:{fun:1.6},draw:{fun:1.3},
    pet:{social:1.4,fun:1},chat:{social:1.7},sweep:{hygiene:.3},cook:{fun:.7},
    sip_seat:{energy:.45,fun:.26},sip_stand:{fun:.24},window:{fun:.42},dust:{fun:.22},fold:{fun:.22},breathe:{energy:.3},doodle:{fun:.62},floor_read:{fun:.68},
    stretch:{energy:.6},water:{fun:.5},duet:{fun:1,social:1},play:{fun:1.4,social:1}
  };
  const roles={reflect:['vanity','bathtub','shower','toilet'],eat:['table'],cook:['stove'],wash:['vanity','shower','bathtub'],toilet:['toilet'],
    computer:['computer'],tv:['sofa','guest_chair'],read:['bookshelf','guest_chair'],draw:['art','table'],
    window:['win_living','win_bed','win_study'],sip_seat:['guest_chair','sofa'],
    fold:['wardrobe','washer','bed'],dust:['stand','cupboard','table','bookshelf'],doodle:['table','art'],
    water:['plant_living','plant_study'],sweep:['rug','stand','front_door']};
  const durations={reflect:100,sleep:450,toilet:10,wash:18,eat:30,cook:14,pet:15,stretch:12,chat:25,duet:28,dance:20};
  function walk(p,act,q,object=null){
    p.goal={x:Math.round(q.x),y:q.y};p.item=object?.id;
    p.path=m.route(c.plan,p.x,p.y,p.goal.x,p.goal.y);p.dist=0;p.act=act;p.mode='walk';
  }
  function freePoint(p,q,offset=0,together=false){
    const f=storeyOfY(q.y);
    for(const dx of [offset,-offset,0,20,-20,34,-34,52,-52]){
      const x=Math.round(q.x+dx),spot={x,y:FLOOR_Y[f]};
      if(x<14||x>W-14)continue;
      if(c.plan.walls.some(w=>w.floor===f&&Math.abs(w.x+2-x)<10))continue;
      if(together&&(Math.abs(dx)<16||c.plan.walls.some(w=>w.floor===f&&w.x<Math.max(x,q.x)&&w.x+4>Math.min(x,q.x))))continue;
      if(inHome()&&apart(spot,here())<15)continue;
      if(others().some(v=>p!==v&&apart(spot,v.goal||v)<16))continue;
      return spot;
    }
    return null;
  }
  function start(p,act){
    if(act==='sleep'){
      const bed=item(p.bed);
      walk(p,act,{x:m.center(bed),y:FLOOR_Y[bed.floor]},bed);return true;
    }
    if(act==='pet'){
      const animal=pick(petsHome().filter(a=>!a.carried&&!a.walk&&!a.interaction));
      if(!animal)return false;
      const site=withPet(animal,()=>petPoint());
      const q=site&&freePoint(p,site,15);
      if(!q)return false;
      p.pet=animal.uid;walk(p,act,q);return true;
    }
    if(roles[act]){
      const possible=c.plan.items.filter(i=>roles[act].includes(m.spec(i).role)&&
        !others().some(o=>o!==p&&o.item===i.id));
      while(possible.length){
        const i=possible.splice(Math.floor(Math.random()*possible.length),1)[0];
        if(['window','water','sip_seat','dust','doodle','fold'].includes(act)){
          if(act==='window'&&shadeDrawn(workshop.active()?workshop.windowStateOf(i.id):windowState[i.kind]))continue;
          const at=homeMoments.spot(act,i,p,p);
          if(!at||inHome()&&apart(at,here())<14||others().some(q=>p!==q&&apart(at,q.goal||q)<14))continue;
          walk(p,act,at,i);return true;
        }
        const q={x:m.center(i),y:FLOOR_Y[i.floor]};
        const where=freePoint(p,q,act==='eat'?8:0);
        if(!where||Math.abs(where.x-q.x)>Math.max(12,m.spec(i).w/2))continue;
        walk(p,act,where,i);return true;
      }
      return false;
    }
    const q=freePoint(p,{x:25+Math.random()*(W-50),y:FLOOR_Y[Math.floor(Math.random()*c.plan.floors)]});
    if(!q)return false;
    walk(p,act,q);return true;
  }
  function choose(p){
    const n=p.needs,h=hour(),night=h<(p.kid?7:6.5)||h>=(p.kid?20.6:22.2)+num(p)*.2;
    const urgent=n.energy<18||(night&&n.energy<78)?'sleep':n.bladder<29?'toilet':
      n.hunger<37?'eat':n.hygiene<34?'wash':null;
    if(urgent&&start(p,urgent))return;
    const social=p.traits.social>25;
    const options=['tv','read','stretch','water','dance','draw','computer','sweep','wander',
      'window','sip_stand','sip_seat','fold','dust','breathe','doodle','floor_read',
      p.kid?'play':'cook',social?'dance':'read',p.traits.care>20?'sweep':'tv'];
    if(petsHome().length)options.push('pet','pet');
    if(n.social<42&&inHome()&&!asleep(hero()))options.push('chat','chat');
    for(let tries=0;tries<7;tries++){
      const act=pick(options);
      if(p.last===act)continue;
      if(act==='chat'){
        const q=freePoint(p,here(),22);
        if(q){walk(p,act,q);return;}
      }else if(start(p,act))return;
    }
    release(p);
  }
  function stepMember(p,d){
    if(c.work.step(p,d))return;
    if(!Number.isFinite(p.x)||!Number.isFinite(p.y))place(p);
    const act=p.mode==='act'?p.act:null;
    for(const k in DECAY){
      const gain=effects[act]?.[k]||-DECAY[k]*(act==='sleep'?.35:1);
      p.needs[k]=clamp(p.needs[k]+gain*d);
    }
    if(!homeNow(p)){
      // A family trip doesn't leave a second copy of the character at home.
      for(const k in DECAY)if(p.needs[k]<30)p.needs[k]=Math.min(45,p.needs[k]+.7*d);
      return;
    }
    if(p.mode==='walk'&&p.path){
      const len=routeLength(p.path);
      p.dist=Math.min(len,p.dist+d*WALK*(p.kid?1.18:1));
      const q=routePos(p.path,p.dist);
      p.dir=Math.sign(q.x-p.x)||p.dir||1;p.x=q.x;p.y=q.y;p.dy=q.dy;
      if(p.dist<len)return;
      p.mode='act';delete p.path;p.dy=0;
      const target=p.item&&item(p.item);
      if(target)p.dir=Math.sign(m.center(target)-p.x)||p.dir||1;
      p.until=sim.t+(durations[p.act]||homeMoments.definitions[p.act]?.[0]||22+Math.random()*25);
      if(p.act==='pet'){
        const a=petsHome().find(q=>q.uid===p.pet);
        if(a)withPet(a,()=>{if(apart(p,petPoint())<34)gainPetAffinity(2,'family');});
      }
    }
    if(p.act==='sleep'&&p.mode==='act'&&p.until>sim.t&&p.needs.energy<98)return;
    if(p.act==='reflect'&&Math.min(p.needs.energy,p.needs.bladder,p.needs.hunger)<24){
      release(p);choose(p);return;
    }
    if(p.mode==='act'&&inHome()&&p.act!=='sleep'&&apart(here(),p)<11&&sim.mode==='act'){
      release(p);start(p,'wander');return;
    }
    if(p.until>sim.t && !(act==='sleep'&&p.needs.energy>=98))return;
    if(p.act==='cook'&&start(p,'eat'))return;
    p.last=p.act;release(p);choose(p);
  }
  const threads=householdThreads(c,{action,start,release,record,changeBond,feel,
    reconnect(p){
      const dest=freePoint(p,here(),22,true);
      if(dest&&apart(here(),dest)<=38)walk(p,'chat',dest);
      party={ids:[hero().id,p.id],until:realClock+3};
    }
  });
  function head(p){
    if(!heads.has(p.id)){
      const src=npcCanvas(sprite(p),{expr:'sleepy',look:0,bob:0,sway:0,wave:null},'stand',false);
      const a=document.createElement('canvas');a.width=15;a.height=DW;
      const x=a.getContext('2d');x.translate(0,DW);x.rotate(-Math.PI/2);
      x.drawImage(src,0,p.kid?4:0,DW,15,0,0,DW,15);heads.set(p.id,a);
    }
    return heads.get(p.id);
  }
  function bedding(ctx,bed,people){
    const two=people.length===2,first=head(people[0]),second=two?head(people[1]):null;
    if(workshop.active()){
      workshop.sleepLayer(ctx,two?'base':'single',first,second,bed.id);
    }else if(two){
      const [x,y]=D.sleepover.bed;
      ctx.drawImage(IMG.fx.shared_bed[0],x,y);
      ctx.drawImage(first,x+1,y+3);ctx.drawImage(second,x+4,y+15);
      ctx.drawImage(IMG.fx.shared_cover[0],x,y);
    }else{
      ctx.drawImage(first,...D.sleepLying);drawOverlay(ctx,'sleep_cover');
    }
    if(!reduceMotionUI)ctx.drawImage(frameOf(IMG.fx.sleep_z,4),bed.x+6,m.top(c.plan,bed)-14);
  }
  function paint(ctx,p,x,y,moving,travel=false){
    const t=realClock+num(p)*2.47, a=travel?'walk':p.work?c.work.pose(p):p.act;
    const chatting=talk?.who===p.id, paired=party?.ids.includes(p.id);
    const f=Math.floor(t*3)%2, wave=chatting||paired||['dance','duet','stretch','chat','wash','water','pet'].includes(a);
    const dancing=!moving&&['dance','duet','play'].includes(a);
    const detail=!moving&&!travel&&!chatting&&!paired&&houseProps.frame(p.act,t*1000,p.dir);
    const sit=!moving&&['tv','pet','toilet','eat','read','guest_seat','sip_seat'].includes(a);
    const bob=moving?Math.floor(t*6)%2:dancing?f:0;
    const cue=travel?'':threads.mark(p);
    const angry=p.upset>sim.t||talk?.story.tone==='bicker'&&chatting;
    const frame={expr:cue==='sad'?'sleepy':angry?'angry':chatting||dancing||paired?'happy':Math.floor(t*2)%9===0?'blink':'neutral',
      look:p.dy?0:Math.sign(chatting&&inHome()?here().x-p.x:p.dir||1),bob,sway:f,wave:wave&&!moving?f:null};
    const pose=moving||dancing?['walkL','stand','walkR','stand'][Math.floor(t*6)%4]:sit?'sit':'stand';
    const ox=Math.round(x-DW/2),oy=Math.round(y-DH+1-(sit?3:0)-(dancing?f*2:0));
    if(detail&&!cue&&!angry)Object.assign(frame,detail.f);
    ctx.drawImage(npcCanvas(sprite(p),frame,detail?.pose||pose,!!(detail?.back||p.dy<0&&!travel)),ox,oy);
    if(detail)houseProps.draw(ctx,p.act,x,y-(sit?3:0),p.dir,p.kid,t,p.work?.routineItem||p.item,p.look.skin);
    if(cue){
      const sad=cue==='sad',color=sad?'#68688c':cue==='waiting'?'#a16a51':'#357962';
      const top=Math.max(0,oy+(p.kid?4:0)-11+(reduceMotionUI?0:Math.round(Math.sin(t*3))));
      const mx=Math.round(x)-7;
      ctx.fillStyle=color;ctx.fillRect(mx,top+2,15,5);ctx.fillRect(mx+2,top,11,9);ctx.fillRect(mx+4,top+9,2,2);
      ctx.fillStyle=sad?'#eef2ff':cue==='waiting'?'#fff1cd':'#e5ffed';
      ctx.fillRect(mx+1,top+2,13,5);ctx.fillRect(mx+2,top+1,11,7);
      ctx.fillStyle=color;
      for(let i=0;i<3;i++)ctx.fillRect(mx+4+i*3,top+4-(reduceMotionUI?0:+(Math.floor(t*4)%5===i)),2,2);
      if(sad&&!moving){ctx.fillStyle='#82c5e7';ctx.fillRect(ox+DW-5,oy+11+f+(p.kid?4:0),2,3);}
    }
    if(moving||travel)return;
    if(a==='read'||a==='draw'){
      ctx.fillStyle='#634957';ctx.fillRect(ox+4,oy+17,13,7);
      ctx.fillStyle='#ffe9bb';ctx.fillRect(ox+5,oy+17,5,5);ctx.fillRect(ox+11,oy+17,5,5);
      ctx.fillStyle='#b17c68';ctx.fillRect(ox+6,oy+18,3,1);ctx.fillRect(ox+12,oy+19,3,1);
    }else if(a==='sweep'&&!detail){
      ctx.fillStyle='#6b4757';ctx.fillRect(ox+17+f,oy+13,2,12);
      ctx.fillStyle='#db9751';ctx.fillRect(ox+15+f,oy+23,6,4);ctx.fillStyle='#fff2ce';ctx.fillRect(ox+15+f,oy+23,6,1);
    }else if(a==='eat'||a==='cook'){
      ctx.fillStyle='#77525d';ctx.fillRect(ox+5,oy+20-f,10,4);ctx.fillStyle='#ebf6ff';ctx.fillRect(ox+5,oy+20-f,10,2);
      ctx.fillStyle='#ffbe63';ctx.fillRect(ox+7,oy+18-f,6,2);
    }else if(a==='computer')ctx.drawImage(frameOf(IMG.fx.phone,2),ox+8,oy+17);
    else if(!detail&&(a==='water'||a==='wash')){
      ctx.fillStyle='#80c3e9';for(let j=0;j<3;j++)ctx.fillRect(ox+15+j*2,oy+14+(j+Math.floor(t*10))%8,1,2);
    }
    if(paired||chatting||a==='pet'||dancing){
      const emote=paired||a==='pet'?'heart':angry?'star':dancing?'note':'friend';
      if(D.doll.emotes?.[emote]||['heart','star','friend'].includes(emote))
        ctx.drawImage(emoteCanvas(emote),ox+8,oy-11-f);
    }
  }
  function draw(ctx){
    shared=false;if(c.state.members.length===1||!inHome())return;
    const sleepers=new Map();
    for(const p of others()){
      if(asleep(p)){
        if(!sleepers.has(p.bed))sleepers.set(p.bed,[]);
        sleepers.get(p.bed).push(p);
      }
    }
    for(const [id,group] of sleepers){
      if(asleep(hero())&&hero().bed===id&&!heroSleepingOnSofa()){group.push(hero());shared=true;}
      bedding(ctx,item(id),group);
    }
    for(const p of others())if(!asleep(p))paint(ctx,p,p.x,p.y,p.mode==='walk');
    if(talk?.local&&talk.who){
      const p=get(talk.who);
      positionNpcPill(speech,p.x,Math.max(0,p.y-DH-5));
    }
  }
  let switchedAt=-1;
  function marker(ctx,emote=false,location=null){
    if(c.state.members.length<2||sim.mode==='down'||document.body.classList.contains('idle-mode')||
       (!location&&!inHome()))return;
    const pos=location||buddyFeet();
    let x=pos.x,y=pos.y-DH+(hero().kid?4:0);
    if(!location&&sim.mode==='act'){
      if(sim.act==='sleep'){
        x=D.sleepLying[0]+7;y=D.sleepLying[1]-(shared?5:0);emote=true;
      }else if(sim.act==='bath'){x=D.bathHead[0]+10;y=D.bathHead[1];}
    }
    const t=realClock-switchedAt;
    const hop=reduceMotionUI?0:Math.sin(realClock*3.2)*1.45-(t<.55?5*(1-t/.55)**3:0);
    const low=Math.min(...Object.values(sim.needs));
    const mark=markCanvas(low<20?'#e87272':low<50?'#ffc279':'#9ada9a');
    if(emote&&y<25)x-=4;
    ctx.drawImage(mark,Math.round(x)-4,Math.max(2,Math.round(y-8-(emote&&y>=25?13:0)+hop)));
  }
  function drawTrip(ctx,q,season=false){
    if(c.state.members.length<2||!Number.isFinite(q?.x)||!Number.isFinite(q.y)||atFriendHome()||
       sim.mode==='down'||['bar','disco','airport'].includes(sim.place)||mallVisitInside()||friendOutingActive())return;
    let j=0;
    for(const p of others().filter(p=>p.travel&&!p.work)){
      const sign=q.x<W/2?1:-1;
      const offset=[22,-22,44,-44,66][j++]*sign;
      const entry=trail.get(p.id);
      // If a slot hits the edge, fan out onto the longer side without
      // putting two relatives on the same pixel.
      const goal=q.x+((!season&&(q.x+offset<11||q.x+offset>W-11))?(66+Math.abs(offset))*sign:offset);
      const delta=entry?goal-entry.x:0;
      const x=entry&&Math.abs(delta)<75?entry.x+Math.sign(delta)*Math.min(Math.abs(delta),Math.max(.3,(realClock-entry.time)*45)):goal;
      trail.set(p.id,{x,time:realClock});
      paint(ctx,p,x,q.y,Math.abs(delta)>2,true);
    }
  }
  function hit(p,x,y){
    if(asleep(p)){const i=item(p.bed);return x>=i.x&&x<i.x+m.spec(i).w&&y>=m.top(c.plan,i)-7&&y<=p.y;}
    return Math.abs(x-p.x)<=9&&y>p.y-DH-(threads.mark(p)?12:0)&&y<=p.y;
  }
  function record(row){c.state.records.unshift(row);c.state.records.length=Math.min(c.state.records.length,240);}
  const fmt=(pair,a,b)=>pair[buddyI18n.locale==='en'?1:0].replace(/\{([AB])\}/g,(_,key)=>key==='A'?a:b);
  function summary(row){
    if(row.thread)return threads.recap(row)?.title||'';
    if(row.key)return tr(row.key,{a:row.a,b:row.b});
    const story=byId.get(row.id);
    if(!story)return '';
    const text=row.option!=null?story.choice.options[row.option].result:story.lines[0];
    return fmt(text,row.a,row.b);
  }
  function recap(row){
    if(!row||typeof row.a!=='string')return;
    if(row.thread)return threads.recap(row);
    if(row.key){
      if(['born','adopted','joined','left','wedding','dating','danced','madeUp'].includes(row.key))return {title:summary(row)};
      return;
    }
    const story=byId.get(row.id);
    if(!story||typeof row.b!=='string'||(story.choice?![0,1].includes(row.option):row.option!=null))return;
    const talk=lines(story,null,row);
    if(story.choice){
      talk.push([tr('prompt'),fmt(story.choice.prompt,row.a,row.b)],[tr('picked'),fmt(story.choice.options[row.option].label,row.a,row.b)]);
    }
    return {title:story.choice?summary(row):tr('chatted',{a:row.a,b:row.b}),talk};
  }
  function scenes(e){
    const h=hour(),tags=new Set(['any']);
    if(inHome()){
      tags.add('home');
      if(h<11)tags.add('morning');
      if(h>=17)tags.add('evening');
      if(h>=20||h<8)tags.add('sleep');
      if((h>7&&h<9)||(h>=11&&h<14)||(h>=17&&h<20))tags.add('meal');
      for(const id of [e.a,e.b]){
        const act=action(get(id));
        if(['cook','eat','snack'].includes(act))tags.add('meal');
        if(act==='read')tags.add('book');
        if(['tv','computer','pc_code','sweep','wash','laundry'].includes(act))tags.add(act==='tv'?'tv':act==='computer'||act==='pc_code'?'pc':'clean');
      }
      if(petsHome().length)tags.add('pet');
    }else{
      tags.add('trip');
      tags.add(({park:'park',mall:'mall',spring_test:'spring',summer_test:'summer',autumn_test:'autumn',winter_test:'winter'})[sim.place]||'street');
    }
    if(e.married)tags.add('married');
    if(e.kind==='parent'){
      const child=get(e.b);if(child.origin)tags.add(child.origin==='birth'?'newborn':'adopted');
    }
    if(isRain(weather.kind))tags.add('rain');
    if((times()-1)%7>=5)tags.add('weekend');
    return tags;
  }
  function lines(story,e,saved){
    const a=saved?.a??get(e.a).name,b=saved?.b??get(e.b).name;
    return story.lines.map((t,i)=>[(i%2?b:a)+(buddyI18n.locale==='en'?': ':'：'),fmt(t,a,b)]);
  }
  function reward(e,story,n,need='social'){
    const a=get(e.a),b=get(e.b);
    threads.remember(e);
    changeBond(e,n,(n<0||story.tone==='bicker'&&n===0)?'cross':n>0?story.tone==='fun'?'light':e.tension?'reunited':'connected':null);
    if(story.tone==='bicker'&&n<1){
      e.lastFight=sim.t;e.tension=true;
      for(const p of [a,b])p.upset=sim.t+20+Math.max(0,p.traits.sensitivity/3);
    }else if(n>0)e.tension=false;
    for(const p of [a,b])p.needs[need]=clamp(p.needs[need]+6);
  }
  function event(story,e){
    const a=get(e.a),b=get(e.b),t=pair=>fmt(pair,a.name,b.name);
    const opt=story.choice.options.map(o=>({label:t(o.label),out:Array(2).fill({text:t(o.result),householdBond:o.bond,householdTension:story.tone==='bicker'&&o.bond<1})}));
    c.state.lastCard=sim.t;
    showCard({familyEvent:{id:story.id,a:e.a,b:e.b},title:tr('cardTitle',{a:a.name,b:b.name}),
      text:lines(story,e).map(l=>l.join('')).join('\n')+'\n'+t(story.choice.prompt),a:opt[0],b:opt[1]});
  }
  function resolve(card){
    const key=card.cd.familyEvent;
    if(key.done)return;
    key.done=true;
    const e=rules.edge(c.state,key.a,key.b),story=byId.get(key.id);
    if(!e||!story)return;
    const n=card.k==='a'?0:1, opt=story.choice.options[n];
    reward(e,story,opt.bond,opt.need);
    const row={id:story.id,a:get(e.a).name,b:get(e.b).name,day:times(),option:n};
    record(row);log(summary(row),null,null,row);
  }
  function stop(){
    if(talk&&!talk.local&&peerSpeech.speakerId?.startsWith('resident_'))hidePeerSay(true);
    talk=null;speech.hidden=true;
  }
  function reset(){
    stop();lastPlace=sim.place;party=null;heads.clear();sprites.clear();trail.clear();shared=false;
  }
  function play(e,choice=false,theme=null,manual=true){
    if(choice&&(window.idleDesk?.blocks('choices')||window.idleDesk?.blocks('cards')))return 'off';
    if([e.a,e.b].some(id=>get(id).work||busyActions.includes(action(get(id)))))return 'resting';
    const story=deck.draw(c.state,e,{at:sim.t,a:get(e.a),b:get(e.b),tags:scenes(e),choice,theme,manual,lottery:weighted});if(!story)return 'busy';
    c.state.nextAt=sim.t+110+Math.random()*90;
    if(choice){event(story,e);return '';}
    const local=![e.a,e.b].includes(hero().id);
    const lead=get(e.a)===hero()?hero():get(e.b),follower=get(rules.other(e,lead.id));
    if(!theme&&inHome()&&lead.mode!=='walk'){
      const dest=freePoint(follower,coords(lead),22);
      if(dest&&apart(coords(lead),dest)<38)walk(follower,'chat',dest);
    }
    talk={story,e,local,i:0,next:realClock+.2,place:sim.place,start:realClock,follow:follower.id};
    return '';
  }
  function nextLine(){
    const {story,e,local,i}=talk;
    const a=get(e.a),b=get(e.b),p=i%2?b:a;
    const message=fmt(story.lines[i],a.name,b.name);
    if(local)speech.textContent=message;
    else if(p===hero())showSay(message);
    else showSay(message,p.name+(buddyI18n.locale==='en'?': ':'：'),{id:'resident_'+p.id,look:p.look,name:p.name});
    talk.who=p.id;talk.i++;
    talk.next=realClock+Math.max(2.1,Math.min(5,1.3+message.length*(buddyI18n.locale==='en'?.055:.12)));
    if(talk.i===story.lines.length){
      reward(e,story,story.tone==='bicker'?-2:2);
      const row={id:story.id,a:a.name,b:b.name,day:times()};
      record(row);log(tr('chatted',{a:a.name,b:b.name}),null,null,row);
    }
  }
  function celebrate(id,wedding=false){
    party={ids:[hero().id,id],until:realClock+5};
    const p=get(id),dest=freePoint(p,here(),20);
    if(dest)walk(p,'duet',dest);
    reaction={until:realClock+3,wave:true};
    gameAudio.sound('ui-message',.42);
    if(wedding){
      const e=c.pair(id);e.last=sim.t;e.quiet=0;
      feel(hero(),'newlywed');feel(p,'newlywed');showSay(tr('vow'));
    }
  }
  // A shared activity uses the foreground game action. Wait for its real
  // destination (including the temporary computer desk) before finding a
  // second spot. Cards and player interruptions can't award phantom outings.
  const sharedActions={coRead:'read',coTV:'tv',coGame:'computer',coSnack:'snack',coDance:'dance'};
  function joinActivity(id,key){
    const act=sharedActions[key];
    if(!act||!inHome())return 'busy';
    command(act);
    c.state.joint={id,hero:hero().id,act,until:sim.t+180};
    return '';
  }
  function tickJoint(){
    const job=c.state.joint;if(!job)return false;
    const p=get(job.id);
    if(!p||p.work||!inHome()||job.hero!==hero().id||sim.t>job.until||asleep(p)||
      (sim.windup?.act||sim.act)!==job.act){
      delete c.state.joint;return false;
    }
    if(sim.windup||card||socialBusy())return true;
    const e=c.pair(p.id);
    if(!job.started){
      const at=routePos(sim.route,sim.target);
      const dest=freePoint(p,at,22,true);
      if(!dest||apart(at,dest)>40){
        delete c.state.joint;showHint(tr('noSeat'));return false;
      }
      job.started=true;
      walk(p,job.act==='snack'?'eat':job.act,dest);
    }
    if(p.mode==='walk'||sim.mode!=='act')return true;
    delete c.state.joint;
    if(apart(p,here())>40)return false;
    p.until=sim.actEnd;threads.remember(e,job.act);
    party={ids:[hero().id,p.id],until:realClock+3};
    const theme=({read:'book',tv:'tv',computer:'pc',snack:'meal'})[job.act];
    if(theme)play(e,false,theme);
    else {
      reward(e,{tone:'fun'},2,'fun');
      const row={day:times(),key:'danced',a:hero().name,b:p.name};
      record(row);log(summary(row),null,null,row);
    }
    return true;
  }
  function interact(id,kind){
    const e=c.pair(id),p=get(id);
    if(!e||!p)return 'relation';
    if(p.work)return 'busy';
    if([p,hero()].some(q=>busyActions.includes(action(q))))return 'resting';
    if(sharedActions[kind])return joinActivity(id,kind);
    if(['talk','choice'].includes(kind))return play(e,kind==='choice');
    changeBond(e,e.tension?4:2,'reunited');e.tension=false;
    threads.remember(e);p.upset=0;p.needs.fun=clamp(p.needs.fun+10);sim.needs.fun=clamp(sim.needs.fun+10);
    celebrate(id);
    const row={day:times(),key:'madeUp',a:hero().name,b:p.name};
    record(row);log(summary(row),null,null,row);return '';
  }
  function tick(from,to,dt){
    if(party?.until<realClock)party=null;
    if(lastPlace!==sim.place){
      stop();trail.clear();lastPlace=sim.place;
      for(const p of others())if(p.travel&&!p.work&&!inHome())release(p);
    }
    if(talk&&(talk.place!==sim.place||wiping||phoneHolds()||!!card||sim.mode==='down'||socialBusy()||
        [talk.e.a,talk.e.b].some(id=>asleep(get(id)))))stop();
    if(to<=from||!dt)return;
    for(const p of others())stepMember(p,Math.min(30,to-from));
    if(!talk&&tickJoint())return;
    threads.tick(Math.min(30,to-from),!talk&&!card&&!wiping&&!guideOn&&!ringOf&&!storyLocked()&&!socialBusy()&&
      !homeGuestPresent()&&!lifeFlags.peoplePending&&sim.mode!=='down'&&!phoneHolds());
    if(talk){
      if(realClock<talk.next)return;
      if(talk.i===talk.story.lines.length){stop();return;}
      if(!talk.i&&get(talk.follow).mode==='walk'&&realClock-talk.start<3)return;
      nextLine();return;
    }
    if(to<c.state.nextAt||wiping||cardHolds()||card||guideOn||ringOf||storyLocked()||socialBusy()||homeGuestPresent()||
        sim.mode==='down'||sim.act==='sleep'||atFriendHome()||lifeFlags.peoplePending||peerSpeech.phase!=='idle'||
        window.idleDesk?.blocks('calls')&&document.body.classList.contains('idle-mode'))return;
    c.state.nextAt=to+15;
    const candidates=c.state.pairs.filter(e=>!threads.same(e)&&[e.a,e.b].every(id=>{
      const p=get(id);return !p.work&&(inHome()||p===hero()||p.travel)&&!busyActions.includes(action(p));
    })&&(inHome()||[e.a,e.b].includes(hero().id)));
    if(!candidates.length)return;
    const e=weighted(candidates.map(e=>[e,1+Math.min(4,(to-(e.last??0))/160)+e.bond/80]));
    const choice=[e.a,e.b].includes(hero().id)&&to-c.state.lastCard>=480&&Math.random()<.34&&
      !window.idleDesk?.blocks('choices')&&!window.idleDesk?.blocks('cards');
    if(play(e,choice,null,false)&&choice)play(e,false,null,false);
  }
  function lit(room){return others().some(p=>!asleep(p)&&roomAt(p)===room);}
  return {threads,deck,recap,lit,invalidate,marker,markSwitch(){switchedAt=realClock;},reset,stop,place,release,face,draw,drawTrip,point,occupied,inRoom,hit,tick,record,summary,
    sharedSleep:()=>shared,celebrate,interact,resolve,lines,byId};
}
