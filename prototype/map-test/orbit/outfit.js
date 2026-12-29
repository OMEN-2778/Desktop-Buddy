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
  panels.innerHTML=`<section role="dialog">
    <div class="orbit-sample"><canvas width="80" height="80"></canvas><span></span></div>
    <div class="orbit-options">
      <div data-hulls role="group"></div>
      <div data-paints role="group"></div>
      <div class="orbit-gauge"><div data-rates role="group"></div><output></output></div>
      <div class="orbit-confirm"><button type="button" data-cancel></button><button type="button" data-start></button></div>
    </div>
  </section>`;
  view.after(panels);
  const find=sel=>panels.querySelector(sel);
  const g=find('canvas').getContext('2d');g.imageSmoothingEnabled=false;
  // Flight instruments are drawn at sprite resolution. Only the live viewport
  // moves every frame. Buttons repaint on a selection or a language change.
  function sprite(width,height){
    const el=document.createElement('canvas');
    el.width=width;el.height=height;el.setAttribute('aria-hidden','true');
    return el;
  }
  function brush(canvas){
    const ctx=canvas.getContext('2d');
    return (color,x,y,w=1,h=1)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  }
  function glyph(name){
    const img=sprite(15,15),dot=brush(img);
    const palette={x:'#48425e',s:'#878aa9',w:'#fffcf5',b:'#65bbdf',l:'#c9f4ff',r:'#e06c70',a:'#ffc869',m:'#55b298',d:'#bf7649'};
    const rows={
      rocket:[
        '.......x.......','......xrx......','.....xrrrx.....','....xwwwwsx....','....xwxxxwx....',
        '....xxlbbxx....','....xxbbbxx....','....xwxxxwx....','...rxwwwwsxr...','..xrxwwwssxrx..',
        '..xrrxxxxxrrx..','..xxx.....xxx..','.....adada.....','......aaa......','.......a.......'],
      ufo:[
        '...............','......xxx......','....xxllbxx....','...xllbbbsbx...','...xlbbbbbbs...',
        '..xxxxxxxxxxx..','.xwwwwwwwwwwsx.','xrrrrrrrrrrrrrx','xraarrrarrraarx','.xsssssssssssx.',
        '..xxxxxxxxxxx..','....b..b..b....','....l..b..l....','.......l.......','...............'],
      speed:[
        '...............','.....xxxxx.....','...xxwwwwwxx...','..xwwwwxwwwrx..','.xwmwwwwwwwrrx.',
        '.xwwwwwwwwxwwx.','xwwwwwwwwxdwwwx','xmmwwwwwxdwwwrx','xwwwwwwxdwwwwwx','xswwwwxxxwwwwsx',
        'xswwwwxaxwwwwsx','.xswwwxxxwwwsx.','.xxxxxxxxxxxxx.','...............','...............'],
      launch:[
        '...............','...........xxx.','........xxxlbx.','......xxwllbbx.','....xxwwwwbbx..',
        '..xxwwwwwbbx...','.xwwwwwwbssx...','..xxwwbbwwx....','....xxbwwwx....','....xbbxwx.....',
        '...xbxxxwx.....','...xx...x......','...............','...............','...............']
    }[name];
    rows.forEach((line,y)=>[...line].forEach((k,x)=>{if(palette[k])dot(palette[k],x,y);}));
    return img;
  }
  function keycap(img,colors,selected){
    const [edge,body,light]=colors,dot=brush(img),w=img.width,h=img.height;
    for(let y=0;y<h;y++){
      const d=Math.min(y,h-y-1),pad=d===0?3:d===1?1:0;
      dot(edge,pad,y,w-2*pad);
      if(!d)continue;
      const cut=d===1?3:d===2?2:1;
      dot(y<4?light:body,cut,y,w-2*cut);
      if(y===h-2)dot('#21174133',cut,y,w-2*cut);
    }
    dot('#ffffffc9',3,1,w-6);dot('#ffffffa0',2,2,2);
    if(selected){
      if(h>10){
        for(const dy of [1,0]){
          const ink=dy?'#33284dc0':'#fffefa';
          for(let i=0;i<4;i++)dot(ink,4+i,7+i+dy,2,2);
          for(let i=0;i<7;i++)dot(ink,7+i,10-i+dy,2,2);
        }
      }else dot('#fff5db',4,3,w-8);
    }
  }
  // The planet and crater rims stay behind the exhaust, including on UFOs.
  const horizon=sprite(80,80),rock=brush(horizon);
  ['#252f53','#2b385e','#35446d','#445781','#566990'].forEach((c,i)=>rock(c,0,i*16,80,16));
  for(let y=-7;y<=7;y++){
    const r=Math.round(Math.sqrt(53-y*y));
    rock('#87c7ec',13-r,13+y,r*2+1);
    if(r>1)rock(y<3?'#468acb':'#3a609f',14-r,13+y,r*2-2);
  }
  rock('#89c9b6',10,8,5,2);rock('#73bca8',9,10,4,2);rock('#9ed5c4',11,11,4);
  rock('#74bda8',13,13,2,4);rock('#9bcdb9',14,13,3,2);rock('#73bca8',7,14,2,2);
  rock('#d2f4ff',10,6,6);rock('#d2f4ff',7,8,3);rock('#e3fcff',5,11,6);rock('#e3fcff',9,12,3);
  rock('#e3fcff',16,9,5);rock('#bddcf0',17,15,3);rock('#a7cbea',9,19,4);
  for(let x=0;x<80;x++){
    const y=69+Math.floor((x-27)**2/300);
    rock('#d4ddef',x,y,1,80-y);rock('#b1bcd5',x,y+2,1,10);rock('#98a4c6',x,y+6,1,7);
  }
  for(const [x,y,w]of [[2,74,9],[16,71,6],[21,77,12],[42,73,5],[54,75,10],[66,79,4]]){
    rock('#dbe2f4',x,y,w,2);rock('#8691af',x+1,y,w-2);rock('#a1adc8',x+2,y+1,w-4);
  }
  const rates={'慢速':.55,'标准':1,'快速':1.6,'四档':2.2,'五档':3};
  const gauge=find('.orbit-gauge');
  gauge.prepend(glyph('speed'));
  let paint,rate,shape;
  function choose(key,value){
    if(key==='paints')paint=value;
    else if(key==='hulls')shape=value;
    else rate=rates[value];
    if(key==='rates')find('output').textContent=rate+'×';
    art.saucer=shape==='飞碟';
    art.pod=art[(art.saucer?'ufo':'pod')+paint];
    refreshSummary();
    for(const b of find('[data-'+key+']').children){
      b.setAttribute('aria-pressed',String(b.value===value));
      if(key==='paints')keycap(b.firstChild,ORBIT_PAINTS[b.value],b.value===value);
      if(key==='rates'){
        const lit=rates[b.value]<=rate,selected=b.value===value;
        b.classList.toggle('lit',lit);
        keycap(b.firstChild,selected?['#ad633c','#f8b465','#ffe29b']:lit?['#357366','#65b6a2','#aeecd3']:
          ['#9994a9','#d5d6de','#e9e9f0'],selected);
      }
    }
  }
  for(const [key,options] of [['paints',ORBIT_PAINTS],['hulls',{'火箭':0,'飞碟':1}],['rates',rates]]){
    for(const name of Object.keys(options)){
      const b=document.createElement('button');
      b.type='button';b.value=name;
      if(key==='paints')b.append(sprite(20,16));
      if(key==='rates')b.append(sprite(19,8));
      b.onclick=()=>{choose(key,name);orbitSound('lock');preview(orbitPort.state.clock);};
      find('[data-'+key+']').append(b);
    }
  }
  function refreshSummary(){
    if(paint&&shape)find('span').textContent=travelText('summary',{
      paint:travelText('paint.'+paint),ship:travelText('ship.'+shape)
    });
  }
  function refreshLabels(){
    find('section').setAttribute('aria-label',travelText('outfit'));
    find('[data-cancel]').textContent=travelText('cancel');
    find('[data-start]').replaceChildren(glyph('launch'),travelText('start'));
    for(const [group,kind] of [['paints','paint'],['hulls','ship'],['rates','rate']]){
      const row=find('[data-'+group+']');
      row.setAttribute('aria-label',travelText(group));
      for(const b of row.children){
        const label=travelText(kind+'.'+b.value);
        b.setAttribute('aria-label',label);
        b.title=label;
        if(kind==='ship')b.replaceChildren(glyph(b.value==='火箭'?'rocket':'ufo'),label);
        if(kind==='rate'){
          b.title=travelText('speed',{rate:rates[b.value]});
          b.setAttribute('aria-description',b.title);
        }
      }
    }
    refreshSummary();
  }
  refreshLabels();
  window.addEventListener('buddy:language',refreshLabels);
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
    g.drawImage(horizon,0,0);
    for(let i=0;i<40;i++){
      const x=i*47%80,y=Math.floor((13*i+phase*rate*(i%3+1)*8)%69);
      if((x-13)**2+(y-13)**2<90||y>65)continue;
      g.fillStyle=i%3?'#9aaadb':'#d2fcff';
      g.fillRect(x,y,1,i%3?1:Math.ceil(rate*1.5));
    }
    for(const [x,y]of [[66,13],[10,47],[58,56]]){
      const r=1+Math.round((1+Math.sin(3*phase+x))*.5);
      g.fillStyle='#9ecaf3';g.fillRect(x-r,y,2*r+1,1);g.fillRect(x,y-r,1,2*r+1);
      g.fillStyle='#fffad4';g.fillRect(x,y,1,1);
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
