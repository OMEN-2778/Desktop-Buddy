// Run against the desktop season-map build so the custom contact overrides are live.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(process.argv[2] || 'http://127.0.0.1:8911/');
    await page.waitForFunction(() => booted && window.peopleBook);
    const counts = await page.evaluate(() => {
      const check = (ok, reason) => { if (!ok) throw Error(reason); };
      lifeFlags.peoplePending = false;
      closeGuide();
      closePicker();
      speed = 0;
      sim.t = 720;
      sim.place = 'home';
      const counts = {};
      const c = contactFor('friend', 'abu');
      c.affinity = 8;
      c.contactCounts = {};
      for (const kin of [null, 'new', 'friend']) {
        c.kin = kin;
        lifeFlags.talkSeen = {};
        for (const [kind, rows] of Object.entries(SOCIAL_DIALOGUE.early)) {
          const ids = new Set();
          for (let i = 0; i < rows.length; i++) {
            const {talk, vars} = chatItem(kind, 'friend', 'phone', c.id);
            const row = rows.find((_, j) => talk.id === 'social_early_' + kind + '_' + j);
            check(row && talk.title === row.subject && talk.end.includes(talk.title), kind + ' wrong topic ' + talk.title);
            check(talk.lines.join('|') === row.lines.join('|'), kind + ' overwritten ' + kin);
            check(!/[{}]/.test(fill(talk.lines.join('|'), vars)), 'unfilled name');
            ids.add(talk.id);
          }
          check(ids.size === rows.length, 'repeated ' + kind + ' ' + kin);
          counts[kind] = ids.size;
        }
      }
      c.affinity = 35;
      c.contactCounts = {text: 0, video: 2};
      check(socialTalkPool('text', c).every(t => t.early), 'new channel should still use introductions');
      check(!socialTalkPool('video', c).some(t => t.early), 'established channel stuck in introductions');
      for (const kin of ['new', 'friend']) {
        c.kin = kin;
        for (const affinity of [35, 65, 95]) {
          c.affinity = affinity;
          c.contactCounts = {text: 4, call: 4, video: 4};
          for (const kind of ['text', 'call', 'video']) {
            const pool = socialTalkPool(kind, c);
            const {talk} = chatItem(kind, 'friend', 'phone', c.id);
            check(!talk.early && pool.some(t => t.lines.join('|') === talk.lines.join('|')),
              'custom friend dialogue overwritten at ' + affinity + ' ' + kind);
          }
        }
      }
      const n = {personId: 'unmet', look: c.look};
      let encounters = 0;
      for (const [scene, rows] of Object.entries(SOCIAL_DIALOGUE.earlyMeet)) {
        sim.place = scene.startsWith('park_') ? 'park' : scene;
        sim.park = sim.place === 'park' ? {zone: scene.slice(5)} : null;
        const seen = new Set();
        for (let i = 0; i < rows.length; i++) {
          const t = chooseNpcTalk(n);
          const idx = Number(t.id.split('_').pop());
          check(t.early && scene === t.scene && rows[idx], 'wrong location ' + scene);
          check(t.title === SOCIAL_DIALOGUE.earlyMeetSubjects[scene][rows[idx][0]], 'stale heading ' + t.title);
          check(!/[{}]/.test(fill(t.lines.join('|'), npcTalkVars(n))), 'unfilled name in ' + scene);
          seen.add(t.title);
        }
        check(seen.size === rows.length, 'duplicate encounter ' + scene);
        encounters += seen.size;
      }
      return {...counts, encounters};
    });
    assert.deepEqual(counts, {text: 60, call: 59, video: 60, encounters: 270});
    assert.deepEqual(errors, []);
    console.log(counts);
  } finally {
    await browser.close();
  }
})().catch(e => {console.error(e); process.exitCode = 1;});
