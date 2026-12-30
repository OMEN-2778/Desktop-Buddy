// node tools/check_daily_fund.cjs [desktop/dist/index.html] [other-release.html ...]
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');

function checkPrices(values){
  assert.ok(values.length>0&&values.length<=14,'Invalid history length '+values.length);
  values.forEach((v,i)=>{
    assert.ok(Number.isInteger(v)&&v>=5&&v<=15,'Invalid holding '+v);
    if(i)assert.ok([1,2].includes(Math.abs(v-values[i-1])),'Bad daily move '+values);
  });
}

async function checkFundArt(p){
  const history=[10,12,13,11,9,7,6,8,10,11,13,11,9,10];
  const art=await p.evaluate(async history=>{
    prefs.scale=75;fit();
    const st=springFarm.X.pcState();
    st.fund={...st.fund,history,held:history.at(-1),change:1,bought:1,day:history.length};
    // Each day boundary has a straight vertical section and two rounded elbows.
    const proto=CanvasRenderingContext2D.prototype,arcTo=proto.arcTo,corners=[];
    proto.arcTo=function(...args){
      if(this.canvas.matches('.fu-chart'))corners.push(args);
      return arcTo.apply(this,args);
    };
    try{
      FarmUI.computer('fund',st);
      await new Promise(requestAnimationFrame);
    }finally{proto.arcTo=arcTo;}
    const tabs=[...document.querySelectorAll('.fu-pc .fu-nav button')];
    await Promise.all(tabs.map(b=>b.querySelector('.fu-ic').decode()));
    await new Promise(requestAnimationFrame);
    const nav=tabs.map(b=>{
      const img=b.querySelector('.fu-ic'),label=b.querySelector('span');
      return {label:label.innerText,intact:label.clientWidth>0&&label.scrollWidth<=label.clientWidth+1,
        size:Math.min(img.clientWidth,img.clientHeight),clip:getComputedStyle(img).clipPath};
    });
    const cv=document.querySelector('.fu-pc canvas.fu-chart[role="img"]');
    const {width:w,height:h}=cv,pixels=cv.getContext('2d').getImageData(0,0,w,h).data;
    // Count distinct columns and rows so a marker or a flat baseline cannot pass.
    function extent(matches){
      const xs=new Set(),ys=new Set();
      for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]&&matches(pixels[i],pixels[i+1],pixels[i+2])){
        xs.add(i/4%w);ys.add(Math.floor(i/4/w));
      }
      return xs.size>w*.15&&ys.size>3;
    }
    return {nav,corners,label:cv.getAttribute('aria-label'),visible:cv.clientWidth>0&&cv.clientHeight>0,
      blue:extent((r,g,b)=>b>r+100&&b>g+20),yellow:extent((r,g,b)=>r>b+120&&g>b+75&&r>g)};
  },history);
  assert.deepEqual(art.nav.map(v=>v.label),['农庄','丢丢币','每日操盘','仓库与礼物']);
  for(const tab of art.nav)assert.ok(tab.intact&&tab.size>=24&&tab.clip==='none',JSON.stringify(tab));
  assert.equal(art.corners.length,2*(history.length-1));
  for(let i=0;i<history.length-1;i++){
    const [x,from,x2,to,r]=art.corners[2*i], [x3,y3,x4,y4,r2]=art.corners[2*i+1];
    assert.equal(x,x2);assert.equal(x,x3);assert.equal(to,y3);assert.equal(to,y4);
    assert.ok(x4>x&&r===r2&&r>0&&2*r<Math.abs(to-from),'Lost straight part of step '+i);
    assert.equal(Math.sign(from-to),Math.sign(history[i+1]-history[i]));
  }
  assert.ok(art.visible&&art.label.includes(history.join('、')),'Missing accessible chart history');
  assert.ok(art.blue&&art.yellow,'Missing blue or yellow curve '+JSON.stringify(art));
}

async function exercise(browser,file){
  const phone=/phone|mobile|h5/i.test(file);
  const context=await browser.newContext({isMobile:phone,hasTouch:phone,reducedMotion:'reduce',
    viewport:phone?{width:390,height:844}:{width:1280,height:862}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',e=>errors.push((e.stack||e.message).slice(0,360)));
  p.setDefaultTimeout(7500);
  try{
    await p.route('**/*',r=>{
      const url=new URL(r.request().url());
      if(url.origin!=='http://localhost')return r.abort();
      if(url.pathname==='/index.html')return r.fulfill({path:file,contentType:'text/html; charset=utf-8'});
      const src=path.join(path.dirname(file),url.pathname);
      return fs.existsSync(src)&&fs.statSync(src).isFile()?r.fulfill({path:src}):r.abort();
    });
    await p.addInitScript(()=>{
      for(const key of ['buddy-settings','phone-v2-buddy-settings'])
        localStorage.setItem(key,JSON.stringify({guided:true,speed:0,speedNudge05:true}));
    });
    await p.goto('http://localhost/index.html',{timeout:60000});
    await p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&window.springFarm,null,{timeout:45000});
    await p.evaluate(()=>{
      lifeFlags.peoplePending=false;document.querySelector('dialog.kin[open]')?.close();
      closeGuide();closeRing();closePicker();prefs.guided=true;prefs.autosave=false;
      speed=0;card=null;cardEl.hidden=true;cardRes.hidden=true;dimHouse(false);
      Object.assign(sim,{place:'home',mode:'idle',act:null,item:null,talk:null,windup:null,
        idleUntil:Infinity,t:3*1440-1,graceUntil:0,route:[[141,109]],s:0,target:0});
      lifeFlags.cards={seen:[],last:sim.t};socialState.nextCall=socialState.nextVisit=1e10;
      for(const k in sim.needs)sim.needs[k]=88;
      Object.assign(springFarm.state,{letter:1,unlocked:true,phase:'done',coins:9.9,day:2});
      syncUI();render();
      window.fundTest={
        open(){FarmUI.computer('fund',springFarm.X.pcState());},
        save(){return JSON.parse(JSON.stringify(snapshot()));},
        load(s){
          closeSocialSheet();restore(s);speed=0;sim.idleUntil=Infinity;
          lifeFlags.peoplePending=false;socialState.nextCall=socialState.nextVisit=1e10;
          this.open();
        },
        state(){
          const f=springFarm.state;
          const enabled=action=>!!document.querySelector('[data-fund-action="'+action+'"]:enabled:not([aria-disabled=true])');
          return {place:sim.place,day:Math.floor(sim.t/1440),coins:f.coins,held:f.fund.held,
            history:f.fund.history,ledger:f.ledger.map(row=>row.v),buy:enabled('in'),sell:enabled('out')};
        }
      };
      fundTest.open();
    });
    const state=()=>p.evaluate(()=>fundTest.state());
    const reload=()=>p.evaluate(()=>fundTest.load(fundTest.save()));
    const skip=days=>p.evaluate(n=>{closeSocialSheet();sim.t+=n*1440;fundTest.open();},days);
    const clickTwice=async action=>{
      const button=await p.locator('[data-fund-action="'+action+'"]').elementHandle();
      if(phone)await button.tap();else await button.click();
      const once=await state();
      // A second event may still target a detached button after the sheet redraws.
      await button.evaluate(old=>old.click());
      await button.dispose();
      assert.deepEqual(await state(),once,'Duplicate transaction '+action);
      return once;
    };

    assert.equal((await state()).buy,false,'Allowed purchase below 10');
    await p.evaluate(()=>{springFarm.state.coins=20;fundTest.open();});
    const bought=await clickTwice('in');
    assert.deepEqual([bought.coins,bought.held,bought.buy,bought.sell,bought.ledger],[10,10,false,false,[-10]]);
    await reload();
    assert.deepEqual(await state(),bought,'Same-day lock after reload');
    assert.ok(await p.evaluate(()=>uiPauses()),'Tablet did not pause time');

    // Cross the first midnight on the normal game clock, without visiting the farm.
    await p.evaluate(()=>{closeSocialSheet();speed=3;});
    await p.waitForFunction(()=>sim.t>=3*1440+.02,null,{timeout:15000});
    const settled=await p.evaluate(()=>{
      speed=0;const value=springFarm.state.fund.held;
      fundTest.open();return value;
    });
    const morning=await state(),price=morning.held;
    assert.deepEqual([morning.place,morning.day,morning.buy,morning.sell,morning.coins],['home',3,false,true,10]);
    assert.equal(settled,price,'Settlement deferred until the tablet opened');
    checkPrices([10,price]);
    await reload();
    assert.deepEqual(await state(),morning,'Price changed on reload');
    const sold=await clickTwice('out');
    assert.deepEqual([sold.coins,sold.held,sold.buy,sold.sell,sold.ledger],[10+price,0,false,false,[price,-10]]);
    await reload();
    assert.deepEqual(await state(),sold,'Sale did not survive reload');
    await skip(1);
    assert.equal((await state()).buy,false,'Reopened one day too soon');
    await skip(1);
    assert.equal((await state()).buy,true,'Still locked two days after sale');
    const again=await clickTwice('in');
    assert.deepEqual([again.day,again.coins,again.held,again.ledger],[5,price,10,[-10,price,-10]]);

    // Reopen outside the farm after missing several days, then a full chart window.
    await p.evaluate(()=>{
      const s=fundTest.save();s.sim.place='park';s.sim.park=null;
      fundTest.parkSave=JSON.stringify(s);fundTest.load(s);
    });
    await skip(4);
    const away=await state();
    assert.deepEqual([away.place,away.sell,away.coins],['park',true,price]);
    assert.ok(away.history.length>=4,'Missing daily moves away from home');
    checkPrices([10,...away.history.slice(-4)]);
    assert.equal(away.history.at(-1),away.held);
    await skip(28);
    const month=await state();
    assert.equal(month.history.length,14);checkPrices(month.history);
    assert.equal(month.history.at(-1),month.held);
    assert.deepEqual(month.ledger,again.ledger);
    await p.evaluate(()=>{springFarm.roll();fundTest.open();});
    assert.deepEqual(await state(),month,'Farm settled a day twice');
    await reload();
    assert.deepEqual(await state(),month,'Replayed missed days on restore');
    await p.evaluate(()=>fundTest.load(JSON.parse(fundTest.parkSave)));
    await skip(32);
    assert.deepEqual(await state(),month,'Reloading a purchase rerolled the price');

    const legacy=[[11.02,11.1],[.01,.1],[3.2,3.2],[59.99,60],[70.04,70.1],[0,0]];
    for(const [held,refund] of legacy){
      await p.evaluate(v=>{
        const s=fundTest.save();
        Object.assign(s.springFarm,{coins:2,ledger:[],fund:{held:v,locked:v,inToday:v,history:[10,11]}});
        fundTest.load(s);
      },held);
      const converted=await state();
      assert.deepEqual([converted.coins,converted.held,converted.ledger],[2+refund,0,refund?[refund]:[]],'Legacy holding '+held);
      if(refund)assert.equal(await p.evaluate(()=>springFarm.state.ledger[0].text),'旧版操盘退回');
      await reload();
      assert.deepEqual(await state(),converted,'Refund repeated after restore');
    }
    if(!phone)await checkFundArt(p);
    assert.deepEqual(errors,[]);
    console.log('Daily fund OK',file,{price,history:month.history,legacy:legacy.length});
  }finally{await context.close();}
}

(async()=>{
  const files=process.argv.slice(2);
  if(!files.length)files.push(path.resolve(__dirname,'../desktop/dist/index.html'));
  files.forEach(file=>fs.accessSync(file));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  try{for(const file of files)await exercise(browser,path.resolve(file));}
  finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
