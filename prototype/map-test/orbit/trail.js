// Pool the particles. Detached lights and souvenirs cannot capture the mouse.
function createOrbitTrail(stage){
  const pool=[],drops=[];
  let head=0,credit=0,wait=4,sources;
  function sprite(i,ufo){
    const el=document.createElement('canvas');
    el.width=el.height=20;el.className='orbit-vapour';
    el.setAttribute('aria-hidden','true');
    const g=el.getContext('2d');
    if(ufo){
      for(const [w,c] of [[3,'#69b6ff55'],[2,'#51ebff'],[1,'#eaffff']]){
        g.fillStyle=c;g.fillRect(10-w,2,2*w,16);
      }
    }else{
      // Outline the union before shading the lobes, so there are no dark seams.
      for(const edge of [true,false])for(const [x,y,r] of [[6,11,4],[13,10,4],[9,7,4+i%2]]){
        const radius=r+Number(edge);
        for(let j=-radius;j<=radius;j++){
          const w=Math.round(Math.sqrt(radius*radius-j*j+.6));
          g.fillStyle=edge?'#465779':j>r/2?'#9ab4d7':j<-r/2?'#fffef3':'#daecf8';
          g.fillRect(x-w,y+j,2*w+1,1);
        }
      }
    }
    stage.prepend(el);return {el,ufo};
  }
  function clear(){
    credit=0;wait=3+Math.random()*4;
    for(const p of pool){p.life=0;p.el.hidden=true;}
    for(const p of drops)p.el.remove();
    drops.length=0;
  }
  function souvenirs(dt,b,scale){
    if((wait-=dt)<=0){
      wait=6+Math.random()*9;
      sources??=Object.values(springFarm.X.ITEMS).map(it=>FARM_UI_ART.icons[it.icon]).filter(Boolean);
      if(sources.length)for(let i=-1;i<=1;i++){
        const el=new Image();el.src=pick(sources);el.alt='';el.draggable=false;el.className='orbit-vapour';
        el.width=el.height=Math.round(14*scale);stage.prepend(el);
        drops.push({el,x:b.x,y:b.y+17*scale,vx:(i*52+Math.random()*16-8)*scale,vy:(15+Math.random()*25)*scale,t:0});
      }
    }
    for(let i=drops.length-1;i>=0;i--){
      const p=drops[i];p.t+=dt;
      if(p.t>=1.55){p.el.remove();drops.splice(i,1);continue;}
      p.vy+=185*scale*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
      p.el.style.transform='translate('+Math.round(p.x-p.el.width/2)+'px,'+Math.round(p.y-p.el.height/2)+'px)';
      p.el.style.opacity=Math.min(1,(1.55-p.t)*1.3);
    }
  }
  function update(dt,b,scale,x,y,ufo){
    if(ufo)souvenirs(dt,b,scale);
    const speed=Math.hypot(b.vx,b.vy),fast=b.mode==='super'||b.mode==='reverse'||b.fling>0;
    const idle=!fast&&(b.mode==='drift'||b.mode==='track'&&speed<55);
    const a=ufo&&speed>8?Math.atan2(b.vx,-b.vy):b.angle+(b.mode==='reverse'||b.mode==='brake'?Math.PI:0);
    const nx=-Math.sin(a),ny=Math.cos(a),dist=Math.hypot(b.x-x,b.y-y);
    const count=dt*(idle?6:fast?30:20)+dist/(scale*(ufo?4:idle?15:7));
    credit+=count;
    while(credit>=1){
      credit--;
      const f=credit/count,i=head++%84;
      if(pool[i]&&pool[i].ufo!==ufo){pool[i].el.remove();pool[i]=null;}
      const p=pool[i]??(pool[i]=sprite(i,ufo));
      const side=ufo?(i%3-1)*7:(Math.random()-.5)*(fast?10:6),kick=idle?9:fast?62:36;
      const offset=ufo?14:32;
      p.x=b.x+(x-b.x)*f+(nx*offset-ny*side)*scale;
      p.y=b.y+(y-b.y)*f+(ny*offset+nx*side)*scale;
      p.dx=nx*kick*scale;p.dy=ny*kick*scale;p.angle=a;
      p.size=scale*(.72+Math.random()*.32)*(idle?.63:fast?1.15:1);
      p.life=p.max=ufo?.34:.48+Math.random()*.28;
      p.el.hidden=false;
    }
    for(const p of pool){
      if(p.life<=0)continue;
      p.life-=dt;
      if(p.life<=0){p.el.hidden=true;continue;}
      const t=1-p.life/p.max;
      p.x+=p.dx*dt*(1-t);p.y+=p.dy*dt*(1-t);
      const size=p.size*(ufo?1-t*.7:.45+t);
      p.el.style.transform='translate('+Math.round(p.x-10)+'px,'+Math.round(p.y-10)+'px) rotate('+(ufo?p.angle:0)+'rad) scale('+size+')';
      p.el.style.opacity=1-t*t;
    }
  }
  return {clear,update};
}
function orbitExhaust(g,x,y,n){
  for(const [width,h,c] of [[7,10+n,'#994754'],[6,9+n,'#ff9450'],[4,7+n,'#ffdf76'],[2,5+n,'#fffbe1']]){
    g.fillStyle=c;
    for(let j=0;j<h;j++){
      const w=Math.ceil(width*(1-(j/h)**1.6));
      g.fillRect(x-w,y+j,2*w,1);
    }
  }
}
