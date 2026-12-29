// node tools/audit_english.js [desktop/dist/index.html] [--json missing.json]
// Checks the five rewritten conversation pools and static chance cards in a
// disposable browser. A clean row means no visible Han, not editorial approval.
// Does not check diary entries, mood names, or lines spoken after closing a card.
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

function audit() {
  lifeFlags.peoplePending = false;
  prefs.guided = true;
  prefs.autosave = false;
  document.querySelector('dialog.kin[open]')?.close();
  closeGuide();
  closePicker();
  speed = 0;
  sim.mode = 'idle';
  sim.act = null;
  sim.needs.hygiene = 95;
  buddyI18n.apply('en');
  if (buddyI18n.locale !== 'en') throw Error('English mode unavailable');

  const summary = {}, missing = [];
  function check(group, id, source, fields) {
    const counts = summary[group] ??= {total: 0, missing: 0};
    counts.total++;
    const untranslated = Object.entries(fields).filter(([key, text]) => {
      if (typeof text !== 'string' || !text.trim()) throw Error('Empty field: ' + id + '/' + key);
      return /\p{Script=Han}/u.test(text.replace(/\{[^{}]+\}/g, ''));
    });
    if (untranslated.length) {
      counts.missing++;
      missing.push({group, id, source, untranslated: Object.fromEntries(untranslated)});
    }
  }

  // Use the same selected-row translation (including its title mismatch guard)
  // as chatItem. Count a source row once even if several channels share it.
  function chat(group, id, row) {
    const {title, lines} = contactChatCopy({...row, id}, row.subject || row.title, -1, 'friend');
    check(group, id, row, {title, ...lines});
  }
  for (const [kind, rows] of Object.entries(SOCIAL_DIALOGUE.early)) {
    rows.forEach((row, i) => chat('early', 'social_early_' + kind + '_' + i, row));
  }
  for (const [level, rows] of Object.entries(SOCIAL_TEXT.conversations)) {
    rows.forEach(([title, ...lines], i) => chat('everyday', 'social_' + level + '_' + i, {title, lines}));
  }
  for (const [kind, stages] of Object.entries(SOCIAL_DIALOGUE.everydayPersonality)) {
    stages.forEach((rows, stage) => rows.forEach((row, i) =>
      chat('personalityText', ['persona', 'text', kind, stage, i].join('_'), row)));
  }

  // Keep names and other runtime substitutions as placeholders, so the
  // player's language and randomized names can't change the result.
  const templateVars = () => new Proxy({}, {get: (_, key) => '{' + key + '}'});
  const npc = {personId: 'unmet', look};
  const savedNpcs = life.npcs, savedNext = nextGuestText, savedVars = npcTalkVars;
  life.npcs = [npc];
  npcTalkVars = templateVars;
  for (const [scene, rows] of Object.entries(SOCIAL_DIALOGUE.earlyMeet)) {
    sim.place = scene.startsWith('park_') ? 'park' : scene;
    sim.park = sim.place === 'park' ? {zone: scene.slice(5)} : null;
    rows.forEach((row, i) => {
      nextGuestText = pool => pool[i];
      const q = life.talkQ = {...chooseNpcTalk(npc), n: npc, manual: true, i: 0, wait: 0, said: []};
      if (!q.early || q.scene !== scene) throw Error('Unexpected meeting: ' + scene);
      const lines = q.lines.map(() => {
        advanceNpcTalk(10);
        return q.lastText;
      });
      if (q.i !== lines.length) throw Error('Interrupted meeting: ' + q.id);
      check('earlyMeet', q.id, row, lines);
    });
  }
  life.talkQ = null;
  life.npcs = savedNpcs;
  nextGuestText = savedNext;
  npcTalkVars = savedVars;
  sim.place = 'home';
  sim.park = null;

  // The visit diary stores the original lines. Capture the bubble instead.
  const savedSay = showSay;
  friendVisit = {id: contactFor('friend', 'abu').id};
  FRIEND_VISIT_TEXT.early.forEach(([title, ...lines], i) => {
    const spoken = [];
    showSay = text => spoken.push(text);
    friendVisit.talk = {title, lines, i: 0, wait: 0, said: []};
    for (const line of lines) tickFriendHomeTalk(10);
    if (spoken.length !== lines.length) throw Error('Interrupted visit: ' + title);
    check('earlyVisit', 'visit_' + i, {title, lines}, spoken);
  });
  showSay = savedSay;
  friendVisit = null;

  // Read both choices and every result from the real card elements. Skip
  // committing choices and applying their rewards thousands of times.
  cardVars = templateVars;
  cardNeeds = cardDiary = () => {};
  cardEl.style.display = cardRes.style.display = 'none';
  if (card) clearTimeout(card.timer);
  for (const cd of CARDS) {
    showCard(cd);
    clearTimeout(card.timer);
    const source = {title: cd.title, text: cd.text};
    const shown = {title: cardEl.querySelector('h3').textContent, text: cardEl.querySelector('p').textContent};
    for (const button of cardOpts) {
      const k = button.dataset.k;
      source[k] = cd[k].label;
      shown[k] = button.textContent;
      cd[k].out.forEach((o, i) => {
        Object.assign(card, {phase: 'wait', k, o});
        showResult();
        clearTimeout(card.timer);
        source[k + '.' + i] = o.text;
        shown[k + '.' + i] = crBox.querySelector('.cr-copy').textContent;
      });
    }
    check('card', cd.n, source, shown);
  }
  const cards = missing.filter(row => row.group === 'card');
  const cardFields = {};
  for (const key of ['title', 'text']) {
    cardFields[key] = cards.filter(row => Object.hasOwn(row.untranslated, key)).length;
  }
  return {summary, cardFields, missing};
}

(async () => {
  const args = process.argv.slice(2);
  const flag = args.indexOf('--json');
  const output = flag < 0 ? null : args.splice(flag, 2)[1];
  if ((flag >= 0 && !output) || args.length > 1 || args[0]?.startsWith('-')) {
    throw Error('Usage: node tools/audit_english.js [index.html] [--json missing.json]');
  }
  const file = path.resolve(args[0] || 'desktop/dist/index.html');
  fs.accessSync(file);
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox']
  });
  try {
    const page = await browser.newPage({reducedMotion: 'reduce'});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', r => r.request().isNavigationRequest()
      ? r.fulfill({path: file, contentType: 'text/html; charset=utf-8'}) : r.abort());
    await page.goto('http://audit.local/', {timeout: 90000});
    await page.waitForFunction(() => typeof booted !== 'undefined' && booted);
    const report = await page.evaluate(audit);
    if (errors.length) throw Error(errors.join('\n'));
    for (const [name, {missing, total}] of Object.entries(report.summary)) {
      console.log(name, missing + '/' + total, 'with Chinese text');
    }
    console.log('Cards with Chinese titles:', report.cardFields.title, 'body:', report.cardFields.text);
    if (output) fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
