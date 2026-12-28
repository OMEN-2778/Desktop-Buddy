// Coordinate system: CSS pixels in the transparent window. Each rectangle is
// [left,top,right,bottom]. Only join edges with room for the entire capsule.
function createOrbitBody(){
  let safe=[],radius;
  const clampTo=(a,x,b)=>Math.max(a,Math.min(b,x));
  const covers=(r,x,y)=>x>=r[0]&&y>=r[1]&&x<=r[2]&&y<=r[3];
  const fits=(x,y)=>safe.some(r=>covers(r,x,y));
  const b={tilt:0,roll:0,fling:0,rate:1,x:0,y:0,vx:0,vy:0,angle:0,omega:0,mode:'drift',left:0};
  function nearest(out,x,y){
    let best=Infinity;
    for(const [l,t,r,d] of safe){
      const a=clampTo(l,x,r),c=clampTo(t,y,d),dist=(a-x)**2+(c-y)**2;
      if(dist<best){best=dist;out.x=a;out.y=c;}
    }
  }
  function move(x,y){
    if(!Number.isFinite(x+y)){recall();return;}
    nearest(b,x,y);
  }
  function layout(areas,margin){
    radius=margin;
    safe=areas.map(([x,y,r,d])=>[x+margin,y+margin,r-margin,d-margin]);
    for(const [l,t,r,d] of areas)for(const [a,c,e,f] of areas){
      const u=Math.max(t,c)+margin, v=Math.min(d,f)-margin;
      const i=Math.max(l,a)+margin, j=Math.min(r,e)-margin;
      if(a>l&&a<=r&&e>r&&u<=v)safe.push([r-margin,u,a+margin,v]);
      if(c>t&&c<=d&&f>d&&i<=j)safe.push([i,d-margin,j,c+margin]);
    }
    safe=safe.filter(([l,t,r,d])=>l<=r&&t<=d);
    if(!safe.length)throw Error('屏幕太小');
    move(b.x,b.y);
  }
  function recall(){
    const [l,t,r,d]=safe[0];
    Object.assign(b,{tilt:0,roll:0,fling:0,x:(l+r)/2,y:(t+d)/2,vx:45,vy:-25,angle:.6,omega:.14,mode:'drift',left:0});
  }
  function fire(mode){
    b.mode=mode;b.fling=0;
    b.left=({boost:2.2,super:3.2,reverse:2.6,track:5,left:1.6,right:1.6,loop:4.6,brake:1.2,drift:0})[mode];
    b.omega=mode==='left'?-1.55:mode==='right'?1.55:mode==='loop'?Math.PI*1.33:0;
    if(mode==='loop'){
      // Start tangent to a circular path. Thrust points inward throughout.
      b.vx=Math.cos(b.angle)*200;b.vy=Math.sin(b.angle)*200;
    }
  }
  // Ease into formation beside the cursor. Leave its click target clear
  // and keep a small bob, even while the mouse is still.
  const aim={};
  let phase=0;
  function steer(dt,cursor){
    phase+=dt*2;
    nearest(aim,cursor.x,cursor.y);
    let dx=aim.x-b.x,dy=aim.y-b.y;
    if(!dx&&!dy)dx=1;
    const dist=Math.hypot(dx,dy);
    const turn=Math.atan2(dx,-dy)-b.angle;
    b.omega=clampTo(-5,Math.atan2(Math.sin(turn),Math.cos(turn))*6,5);
    const speed=clampTo(-72,(dist-radius-10-6*Math.sin(phase))*3,370);
    const gain=1-Math.exp(-5*dt);
    b.vx+=(speed*dx/dist-b.vx)*gain;
    b.vy+=(speed*dy/dist-b.vy)*gain;
  }
  function toss(vx,vy){
    fire('drift');
    const v=Math.hypot(vx,vy);
    const speed=Math.min(1650,v*1.35);
    b.vx=v>35?vx*speed/v:0;b.vy=v>35?vy*speed/v:0;
    if(v>35){b.angle=Math.atan2(vx,-vy);b.fling=.85;}
  }
  function step(seconds,cursor){
    const span=Math.max(0,Math.min(seconds,.12));
    let impact=0;
    for(let left=span;left>0;){
      const dt=Math.min(1/120,left); left-=dt;
      if(b.mode==='track'&&cursor)steer(dt,cursor);
      const a=b.angle+b.omega*dt/2;
      b.angle=(b.angle+b.omega*dt)%(Math.PI*2);
      const loop=b.mode==='loop';
      if(b.mode==='brake'){b.vx*=Math.exp(-4*dt);b.vy*=Math.exp(-4*dt);}
      const thrust=loop?200*b.omega:b.mode==='boost'?330:b.mode==='super'?630:
        b.mode==='reverse'?-550:b.mode==='left'||b.mode==='right'?145:0;
      b.vx+=Math.sin(a)*thrust*dt;b.vy-=Math.cos(a)*thrust*dt;
      b.fling=Math.max(0,b.fling-dt);
      const limit=b.fling?1650:b.mode==='super'?620:440;
      const factor=Math.min(1,limit/Math.hypot(b.vx,b.vy))*Math.exp(-dt*(b.fling?1.8:loop?0:.065));
      b.vx*=factor;b.vy*=factor;
      for(const k of ['x','y']){
        const v='v'+k,delta=b[v]*dt*b.rate;
        if(fits(b.x+(k==='x'?delta:0),b.y+(k==='y'?delta:0)))b[k]+=delta;
        else{
          impact=Math.max(impact,Math.abs(b[v]));
          b[v]*=-.88;
          // Reflect sustained thrust too, or the engine pins us to the wall.
          if(b.fling)b.angle=Math.atan2(b.vx,-b.vy);
          else if(!loop&&thrust){
            b.angle=k==='x'?-b.angle:Math.PI-b.angle;
            b.omega=-b.omega;
          }else if(!loop&&b.mode!=='track')b.omega=clampTo(-1,b.omega+b[v]*.004,1);
        }
      }
      // A saucer banks with lateral acceleration, never with engine heading.
      const lean=b.fling?b.vx*.00025:b.mode==='track'?b.vx*.0007:0;
      const bank=clampTo(-.28,Math.sin(a)*thrust*.0006+lean,.28);
      b.roll+=((bank-b.tilt)*115-b.roll*7.6)*dt;
      b.tilt=clampTo(-.37,b.tilt+b.roll*dt,.37);
      if(b.left>0&&(b.left-=dt)<=0){
        fire('drift');b.omega=.12;
      }
    }
    if(!fits(b.x,b.y)||!Number.isFinite(b.vx+b.vy+b.angle))recall();
    return impact;
  }
  return Object.assign(b,{layout,move,recall,fire,step,toss,fits});
}
if(typeof module!=='undefined'&&module.exports)module.exports=createOrbitBody;
