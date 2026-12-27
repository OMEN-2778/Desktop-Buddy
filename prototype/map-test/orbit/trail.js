// One small reusable sprite per puff. Nothing paints (or receives input)
// across the empty parts of a multi-monitor desktop.
function createOrbitTrail(stage){
  const pool=[];
  let head=0,credit=0;
  function sprite(i){
    const el=document.createElement('canvas');
    el.width=el.height=16;el.className='orbit-vapour';
    el.setAttribute('aria-hidden','true');
    const g=el.getContext('2d');
    // Cool shadow, pearl middle and stepped highlights on three lobes.
    for(const [x,y,r] of [[5,9,3],[10,8,4],[7,6,3+i%2]]){
      for(let j=-r;j<=r;j++){
        const w=Math.round(Math.sqrt(r*r-j*j+.6));
        g.fillStyle=j>r/2?'#88acd8':j<-r/2?'#fbffff':'#cce6fa';
        g.fillRect(x-w,y+j,2*w+1,1);
      }
    }
    g.fillStyle='#eeffff';g.fillRect(1,4,2,2);g.fillRect(13,12,1,1);
    g.fillStyle='#a6d9f5';g.fillRect(4,13,2,2);
    if(i%3===0){
      g.clearRect(0,0,16,16);
      g.fillStyle='#7fdefc';g.fillRect(6,6,4,4);g.fillRect(2,13,2,2);
      g.fillStyle='#fffde0';g.fillRect(7,4,2,8);g.fillRect(4,7,8,2);
    }
    stage.prepend(el);
    return {el};
  }
  function clear(){
    credit=0;
    for(const p of pool){p.life=0;p.el.hidden=true;}
  }
  function update(dt,b,scale,fromX,fromY){
    const fast=b.mode==='super'||b.mode==='reverse';
    const idle=b.mode==='drift'||(b.mode==='track'&&Math.hypot(b.vx,b.vy)<55);
    const backwards=b.mode==='reverse'||b.mode==='brake';
    const angle=b.angle+(backwards?Math.PI:0),nx=-Math.sin(angle),ny=Math.cos(angle);
    const distance=Math.hypot(b.x-fromX,b.y-fromY);
    // Space emissions in both time and distance, even at the fastest speed.
    const count=dt*(idle?5:fast?30:20)+distance/(scale*(idle?15:6));
    credit+=count;
    while(credit>=1){
      credit--;
      const f=credit/count,i=head++%72,p=pool[i]??(pool[i]=sprite(i));
      const side=(Math.random()-.5)*(fast?10:6),spread=(Math.random()-.5)*32;
      const kick=idle?9:fast?61:38;
      p.x=b.x+(fromX-b.x)*f+(nx*30-ny*side)*scale;
      p.y=b.y+(fromY-b.y)*f+(ny*30+nx*side)*scale;
      p.dx=(nx*kick-ny*spread)*scale;p.dy=(ny*kick+nx*spread)*scale;
      p.size=scale*(.62+Math.random()*.44)*(idle?.54:fast?1.2:1);
      p.life=p.max=(.48+Math.random()*.37)*(fast?1.14:1);
      p.alpha=idle?.32:i%3===0?1:.8;
      p.el.hidden=false;
    }
    for(const p of pool){
      if(p.life<=0)continue;
      p.life-=dt;
      if(p.life<=0){p.el.hidden=true;continue;}
      const t=1-p.life/p.max;
      p.x+=p.dx*dt*(1-t);p.y+=(p.dy*(1-t)-12*t)*dt;
      const size=p.size*(.46+1.2*t);
      p.el.style.transform='translate('+Math.round(p.x-8)+'px,'+Math.round(p.y-8)+'px) scale('+size+')';
      p.el.style.opacity=p.alpha*(1-t)**1.4;
    }
  }
  return {clear,update};
}
