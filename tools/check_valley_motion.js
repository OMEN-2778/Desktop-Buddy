// Test the PC renderer and optionally capture a walk across the bridge.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1450,height:1040},reducedMotion:'no-preference'});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,420));});
  await p.route('https://**/*',r=>r.abort());
  await p.goto(process.argv[2]||'http://127.0.0.1:8922/',{timeout:75000});
  await p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&seasonMapTest.state.spring.state.loaded,null,{timeout:60000});
  const {offsets,frames}=await p.evaluate(capture=>{
    speed=0;closeGuide();lifeFlags.peoplePending=false;sim.place='spring_test';
    const c=seasonMapTest.state.spring,st=c.state;
    const context=c.renderCanvas.getContext('2d'),draw=context.drawImage;
    const offsets=[],frames=[];
    c.setSeason('spring');c.setResolution(2);c.setWeather('clear');
    c.go(0,47);st.paused=false;st.time=0;
    let samples=[];
    context.drawImage=function(pic,...args){
      if((pic.width===374||pic.width===716)&&pic.height===58&&args.length===8)samples.push(args[0]-16);
      return draw.call(this,pic,...args);
    };
    try{
      const walk=()=>{
        samples=[];c.tick(.05,.05);
        if(samples.length!==2)throw Error('Missing scenery planes');
        offsets.push(samples.slice());
        if(capture)frames.push(c.renderCanvas.toDataURL().split(',')[1]);
      };
      for(let i=0;i<8;i++)walk();
      st.rush=performance.now();c.target(293);
      for(let i=0;st.target&&i<340;i++)walk();
      if(st.x!==293||st.y!==103)throw Error('Bridge path blocked at '+st.x+','+st.y);
      for(let i=0;i<20;i++)walk();
      const end=offsets.at(-1);
      for(let i=0;i<30;i++)c.tick(0,0);
      if(end.join()!==samples.slice(-2).join())throw Error('Paused view drift');
      c.target(47);
      for(let i=0;i<310;i++){samples=[];c.tick(.05,.05);}
      if(st.x!==47||samples.join()!=='0,0')throw Error('Return walk did not realign');
      c.go(5,10);c.tick(0,0);st.rush=performance.now();c.target(665);
      for(let i=0;i<410;i++){
        samples=[];c.tick(.05,.05);
        if(samples.length!==2||Math.abs(samples[0])>15||Math.abs(samples[1])>12)
          throw Error('Pasture pan outside padded scenery');
      }
      if(st.x!==665||st.camera<341)throw Error('Pasture camera incomplete');
      c.go(3,150);samples=[];c.tick(0,0);
      if(samples.join()!=='0,0')throw Error('Pan carried to next scene');
    }finally{delete context.drawImage;}
    return {offsets,frames};
  },!!process.argv[3]);
  assert.deepEqual(offsets[0],[0,0]);
  const [far,mid]=offsets.at(-1);
  assert(far>0&&mid>far&&mid<=12);
  for(let i=1;i<offsets.length;i++)for(let j=0;j<2;j++){
    const delta=offsets[i][j]-offsets[i-1][j];
    assert(delta>=0&&delta<=1,'Scenery jumped or reversed');
  }
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.reload({timeout:75000});
  await p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&seasonMapTest.state.spring.state.loaded,null,{timeout:60000});
  const slides=await p.evaluate(()=>{
    speed=0;closeGuide();lifeFlags.peoplePending=false;sim.place='spring_test';
    const c=seasonMapTest.state.spring,ctx=c.renderCanvas.getContext('2d'),draw=ctx.drawImage;
    let shifts=0;
    ctx.drawImage=function(pic,...args){
      if(pic.width===374&&pic.height===58&&args.length===8)shifts++;
      return draw.call(this,pic,...args);
    };
    try{
      c.go(0,47);c.state.paused=false;c.target(100);
      for(let i=0;i<70;i++)c.tick(.05,.05);
      if(c.state.x!==100)throw Error('Walking with reduced motion failed');
      return shifts;
    }finally{delete ctx.drawImage;}
  });
  assert.equal(slides,0,'Reduced motion should use the original stationary art');
  assert.deepEqual(errors,[]);
  if(process.argv[3]){
    fs.mkdirSync(process.argv[3],{recursive:true});
    frames.forEach((f,i)=>fs.writeFileSync(path.join(process.argv[3],String(i).padStart(3,'0')+'.png'),Buffer.from(f,'base64')));
  }
  console.log('PASS · valley walk, smooth offsets, pause, return, pasture, scene reset and reduced motion',offsets.length,far,mid);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
