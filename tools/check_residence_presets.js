// PC build, no user profile. Optionally export one PNG per fixed residence.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  try {
    const p=await b.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,480))});
    await p.addInitScript(()=>{window.__noBayGuide=true;});
    await p.route('https://**/*',request=>request.abort());
    await p.goto(process.argv[2]||'http://127.0.0.1:8922/');
    await p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&['spring','summer','autumn'].every(k=>seasonMapTest.state[k].state.loaded),null,{timeout:70000});
    const pictures=await p.evaluate(async()=>{
      speed=0;closeGuide();closePicker();prefs.guided=true;lifeFlags.peoplePending=false;
      const before=JSON.stringify(workshop.saved()),art=workshop.interiors;
      const out={},remember=(id,c)=>out[id]=c.toDataURL().split(',')[1];
      for (const [id,h] of Object.entries(D.friendHouses)){
        for(const night of [false,true]){
          const shell=art.friend(id,night);
          if(shell.width!==h.w||shell.height!==h.h||shell!==art.friend(id,night))throw Error('Bad plan '+id);
          const c=art.paint.canvas(h.w,h.h),g=c.getContext('2d');
          g.drawImage(shell,0,0);g.drawImage(IMG.friendHouses[id].front,0,0);
          remember(id+(night?'_night':''),c);
        }
      }
      const source=art.season;
      art.season=(id,img)=>{
        const result=source(id,img);
        if(result!==img){
          if(id==='summer'&&!out[id]){
            const raw=art.paint.canvas(img.width,img.height);
            raw.getContext('2d').drawImage(img,0,0);
            const pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
            const orig=pixels(raw),painted=pixels(result);
            if(orig.length!==painted.length||orig.some((v,i)=>v!==painted[i]))
              throw Error('Original bay lodge art changed');
          }
          remember(id,result);
        }
        return result;
      };
      for(const k of ['spring','summer','autumn','hotel']){
        const ctl=seasonMapTest.state[k==='hotel'?'autumn':k],st=ctl.state;
        st.inside=true;st.indoorSite=k==='hotel'?'hotel':'detective_home';
        st.camY=0;st.camX=0;st.door=null;
        for(let i=0;i<50&&!out[k];i++){
          ctl.tick(0,0);
          await new Promise(resolve=>setTimeout(resolve,25));
        }
        if(!out[k])throw Error('Did not render '+k);
        st.inside=false;
      }
      art.season=source;
      if(JSON.stringify(workshop.saved())!==before)throw Error('Overwrote player home');
      const keys=Object.keys(art.catalog).filter(k=>k.startsWith('trip_'));
      chooseLanguage('en');
      const han=/\p{Script=Han}/u;
      const all=[...friendHouseSelect.options].map(o=>o.text);
      const text=FRIEND_VISIT_TEXT;
      const lines=[...Object.values(FRIEND_VISIT_ACTS),...text.welcome,...text.invitations,...text.stayAccept,...text.stayDecline,
        ...text.morning,...text.goodnight,...text.early.flat(),...text.talks.flat(),
        ...Object.values(text.family).flat(2),...Object.values(D.friendHouses).map(h=>h.description)];
      const missing=[...all,...lines.map(z=>uiLabel(z.replace(/^>/,'')))].filter(z=>han.test(z.replaceAll('{TA}','')));
      if(all.length!==31||missing.length)throw Error('Untranslated preview or visit: '+missing.slice(0,5));
      const record='到了小米家，奶油小单间里收拾得挺舒服。';
      if(!diaryDisplay(record).includes('小米')||!diaryDisplay(record).includes('Vanilla Studio'))throw Error('Diary nickname');
      for(const k of keys){
        const def=art.catalog[k];
        if(!art.paint.images[k]||/\p{Script=Han}/u.test(goodsName(k,def.name,'f_')))throw Error('Bad item '+k);
        const pic=art.paint.canvas(def.w,def.h);
        pic.getContext('2d').drawImage(art.paint.images[k],0,0);
        remember(k,pic);
      }
      chooseLanguage('zh-CN');
      if(diaryDisplay(record)!==record||!friendHouseSelect.options[1].text.includes('奶油小单间'))throw Error('Chinese lost after switch');
      return out;
    });
    assert.equal(Object.keys(pictures).length,30*2+4+17);
    // Start each trip at home. Season-to-season trips via the developer panel
    // can initiate a separate airport transfer in the normal PC build.
    for(const dest of ['spring_test','summer_test']){
      await p.evaluate(()=>localStorage.clear());
      await p.reload();
      await p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&seasonMapTest.state.summer.state.loaded&&seasonMapTest.state.spring.state.loaded,null,{timeout:70000});
      await p.evaluate(dest=>{
        lifeFlags.peoplePending=false;document.querySelector('dialog.kin[open]')?.close();
        closeGuide();prefs.guided=true;prefs.autosave=false;speed=1;sim.t=720;
        Object.assign(springFarm.state,{letter:1,unlocked:true,phase:'done'});
        if(window.summerLife)summerLife.B().met=true;
        socialState.nextCall=socialState.nextVisit=1e12;
        cardMoment=rollCard=rollEvents=()=>false;
        seasonMapTest.cheats.flags.hero=true;seasonMapTest.cheats.enforce();
        seasonMapTest.start(dest);sim.windup=null;startAct('go_out');sim.s=sim.target;arrive();
      },dest);
      await p.waitForFunction(dest=>sim.place===dest&&!wiping,dest,{timeout:30000});
      await p.evaluate(dest=>{
        const c=seasonMapTest.ctl();
        seasonMapTest.state.autoAt=Infinity;
        if(dest==='spring_test')c.go(3,182);
        else{c.state.x=170;c.state.y=c.gr(170);}
        c.enter();
      },dest);
      await p.waitForFunction(()=>{const s=seasonMapTest.ctl().state;return s.inside&&!s.door&&!s.paused;});
      if(dest==='spring_test'){
        await p.evaluate(()=>seasonMapTest.ctl().target(120,50));
        await p.waitForFunction(()=>{const s=seasonMapTest.ctl().state;return s.y===50&&s.x===120;});
      }else{
        await p.evaluate(()=>seasonMapTest.ctl().goInside(215));
        await p.waitForFunction(()=>seasonMapTest.ctl().state.x===215);
      }
      await p.evaluate(()=>seasonMapTest.ctl().leave());
      await p.waitForFunction(()=>{const s=seasonMapTest.ctl().state;return !s.inside&&!s.door;});
    }
    assert.deepEqual(errors,[]);
    if(process.argv[3]){
      fs.mkdirSync(process.argv[3],{recursive:true});
      for(const [id,data] of Object.entries(pictures))fs.writeFileSync(path.join(process.argv[3],id+'.png'),Buffer.from(data,'base64'));
    }
    console.log('PASS · 30 day/night homes, 4 seasonal interiors, 17 bilingual items, unchanged player plan, bilingual visits, farmhouse stairs and island doors');
  } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
