// Test the shipped pages against the actual game MP3s, or a local offline bundle.
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');
(async()=>{
  const browser = await chromium.launch({args:['--no-sandbox'],executablePath:process.env.CHROMIUM});
  const errors = [];
  try {
    const p = await browser.newPage({viewport:{width:1220,height:980}});
    p.setDefaultTimeout(9000);
    p.on('pageerror',e=>errors.push(e.message));
    const folder = process.argv[2];
    await p.route('http://cedar.local/**', route=>{
      const url = new URL(route.request().url());
      const name = path.basename(url.pathname);
      if(folder&&!route.request().isNavigationRequest()){ errors.push(name);return route.abort(); }
      return route.fulfill({path:path.join(url.pathname.startsWith('/music/')?
        folder||'prototype/music-preview':'AUDIO_LIBRARY/CEDAR/BGM',name)});
    });
    for (const season of ['winter','spring','summer','autumn']) {
      const name = 'cedar-'+season+'.html';
      await p.goto('http://cedar.local/music/'+name);
      assert.equal(await p.inputValue('#track'),'lead');
      assert.equal(await p.locator('#page option').count(),8);
      await p.click('#play');
      const playing = async()=>p.waitForFunction(()=>document.querySelector('#play').textContent.includes('暂停'));
      await playing();
      await p.check('#reference');await playing();
      assert(await p.isDisabled('#backing'));
      await p.waitForTimeout(220);
      await p.uncheck('#reference');await playing();
      await p.click('#play');
      await p.uncheck('#backing');
      await p.selectOption('#page','4');
      await p.locator('.note').first().click();
      await p.click('#pitchUp');await p.click('#longer');
      await p.click('#undo');await p.click('#redo');
      await p.click('#play');await playing();await p.click('#play');
      const event = p.waitForEvent('download');
      await p.click('#export');
      const file = await event;
      const dst = path.join(require('node:os').tmpdir(),'cedar-'+season+'.json');
      await file.saveAs(dst);
      const edited = require(dst);
      const before = await p.evaluate(()=>JSON.parse(document.querySelector('#imported-score').textContent).tracks.lead);
      const changed = edited.tracks.lead.filter((n,i)=>n.pitch!==before[i].pitch);
      assert.equal(changed.length,1);
      const note = before.find(n=>n.id===changed[0].id);
      assert.equal(changed[0].pitch,note.pitch+1);
      assert(changed[0].length>note.length);
      await p.reload();
      await p.setInputFiles('#import',dst);
      await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('已导入'));
      if(season==='winter'){
        await p.setViewportSize({width:390,height:840});
        assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
        await p.setViewportSize({width:1220,height:980});
      } else {
        await p.setInputFiles('#import',path.join(require('node:os').tmpdir(),'cedar-winter.json'));
        await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('请选择'));
      }
      console.log('PASS',season,Object.keys(edited.tracks).length,'tracks');
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
