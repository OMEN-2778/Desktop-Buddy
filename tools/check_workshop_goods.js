// Run from the repository root. Tests use the same PNGs and painter as the beta.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const {chromium} = require('playwright');
const assets = JSON.parse(execFileSync('python',['-c',
  'import sys,json; sys.path[:0]=["tools","art/src/concept"]; from workshop_assets import catalogue; print(json.dumps(catalogue()))'
],{maxBuffer:4*1024*1024}));
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try {
    const page=await browser.newPage();
    for(const file of ['model','paint'])await page.addScriptTag({content:fs.readFileSync('prototype/map-test/home/'+file+'.js','utf8')});
    await page.addScriptTag({content:'async function loadImg(src){ const img=new Image(); img.src=src; await img.decode(); return img; }'});
    const errors=await page.evaluate(async assets=>{
      const errors=[],m=makeHomeModel(assets),p=homeWorkshopPainter(assets,m);
      await p.load();
      const plan={floors:1,stairs:[],walls:[],items:[]};
      const pixels=image=>{
        const c=p.canvas(image.width,image.height),ctx=c.getContext('2d');ctx.drawImage(image,0,0);
        return ctx.getImageData(0,0,c.width,c.height).data;
      };
      for(const [kind,def] of Object.entries(assets.catalog)){
        const item={kind,id:'object',x:40,lift:1,floor:0};
        const mat={kind:'pet_bed_quilt',id:'mat',x:40,lift:-3,floor:0};
        plan.items=[item];if(m.collision(plan,mat))errors.push(kind+' blocks mat');
        const original=pixels(p.sprite(item)),tinted=pixels(p.sprite({...item,color:'rose'}));
        if(!original.some((v,i)=>i%4!==3&&tinted[i]!==v))errors.push(kind+' cannot be dyed');
        if(original.some((v,i)=>i%4===3&&tinted[i]!==v))errors.push(kind+' tint alpha');
        if(def.quilt)for(const flip of [true,false])for(const pattern of [1,2]){
          const [left,top,w,h]=def.quilt;
          const base=pixels(p.sprite({...item,flip})),woven=pixels(p.sprite({...item,flip,pattern}));
          let count=0;
          for(let i=0;i<base.length;i+=4){
            const x=flip?def.w-1-(i/4%def.w):i/4%def.w,y=Math.floor(i/4/def.w);
            if(base[i+3]!==woven[i+3])errors.push(kind+' alpha');
            if(base.slice(i,i+3).some((v,n)=>v!==woven[i+n])){
              count++;if(x<left||x>=left+w||y<top||y>=top+h)errors.push(kind+' seam outside quilt');
            }
          }
          if(!count)errors.push(kind+' missing pattern '+pattern);
        }
      }
      const mat={id:'mat',kind:'mat',x:44,floor:0,lift:-3};
      plan.items=[mat];plan.stairs=[{floor:0,bay:1,x:50}];if(m.collision(plan,mat))errors.push('stair blocks mat');
      plan.walls=[{floor:0,x:45}];if(!m.collision(plan,mat))errors.push('mat crosses wall');
      const left={kind:'mat',floor:0,x:12},right={kind:'mat',floor:0,x:56};
      if(!m.inRoom(plan,0,44,left)||m.inRoom(plan,0,44,right)||!m.inRoom(plan,0,50,right))
        errors.push('standing beside partition selects wrong room');
      return [...new Set(errors)];
    },assets);
    assert.deepEqual(errors,[]);console.log('PASS · furniture dyes and transparency, quilt boundaries including mirrored prints, mat overlaps and walls');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
