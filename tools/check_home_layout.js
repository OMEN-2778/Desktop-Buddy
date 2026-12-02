// Run against map-test and the formal build: node tools/check_home_layout.js [test.html] [formal.html]
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { chromium } = require("playwright");

const html = readFileSync(process.argv[2] || "desktop/dist/map-test/index.html", "utf8");
const formalHtml = readFileSync(process.argv[3] || "desktop/dist/index.html", "utf8");
const errors = [];
const original = "living,stairs,kitchen/bath,bedroom,stairs,study";

async function openPage(browser, save, formal = false) {
  const viewport = process.env.HOME_LAYOUT_COMPACT ? {width:360,height:300} : {width:1280,height:900};
  const page = await browser.newPage({viewport,reducedMotion:"reduce"});
  page.on("pageerror", error=>errors.push(error.stack));
  const saveKey = formal ? "buddy-save" : "season-test-buddy-save";
  if (save) await page.addInitScript(({key,raw})=>localStorage.setItem(key,raw),{key:saveKey,raw:JSON.stringify(save)});
  await page.route("**/*", route=>route.request().isNavigationRequest()
    ? route.fulfill({contentType:"text/html;charset=utf-8",body:formal ? formalHtml : html})
    : route.abort());
  await page.goto("http://test.local/");
  await page.waitForFunction(()=>typeof booted !== "undefined" && booted);
  return page;
}

(async () => {
  const browser = await chromium.launch({executablePath:"/usr/bin/chromium",args:["--no-sandbox"]});
  try {
    const page = await openPage(browser);
    const before = await page.evaluate(()=>{
      const save = snapshot();
      delete save.homeLayout;
      return {save, house:JSON.stringify(D.roomX)};
    });
    assert.equal(await page.evaluate(()=>homeLayout.saved.plan),original);
    await page.evaluate(()=>{ setSettingsOpen(true); });
    await page.getByRole("button",{name:"调整房屋"}).click();
    const dialog = page.getByRole("dialog",{name:"房屋装修"});
    const bounds = await dialog.boundingBox();
    assert(bounds.x >= 0 && bounds.y >= 0 &&
      bounds.x + bounds.width <= page.viewportSize().width &&
      bounds.y + bounds.height <= page.viewportSize().height);
    const frozen = await page.evaluate(()=>sim.t);
    const stairs = dialog.getByLabel("楼梯位置"), downstairs = dialog.getByLabel("一楼");
    assert.equal(await stairs.locator("option").count(),4);
    await stairs.selectOption({index:1});
    await downstairs.selectOption("study,stairs,bath,bedroom");
    await dialog.getByRole("button",{name:"墙面与家具"}).click();
    await dialog.getByRole("group",{name:"沙发"}).getByRole("button",{name:"青绿"}).click();
    await dialog.getByRole("group",{name:"电视"}).getByRole("button",{name:"陶红"}).click();
    await dialog.getByLabel("房间",{exact:true}).selectOption("bath");
    await dialog.getByRole("group",{name:"浴缸"}).getByRole("button",{name:"鼠尾草绿"}).click();
    assert.equal(await page.evaluate(()=>sim.t),frozen);
    assert.equal(await page.evaluate(()=>homeLayout.saved.plan),original);
    if (process.env.HOME_LAYOUT_SHOT) await dialog.screenshot({path:process.env.HOME_LAYOUT_SHOT});
    await dialog.getByRole("button",{name:"应用装修"}).click();

    const save = await page.evaluate(()=>{
      if (D.spots.sofa[0] !== 1 || D.spots.bath[0] !== 0 || D.stair.x === 216) throw Error("wrong floor or stair");
      if (homeLayout.saved.furniture.sofa !== "teal" || homeLayout.saved.furniture.bathtub !== "sage") throw Error("lost swatch");
      if (petLivingY() !== FLOOR_Y[1] || roomAt(visitRoomTarget("living")) !== "living") throw Error("living room actors");
      if (roomAt({x:perchLocation("fridge").base[0],y:FLOOR_Y[perchLocation("fridge").base[1]]}) !== "kitchen") throw Error("pet perch");
      for (const id of ["sofa","bathtub","toilet","bed","stove","fridge","computer","front_door"]) {
        const hit = [...CLICK[id].inside].some(point=>{
          const [x,y]=point.split(",").map(Number);
          return clickableAt(x,y) === id;
        });
        if (!hit) throw Error(id+" clicks did not move with furniture");
      }
      petState = PetRules.fresh(121);
      PetRules.adopt(petState,PetRules.weekly(petState,sim.t,D.pets.breeds)[0],"团团",sim.t);
      petState.feeder = 0;
      startAct("pet_feed",true);
      if (sim.route.at(-1)[1] !== petLivingY()) throw Error("wrong feeder floor");
      sim.s = sim.target;
      arrive();
      if (petState.feeder !== 900) throw Error("failed to refill the moved feeder");
      sim.t = 23*60; // includes lights, lamp states, and window weather positions
      for (const [name,room] of [["bath","bath"],["toilet","bath"],["computer","study"],["sleep","bedroom"],["cook","kitchen"],["tv","living"]]) {
        sim.mode = "idle";
        sim.act = null;
        sim.queue = [];
        sim.route = [[D.spots.front_door[1],FLOOR_Y[0]]]; sim.s=0;
        startAct(name,true);
        const route = sim.route, spot = D.spots[ACTS[name].spot];
        if (route.at(-1)[0] !== spot[1] || route.at(-1)[1] !== FLOOR_Y[spot[0]]) throw Error(name+" wrong action anchor");
        if (spot[0] === 1 && route[1][0] !== D.stair.x) throw Error(name+" wrong stair");
        sim.s = sim.target;
        arrive();
        if (roomAt(here()) !== room || sim.act !== name) throw Error(name+" did not reach room");
        render();
      }
      return snapshot();
    });
    assert.notEqual(save.homeLayout.plan,original);
    const restored = await openPage(browser,save);
    assert.deepEqual(await restored.evaluate(()=>homeLayout.saved),save.homeLayout);
    assert.equal(await restored.evaluate(()=>roomAt(here())),"living");
    assert.deepEqual(await restored.evaluate(()=>[D.spots.sofa[0],D.spots.bath[0]]),[1,0]);
    await restored.evaluate(()=>homeLayout.open());
    await restored.getByRole("button",{name:"恢复原样"}).click();
    await restored.getByRole("button",{name:"取消"}).click();
    assert.deepEqual(await restored.evaluate(()=>homeLayout.saved),save.homeLayout);
    await restored.evaluate(old=>restore(old),before.save);
    assert.equal(await restored.evaluate(()=>JSON.stringify(D.roomX)),before.house);
    assert.equal(await restored.evaluate(()=>homeLayout.saved.plan),original);
    const stable = await openPage(browser,save,true);
    await stable.evaluate(()=>{ setSettingsOpen(true); homeLayout.open(); });
    assert.equal(await stable.getByRole("button",{name:"调整房屋"}).count(),0);
    assert.equal(await stable.getByRole("dialog",{name:"房屋装修"}).count(),0);
    assert.equal(await stable.evaluate(()=>JSON.stringify(D.roomX)),before.house);
    assert.deepEqual(await stable.evaluate(()=>snapshot().homeLayout),save.homeLayout);
    assert.deepEqual(errors,[]);
    console.log("PASS: test layout editing and reload; formal build uses the original house and retains the design");
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
