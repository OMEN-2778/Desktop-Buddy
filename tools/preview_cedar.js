// Run after building /map-test/. Uses the shipped sprites, scene renderer and
// real activity panels in a disposable browser context. No changes to the save.
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'art/preview');
const scenes=[
 // Camera follows Buddy. The Christmas frame jumps to the middle of the fly-by.
 [-415,170,44,11,'snow'],[-416,271,44,15,'snow'],
 [-232,204,44,13,'snow'],[-258,198,16,13,'clear'],
 [525,156,44,16,'heavy'],[551,152,50,20,'snow'],
 [1110,184,44,13,'blizzard'],[180,187,49,20,'heavy',true]
];
async function film(p){
 const frames=24,seconds=128*30/82,count=Math.round(seconds*frames);
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(frames),'-i','pipe:0',
  '-i',path.join(root,'AUDIO_LIBRARY/CEDAR/BGM/winter.mp3'),'-vf','scale=1368:784:flags=neighbor',
  '-c:v','libx264','-threads','3','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',
  '-c:a','aac','-b:a','192k','-af','afade=t=out:st='+(seconds-1.1)+':d=1.1','-t',String(seconds),path.join(out,'cedar.mp4')],
  {stdio:['pipe','ignore','inherit']});
 const exit=once(ff,'close');
 const tour=[2,0,1,3,4,6,7,5,5];
 for(let i=0;i<count;i+=frames){
  const shots=await p.evaluate(({i,frames,count,scenes,tour})=>{
   const arr=[];
   for(let j=i;j<Math.min(i+frames,count);j++){
    const t=j/frames,f=j/count*tour.length,n=Math.floor(f),what=tour[n];
    let [x,y,d,h,weather,inside]=scenes[what];
    // Run at native animation speed; only the location and game clock are staged.
    // Track a walk in world pixels so the camera, foliage and ridge parallax
    // are identical to normal play. Stop beside the tree for the sleigh.
    const span=what===5?f-7:f-n;
    let walk=false;
    if(what===2){x=-229+span*120;y=187;walk=true;}
    if(what===4){x=405+span*130;y=176;walk=true;}
    if(what===5){x=420+Math.min(span,1.28)*118;y=168;walk=span<1.28;}
    arr.push(window.cedarShot([x,y,d,h,weather,inside],t+3.4,what===5?(f-7)*5.3:null,walk));
   }
   return arr;
  },{i,frames,count,scenes,tour});
  for(const data of shots)if(!ff.stdin.write(Buffer.from(data,'base64')))await once(ff.stdin,'drain');
 }
 ff.stdin.end();if((await exit)[0])throw Error('preview encode failed');
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:1050},reducedMotion:'no-preference'});
  const errors=[];p.on('pageerror',e=>{errors.push(e);console.error(e.message);});
  const html=fs.readFileSync(path.join(root,'desktop/dist/map-test/index.html'));
  await p.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html;charset=utf-8',body:html}):r.abort());
  await p.goto('http://cedar.test/');
  await p.waitForFunction(()=>window.cedarTown?.state.loaded&&booted);
  fs.mkdirSync(out,{recursive:true});
  await p.evaluate(()=>{
   lifeFlags.peoplePending=false;closeGuide();prefs.guided=true;prefs.autosave=false;speed=0;sim.t=720;
   sim.place='winter_test';cedarTown.reset();prefs.scale=50;fit();seasonHouse.explore();
   cardMoment=rollCard=rollEvents=()=>false;
   window.cedarShot=([x,y,d,h,weather,inside],time=7.3,flight=5.6,walk=false)=>{
    const c=cedarTown;sim.t=d*1440+h*60;
    Object.assign(c.state,{x,y,walk,facing:1,inside:!!inside,time,sleigh:{day:d,flight}});
    c.setWeather(weather);c.tick(0);
    return c.canvas.toDataURL().split(',')[1];
   };
  });
  if(process.argv.includes('--items')){
   // Read the same atlas and item names as the tablet. The scene above the
   // contact sheet is a real game frame with the sleigh's timing staged.
   const catalogue=await p.evaluate(async()=>{
    window.cedarShot([551,152,50,20,'snow'],7.3,5.6);
    const page=document.createElement('canvas');page.width=1026;page.height=588+108+6*148+18;
    const g=page.getContext('2d');g.imageSmoothingEnabled=false;
    g.drawImage(cedarTown.canvas,0,0,1026,588);
    g.fillStyle='#2e304b';g.fillRect(0,588,page.width,page.height-588);
    g.textBaseline='middle';g.fillStyle='#ffde9e';
    g.font='bold 42px "Noto Sans CJK SC",sans-serif';g.fillText('雪松镇的小物件',24,642);
    g.font='bold 24px "Noto Sans CJK SC",sans-serif';g.textAlign='right';
    g.fillStyle='#f3b8bf';g.fillText('粉色格子里是节日纪念品',1000,645);
    g.textAlign='center';
    const keys=Object.keys(FARM_UI_ART.icons).filter(k=>/^cedar_\d+$/.test(k)).sort((a,b)=>+a.slice(6)-b.slice(6));
    if(keys.length!==42)throw Error('Unexpected winter inventory size');
    for(const [i,key] of keys.entries()){
     const x=16+(i%7)*142,y=696+Math.floor(i/7)*148;
     const item=springFarm.X.ITEMS[key],pic=await loadImg(FARM_UI_ART.icons[key]);
     g.fillStyle=i>=32?'#ffdee0':'#fff1d6';
     g.fillRect(x+5,y,126,142);g.fillRect(x,y+5,136,132);
     g.drawImage(pic,x+28,y+12,80,80);
     g.fillStyle=i>=32?'#76384d':'#423852';g.fillText(item.name,x+68,y+115,128);
    }
    return page.toDataURL().split(',')[1];
   });
   fs.writeFileSync(path.join(out,'cedar-items.png'),Buffer.from(catalogue,'base64'));
   if(errors.length)throw errors[0];
   return;
  }
  const panels=await p.evaluate(list=>list.map(scene=>window.cedarShot(scene)),scenes);
  for(const id of ['ski','ice','quay','fair']){
   await p.evaluate(id=>{
    closeSocialSheet();sim.t=(id==='fair'?49:44)*1440+720;
    const c=cedarTown;Object.assign(c.state,{inside:false,x:555,y:157});c.visit(id);
    for(let i=0;i<20&&c.state.target;i++)c.tick(8,.05);
   },id);
   if(id==='fair')await p.locator('.cedar-sheet button').filter({hasText:'帮忙包礼物'}).click();
   await p.waitForTimeout(480);
   panels.push((await p.locator('.cedar-sheet').screenshot()).toString('base64'));
  }
  const url=await p.evaluate(async list=>{
   const sheet=document.createElement('canvas');sheet.width=1392;sheet.height=404*7;
   const g=sheet.getContext('2d');g.imageSmoothingEnabled=false;
   g.fillStyle='#302e49';g.fillRect(0,0,sheet.width,sheet.height);
   for(let i=0;i<list.length;i++){
    const img=await loadImg('data:image/png;base64,'+list[i]);
    g.drawImage(img,6+i%2*696,6+Math.floor(i/2)*404,684,392);
   }
   const {catalog,paint}=workshop.interiors;
   const keys=[...Object.keys(catalog),...Object.keys(paint.patterns)].filter(k=>k.startsWith('yule_'));
   // A contact sheet of real, undyed objects and four native paper swatches.
   for(const [i,k] of keys.entries()){
    const x=7+i%11*126,y=6*404+6+Math.floor(i/11)*198,src=paint.images[k];
    const img=src||paint.canvas(25,28);
    if(!src)paint.paperSample(img.getContext('2d'),i%2?'pine':'wine',k);
    const scale=Math.min(4,Math.floor(114/img.width),Math.floor(142/img.height));
    g.fillStyle='#fbebcf';g.fillRect(x,y,118,191);
    g.drawImage(img,x+59-Math.floor(img.width*scale/2),y+80-Math.floor(img.height*scale/2),img.width*scale,img.height*scale);
    g.fillStyle='#613f4c';g.font='bold 17px sans-serif';g.textAlign='center';
    g.fillText(src?catalog[k].name:paint.patterns[k],x+59,y+171,112);
   }
   return sheet.toDataURL();
  },panels);
  fs.writeFileSync(path.join(out,'cedar.png'),Buffer.from(url.split(',')[1],'base64'));
  if(process.argv.includes('--video')){
   await p.evaluate(()=>closeSocialSheet());await film(p);
  }
  if(errors.length)throw errors[0];
  console.log('Saved preview to',out);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
