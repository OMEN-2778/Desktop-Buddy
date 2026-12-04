// Run against the uploadable H5 page after tools/make_taptap_h5.sh.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const {chromium} = require("playwright");

const html = fs.readFileSync(process.argv[2] || "desktop/taptap-h5/buddy-house/index.html");
const viewports = [[740,360],[360,740],[568,320],[320,568],[393,852]];
const errors = [];

function installFakeTap() {
  localStorage.setItem("buddy-settings", JSON.stringify({guided:true,speed:1}));
  const files = new Map();
  const key = "__wardrobe_test_cloud";
  const archive = () => JSON.parse(localStorage.getItem(key));
  const save = ({archiveMetaData,archiveFilePath,success}) => {
    const head={...archiveMetaData,uuid:"pet-test",fileId:String(Date.now()),modifiedTime:0};
    localStorage.setItem(key,JSON.stringify({head,data:files.get(archiveFilePath)}));
    success(head);
  };
  window.tap = {
    env:{USER_DATA_PATH:"tapfile://usr"},
    getCloudSaveManager:()=>({
      getArchiveList({success}){const old=archive();success({saves:old?[old.head]:[]});},
      getArchiveData({success}){files.set("tapfile://temp/player",archive().data);success({filePath:"tapfile://temp/player"});},
      createArchive:save,updateArchive:save
    }),
    getFileSystemManager:()=>({
      writeFile({filePath,data,success}){files.set(filePath,data);success({});},
      readFile({filePath,success}){success({data:files.get(filePath)});},
      unlink({filePath}){files.delete(filePath);}
    })
  };
}

async function touchAt(page, selector) {
  const el = page.locator(selector).first();
  const {x,y}=await el.evaluate(node=>{
    const r=mobileRect0.call(node);
    return {x:r.x+r.width/2,y:r.y+r.height/2};
  });
  await page.touchscreen.tap(x,y);
}

async function enter(page) {
  await page.evaluate(()=>{
    closeGuide();cardMoment=rollCard=rollEvents=showCard=()=>false;
    card=null;cardEl.hidden=true;cardRes.hidden=true;
    socialState.nextCall=socialState.nextVisit=1e12;
    speed=1;sim.t=10*1440+600;sim.lastDay=11;sim.mode="idle";sim.act=null;sim.windup=null;sim.idleUntil=Infinity;
    sim.place="home";
    const [floor,wardrobeX]=D.spots.wardrobe;
    sim.route=[[wardrobeX-36,FLOOR_Y[floor]]];sim.s=0;
  });
  await page.waitForFunction(()=>!guideOn&&!card&&getComputedStyle(mScrim).pointerEvents==="none");
  const point = await page.evaluate(()=>{
    const r=view.getBoundingClientRect(),hit=CLICK.wardrobe;
    for(let y=hit.y+4;y<hit.y+hit.h-2;y++)for(let x=hit.x+4;x<hit.x+hit.w-2;x++){
      if(![x-1,x,x+1].every(px=>[y-1,y,y+1].every(py=>clickableAt(px,py)==="wardrobe"))||buddyHit(x,y))continue;
      const lx=r.x+x*r.width/W,ly=r.y+y*r.height/H;
      if(document.elementFromPoint(lx,ly)!==view)continue;
      return mobileRot?[ly,mobileWH[1]-lx]:mobileFit?
        [lx*mobileFit.s+mobileFit.ox,ly*mobileFit.s+mobileFit.oy]:[lx,ly];
    }
    throw Error("No tappable wardrobe pixel");
  });
  await page.touchscreen.tap(...point);
  await page.waitForFunction(()=>wardrobeOpen&&studioSlot.classList.contains("open"),null,{timeout:8000});
}

async function swipeOptions(page, session) {
  const [left,top,width,height,rotated,range]=await page.locator("#studio .st-panels").evaluate(node=>{
    const r=mobileRect0.call(node);
    return [r.x,r.y,r.width,r.height,mobileRot,node.scrollHeight-node.clientHeight];
  });
  assert(range>0,"Clothing options are clipped without a scroll range");
  const horizontal=rotated;
  const x=left+width*(horizontal?.76:.67),y=top+height*(horizontal?.50:.78);
  const distance=Math.min(175,(horizontal?width:height)*.53);
  const send=(type,touchPoints)=>session.send("Input.dispatchTouchEvent",{type,touchPoints});
  await send("touchStart",[{x,y}]);
  for(let i=1;i<=10;i++){
    const move=distance*i/10;
    await send("touchMove",[{x:x-(horizontal?move:0),y:y-(horizontal?0:move)}]);
    await page.waitForTimeout(18);
  }
  await page.waitForTimeout(120); // lift without a kinetic fling that can consume the next tap
  await send("touchEnd",[]);
  await page.waitForFunction(()=>document.querySelector("#studio .st-panels").scrollTop>0,null,{timeout:1500});
}

async function exercise(browser,width,height) {
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  page.on("pageerror",error=>errors.push(error.message));
  page.setDefaultTimeout(8000);
  page.setDefaultNavigationTimeout(30000);
  try {
    await page.addInitScript(installFakeTap);
    await page.route("**/*",route=>route.request().isNavigationRequest()
      ?route.fulfill({body:html,contentType:"text/html;charset=utf-8"}):route.fulfill({status:204}));
    const session=await page.context().newCDPSession(page);
    await page.goto("https://taptap.test/buddy-house/index.html");
    await page.waitForFunction(()=>booted);
    if(width===320)await session.send("Emulation.setCPUThrottlingRate",{rate:4});
    await enter(page);
    await touchAt(page,'#studio .st-tabs button[data-tab="top"]');
    await page.waitForFunction(()=>document.querySelector('#studio .st-tabs [data-tab="top"]').getAttribute("aria-selected")==="true");
    const before=await page.evaluate(()=>[look.topStyle,sim.t]);
    await swipeOptions(page,session);
    assert.deepEqual(await page.evaluate(()=>[look.topStyle,sim.t]),before,"A swipe should scroll without changing the outfit or advancing the clock");
    const option=await page.evaluate(()=>{
      const buttons=document.querySelectorAll('#studio .st-panel.on .st-thumb:not(:disabled)[aria-pressed=false]');
      for(const el of buttons){
        const r=el.getBoundingClientRect();
        const target=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        if(el.contains(target))return el.dataset.v;
      }
      throw Error("No clothing option can be tapped after scrolling");
    });
    await touchAt(page,`#studio .st-panel.on .st-thumb[data-v="${option}"]`);
    await page.waitForFunction(v=>look.topStyle===v,option);
    if(width===360){
      await page.setViewportSize({width:height,height:width});
      await page.waitForFunction(()=>!mobileRot);
    }
    await touchAt(page,"#studio .st-close");
    await page.waitForFunction(()=>!wardrobeOpen&&studioEl.hidden&&!studioSlot.classList.contains("open"));
    await page.waitForFunction(t=>sim.t>t,before[1]);
    if(width===740){
      const failed=await page.evaluate(()=>{
        const start=studio.start;
        studio.start=()=>{throw Error("simulated wardrobe initialization failure");};
        try { openWardrobe(); }
        finally { studio.start=start; }
        return wardrobeOpen||!studioEl.hidden||studioSlot.classList.contains("open");
      });
      assert.equal(failed,false,"A rendering error must release the wardrobe and allow retry");
      await page.waitForFunction(()=>!!localStorage.getItem("__wardrobe_test_cloud"));
      await page.reload();
      await page.waitForFunction(()=>booted);
      assert.equal(await page.evaluate(()=>look.topStyle),option,"Closing immediately after choosing clothes must save the final look");
      await enter(page);
      await touchAt(page,"#studio .st-close");
      await page.waitForFunction(()=>studioEl.hidden);
    }
    console.log(`PASS ${width}×${height}: wardrobe tap, real swipe, changed outfit, close and unpause`);
  }finally{await page.close();}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||"/usr/bin/chromium",args:["--no-sandbox"]});
  try {
    for(const size of viewports)await exercise(browser,...size);
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
