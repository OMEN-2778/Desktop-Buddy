// Browser checks against the workshop-enabled desktop build. Set HOME_COLOR_SHOTS
// to a directory to keep previews of the desktop and compact toolbars.
const assert=require('node:assert/strict');
const {readFileSync,existsSync}=require('node:fs');
const {chromium}=require('playwright');

(async()=>{
  const source=readFileSync(process.argv[2]||'desktop/dist/index.html');
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||
    (existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({
      body:source,contentType:'text/html; charset=utf-8'
    }):r.abort());
    await page.goto('http://home.test/');
    await page.waitForFunction(()=>typeof booted!=='undefined'&&booted&&!!workshop,null,{timeout:60000});
    await page.evaluate(()=>{
      lifeFlags.peoplePending=false;document.querySelector('dialog.kin[open]')?.close();closeGuide();closePicker();
      prefs.guided=true;prefs.autosave=false;speed=0;wiping=false;
      cardMoment=rollCard=rollEvents=()=>false;socialState.nextCall=socialState.nextVisit=1e12;
      Object.assign(sim,{place:'home',mode:'idle',act:null,windup:null,talk:null,idleUntil:Infinity,t:720});
      homeLayout.open();
    });
    const dialog=page.locator('dialog.workshop'),canvas=dialog.locator('.ws-stage canvas');
    const palette=dialog.locator('.structure-finish');
    const click=name=>dialog.getByRole('button',{name,exact:true}).click({timeout:10000});
    async function finish(){
      await dialog.locator('[data-cmd=finish]').click();
      await dialog.locator('.ws-confirm .ws-yes').click({timeout:10000});
      return page.evaluate(()=>homeLayout.saved.free);
    }
    async function at(x,y,hover=false){
      const xy=await canvas.evaluate((el,[x,y])=>{
        const frame=el.closest('dialog'),bounds=frame.getBoundingClientRect();
        let r=el.getBoundingClientRect();
        const target=r.top+y*r.height/el.height;
        if(target<bounds.top+5||target>bounds.bottom-5){
          frame.scrollTop+=target-bounds.top-frame.clientHeight/2;
          r=el.getBoundingClientRect();
        }
        return [r.left+x*r.width/el.width,r.top+y*r.height/el.height];
      },[x,y]);
      if(hover){
        await page.mouse.move(...xy);
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      }else await page.mouse.click(...xy);
    }
    const pixels=(x,y,w,h)=>canvas.evaluate((el,rect)=>{
      const bytes=el.getContext('2d').getImageData(...rect).data;
      return Array.from(new Uint32Array(bytes.buffer));
    },[x,y,w,h]);
    const shot=async name=>{
      if(process.env.HOME_COLOR_SHOTS)await page.screenshot({path:process.env.HOME_COLOR_SHOTS+'/'+name+'.png'});
    };
    const base=await pixels(10,106,168,6),other=await pixels(232,106,96,6),upper=await pixels(10,50,125,6);
    const steps=await pixels(209,56,14,53),rail=await pixels(209,37,14,15);
    await click('地板色');assert.equal(await palette.locator('.ws-swatch').count(),13);
    await click('陶红');await at(56,82,true);
    assert.notDeepEqual(await pixels(10,106,168,6),base);
    await page.mouse.move(0,0);
    assert.deepEqual(await pixels(10,106,168,6),base,'Hover should not permanently paint the room');
    await at(56,82);
    const floor=await pixels(10,106,168,6);
    assert(floor.filter((v,i)=>v!==base[i]).length>200,'A full room spans multiple wallpaper bays');
    assert.deepEqual(await pixels(232,106,96,6),other);
    assert.deepEqual(await pixels(10,50,125,6),upper);
    await click('撤回');assert.deepEqual(await pixels(10,106,168,6),base);
    await click('地板色');await click('陶红');await at(56,82);
    await click('楼梯色');await click('雾蓝');await at(216,82);
    const blue=await pixels(209,56,14,53),blueRail=await pixels(209,37,14,15);
    assert.notDeepEqual(blue,steps);
    assert.notDeepEqual(blueRail,rail);
    assert(new Set(blue).size>=6,'Preserve highlights and outlines');
    await click('楼梯色');await click('原色');await at(216,42);
    assert.deepEqual(await pixels(209,56,14,53),steps,'The landing belongs to the flight below');
    assert.deepEqual(await pixels(209,37,14,15),rail);
    await click('撤回');await shot('colors-zh');
    const first=await finish();
    assert.deepEqual(first.floorColors,{'0:10':'clay'});assert.equal(first.stairs[0].color,'blue');
    await page.evaluate(()=>{
      const saved=JSON.parse(JSON.stringify(snapshot()));
      restore(saved);speed=0;wiping=false;card=null;cardEl.hidden=true;
      closeGuide();closePicker();closeSocialSheet();closeRing();homeLayout.open();
      if(!homeLayout.editing)throw Error('Reopen blocked '+JSON.stringify([sim.place,sim.mode,cardHolds(),homeGuestPresent(),friendOutingActive(),!!remoteSocial]));
    });
    assert.deepEqual(await pixels(209,56,14,53),blue);
    assert.deepEqual(await pixels(209,37,14,15),blueRail);
    assert.deepEqual(await pixels(10,106,168,6),floor);
    await click('加一层');await click('加一层');
    await click('楼梯');await at(214,139);await at(203,84);
    await click('地板色');await click('烟粉');await at(80,32);
    const pink=await pixels(104,50,104,6);
    await click('隔墙');await at(90,30);assert.deepEqual(await pixels(104,50,104,6),pink);
    await click('地板色');await click('鼠尾草');await at(123,30);
    const sage=await pixels(104,50,104,6);assert.notDeepEqual(sage,pink);
    await click('隔墙');await at(90,30);assert.deepEqual(await pixels(104,50,104,6),pink);
    await click('撤回');assert.deepEqual(await pixels(104,50,104,6),sage);
    await click('楼梯色');await click('鼠尾草');await at(200,139);
    await click('楼梯色');await click('胡桃');await at(216,41);
    await shot('colors-four');
    await click('减一层');await click('加一层');
    assert.notDeepEqual(await pixels(104,50,104,6),sage,'A new top floor should not inherit a removed finish');
    await click('撤回');await click('撤回');
    const four=await finish();
    assert.equal(four.floors,4);assert.deepEqual(four.stairs.map(s=>s.color),['blue','sage','walnut']);
    assert.deepEqual(four.floorColors,{'0:10':'clay','3:10':'rose','3:95':'sage'});
    await page.evaluate(()=>{buddyI18n.apply('en');homeLayout.open();});
    await click('Floor color');await shot('colors-en');
    const rows=sel=>dialog.locator(sel).evaluateAll(els=>new Set(els.map(el=>el.offsetTop)).size);
    assert.equal(await rows('.ws-tools button'),1,'English toolbar should fit one row');
    assert.equal(await rows('.structure-finish .ws-swatch'),1,'All the desktop swatches fit one row');
    await page.setViewportSize({width:340,height:240});
    await page.waitForTimeout(75);
    const checkPanel=async()=>{
      await palette.waitFor({state:'visible'});
      assert(await palette.evaluate(el=>{
        const frame=el.closest('dialog'),r=el.getBoundingClientRect(),tools=frame.querySelector('.ws-tools');
        return r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&
          tools.scrollWidth<=tools.clientWidth+1&&el.scrollWidth<=el.clientWidth+1;
      }),'Palette or toolbar overflow');
    };
    await checkPanel();await shot('colors-en-small');
    assert.equal(await rows('.ws-tools button'),1,'The compact toolbar should also fit one row');
    await click('Original');await at(80,34);
    await click('Stair color');await checkPanel();await click('Original');await at(216,43);
    const restored=await finish();
    assert.deepEqual(restored.floorColors,{'0:10':'clay','3:95':'sage'});
    assert.deepEqual(restored.stairs.map(s=>s.color),['blue','sage',undefined]);
    assert.deepEqual(await page.evaluate(()=>{
      const state=homeLayout.saved,plan=state.free;
      delete plan.floorColors;for(const s of plan.stairs)delete s.color;
      homeLayout.install(state);
      const previous=homeLayout.saved.free;
      plan.floorColors={'0:10':'bad','0:11':'teal','2:10':'rose','6:10':'sage'};
      plan.stairs[0].color='bad';
      homeLayout.install(state);render();
      const clean=homeLayout.saved.free;
      return [previous.floors,previous.floorColors??null,clean.floorColors,clean.stairs[0].color??null];
    }),[4,null,{'2:10':'rose'},null]);
    assert.deepEqual(errors,[]);
    console.log('PASS floor boundaries, splitting, merging, four stories, stairs/rails, preview, undo, original colors, save/load, migration and compact English palette');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
