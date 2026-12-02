// Run against the packaged formal build: node tools/check_liwei_side_save.js
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { chromium } = require("playwright");

const html = readFileSync(process.argv[2] || "desktop/dist/index.html");
const title = "公园里的慢半拍";

async function advance(page) {
  await page.waitForTimeout(340);
  await page.keyboard.press("Enter");
}

(async () => {
  const browser = await chromium.launch({executablePath:"/usr/bin/chromium",args:["--no-sandbox"]});
  try {
    const page = await browser.newPage({viewport:{width:1280,height:1000},reducedMotion:"reduce"});
    const errors = [];
    page.on("pageerror", error=>errors.push(error.stack));
    await page.route("**/*", route=>route.request().isNavigationRequest()
      ? route.fulfill({contentType:"text/html;charset=utf-8",body:html}) : route.abort());
    await page.goto("http://test.local/");
    const ready = () => page.waitForFunction(()=>typeof booted !== "undefined" && booted &&
      seasonMapTest.state.autumn.state.loaded);
    await ready();
    const initialCoins = await page.evaluate(() => {
      closeGuide();
      prefs.guided=true;
      prefs.autosave=false;
      saveSettings();
      cardMoment=rollCard=rollEvents=()=>false;
      sim.place="autumn_test";
      arriveAt("autumn_test");
      const save=snapshot();
      save.liweiV4={...save.liweiV4,
        done:["S00","S01","S02","S03","S04","S05","S06","S07","S08A","S08B","S08C","S09","S10","S11","S12B","B1","B2","note","S14"],
        ending:"B",enrolled:true};
      save.liweiNeighborhood.since=springFarm.X.today()-1;
      for (const key of Object.keys(save.sim.needs)) save.sim.needs[key]=95;
      restore(save);
      const city=seasonMapTest.state.autumn;
      const swing=city.DATA.landmarks.find(spot=>spot.id==="swing");
      Object.assign(city.state,{x:swing.x,y:swing.y,inside:false,quest:6,stage:4});
      city.snapCamera();
      socialState.nextCall=socialState.nextVisit=sim.t+10000;
      speed=6;
      const item={how:"gift",vars:{},talk:{name:"妈妈",lines:[],end:"说完了。"}};
      remoteSocial={item,i:0,wait:.8,said:[]};
      city.interact("swing");
      return springFarm.X.F.coins;
    });
    await page.locator(".autumn-actions").getByRole("button",{name:title,exact:true}).click();
    await page.waitForFunction(()=>!remoteSocial && storySpeechOpen());
    assert.match(await page.locator(".story-words").textContent(),/排队/);

    // Delay the first disk write, then request a manual save on the next line.
    await page.evaluate(()=>{
      const write=store.save;
      window.writtenLines=[];
      store.save=async save=>{
        writtenLines.push(save.liweiNeighborhood.scene?.line);
        if(writtenLines.length===1) await new Promise(resolve=>{window.releaseFirstSave=resolve;});
        return write(save);
      };
      window.firstSave=saveGame();
    });
    await advance(page);
    await page.waitForFunction(()=>document.querySelector(".story-words")?.textContent.includes("越凶"));
    const saved = await page.evaluate(async ()=>{
      const manual=saveGame();
      let readyToQuit=false;
      const quitting=Promise.resolve(saveBeforeExit()).then(()=>{readyToQuit=true;});
      await Promise.resolve();
      if(writtenLines.length!==1) throw Error("disk writes overlapped");
      if(readyToQuit) throw Error("quit ignored the pending manual save");
      releaseFirstSave();
      const ok=await Promise.all([firstSave,manual]);
      await quitting;
      return {ok,lines:writtenLines};
    });
    assert.deepEqual(saved,{ok:[true,true],lines:[0,1]});

    await page.reload();
    await ready();
    await page.waitForFunction(()=>storySpeechOpen() &&
      document.querySelector(".story-words")?.textContent.includes("越凶"));
    await page.evaluate(()=>{speed=6;cardMoment=rollCard=rollEvents=()=>false;});
    await advance(page);
    await page.waitForFunction(()=>snapshot().liweiNeighborhood.jobs.bench?.step===1);
    for (let step=2;step<=3;step++) {
      await page.evaluate(title=>{
        questBoard.open();
        questBoard.fill();
        const card=[...document.querySelectorAll(".qb-card")].find(el=>el.textContent.startsWith(title));
        if (!card) throw Error("side story missing from quest board");
        card.click();
      },title);
      await page.waitForFunction(()=>storySpeechOpen());
      await advance(page);
      await advance(page);
      await page.waitForFunction(step=>snapshot().liweiNeighborhood.jobs.bench?.step===step,step);
    }
    const complete = await page.evaluate(async ()=>{
      if(!await saveGame()) throw Error(saveWhyNow());
      return {coins:springFarm.X.F.coins,scene:snapshot().liweiNeighborhood.scene};
    });
    assert.deepEqual(complete,{coins:initialCoins+1,scene:null});
    await page.reload();
    await ready();
    assert.deepEqual(await page.evaluate(()=>({step:snapshot().liweiNeighborhood.jobs.bench.step,
      diary:snapshot().liweiNeighborhood.jobs.bench.log.length,coins:springFarm.X.F.coins})),
    {step:3,diary:3,coins:initialCoins+1});
    assert.deepEqual(errors,[]);
    console.log("PASS 公园里的慢半拍：通话排队、对白读档、三阶段导航和奖励只发一次");
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
