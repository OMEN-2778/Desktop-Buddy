// Run on a built desktop page or pass the path to the seasonal mobile page.
// No downloads, profile or saved game required.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  try {
    const page=await browser.newPage({viewport:{width:1460,height:1100}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.text().includes('Unknown translation')) errors.push(m.text());});
    const file=path.resolve(process.argv[2]||'desktop/dist/index.html');
    await page.route('**/*',r=>r.request().isNavigationRequest()
      ? r.fulfill({path:file,contentType:'text/html;charset=utf-8'}) : r.abort());
    await page.goto('http://signs.test/',{timeout:90000});
    await page.waitForFunction(()=>typeof booted!=='undefined' && booted && window.seasonMapTest?.state.autumn.state.loaded,null,{timeout:60000});
    const summary=await page.evaluate(async()=>{
      speed=0;
      closeGuide();
      const c=seasonMapTest.state.autumn,s=c.state,town=c.DATA.town;
      const signs=town ? town.signs.entries : [...c.DATA.signs,{x:806,y:566,w:10,h:7}];
      if(signs.length!==(town?15:20))throw Error('Missing sign');
      const g=c.renderCanvas.getContext('2d',{willReadFrequently:true});
      const pixels=(x,y,w,h)=>g.getImageData(x,y,w,h).data;
      const differs=(a,b)=>a.some((v,i)=>b[i]!==v);
      const frames=town?['polluted','repair','closed','spring','summer','town','winter']:[0,1,2,3,4];
      Object.assign(s,{paused:true,inside:false,mapOpen:false,time:0});
      c.setWeather('clear');
      let checked=0,covered=0;
      for(const [i,variant] of frames.entries()){
        sim.t=720+Math.max(0,i-3)*SEASON_DAYS*1440;
        s.stage=town?[0,2,3,4,4,4,4][i]:variant;
        c.setResolution(1);
        c.draw();
        if(town){
          for(let n=0;c.drawnTown()!==variant && n<200;n++){
            await new Promise(resolve=>setTimeout(resolve,25));
            c.draw();
          }
          if(c.drawnTown()!==variant)throw Error('Not loaded: '+variant);
        }
        const read=(p,lang)=>{
          buddyI18n.apply(lang);
          c.draw();
          return pixels(p.x-s.camX,p.y-s.camY,p.w,p.h);
        };
        for(const p of signs){
          const id=variant+'/'+(p.id||p.text||'cart');
          s.camX=Math.max(0,Math.min(c.DATA.width-342,p.x-142));
          s.camY=Math.max(0,Math.min(c.DATA.height-c.canvas.height,p.y-48));
          s.x=0;s.y=0;
          const zh=read(p,'zh-CN'),en=read(p,'en');
          if(!differs(zh,en)) throw Error('No change: '+id);
          if(p.layer!=null){
            // Move the player behind the text and force the atlas path.
            s.x=p.x+Math.floor(p.w/2);s.y=p.y+17;
            if(differs(en,read(p,'en')))throw Error('English occlusion: '+id);
            covered++;
          }
          if(differs(zh,read(p,'zh-CN')))throw Error('Chinese did not restore: '+id);
          checked++;
        }
        s.mapOpen=true;
        for(let scale=1;scale<=4;scale++){
          c.setResolution(scale);
          const overview=lang=>{
            buddyI18n.apply(lang);c.draw();
            return pixels(0,0,c.renderCanvas.width,c.renderCanvas.height);
          };
          const zh=overview('zh-CN');
          if(!differs(zh,overview('en'))||differs(zh,overview('zh-CN')))throw Error('Overview '+variant+' '+scale);
        }
        s.mapOpen=false;
      }
      return {checked,covered,overviews:frames.length*4};
    });
    assert.deepEqual(errors,[]);
    console.log('Map signs OK',summary);
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
