// One logical pivot and lamp clock for the pad, fitting room and desktop.
// Keep the pilot upright behind the window when the shell rolls.
function orbitCraft(g,art,x,y,t,angle=0,pilot=true,hot=false,alarm=false,back=false){
  const u=art.saucer,n=reduceMotionUI?0:Math.floor(t*14)%4;
  g.save();g.translate(x,y);g.rotate(angle);
  if(hot){
    if(back&&!u)g.rotate(Math.PI);
    if(u){
      for(let i=-1;i<=1;i++){
        g.fillStyle='#7ee9ff80';g.fillRect(i*9-2,13,5,17+n);
        g.fillStyle='#d6ffff';g.fillRect(i*9,15,1,16+n);
      }
    }else orbitExhaust(g,0,27,n);
    if(back&&!u)g.rotate(Math.PI);
  }
  g.drawImage(art.pod,-32,-32);
  if(u)for(let i=0;i<3;i++){
    const on=reduceMotionUI||Math.floor(t*4)%3===i,a=(i-1)*20,b=i===1?14:10;
    g.fillStyle=on?'#ffcf62':'#7db1ce';g.fillRect(a-3,b-1,7,3);g.fillRect(a-2,b,5,3);
    g.fillStyle=on?'#fffdd2':'#b3e2ee';g.fillRect(a-1,b,3,2);
  }
  if(pilot){
    g.beginPath();
    for(let j=u?-15:-10;j<=(u?4:10);j++){
      const w=Math.round(Math.sqrt(Math.max(1,u?169-(j+2)**2:121-j*j)));
      g.rect(-w,j,2*w+1,1);
    }
    g.clip();g.translate(0,u?-5:0);g.rotate(-angle);
    const dollImg=dollCanvas({expr:alarm?'surprise':t%4<.13?'blink':'happy',look:1,bob:0,sway:0,wave:null},'sit');
    g.drawImage(dollImg,-10,-12);
    g.fillStyle='#dfffffaa';g.fillRect(-9,-6,2,4);g.fillRect(-7,-8,3,2);
  }
  g.restore();
}
function createOrbitOutfit(art,launch,onCancel){
  const panels=document.createElement('div');
  panels.id='orbitOutfit';panels.hidden=true;
  panels.innerHTML=`<section role="dialog" aria-label="起飞准备">
    <div class="orbit-sample"><canvas width="80" height="80"></canvas><span></span></div>
    <div class="orbit-options">
      <div data-hulls role="group" aria-label="飞船造型"></div>
      <div data-paints role="group" aria-label="船身颜色"></div>
      <div data-rates role="group" aria-label="飞行速度"></div>
      <div class="orbit-confirm"><button type="button" data-cancel>取消</button><button type="button" data-start>确认起飞</button></div>
    </div>
  </section>`;
  view.after(panels);
  const find=sel=>panels.querySelector(sel);
  const g=find('canvas').getContext('2d');g.imageSmoothingEnabled=false;
  const rates={'慢速':.55,'标准':1,'快速':1.6,'四档':2.2,'五档':3};
  let paint,rate,shape;
  function choose(key,value){
    if(key==='paints')paint=value;
    else if(key==='hulls')shape=value;
    else rate=rates[value];
    art.saucer=shape==='飞碟';
    art.pod=art[(art.saucer?'ufo':'pod')+paint];
    find('span').textContent=paint+' · '+shape;
    for(const b of find('[data-'+key+']').children){
      b.setAttribute('aria-pressed',String(b.value===value));
      if(key==='rates')b.classList.toggle('lit',rates[b.value]<=rate);
    }
  }
  for(const [key,options] of [['paints',ORBIT_PAINTS],['hulls',{'火箭':0,'飞碟':1}],['rates',rates]]){
    for(const [name,value] of Object.entries(options)){
      const b=document.createElement('button');
      b.type='button';b.value=name;b.title=name;b.setAttribute('aria-label',name);
      if(key==='paints'){
        b.style.setProperty('--base',value[1]);b.style.setProperty('--lite',value[2]);
      }else if(key==='rates'){
        b.title='飞行速度 · '+value+' 倍';b.setAttribute('aria-description',b.title);
      }else b.textContent=name;
      b.onclick=()=>{choose(key,name);orbitSound('lock');preview(orbitPort.state.clock);};
      find('[data-'+key+']').append(b);
    }
  }
  function hide(){panels.hidden=true;}
  function reset(){
    hide();
    const pref=lifeFlags.orbit?.rocket;
    choose('paints',Object.hasOwn(ORBIT_PAINTS,pref?.paint)?pref.paint:'海蓝');
    choose('hulls',pref?.shape==='ufo'?'飞碟':'火箭');
    choose('rates',Object.keys(rates).find(k=>rates[k]===pref?.rate)||'标准');
  }
  function cancel(){reset();onCancel();}
  function place(){
    if(panels.hidden)return;
    Object.assign(panels.style,{left:view.offsetLeft+'px',top:view.offsetTop+'px',
      width:view.offsetWidth+'px',height:view.offsetHeight+'px'});
  }
  const observer=new ResizeObserver(place);
  observer.observe(view);observer.observe(view.parentElement);
  function open(){
    reset();panels.hidden=false;place();preview(0);
    find('[aria-pressed=true]').focus({preventScroll:true});
  }
  function preview(k){
    const phase=reduceMotionUI?0:k;
    g.fillStyle='#202747';g.fillRect(0,0,80,80);
    for(let i=0;i<40;i++){
      g.fillStyle=i%3?'#626fa0':'#d2fcff';
      g.fillRect(i*47%80,Math.floor((13*i+phase*rate*(i%3+1)*8)%80),1,i%3?1:Math.ceil(rate*1.5));
    }
    orbitCraft(g,art,40,37+Math.round(Math.sin(phase*3)*2),phase,0,true,true);
  }
  find('[data-cancel]').onclick=cancel;
  find('[data-start]').onclick=()=>{
    orbitHistory().rocket={paint,rate,...(art.saucer?{shape:'ufo'}:{})};
    hide();launch();
  };
  panels.addEventListener('pointerdown',e=>e.stopPropagation());
  panels.addEventListener('click',e=>e.stopPropagation());
  return {open,preview,hide,reset,cancel,get rate(){return rate;}};
}
