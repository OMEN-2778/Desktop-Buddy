// Run on a built desktop page. No existing profile or save files are used.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox']});
  try {
    const p = await browser.newPage({viewport:{width:1632,height:1240}, reducedMotion:'reduce'});
    const errors = [];
    p.on('pageerror', e=>errors.push(e.message));
    p.on('console', m=>{if(m.text().includes('Unknown translation'))errors.push(m.text());});
    async function ready(){
      await p.waitForFunction(()=>typeof booted!=='undefined' && booted);
      await p.evaluate(()=>{
        lifeFlags.peoplePending=false;
        closeGuide(); closePicker(); prefs.guided=true;
        speed=0; sim.mode='idle'; sim.act=null; sim.idleUntil=Infinity;
      });
    }
    await p.goto(process.argv[2] || 'http://127.0.0.1:8911/');
    await ready();
    await p.evaluate(()=>{
      applySettings({language:'unsupported',fontSize:'auto'});
      prefs.scale=25;fit();setSettingsOpen(true);
    });
    const switchTo=code=>p.locator('[data-setting="language"] button[lang="'+code+'"]').click({timeout:5000});
    assert.equal(await p.locator('html').getAttribute('lang'),'zh-CN');
    await switchTo('en');
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage['buddy-settings']).language),'en');
    assert.deepEqual(await p.evaluate(()=>[displayTime('00:00'),displayTime('12:01'),displayTime('23:30'),diaryDisplay('小雨还在被窝里睡觉。')]),
      ['12:00 AM','12:01 PM','11:30 PM','小雨 is still fast asleep.']);
    await p.reload();
    await ready();
    assert.equal(await p.locator('html').getAttribute('lang'),'en');
    assert.equal(await p.locator('#setGear').getAttribute('aria-label'),'Settings');
    assert.deepEqual(await p.locator('#needsPanel .need-label').allTextContents(),['Hunger','Energy','Hygiene','Bladder','Social','Fun']);
    assert.equal(await p.evaluate(()=>guidePages(false,true,true).length),14);
    assert.ok(!/\p{Script=Han}/u.test(await p.evaluate(()=>JSON.stringify(guidePages(false,true,true)).replaceAll('{名字}',''))));
    for(const scale of [25,50,75,100]){
      await p.evaluate(n=>{prefs.scale=n;fit();setSettingsOpen(true);},scale);
      await p.waitForTimeout(550);
      const panel=await p.locator('#setPop').boundingBox();
      assert.ok(panel.y>=0 && panel.y+panel.height<=p.viewportSize().height,scale+'% settings bounds '+JSON.stringify(panel));
      const bad=await p.evaluate(()=>[...setPop.querySelectorAll('.set-label,button')].filter(el=>
        el.scrollWidth>el.clientWidth+1 || el.scrollHeight>el.clientHeight+1).map(el=>el.innerText));
      assert.deepEqual(bad,[],scale+'% settings overflow: '+bad);
      await p.evaluate(()=>{setSettingsOpen(false);setNeedsOpen(true);});
      await p.waitForTimeout(550);
      const bounds=await p.evaluate(()=>{
        const house=view.getBoundingClientRect();
        const labels=[...document.querySelectorAll('.need-label')].map(el=>el.getBoundingClientRect());
        return labels.map((r,i)=>Math.round(Math.min(r.left-(i?labels[i-1].right:house.left),house.right-r.right)));
      });
      assert.ok(bounds.every(v=>v>=0),scale+'% needs '+bounds);
      await p.evaluate(()=>{setNeedsOpen(false);openRing('buddy');});
      await p.waitForTimeout(350);
      assert.deepEqual(await p.evaluate(()=>{
        const h=view.getBoundingClientRect();
        return [...ringEl.children].filter(e=>{const r=e.getBoundingClientRect();return r.left<h.left-1||r.right>h.right+1;}).map(e=>e.innerText);
      }),[],scale+'% ring bounds');
      await p.evaluate(()=>closeRing());
    }
    await p.evaluate(()=>{setContactsOpen(true);fillContacts();});
    assert.match(await p.locator('#contactsPanel').textContent(),/Dad/);
    await p.evaluate(()=>{setContactsOpen(false);setSettingsOpen(true);});
    const reset=p.locator('[data-action="reset"]');
    await reset.click({timeout:5000});
    assert.equal(await reset.textContent(),'Sure?');
    await switchTo('zh-CN');
    assert.equal(await reset.getAttribute('data-armed'),null);
    assert.equal(await p.locator('#setGear').getAttribute('aria-label'),'设置');
    assert.equal(await p.locator('.need-label').first().textContent(),'饱腹');
    assert.deepEqual(errors,[]);
    console.log('PASS: settings, reload, EN/zh-CN, time, tutorial, contacts, HUD at 25/50/75/100%');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
