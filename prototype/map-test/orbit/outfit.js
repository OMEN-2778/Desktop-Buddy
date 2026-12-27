// Keep the exhaust inside the collision radius, even at full thrust.
function orbitExhaust(g,x,y,n){
  const tail=[0,2,1,3][n];
  for(const [width,h,c] of [[6,10+tail,'#1880ff'],[4,8+tail,'#46f4ff'],[2,6+tail,'#fff']]){
    g.fillStyle=c;
    for(let j=0;j<h;j++){
      const w=Math.ceil(width*(1-(j/h)**1.6));
      g.fillRect(x-w,y+j,2*w,1);
    }
  }
}

function createOrbitOutfit(art,launch,onCancel){
  const panels=document.createElement('div');
  panels.id='orbitOutfit';panels.hidden=true;
  panels.innerHTML=`<section role="dialog" aria-label="起飞准备">
    <div class="orbit-sample"><canvas width="80" height="80"></canvas><span></span></div>
    <div class="orbit-options">
      <strong>火箭涂装</strong>
      <div data-paints role="group" aria-label="火箭涂装"></div>
      <strong>飞行速度</strong>
      <div data-rates role="group" aria-label="飞行速度"></div>
      <div class="orbit-confirm"><button type="button" data-cancel>取消</button><button type="button" data-start>确认起飞</button></div>
    </div>
  </section>`;
  view.after(panels);
  const find=sel=>panels.querySelector(sel);
  const g=find('canvas').getContext('2d');g.imageSmoothingEnabled=false;
  const rates={'慢速':.55,'标准':1,'快速':1.6};
  let paint,rate;
  function choose(key,value){
    if(key==='paints'){
      paint=value;
      art.rocket=art['rocket'+paint];art.pod=art['pod'+paint];
      find('span').textContent=paint;
    }else rate=rates[value];
    for(const b of find('[data-'+key+']').children)b.setAttribute('aria-pressed',String(b.value===value));
  }
  for(const [key,options] of [['paints',ORBIT_PAINTS],['rates',rates]]){
    for(const [name,value] of Object.entries(options)){
      const b=document.createElement('button');
      b.type='button';b.value=name;b.title=name;b.setAttribute('aria-label',name);
      if(key==='paints'){
        b.style.setProperty('--base',value[1]);b.style.setProperty('--lite',value[2]);
      }else b.textContent=name;
      b.onclick=()=>{choose(key,name);orbitSound('lock');};
      find('[data-'+key+']').append(b);
    }
  }
  function hide(){panels.hidden=true;}
  function reset(){
    hide();
    const pref=lifeFlags.orbit?.rocket;
    choose('paints',Object.hasOwn(ORBIT_PAINTS,pref?.paint)?pref.paint:'海蓝');
    choose('rates',Object.keys(rates).find(k=>rates[k]===pref?.rate)||'标准');
  }
  function cancel(){reset();onCancel();}
  function place(){
    if(panels.hidden)return;
    Object.assign(panels.style,{left:view.offsetLeft+'px',top:view.offsetTop+'px',
      width:view.offsetWidth+'px',height:view.offsetHeight+'px'});
  }
  const observer=new ResizeObserver(place);
  observer.observe(view);
  observer.observe(view.parentElement);
  function open(){
    reset();panels.hidden=false;place();
    find('[aria-pressed=true]').focus({preventScroll:true});
  }
  function preview(k){
    const phase=reduceMotionUI?0:k;
    g.fillStyle='#113365';g.fillRect(0,0,80,80);
    for(let i=0;i<32;i++){
      g.fillStyle=i%3?'#5591cb':'#c1efff';
      g.fillRect(i*47%80,Math.floor((13*i+phase*rate*(i%3+1)*10)%80),1,i%3?1:2);
    }
    g.save();g.translate(40,38+Math.round(Math.sin(phase*3)*2));
    orbitExhaust(g,0,25,Math.floor(phase*15)%4);
    g.drawImage(art.pod,-23,-26);
    g.beginPath();g.arc(-.5,-1,11.5,0,2*Math.PI);g.clip();
    g.drawImage(dollCanvas({expr:phase%4>3.86?'blink':'happy',look:1,bob:0,sway:0},'sit'),-10,-12);
    g.restore();
  }
  find('[data-cancel]').onclick=cancel;
  find('[data-start]').onclick=()=>{
    orbitHistory().rocket={paint,rate};
    hide();launch();
  };
  panels.addEventListener('pointerdown',e=>e.stopPropagation());
  panels.addEventListener('click',e=>e.stopPropagation());
  return {open,preview,hide,reset,cancel,get rate(){return rate;}};
}
