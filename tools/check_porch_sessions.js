// Use a range-capable server with the same layout as the /music/ preview.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  try {
    const p=await browser.newPage({viewport:{width:375,height:800}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(process.argv[2]||'http://localhost:8788/music/');
    const rows=p.locator('#porch article');
    assert.equal(await rows.count(),24);
    assert.equal(await rows.locator('.takes').count(),20);
    assert(await p.evaluate(()=>players.every(a=>a.paused&&a.preload==='none'&&a.volume===.5)&&document.documentElement.scrollWidth<=innerWidth));
    await p.locator('h1').click();
    for(let i=0;i<24;i++){
      const row=rows.nth(i),audio=row.locator('audio');
      assert.equal(await audio.getAttribute('src'),await row.locator('a[download]').getAttribute('href'));
      await audio.evaluate(async e=>{await e.play();e.currentTime=18});
      await p.waitForFunction(i=>players[i].currentTime>=18&&!players[i].seeking&&players.every((a,j)=>i===j||a.paused),i);
      if(i<20){
        for(const [label,dir] of [['原版','map-test'],['新版','porch']]){
          await row.getByText(label,{exact:true}).click();
          await p.waitForFunction(([i,dir])=>{
            const a=players[i];
            return a.currentSrc.includes(dir)&&!a.paused&&!a.seeking&&a.readyState>=2&&a.currentTime>=17.9;
          },[i,dir]);
        }
      }
      console.log(await row.getAttribute('data-track'),await audio.evaluate(e=>e.duration));
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
