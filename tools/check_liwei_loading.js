// Run against the packaged desktop page after make_demo.py, the seasonal
// --release build and npm run web: node tools/check_liwei_loading.js
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { chromium } = require("playwright");

const html = readFileSync(process.argv[2] || "desktop/dist/index.html", "utf8");
const polluted = readFileSync("art/out/concept/liwei-plan/polluted.png").toString("base64");
const imageUrl = "data:image/png;base64," + polluted;
assert(html.includes(imageUrl), "Expected the formal desktop page with栗尾市");

async function check(browser, condition) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 1000 },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  try {
    if (condition === "decode rejected") {
      await page.addInitScript(url => {
        const decode = HTMLImageElement.prototype.decode;
        HTMLImageElement.prototype.decode = function () {
          if (this.src === url) {
            return Promise.reject(new DOMException("Rejected eager decode", "EncodingError"));
          }
          return decode.call(this);
        };
        const load = FontFace.prototype.load;
        FontFace.prototype.load = function () {
          if (this.family.includes("Buddy Autumn Signs")) {
            return Promise.reject(new Error("Rejected optional sign font"));
          }
          return load.call(this);
        };
      }, imageUrl);
    }
    const body = condition === "broken image" ? html.replace(imageUrl, "data:image/png;base64,AAAA") : html;
    await page.route("**/*", route => route.request().isNavigationRequest()
      ? route.fulfill({ contentType: "text/html;charset=utf-8", body })
      : route.abort());
    await page.goto("http://test.local/");
    await page.waitForFunction(() => typeof booted !== "undefined" && booted);
    await page.evaluate(async () => {
      await airportTravel.ready;
      const save = snapshot();
      save.liweiV4 = { done: ["S00", "S01"], enrolled: true };
      restore(save);
      throughDoor("airport_test");
    });
    await page.waitForFunction(() => sim.place === "airport_test" && !wiping);
    if (condition === "broken image") {
      await page.waitForFunction(() => !!seasonMapTest.state.autumn.loadError);
      await page.evaluate(() => ringPick("airport:liwei"));
      assert.deepEqual(await page.evaluate(() => [sim.place, wiping, ringEl.textContent]), [
        "airport_test", false, "栗尾市加载失败，请重启游戏后重试。",
      ]);
      await page.evaluate(() => {
        const save = snapshot();
        save.sim.place = "autumn_test";
        save.seasonMapTest = { place: "autumn_test", state: save.testAutumn };
        restore(save);
      });
    } else {
      await page.waitForFunction(() => seasonMapTest.state.autumn.state.loaded);
      await page.evaluate(() => ringPick("airport:liwei"));
      await page.waitForFunction(() => sim.place === "autumn_test" && !wiping &&
        liweiStory.progress.chapter === "S02");
    }

    await page.waitForFunction(() => {
      const pixel = vctx.getImageData(Math.floor(view.width / 2), Math.floor(view.height / 2), 1, 1);
      return pixel.data[3] === 255;
    });
    const scene = await page.evaluate(() => [sim.place, liweiStory.progress.chapter, sim.needs.hunger]);
    assert.equal(scene[0], "autumn_test");
    assert.equal(scene[1], condition === "broken image" ? null : "S02");
    assert(Number.isFinite(scene[2]));
    assert.deepEqual(errors, []);
    console.log("栗尾市：", condition, "passed");
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
  try {
    for (const condition of ["normal", "decode rejected", "broken image"]) {
      await check(browser, condition);
    }
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
