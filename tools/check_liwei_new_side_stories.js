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
      socialState.nextCall = socialState.nextVisit = Infinity;
      cardMoment = rollCard = rollEvents = () => false;
      const c = seasonMapTest.state.autumn, farm = springFarm.X;
      const ids = ["cashout", "same-table", "forget-winter", "woodland", "spoiler", "if-everlasting"];
      const clock = performance.now.bind(performance);
      let offset = 0;
      performance.now = () => clock() + offset;
      const wait = () => new Promise(resolve => setTimeout(resolve, 12));
      const results = [];
      function atSite(id, name) {
        const point = c.DATA.landmarks.find(landmark => landmark.id === id);
        if (!point) throw Error("Unknown landmark " + id);
        c.clearRoute();
        Object.assign(c.state, { inside: false, x: point.x, y: point.y });
        c.interact(id);
        return [...document.querySelectorAll(".autumn-actions button")].find(button => button.textContent.trim() === name);
      }
      for (const id of ids) {
        const q = LIWEI_SIDE_STORIES.find(quest => quest.id === id);
        const money = farm.F.coins, pumpkins = farm.F.inv.pumpkin || 0;
        for (let i = 0; i < q.steps.length; i++) {
          const [site, , , rows, , waitDays] = q.steps[i];
          if (waitDays) {
            if (atSite(site, q.title)) throw Error("The next-day scene opened early: " + q.title);
            c.close();
            sim.t += 1440 * waitDays;
          }
          const option = atSite(site, q.title);
          if (!option) throw Error("Missing site option for " + q.title + " step " + (i+1));
          option.click();
          for(let tick=0;!storySpeechOpen()&&tick<35;tick++)await wait();
          if (!storySpeechOpen()) throw Error("Missing dialogue for " + q.title+" "+JSON.stringify({
            step:i,mode:sim.mode,wiping,active:!!liweiStory.active,phone:phoneHolds(),remote:!!remoteSocial,
          }));
          for (let line = 0; storySpeechOpen() && line < rows.length + 3; line++) {
            offset += 350;
            document.querySelector(".story-bubble")?.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));
            await wait();
          }
          const job = snapshot().liweiNeighborhood.jobs[id];
          if (storySpeechOpen() || job?.step !== i + 1) throw Error("Scene did not finish: " + q.title);
          const spoken = job.log[i].lines.map(([,text]) => text);
          if (JSON.stringify(spoken) !== JSON.stringify(rows.map(([,text])=>text))) throw Error("Missing dialogue rows in " + q.title);
        }
        if (atSite(q.steps.at(-1)[0], q.title)) throw Error("Completed quest can be claimed again: " + q.title);
        c.close();
        results.push([id, snapshot().liweiNeighborhood.jobs[id].step,
          farm.F.coins - money, (farm.F.inv.pumpkin || 0) - pumpkins]);
      }
      const saved = snapshot();
      restore(saved);
      for (const id of ids) {
        if (snapshot().liweiNeighborhood.jobs[id]?.step !== saved.liweiNeighborhood.jobs[id].step)
          throw Error("Lost a completed quest on restore");
      }
      return results;
    });
    assert.deepEqual(results, [
      ["cashout",2,2,0], ["same-table",3,2,0], ["forget-winter",5,4,0],
      ["woodland",5,0,1], ["spoiler",2,1,0], ["if-everlasting",6,5,0],
    ]);
    assert.deepEqual(errors, []);
    console.log("PASS six side stories, post-finale gate, 23 scenes, day gates, rewards and reload");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
