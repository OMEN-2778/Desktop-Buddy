// Build /map-test/ first. Only the isolated review page gets this atlas.
// No change to the test page, release scripts or the player's save.
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const draft = 'art/src/concept/cedar_review/';
const game = 'prototype/map-test/cedar/';
const scenes = [
  [555,157,44,11], [528,151,49,21], [151,218,44,11], [317,166,16,12],
  [849,347,44,13], [731,214,49,17], [187,145,49,19,true], null,
  [1107,146,44,13], [1150,302,44,13]
];

(async()=>{
  const atlas = execFileSync(process.env.PYTHON || 'python3', ['-c', `
import base64, io, json, sys
sys.path[:0]=['tools','art/src/concept']
from PIL import Image
from cedar_review import tiles
import cedar_icons
def uri(s):
    out=io.BytesIO()
    Image.fromarray(s.px).save(out,'PNG')
    return 'data:image/png;base64,'+base64.b64encode(out.getvalue()).decode()
print(json.dumps({k:uri(s) for k,s in {**tiles.build(), **cedar_icons.build()}.items()}))
`], {cwd:root,encoding:'utf8',maxBuffer:4*1024*1024});
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const p = await browser.newPage({viewport:{width:1500,height:1080},reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e);console.error(e.message);});
    await p.route('**/*', route=>route.request().isNavigationRequest()
      ? route.fulfill({contentType:'text/html; charset=utf-8',body:read('desktop/dist/map-test/index.html')})
      : route.abort());
    await p.goto('http://cedar.test/');
    await p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&window.cedarTown?.state.loaded);
    await p.evaluate(()=>{
      lifeFlags.peoplePending=false;closeGuide();prefs.guided=true;speed=0;
      sim.t=720;sim.place='winter_test';cedarTown.reset();setScale(75);
      sim.mode='act';sim.act='season_explore';cardMoment=rollCard=rollEvents=()=>false;
    });
    // Instantiate a second canvas without installing any travel / UI hooks.
    await p.addScriptTag({content:`window.reviewTown=(()=>{
      const CEDAR_ART=${atlas};
      ${read(draft+'landscape.js')}
      ${read(game+'games.js')}
      ${read(game+'town.js').replace('window.cedarTown.install();','')}
      return makeCedar((g,x,y)=>g.drawImage(dollCanvas({expr:'happy',bob:0,sway:0,look:1},'stand'),x-10,y-28));
    })();`});
    await p.waitForFunction(()=>window.reviewTown?.state.loaded);
    await p.evaluate(scenes=>{
      const c=window.reviewTown;c.reset();
      const sheet=document.createElement('canvas');sheet.width=1392;sheet.height=2020;
      const g=sheet.getContext('2d');g.imageSmoothingEnabled=false;
      g.fillStyle='#292941';g.fillRect(0,0,sheet.width,sheet.height);
      window.paintCell=(i,canvas)=>{
        const h=Math.round(684*canvas.height/canvas.width);
        g.drawImage(canvas,6+i%2*696,6+Math.floor(i/2)*404+Math.floor((392-h)/2),684,h);
        return sheet;
      };
      scenes.forEach((scene,i)=>{
        if(!scene)return;
        const [x,y,day,hr,inside]=scene;
        sim.t=day*1440+hr*60;
        Object.assign(c.state,{x,y,inside:!!inside,time:7});c.tick(0);
        window.paintCell(i,c.canvas);
      });
      sim.t=44*1440+720;Object.assign(c.state,{inside:false,x:1140,y:189});
      c.visit('ski');c.tick(20,.02);
    },scenes);
    await p.locator('.cedar-round button').click();
    await p.waitForTimeout(600);
    const url=await p.locator('.cedar-game').evaluate(c=>window.paintCell(7,c).toDataURL());
    if(errors.length)throw errors[0];
    const dest=path.join(root,'art/preview/cedar.png');
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.writeFileSync(dest,Buffer.from(url.split(',')[1],'base64'));
    console.log(dest);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
