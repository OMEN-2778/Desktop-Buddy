// Run with the formal desktop page rebuilt from source.
const { chromium } = require("playwright");
const { existsSync, readFileSync } = require("node:fs");
const assert = require("node:assert/strict");

(async () => {
  const executablePath = existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined;
  const browser = await chromium.launch({executablePath, args:["--no-sandbox"]});
  try {
    const page = await browser.newPage({reducedMotion:"reduce"});
    const errors = [];
    page.on("pageerror", error=>errors.push(error.message));
    await page.addInitScript(()=>{window.__noBayGuide=true;});
    const html=readFileSync(process.argv[2] || "desktop/dist/index.html");
    await page.route("**/*", route=>route.request().isNavigationRequest()
      ? route.fulfill({contentType:"text/html; charset=utf-8",body:html}) : route.abort());
    await page.goto("http://bay.test/");
    await page.waitForFunction(()=>booted&&seasonMapTest.state.summer.state.loaded);
    assert.equal(await page.evaluate(() => !HOME_LAYOUT_ENABLED && typeof makeHomeWorkshop === "undefined"), true);
    const result = await page.evaluate(async () => {
      const c=seasonMapTest.state.summer, s=c.state;
      closeGuide();
      prefs.autosave=false;
      sim.t=SEASON_DAYS*1440+10*60;
      sim.place="summer_test";
      arriveAt("summer_test");
      speed=0;
      Object.assign(s,{x:2600,y:300,suit:"swim",inside:false,market:false,paused:true});
      const now=performance.now.bind(performance);
      let offset=0;
      performance.now=()=>now()+offset;
      let arrived;
      try {
        const walking=summerLife.walk(50);
        await Promise.resolve();
        if (!s.target) throw Error("Expected a return-to-shore route");
        offset=120000;
        arrived=await walking;
      } finally {
        performance.now=now;
      }
      const afterTimeout=[s.x,s.y,arrived,!!s.target];

      const save=snapshot();
      Object.assign(save.seasonMapTest.state,{x:50,y:300});
      localStorage.setItem("buddy-save",JSON.stringify(save));
      restore(save);
      c.move(0);
      const recovered=[s.x,s.y,c.gr(s.x)];

      Object.assign(s,{x:2600,y:300,paused:true});
      c.move(0);
      const validDive=[s.x,s.y];

      // A saved position inside the seabed should recover into water in the same column.
      s.y=c.gr(s.x)+16;
      c.move(0);
      const recoveredDive=[s.x,s.y>131,!c.isSolid(s.x,s.y)&&!c.isSolid(s.x,s.y-10)];

      // Every step toward the shore must keep Buddy above the rising sand.
      Object.assign(s,{x:1180,y:136,paused:false});
      c.goTo(1010);
      let belowBeach=false;
      for(let i=0;i<500&&s.target;i++) {
        c.move(.05);
        belowBeach ||= s.y>c.gr(s.x);
      }
      const shore=[Math.round(s.x),!!s.target,belowBeach];
      const shallow=Array.from({length:130},(_,i)=>1010+i).find(x=>c.gr(x)===127);
      if(shallow===undefined) throw Error("Expected a shallow spot between beach and surface");
      c.goTo(shallow);
      for(let i=0;i<500&&s.target;i++) c.move(.05);
      return {afterTimeout,recovered,validDive,recoveredDive,shore,wade:[Math.round(s.x),s.y,!!s.target,shallow]};
    });
    assert.deepEqual(result.afterTimeout,[2600,300,false,false]);
    assert.equal(result.recovered[0],50);
    assert.equal(result.recovered[1],result.recovered[2]);
    assert.deepEqual(result.validDive,[2600,300]);
    assert.deepEqual(result.recoveredDive,[2600,true,true]);
    assert.deepEqual(result.shore,[1010,false,false]);
    const [wadeX,wadeY,wadePending,wadeTarget]=result.wade;
    assert.equal(wadeX,wadeTarget);
    assert.ok(wadeY>126 && wadeY<=127);
    assert.equal(wadePending,false);
    await page.reload();
    await page.waitForFunction(()=>booted&&seasonMapTest.state.summer.state.loaded);
    const fromDisk=await page.evaluate(()=>{
      const c=seasonMapTest.state.summer;
      return [sim.place,c.state.x,c.state.y,c.gr(c.state.x)];
    });
    assert.deepEqual(fromDisk,["summer_test",50,result.recovered[2],result.recovered[2]]);
    assert.deepEqual(errors,[]);
    console.log("PASS: blocked return, buried save recovery, valid dive and shoreline movement");
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
