// Coordinate system: CSS pixels in the transparent window. Each rectangle is
// [left,top,right,bottom]. Only join edges with room for the entire capsule.
function createOrbitBody(){
  let safe=[];
  const clampTo=(a,x,b)=>Math.max(a,Math.min(b,x));
  const covers=(r,x,y)=>x>=r[0]&&y>=r[1]&&x<=r[2]&&y<=r[3];
  const fits=(x,y)=>safe.some(r=>covers(r,x,y));
  const b={rate:1,x:0,y:0,vx:0,vy:0,angle:0,omega:0,mode:'drift',left:0};
  function move(x,y){
    if(!Number.isFinite(x+y)){recall();return;}
    let best=Infinity;
    for(const [l,t,r,d] of safe){
      const a=clampTo(l,x,r),c=clampTo(t,y,d),dist=(a-x)**2+(c-y)**2;
      if(dist<best){best=dist;b.x=a;b.y=c;}
    }
  }
  function layout(areas,margin){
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
    Object.assign(b,{x:(l+r)/2,y:(t+d)/2,vx:45,vy:-25,angle:.6,omega:.14,mode:'drift',left:0});
  }
  function fire(mode){
    b.mode=mode;
    b.left=({boost:.92,left:1.3,right:1.3,loop:4.6,brake:1,drift:0})[mode];
    b.omega=mode==='left'?-1.55:mode==='right'?1.55:mode==='loop'?Math.PI*1.33:0;
    if(mode==='loop'){
      // Start tangent to a circular path. Thrust points inward throughout.
      b.vx=Math.cos(b.angle)*200;b.vy=Math.sin(b.angle)*200;
    }
  }
  function step(seconds){
    const span=Math.max(0,Math.min(seconds,.12));
    let impact=0;
    for(let left=span;left>0;){
      const dt=Math.min(1/120,left); left-=dt;
      const a=b.angle+b.omega*dt/2;
      b.angle=(b.angle+b.omega*dt)%(Math.PI*2);
      const loop=b.mode==='loop';
      if(b.mode==='brake'){b.vx*=Math.exp(-4*dt);b.vy*=Math.exp(-4*dt);}
      const thrust=loop?200*b.omega:b.mode==='boost'?330:['left','right'].includes(b.mode)?145:0;
      b.vx+=Math.sin(a)*thrust*dt;b.vy-=Math.cos(a)*thrust*dt;
      const factor=Math.min(1,440/Math.hypot(b.vx,b.vy))*Math.exp(-dt*(loop?0:.065));
      b.vx*=factor;b.vy*=factor;
      for(const k of ['x','y']){
        const v='v'+k,delta=b[v]*dt*b.rate;
        if(fits(b.x+(k==='x'?delta:0),b.y+(k==='y'?delta:0)))b[k]+=delta;
        else{
          impact=Math.max(impact,Math.abs(b[v]));
          b[v]*=-.88;
          if(!loop)b.omega=clampTo(-1,b.omega+b[v]*.004,1);
        }
      }
      if(b.left>0&&(b.left-=dt)<=0){
        fire('drift');b.omega=.12;
      }
    }
    if(!fits(b.x,b.y)||!Number.isFinite(b.vx+b.vy+b.angle))recall();
    return impact;
  }
  return Object.assign(b,{layout,move,recall,fire,step,fits});
}
if(typeof module!=='undefined'&&module.exports)module.exports=createOrbitBody;
