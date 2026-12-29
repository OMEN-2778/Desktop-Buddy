// Props use the doll's native one-pixel grid. Effects use the shared clock
// (including pause), with no per-actor timer, sprite cache or particle queue.
window.houseProps=(()=>{
  const type=a=>a==='water_living'||a==='water_study'?'water':
    ['sip_water','brew_tea','brew_coffee'].includes(a)?'sip_stand':a;
  const sitting=['sip_seat','floor_read','doodle'];
  function frame(a,ms,dir=1){
    const k=type(a),t=reduceMotionUI?0:ms*.001;
    if(!['water','sweep','stretch','sip_stand','sip_seat','dust','fold','breathe','doodle','floor_read','window'].includes(k))return;
    const f={expr:'neutral',bob:0,look:dir,sway:0};
    if(k==='window'){
      f.look=Math.round(Math.sin(t*1.45));f.bob=Math.round(.5+.5*Math.sin(t*2.4));
      return {f,pose:'stand',back:true,emote:null};
    }
    if(k==='stretch'||k==='breathe'){
      const up=Math.sin(t*1.75)>.12;
      f.expr=up?'blink':'happy';f.bob=up?0:1;f.look=0;
      if(k==='stretch')f.wave=up?1:0;
    }else if(k==='sip_stand'||k==='sip_seat'){
      const sip=drink(t)>.68;
      f.expr=sip?'blink':'happy';f.bob=+sip;f.look=sip?0:dir;
    }else{
      f.bob=+(Math.sin(t*(k==='water'?2.7:4))>.32);
      f.sway=k==='sweep'?f.bob:0;
      f.expr=k==='floor_read'||k==='doodle'?'focused':f.bob?'happy':'neutral';
    }
    return {f,pose:sitting.includes(k)?'sit':'stand',emote:null};
  }
  function drink(t){return Math.max(0,Math.min(1,.5-Math.cos(t*2.1)*.92));}
  function draw(ctx,act,x,y,dir,kid,time,id,skin=look.skin){
    const k=type(act);
    if(!k||!['water','sweep','sip_stand','sip_seat','fold','dust','floor_read','doodle','breathe','stretch'].includes(k))return;
    const t=reduceMotionUI?.9:time, h=kid?2:0;
    const i=id&&homeMoments.byId(id);
    if(k==='water'&&i)dir=Math.sign(workshop.interiors.m.center(i)-x)||dir;
    if(x<19&&k==='sweep')dir=1;
    if(x>W-19&&k==='sweep')dir=-1;
    ctx.save();ctx.translate(Math.round(x),Math.round(y));if(dir<0)ctx.scale(-1,1);
    function px(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
    function sparkle(x,y){
      px(x-1,y,3,1,'#ffecaa');px(x,y-1,1,3,'#ffecaa');px(x,y,1,1,'#fffdf4');
    }
    function hand(x,y){px(x,y,3,3,'#794f51');px(x,y,2,2,skin);}
    if(k==='sip_stand'||k==='sip_seat'){
      const u=drink(t),b=Math.round((1-u)*4),cx=1+b,cy=-13+h+b+(k==='sip_seat'?2:0);
      const dark='#475877',blue='#80c6da';
      px(cx+5,cy+1,3,3,dark);px(cx+6,cy+2,1,1,'#daf3f2');
      px(cx,cy,6,5,dark);px(cx+1,cy+5,4,1,dark);px(cx+1,cy+1,4,4,blue);
      px(cx+1,cy+1,4,1,act==='brew_coffee'?'#895643':'#f4f5e9');
      px(cx+1,cy+2,1,2,'#ceedf7');hand(cx+4,cy+3);
      if(!reduceMotionUI&&u<.38)for(let j=0;j<2;j++){
        const s=(t*1.65+j*.47)%1;ctx.globalAlpha=.86*(1-s);
        px(cx+2+j+Math.round(Math.sin(s*6)),cy-1-s*5,1,2,'#fffcef');
      }
    }else if(k==='sweep'){
      const a=Math.sin(t*4.1),bx=8+Math.round(a*5),top=4-Math.round(a*2);
      for(let j=0;j<15-h;j++){
        const cx=top+(bx-top)*j/(14-h),cy=-17+h+j;
        px(cx,cy,3,1,'#764850');px(cx+1,cy,1,1,'#efb37b');
      }
      px(bx-1,-5,5,2,'#845254');px(bx-2,-3,7,3,'#805354');px(bx-3,-1,9,2,'#805354');
      px(bx-1,-3,5,3,'#deb263');px(bx-2,-1,7,1,'#f8d381');px(bx,-5,3,1,'#ec8067');
      for(const dx of [-1,2])px(bx+dx,-2,1,2,'#af744b');
      hand(4,-10+h);
      if(!reduceMotionUI)for(let j=0;j<4;j++){
        const u=(t*1.3+j*.23)%1;ctx.globalAlpha=1-u;
        px(bx+5+u*5,-1-u*(j+2),j%2+1,1,j%2?'#f4e3bf':'#b18772');
      }
    }else if(k==='water'){
      const pour=Math.sin(t*2.7)>-.34,cy=-10+h+(pour?0:2);
      const edge='#325964',green='#64b6a8';
      px(1,cy,5,5,edge);px(2,cy+1,3,3,'#c0e7c9');
      for(let j=0;j<5;j++){
        const yy=cy+2-Math.round(j*(pour?.28:.85));
        px(9+j,yy,2,3,edge);px(9+j,yy+1,2,1,green);
      }
      px(4,cy-1,6,1,edge);px(3,cy,8,6,edge);px(4,cy,6,5,green);
      px(4,cy,5,1,'#c2edd5');px(5,cy+2,1,2,'#93dfc8');px(6,cy+5,3,1,edge);
      hand(1,cy+2);px(13,cy-(pour?0:3),2,3,edge);
      if(pour)for(let j=0;j<4;j++){
        const u=(t*1.7+j*.23)%1;
        px(14+j%2+u*2,cy+3+u*5,1,2,j%2?'#6ac6ef':'#d3f9ff');
      }
    }else if(k==='dust'){
      const dx=Math.sin(5*t)*3;
      px(5+dx,-9+h,7,4,'#8c5060');px(6+dx,-9+h,5,3,'#f49a89');hand(5+dx,-11+h);
      if(!reduceMotionUI&&dx<0)sparkle(12,-10+h);
    }else if(k==='fold'){
      const u=Math.round((1+Math.sin(t*3))*2);
      px(-5+u,-9+h,12-u,5,'#725478');px(-4+u,-8+h,10-u,3,'#e2acdb');
      px(-4+u,-7+h,10-u,1,'#fff1e2');hand(-6+u,-9+h);hand(5,-9+h);
    }else if(k==='doodle'||k==='floor_read'){
      const flip=k==='floor_read'&&Math.sin(t*2)>.74;
      px(-6,-6,13,6,'#514766');px(-5,-6,11,5,'#fff2d7');
      if(k==='floor_read')px(0,-6,1,5,'#c4a58d');
      for(let j=0;j<2;j++)px(-4,-5+j*2,3,1,'#ac958d');
      if(flip)px(-1,-7,3,5,'#e3d0b3');
      if(k==='doodle'){
        const dx=2+Math.floor(t*5)%3;
        for(let j=0;j<6;j++)px(dx+j*.5,-3-j,2,1,j===5?'#be6964':j===0?'#605061':'#d99344');
      }
      hand(-6,-5);hand(5,-5);
    }else if(k==='stretch'&&Math.sin(t*1.75)>.12){
      px(-11,-21+h,1,4,'#f5c878');px(-14,-18+h,2,1,'#f5c878');
    }else if(k==='breathe'&&!reduceMotionUI&&Math.sin(t*1.75)<0){
      const u=t*1.75/Math.PI%1;ctx.globalAlpha=.7*(1-u);
      px(7+u*6,-13+h-u*3,3,1,'#f7fbff');px(8+u*7,-11+h-u*3,2,1,'#f7fbff');
    }
    ctx.restore();
  }
  return {frame,draw};
})();
