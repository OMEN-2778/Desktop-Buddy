function liweiGearStep(phase, piece, direction) {
  const next=phase.map((angle,i)=>(angle+direction*(i===1?-1:1)+8)%8);
  const radial=(next[piece.gear]+piece.tooth)%8;
  const neighbor=radial===0?piece.gear+1:radial===4?piece.gear-1:-1;
  return {phase:next,piece:neighbor>=0&&neighbor<3
    ? {gear:neighbor,tooth:((radial+4)%8-next[neighbor]+8)%8}
    : piece};
}

function liweiRepairArcade({order,ui,element,button,row,note,setBody,sound,later,win,fail}) {
  const level=order.difficulty??2;
  function gears() {
    const draw=liweiRepairRandom(order.seed);
    let phase=[draw(8),draw(8),draw(8)], piece={gear:draw(3),tooth:draw(8)};
    let picking=false, step=0, direction=1, firstTransferStep=null;
    const angles=[...phase], length=[6,9,12,16,20][level-1];
    const stepTime=[540,480,440,410,380][level-1];
    const label=note("请记住并找出亮着的零件最后的位置");
    const track=row("rw-gear-track",[]);
    const discs=[], teeth=[];
    for(let i=0;i<3;i++){
      const base=element("img","rw-gear-disc");base.src=LIWEI_ARCADE_ART.gear;base.alt="";
      const keys=Array.from({length:8},(_,j)=>{
        const key=button(String(j+1),()=>{
          if (!picking) return;
          if (piece.gear===i && piece.tooth===j) win();
          else fail("零件在第 "+(piece.gear+1)+" 个轮的 "+(piece.tooth+1)+" 号齿。");
        },{label:"第 "+(i+1)+" 个轮 "+(j+1)+" 号齿"});
        key.classList.add("rw-gear-tooth");return key;
      });
      teeth.push(keys);discs.push(base);
      track.append(row("rw-gear",[base,...keys]));
    }
    function paint() {
      teeth.forEach((keys,i)=>{
        discs[i].style.transform="rotate("+(angles[i]*45)+"deg)";
        keys.forEach((key,j)=>{
          const angle=(j+angles[i])*Math.PI/4;
          key.style.left=(50+39*Math.cos(angle))+"%";
          key.style.top=(50+39*Math.sin(angle))+"%";
          const holdsPiece=piece.gear===i&&piece.tooth===j;
          const fading=step===firstTransferStep;
          key.classList.toggle("rw-gear-token",holdsPiece&&(firstTransferStep===null||fading));
          key.classList.toggle("rw-gear-token-fading",holdsPiece&&fading);
          key.disabled=!picking;
        });
      });
    }
    function rotate(){
      if(firstTransferStep!==null&&step>=Math.max(length,firstTransferStep+2)){
        picking=true;
        label.textContent="零件停在哪一齿？";
        paint();return;
      }
      // Keep the initial direction until the piece reaches its first mesh.
      if(step===0||(firstTransferStep!==null&&step%(level>=4?4:5)===0)) direction=draw(2)?1:-1;
      const previousGear=piece.gear;
      ({phase,piece}=liweiGearStep(phase,piece,direction));
      for(let i=0;i<3;i++)angles[i]+=direction*(i===1?-1:1);
      step++;
      if(firstTransferStep===null&&piece.gear!==previousGear){
        firstTransferStep=step;
        label.textContent="留意齿轮的转向。";
      }
      paint();
      sound("tick",.16);
      later(rotate,stepTime);
    }
    const start=button("转动齿轮",()=>{
      start.hidden=true;
      later(rotate,stepTime);
    });
    setBody(row("rw-game rw-board-game rw-gears",[label,track,start]));
    paint();
  }

  function conversation() {
    const question=ui.nextQuestion?.()||LIWEI_QUESTION_BANK[level-1][order.seed%LIWEI_QUESTION_BANK[level-1].length];
    const draw=liweiRepairRandom(order.seed ^ Number(question.id.split("-")[1]));
    const choices=[0,1,2];
    for(let i=2;i>0;i--){const j=draw(i+1);[choices[i],choices[j]]=[choices[j],choices[i]];}
    function answer(index){
      const correct=index===0;
      const correction=question.kind==="常识"
        ? ["咦？我核了一遍，应该是","我又查了下，这题是","等等，我抄错了。应该是"]
        : ["我再想想。要不这样好了：","啊，我可能还是更愿意这么做：","这句说不出口，我试试这个："];
      const reaction=["……这话我回去可不敢照说。","你是不是收摊收早了？","我笑归笑，事还得办。","好，笑完咱们说正经的。"];
      const feedback=correct?question.reply:(index===1?reaction[order.seed%reaction.length]+" ":"")+correction[order.seed%correction.length]+question.choices[0];
      setBody(row("rw-game rw-conversation",[row("rw-customer-quote",[note(feedback)]),
        button("继续",()=>{
          ui.answerQuestion?.();
          if(correct)win();
          else fail("这次没帮上忙。");
        })]));
    }
    setBody(row("rw-game rw-conversation",[
      row("rw-customer-quote",[note(question.prompt)]),
      note("你的答案是？"),
      ...choices.map(i=>button(question.choices[i],()=>answer(i))),
    ]));
  }

  function cannon() {
    const draw=liweiRepairRandom(order.seed), offerDraw=liweiRepairRandom(order.seed^0x4531), width=264, height=164;
    const duration=[60,82,105,135,170][level-1], maxHealth=8;
    // Only the center shot carries an element. Side shots and splash never trigger it.
    const elements={
      fire:{name:"余烬弹",detail:"燃烧 2 秒，重复命中只刷新",ranked:"提高燃烧伤害",icon:"spark",color:"#ff9a5f"},
      ice:{name:"霜纹弹",detail:"冻结短瞬，重型敌人抗冻",ranked:"延长冻结，仍有冷却",icon:"chill",color:"#a7eef4"},
      shock:{name:"弧光弹",detail:"电弧跳向附近一个敌人",ranked:"电弧可跳向两个敌人",icon:"bolt",color:"#f2df84"},
      acid:{name:"蚀刻弹",detail:"破甲 2 秒，后续直击增伤",ranked:"提高破甲增伤",icon:"battery",color:"#a8db84"},
    };
    const elementalSpecs=Object.entries(elements).map(([key,element])=>[
      element.name,element.detail,element.icon,g=>{g.elements[key]=(g.elements[key]||0)+1;},
      g=>(g.elements[key]||0)<2,element.ranked,key,
    ]);
    const specs=[
      ["动力线圈","每发伤害 +1.4","coil",g=>g.damage+=1.4],
      ["连发机匣","射速提高 22%","runner",g=>g.reload=Math.max(.115,g.reload*.82),g=>g.reload>.116],
      ["分束镜","多发一枚侧弹","piercer",g=>g.split++,g=>g.split<5],
      ["冷凝涂层","命中后减慢敌人","chill",g=>g.slow=Math.min(.58,g.slow+.16),g=>g.slow<.58],
      ["蓄电线","获得的电量增加 22%","battery",g=>g.gain+=.22],
      ["补给箱","恢复 3 点耐久","guard",g=>g.hp=Math.min(maxHealth,g.hp+3),g=>g.hp<maxHealth],
      ["扩散弹头","弹丸溅射范围扩大","spark",g=>g.splash=Math.min(27,g.splash+8),g=>g.splash<27],
    ];
    const canvas=element("canvas","rw-cannon-canvas");
    canvas.width=width;canvas.height=height;
    canvas.setAttribute("aria-label","炮台战斗画面");
    const ctx=canvas.getContext("2d");
    ctx.imageSmoothingEnabled=false;
    const sprites=Object.fromEntries(Object.entries(LIWEI_ARCADE_ART).map(([key,src])=>{
      const image=new Image();image.src=src;return [key,image];
    }));
    const ammo=note("");ammo.hidden=true;
    const opening=note("尝试解决所有问题…开火！");
    const hud=note(""), gauge=element("progress","rw-cannon-gauge"), controls=row("rw-cannon-controls",[]);
    gauge.setAttribute("aria-label","升级电量");
    const offers=row("rw-cannon-offers",[]);
    offers.hidden=true;
    const pause=button("暂停",()=>{paused=!paused;pause.textContent=paused?"继续":"暂停";});
    pause.hidden=true;
    const start=button("启动炮台",()=>{running=true;opening.remove();pause.hidden=false;start.hidden=true;});
    const enemies=[],bullets=[],effects=[];
    const gun={damage:2.6,reload:.50,hp:maxHealth,split:1,slow:0,gain:1,splash:0,elements:{},cycle:0};
    let stopped=false,running=false,paused=false,choosing=false,anim=0,last=0,time=0,spawnIn=.6,fireIn=0,experience=0,rank=1,threshold=5,angle=-Math.PI/2;
    setBody(row("rw-game rw-board-game rw-cannon",[
      row("rw-cannon-status",[liweiRepairIcon("bolt"),hud,controls]),ammo,gauge,row("rw-cannon-field",[canvas,offers]),opening,
    ]));
    controls.append(start,pause);
    function shoot() {
      const target=enemies.reduce((best,e)=>!best||Math.hypot(e.x-width/2,e.y-height+13)<Math.hypot(best.x-width/2,best.y-height+13)?e:best,null);
      if(!target)return;
      const lead=Math.hypot(target.x-width/2,target.y-height+13)/235;
      const speed=target.frozen>time?0:target.v*(target.slow>0?1-gun.slow:1);
      const magazines=Object.keys(gun.elements);
      const element=magazines.length?magazines[gun.cycle++%magazines.length]:null;
      angle=Math.atan2(target.y+lead*speed-height+13,target.x-width/2);
      for(let i=0;i<gun.split;i++){
        const side=i%2?1:-1;
        const heading=angle+side*Math.ceil(i/2)*.16;
        bullets.push({x:width/2,y:height-13,dx:Math.cos(heading)*235,dy:Math.sin(heading)*235,element:i===0?element:null,rank:gun.elements[element]||0});
      }
      effects.push({x:width/2,y:height-15,life:.09,color:"#ffe5a8"});
      sound("tick",.13);
      fireIn=gun.reload;
    }
    function spawn(){
      const progress=time/duration;
      const heavy=progress>.27 && draw(100)<12+level*2+progress*12;
      const fast=!heavy&&progress>.18&&draw(100)<24;
      const hp=(heavy?6:fast?2:3)+progress*(2+level*.94)+progress*progress*level*(level>=4?2:.6);
      enemies.push({x:13+draw(width-26),y:-9,hp,max:hp,heavy,fast,v:(heavy?9:fast?21:14)+(level-1)*.75+progress*6,slow:0});
      spawnIn=(1.40-level*.034-progress*(.25+level*.055))*(0.78+draw(44)/100);
    }
    function elementHit(hit,bullet){
      const {element,rank}=bullet;
      if(element==="fire"){
        hit.burning=time+2;
        hit.burnRate=rank===2?2.15:1.55;
      }else if(element==="ice" && time>=(hit.freezeAgain||0)){
        hit.frozen=time+(rank===2?.75:.52)*(hit.heavy?.55:1);
        hit.freezeAgain=time+2.5;
      }else if(element==="shock" && time>=(hit.shockAgain||0)){
        hit.shockAgain=time+.65;
        const nearby=enemies.filter(enemy=>enemy!==hit&&enemy.hp>0&&Math.hypot(enemy.x-hit.x,enemy.y-hit.y)<38);
        for(const target of nearby.slice(0,rank)){
          target.hp-=1.6;
          effects.push({x:target.x,y:target.y,life:.24,color:elements.shock.color,link:hit});
        }
      }else if(element==="acid"){
        hit.etched=time+2;
        hit.weakness=rank===2?.22:.13;
      }
    }
    function levelUp(){
      if(experience<threshold)return;
      experience-=threshold;rank++;threshold=4+Math.ceil(rank*1.13);
      choosing=true;
      const pool=[...specs,...elementalSpecs].filter(([, , , , allowed])=>!allowed||allowed(gun));
      const offensive=pool.filter(spec=>[specs[0],specs[1],specs[2],specs[6]].includes(spec));
      const first=offensive[offerDraw(offensive.length)];
      pool.splice(pool.indexOf(first),1);
      const candidates=pool.filter(spec=>spec[6]);
      const special=candidates.length?candidates[offerDraw(candidates.length)]:pool[offerDraw(pool.length)];
      pool.splice(pool.indexOf(special),1);
      const pick=[first,special,pool[offerDraw(pool.length)]];
      offers.replaceChildren(element("strong","","强化炮台"),...pick.map(([name,detail,icon,apply, ,ranked,key])=>{
        const title=key&&gun.elements[key]?name+" Ⅱ":name;
        const option=button(title,()=>{
          apply(gun);choosing=false;offers.hidden=true;sound("select");
          const loaded=Object.entries(gun.elements);
          ammo.hidden=!loaded.length;
          ammo.textContent=loaded.map(([id,count])=>elements[id].name+(count===2?" Ⅱ":"")).join(" · ");
        },{label:title,info:title===name?detail:ranked});
        option.prepend(liweiRepairIcon(icon));
        return option;
      }));
      offers.hidden=false;
    }
    function update(dt){
      time+=dt;
      spawnIn-=dt;fireIn-=dt;
      if(time<=duration&&spawnIn<=0)spawn();
      if(fireIn<=0)shoot();
      for(const e of enemies){
        e.slow=Math.max(0,e.slow-dt);
        if(e.burning>time)e.hp-=e.burnRate*dt;
        if(!(e.frozen>time))e.y+=e.v*dt*(e.slow>0?1-gun.slow:1);
      }
      for(let i=bullets.length-1;i>=0;i--){
        const b=bullets[i];b.x+=b.dx*dt;b.y+=b.dy*dt;
        const hit=enemies.find(e=>e.hp>0&&Math.hypot(e.x-b.x,e.y-b.y)<(e.heavy?9:6));
        if(hit){
          hit.hp-=gun.damage*(hit.etched>time?1+hit.weakness:1);hit.slow=1.2;
          if(b.element && hit.hp>0)elementHit(hit,b);
          if(gun.splash)for(const e of enemies)if(e!==hit&&Math.hypot(e.x-hit.x,e.y-hit.y)<gun.splash)e.hp-=gun.damage*.55;
          effects.push({x:hit.x,y:hit.y,life:.23,color:elements[b.element]?.color||"#e8ad72"});bullets.splice(i,1);
        }else if(b.y< -10||b.x< -10||b.x>width+10)bullets.splice(i,1);
      }
      for(let i=enemies.length-1;i>=0;i--){
        const e=enemies[i];
        if(e.hp<=0){experience+=gun.gain;effects.push({x:e.x,y:e.y,life:.35,color:"#b9efbd"});enemies.splice(i,1);}
        else if(e.y>height-10){gun.hp=Math.max(0,gun.hp-(e.heavy&&level===5?2:1));enemies.splice(i,1);}
      }
      for(let i=effects.length-1;i>=0;i--)if((effects[i].life-=dt)<=0)effects.splice(i,1);
      if(gun.hp<=0){fail("炮台耐久耗尽。");return;}
      if(time>=duration&&!enemies.length){win();return;}
      levelUp();
    }
    function sprite(key,x,y,w,h){
      if(sprites[key]?.complete&&sprites[key].naturalWidth)ctx.drawImage(sprites[key],Math.round(x),Math.round(y),w,h);
    }
    function render(){
      ctx.fillStyle="#1d2932";ctx.fillRect(0,0,width,height);
      ctx.fillStyle="#233941";ctx.fillRect(10,0,width-20,height-11);
      ctx.fillStyle="#34484b";
      for(let x=6;x<width;x+=13)for(let y=4;y<height-15;y+=13)ctx.fillRect(x,y,1,1);
      for(const x of [7,width-8]){
        ctx.fillStyle="#536765";ctx.fillRect(x,0,1,height-10);
        for(let y=5;y<height-15;y+=16){
          ctx.fillStyle=(Math.floor(time*8)+y/16)%4<1?"#b6cf9b":"#627867";
          ctx.fillRect(x-3,y,2,4);
        }
      }
      ctx.fillStyle="#1b252e";ctx.fillRect(0,height-10,width,10);
      ctx.fillStyle="#6b7163";ctx.fillRect(0,height-10,width,1);
      for(let x=4;x<width;x+=12){
        ctx.fillStyle=x%24===4?"#a87a55":"#745a4a";
        ctx.fillRect(x,height-6,5,2);
      }
      for(const e of enemies){
        const size=e.heavy?18:13;
        sprite(e.heavy?"heavy":"drone",e.x-size/2,e.y-size/2,size,size);
        ctx.fillStyle=e.frozen>time?elements.ice.color:e.burning>time?elements.fire.color:e.etched>time?elements.acid.color:e.fast?"#ffe1a0":"#dc9469";
        if(Math.floor(time*12+e.x)%4<2)ctx.fillRect(Math.round(e.x)-1,Math.round(e.y-size/2)-2,2,e.fast?4:2);
        ctx.fillStyle=e.slow>0?"#b4e6d6":"#efac87";ctx.fillRect(Math.round(e.x-size/2),Math.round(e.y+size/2+2),Math.max(1,Math.round(size*e.hp/e.max)),1);
      }
      for(const b of bullets){
        ctx.fillStyle="#b67759";
        ctx.fillRect(Math.round(b.x-b.dx*.023),Math.round(b.y-b.dy*.023),2,2);
        ctx.fillStyle=elements[b.element]?.color||"#fff0b5";
        ctx.fillRect(Math.round(b.x),Math.round(b.y),3,3);
      }
      for(const fx of effects){
        ctx.fillStyle=fx.color;
        if(fx.link){
          ctx.strokeStyle=fx.color;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(fx.link.x,fx.link.y);
          ctx.lineTo((fx.x+fx.link.x)/2+3,(fx.y+fx.link.y)/2-3);ctx.lineTo(fx.x,fx.y);ctx.stroke();
        }
        const range=Math.floor((.35-fx.life)*14);
        for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1]])ctx.fillRect(Math.round(fx.x+x*range),Math.round(fx.y+y*range),2,2);
      }
      ctx.strokeStyle="#e4c98f";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(width/2,height-12);
      ctx.lineTo(width/2+Math.cos(angle)*12,height-12+Math.sin(angle)*12);ctx.stroke();
      sprite("turret",width/2-9,height-17,18,16);
      const text="耐久 "+gun.hp+"/"+maxHealth+"　等级 "+rank+"　"+Math.max(0,Math.ceil(duration-time))+" 秒";
      if(hud.textContent!==text)hud.textContent=text;
      gauge.max=threshold;gauge.value=experience;
      if(paused&&!choosing){ctx.fillStyle="#1a172ca0";ctx.fillRect(0,0,width,height);ctx.fillStyle="#fff0c6";ctx.textAlign="center";ctx.font="13px sans-serif";ctx.fillText("已暂停",width/2,height/2);}
    }
    function tick(now){
      const dt=last?Math.min(.035,(now-last)/1000):0;
      last=now;
      if(running&&!paused&&!choosing&&!document.hidden)update(dt);
      if(stopped||!ui.alive())return;
      render();
      anim=requestAnimationFrame(tick);
    }
    anim=requestAnimationFrame(tick);
    return ()=>{stopped=true;cancelAnimationFrame(anim);};
  }

  return {gears,conversation,cannon};
}
