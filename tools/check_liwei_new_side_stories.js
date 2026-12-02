const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
  try {
    const page = await browser.newPage({ viewport: { width: 1250, height: 950 }, reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const source = fs.readFileSync(process.argv[2] || "desktop/dist/map-test/index.html");
    await page.route("http://liwei-side.test/**", route => route.request().isNavigationRequest()
      ? route.fulfill({ contentType: "text/html; charset=utf-8", body: source }) : route.abort());
    await page.goto("http://liwei-side.test/?liwei=6&repair-test=1&side-test=1");
    await page.waitForFunction(() => booted && seasonMapTest.state.autumn.state.loaded);
    assert.equal(await page.evaluate(() => liweiStory.progress.done.includes("S14")), false);
    await page.getByRole("button", { name: "测试新支线", exact: true }).click();
    assert(await page.evaluate(() => questBoard.isOpen && liweiStory.progress.done.includes("S14")));
    const results = await page.evaluate(async () => {
      prefs.autosave = false;
      remoteSocial = null;
      speed = 0;
      socialState.nextCall = socialState.nextVisit = sim.t + 1e9;
      cardMoment = rollCard = rollEvents = () => false;
      const c = seasonMapTest.state.autumn, farm = springFarm.X;
      const ids = LIWEI_SIDE_STORIES.map(q=>q.id);
      const clock = performance.now.bind(performance);
      let offset = 0;
      performance.now = () => clock() + offset;
      const wait = () => new Promise(resolve => setTimeout(resolve, 12));
      const results = [];
      function atSite(id, name) {
        if (sim.place!=="autumn_test") {
          sim.place="autumn_test";
          arriveAt("autumn_test");
        }
        const point = c.DATA.landmarks.find(landmark => landmark.id === id);
        if (!point) throw Error("Unknown landmark " + id);
        c.clearRoute();
        Object.assign(c.state, { inside: false, x: point.x, y: point.y });
        c.interact(id);
        return [...document.querySelectorAll(".autumn-actions button")].find(button => button.textContent.trim() === name);
      }
      function questCard(title) {
        questBoard.open();
        questBoard.fill();
        const card=[...document.querySelectorAll(".qb-card")].find(el=>el.querySelector("strong")?.textContent===title);
        if (!card) throw Error("Missing quest card: "+title);
        return card;
      }
      async function handoff(site, title) {
        sim.place=site==="farm_yard"?"spring_test":"summer_test";
        arriveAt(sim.place);
        const isFarm=site==="farm_yard";
        const map=isFarm ? seasonMapTest.state.spring : seasonMapTest.state.summer;
        if (isFarm) map.go(0);
        else Object.assign(map.state,{market:true,x:520,y:102,target:null});
        questCard(title).click();
        if (isFarm && !(map.state.target?.x>map.state.x)) throw Error("Farm handoff did not leave the landing area toward the farmhouse");
        if (!isFarm && map.state.target?.x!==548) throw Error("Market handoff did not start");
        // Let the arrival coincide with an incoming call. Tracking should
        // hold the handoff until the call closes, even while standing still.
        phoneCall.phase="ringing";
        phoneCall.deadline=Infinity;
        speed=1;
        if (isFarm) map.go(3,93);
        else Object.assign(map.state,{x:548,target:null});
        await new Promise(resolve=>setTimeout(resolve,480));
        if (storySpeechOpen()) throw Error("Handoff interrupted a call");
        phoneCall.phase="idle";
      }
      for (const id of ids) {
        const q = LIWEI_SIDE_STORIES.find(quest => quest.id === id);
        const money = farm.F.coins, quantity = farm.F.inv[q.item] || 0;
        for (let i = 0; i < q.steps.length; i++) {
          const [site, , , rows, , waitDays] = q.steps[i];
          if (waitDays) {
            questCard(q.title).click();
            if (document.querySelector(".qb-tip")?.textContent!=="明天再去吧")
              throw Error("The next-day scene opened early: " + q.title);
            questBoard.close();
            sim.t += 1440 * waitDays;
          }
          if (site==="farm_yard" || site==="bay_market") await handoff(site,q.title);
          else {
            const option = atSite(site, q.title);
            if (!option) throw Error("Missing site option for " + q.title + " step " + (i+1));
            if (!i) {
              const item={how:"gift",vars:{},talk:{name:"妈妈",lines:[],end:"说完了。"}};
              remoteSocial={item,i:0,wait:.01,said:[]};
              speed=1;
            }
            option.click();
          }
          for(let tick=0;!storySpeechOpen()&&tick<120;tick++)await wait();
          speed=0;
          if (!storySpeechOpen()) throw Error("Missing dialogue for " + q.title+" "+JSON.stringify({
            step:i,mode:sim.mode,wiping,active:!!liweiStory.active,phone:phoneHolds(),remote:remoteSocial?.item?.how,holds:cardHolds(),
          }));
          const lines = Array.isArray(rows) ? rows : [[q.steps[i][2],rows],["我",q.steps[i][4]]];
          for (let line = 0; storySpeechOpen() && line < lines.length + 10; line++) {
            offset += 350;
            document.querySelector(".story-bubble")?.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));
            await wait();
          }
          const job = snapshot().liweiNeighborhood.jobs[id];
          if (storySpeechOpen() || job?.step !== i + 1) throw Error("Scene did not finish: " + q.title + " / " + (i+1) + " " + JSON.stringify({
            step:job?.step, scene:snapshot().liweiNeighborhood.scene, text:document.querySelector(".story-words")?.textContent,
          }));
          const spoken = job.log[i].lines.map(([,text]) => text);
          if (JSON.stringify(spoken) !== JSON.stringify(lines.map(([,text])=>text))) throw Error("Missing dialogue rows in " + q.title);
        }
        if (!questCard(q.title).classList.contains("done")) throw Error("Quest still active: " + q.title);
        questBoard.close();
        assertRewards(q, farm.F.coins - money, (farm.F.inv[q.item] || 0) - quantity);
        results.push(q.steps.length);
      }
      function assertRewards(q, coins, items) {
        if (coins!==(q.coin||0) || items!==(q.item?1:0)) throw Error("Wrong reward for "+q.title);
      }
      const saved = snapshot();
      restore(saved);
      for (const id of ids) {
        if (snapshot().liweiNeighborhood.jobs[id]?.step !== saved.liweiNeighborhood.jobs[id].step)
          throw Error("Lost a completed quest on restore");
      }
      return results;
    });
    assert.equal(results.length,24);
    assert.deepEqual(errors, []);
    console.log(`PASS all ${results.length} side stories, ${results.reduce((a,b)=>a+b,0)} scenes, call waits, cross-map handoffs and rewards`);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
