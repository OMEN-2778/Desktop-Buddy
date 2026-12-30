// node tools/check_pc_coin.cjs path/to/desktop.html [--mobile path/to/phone.html]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

// Midnight in Shanghai and midnight in UTC are eight hours apart. Keep timers
// running normally so the open tablet has to refresh itself while play is paused.
const local = time => new Date(time + '+08:00');
const first = '2031-12-31T07:59:59';
const daily = '[data-daily-coin]';

async function run(browser, file, mobile) {
  const page = await browser.newPage({
    timezoneId: 'Asia/Shanghai', reducedMotion: 'reduce', isMobile: mobile, hasTouch: mobile,
    viewport: mobile ? {width: 390, height: 844} : {width: 1280, height: 862}
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(7500);
  page.setDefaultNavigationTimeout(60000);
  const setTime = time => page.clock.setFixedTime(local(time));
  const button = page.locator(daily);
  try {
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== 'http://localhost') return route.abort();
      if (url.pathname === '/index.html') return route.fulfill({path: file, contentType: 'text/html; charset=utf-8'});
      const asset = path.join(path.dirname(file), url.pathname);
      return fs.existsSync(asset) && fs.statSync(asset).isFile() ? route.fulfill({path: asset}) : route.abort();
    });
    await setTime(first);
    await page.addInitScript(() => {
      for (const key of ['buddy-settings', 'phone-v2-buddy-settings'])
        localStorage.setItem(key, JSON.stringify({guided:true, speed:0, speedNudge05:true}));
    });
    await page.goto('http://localhost/index.html');
    async function ready() {
      await page.waitForFunction(() => typeof booted !== 'undefined' && booted && window.springFarm,
        null, {timeout: 45000});
      await page.evaluate(() => {
        lifeFlags.peoplePending = false;
        document.querySelector('dialog.kin[open]')?.close();
        closeGuide(); closeRing(); closePicker();
        prefs.guided = true; prefs.autosave = false; speed = 0;
        card = null; cardEl.hidden = true; cardRes.hidden = true; dimHouse(false);
        Object.assign(sim, {place:'home', mode:'idle', act:null, item:null, talk:null, windup:null,
          idleUntil:Infinity, graceUntil:0, route:[[141,109]], s:0, target:0});
        lifeFlags.cards = {seen:[], last:sim.t};
        socialState.nextCall = socialState.nextVisit = 1e10;
        for (const key in sim.needs) sim.needs[key] = 88;
        syncUI(); render();
      });
    }
    await ready();
    if (mobile) {
      // Exercise the actual account pane, even in builds that require the letter.
      await page.evaluate(() => {
        Object.assign(springFarm.state, {unlocked:true, phase:'done'});
        FarmUI.computer('coin', springFarm.X.pcState());
      });
      await page.locator('.fu-balance').waitFor();
      assert.equal(await button.count(), 0, 'PC daily button on mobile');
      assert.deepEqual(errors, []);
      console.log('PASS mobile account has no PC daily claim');
      return;
    }

    const start = await page.evaluate(() => springFarm.state.coins);
    async function openTablet() {
      const xy = await page.evaluate(() => {
        const r = view.getBoundingClientRect(), p = buddyFeet();
        return [r.x+p.x*r.width/W, r.y+(p.y-14)*r.height/sceneHouseHeight()];
      });
      await page.mouse.click(...xy);
      await page.locator('#ring button', {hasText:'丢丢平板电脑'}).click();
      await page.locator('.fu-nav button', {hasText:'丢丢币'}).click();
      await button.waitFor();
      const locked = page.locator('.fu-nav button:enabled:not([aria-disabled=true])', {hasText:/农庄|每日操盘/});
      assert.equal(await locked.count(), 0, 'Wallet access must not grant early farm or fund access');
    }
    async function check(count, available, message) {
      const result = await page.evaluate(selector => {
        const f = springFarm.state;
        return {coins:f.coins, claims:f.ledger.filter(r => r.place === 'pc_daily').map(r => r.v),
          unlocked:f.unlocked, phase:f.phase, disabled:document.querySelector(selector)?.disabled,
          shown:Number(document.querySelector('.fu-balance b')?.textContent)};
      }, daily);
      assert.deepEqual(result, {coins:start+count, shown:start+count, claims:Array(count).fill(1),
        unlocked:false, phase:'none', disabled:!available}, message);
    }
    async function claim(count) {
      const original = await button.elementHandle();
      await original.click();
      // Replay the event on the original node, even if the sheet has redrawn.
      await original.evaluate(el => el.dispatchEvent(new MouseEvent('click', {bubbles:true})));
      await original.dispose();
      await page.locator(daily+':disabled').waitFor();
      await check(count, false, 'Expected exactly one new coin and one ledger entry');
      assert.match(await page.locator('.fu-ledger li').first().innerText(), /\+1\b/);
    }
    await openTablet();
    await check(0, true, 'Fresh game');
    await claim(1);

    // UTC midnight, a game midnight, and a trip outside all happen on the same local date.
    await setTime('2031-12-31T08:00:01');
    await page.evaluate(() => {
      closeSocialSheet(); sim.t = 3*1440-1; sim.idleUntil = Infinity;
      lifeFlags.cards.last = sim.t; speed = 3;
    });
    await page.waitForFunction(() => sim.t >= 3*1440, null, {timeout:15000});
    await page.evaluate(() => {
      speed = 0;
      const save = snapshot();
      save.sim.place = 'park'; save.sim.park = null;
      restore(save); speed = 0; syncUI(); render();
    });
    assert.equal(await page.evaluate(() => sim.place), 'park');
    await openTablet();
    await check(1, false, 'Map or game day refreshed the wallet');
    await setTime('2031-12-31T23:59:59');
    await check(1, false, 'Same local date');

    await setTime('2032-01-01T00:00:00');
    await page.locator(daily+':enabled').waitFor({timeout:2200});
    await check(1, true, 'Local midnight should refresh the open sheet without auto-crediting');
    await claim(2);
    assert.equal(await page.evaluate(() => saveGame()), true);
    await page.reload();
    await ready();
    await openTablet();
    await check(2, false, 'Reload lost the claim');

    await setTime('2032-01-05T12:00:00');
    await page.locator(daily+':enabled').waitFor({timeout:2200});
    await check(2, true, 'Skipped days should not pay automatically');
    await claim(3);
    for (const day of ['02','05']) {
      await setTime('2032-01-'+day+'T13:00:00');
      await page.evaluate(() => closeSocialSheet());
      await openTablet();
      await check(3, false, 'Rolling the clock back must not unlock an expired day');
    }
    const phase = await page.evaluate(() => {
      closeSocialSheet();
      const save = snapshot();
      save.springFarm.unlocked = true; // Just received the farm invitation.
      restore(save);
      return springFarm.state.phase;
    });
    assert.equal(phase, 'none', 'Daily claims alone should not skip the farm tutorial');
    assert.deepEqual(errors, []);
    console.log('PASS PC tablet, one daily coin, duplicate click, ledger, local midnight, game day, map, reload, missed days, rollback, tutorial');
  } finally {
    await page.close();
  }
}

(async () => {
  const [desktop, flag, mobile, ...extra] = process.argv.slice(2);
  assert(desktop && (!flag || (flag === '--mobile' && mobile)) && !extra.length,
    'Usage: node tools/check_pc_coin.cjs desktop.html [--mobile phone.html]');
  for (const file of [desktop, mobile].filter(Boolean)) fs.accessSync(file);
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium', args:['--no-sandbox']});
  try {
    await run(browser, path.resolve(desktop), false);
    if (mobile) await run(browser, path.resolve(mobile), true);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
