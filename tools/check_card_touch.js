// Run after BUDDY_MOBILE=1 npm --prefix desktop run web.
const {chromium}=require("playwright");
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 // At 200% display scaling, a 25% two-storey home is just 59 CSS pixels tall.
 const desktop=await b.newPage({viewport:{width:1200,height:900},deviceScaleFactor:2,reducedMotion:'reduce'});
 const errors=[];desktop.on('pageerror',e=>errors.push(e.message));
 await desktop.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({body:fs.readFileSync('desktop/dist/index.html'),contentType:'text/html;charset=utf-8'}):r.abort());
 await desktop.goto('https://desktop.test/');await desktop.waitForFunction(()=>booted);await desktop.waitForTimeout(1500);
 await desktop.evaluate(()=>{
   closeGuide();speed=0;sim.t=720;sim.mode='idle';setScale(25);
   showCard({...CARDS[0],text:CARDS[0].text.repeat(20)});clearTimeout(card.timer);
 });
 const copyArea=desktop.locator('.cd-copy');
 assert.ok(await copyArea.evaluate(el=>el.clientHeight>=18&&el.scrollHeight>el.clientHeight));
 await copyArea.hover();await desktop.mouse.wheel(0,100);
 await desktop.waitForFunction(()=>cardEl.querySelector('.cd-copy').scrollTop>0);
 await desktop.evaluate(()=>{showCard(CARDS[0]);clearTimeout(card.timer);});
 assert.equal(await copyArea.evaluate(el=>el.scrollTop),0);
 await desktop.close();

 const page=await b.newPage({viewport:{width:740,height:360},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({body:fs.readFileSync('desktop/dist/mobile.html'),contentType:'text/html;charset=utf-8'}):r.abort());
 await page.goto('https://mobile.test/index.html');await page.waitForFunction(()=>booted);await page.waitForTimeout(1500);
 await page.evaluate(()=>{closeGuide();speed=0;closePicker();sim.t=720;sim.mode='idle';
  const cd=CARDS.find(c=>!c.service&&c.a.out.some(o=>o.mood)),o=cd.a.out.find(o=>o.mood);
  card={cd,k:'a',o:{...o,text:o.text.repeat(70)},vars:cardVars(),phase:'wait'};showResult();clearTimeout(card.timer);});
 await page.waitForTimeout(500);
 const copy=page.locator('.cr-copy'),rect=await copy.boundingBox();
 const session=await page.context().newCDPSession(page);
 const send=(type,touchPoints)=>session.send("Input.dispatchTouchEvent",{type,touchPoints});
 const x=rect.x+rect.width/2,y=rect.y+rect.height*.85;
 await send('touchStart',[{x,y}]);
 for(let i=1;i<=12;i++)await send('touchMove',[{x,y:y-i*rect.height*.05}]);
 await send('touchEnd',[]);await page.waitForTimeout(800);
 const at=await copy.evaluate(el=>el.scrollTop);assert(at>0,'Scroll gesture ignored');assert.equal(await page.evaluate(()=>card.phase),'result');
 await page.waitForTimeout(600);await copy.tap();await page.waitForFunction(()=>!card,null,{timeout:4000});assert.deepEqual(errors,[]);
 console.log('PASS mobile swipe kept card open and moved text',at,'tap closed only after reading');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
