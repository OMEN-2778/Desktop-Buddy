// Reproduce the ninth plot arriving after midnight in a Water All round.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
  try {
    const page = await browser.newPage();
    const html = fs.readFileSync(process.argv[2] || "desktop/dist/map-test/index.html");
    await page.route("http://farm-midnight.test/**", route => route.request().isNavigationRequest()
      ? route.fulfill({ contentType: "text/html; charset=utf-8", body: html }) : route.abort());
    await page.goto("http://farm-midnight.test/");
    await page.waitForFunction(() => booted && seasonMapTest.state.spring.state.loaded);
    const observed = await page.evaluate(() => {
      const day = 3;
      const c = seasonMapTest.state.spring;
      const fields = [9,10,11,12,5,6,7,8,0];
      const ninth = fields[8];
      sim.place = "spring_test";
      speed = 0;
      weather.force = "clear";
      c.go(4, 310);
      const F = springFarm.state;
      function setup() {
        sim.t = (day + 1)*1440 - 1;
        Object.assign(F, {
          phase: "done", day, open: fields,
          beds: Object.fromEntries(fields.map(i => [i, {
            crop: "carrot", progress: 1, watered: i === ninth ? day-1 : day, at: day*1440, picks: 0,
          }])),
        });
      }
      setup();
      ringPick("sf:waterall:0");
      const arrive = c.state.after;
      if (!arrive) throw Error("Water All never queued the ninth plot");
      sim.t++;
      springFarm.roll(); // The normal render pass reaches the new day before Buddy arrives.
      const beforeArrival = F.beds[ninth].progress;
      c.state.after = null;
      arrive();
      springFarm.roll();
      const afterArrival = fields.map(i => F.beds[i].progress);

      setup();
      ringPick("sf:waterall:0");
      c.target(250); // Another player command cancels the current round.
      sim.t++;
      springFarm.roll();
      const afterCancellation = fields.map(i => F.beds[i].progress);
      return { beforeArrival, afterArrival, afterCancellation, day: F.day };
    });
    assert.equal(observed.beforeArrival, 1);
    assert.deepEqual(observed.afterArrival, Array(9).fill(2));
    assert.deepEqual(observed.afterCancellation, [...Array(8).fill(2), 1]);
    assert.equal(observed.day, 4);
    console.log("PASS ninth plot ripens with its batch after midnight; canceled watering gives no credit");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
