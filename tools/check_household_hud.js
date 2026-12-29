// Uses real (non-reduced) animation timings and an isolated origin. Never reads a desktop save.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:1360,height:960},reducedMotion:'no-preference'}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  const ev=(f,...args)=>p.evaluate(f,...args),wait=ms=>p.waitForTimeout(ms),shots=process.env.FAMILY_SHOTS;
  const shot=async(n,sel='#widget')=>{
    if(!shots)return;
    const r=await p.locator(sel).boundingBox();
    await p.screenshot({path:shots+'/'+n+'.png',clip:r});
  };
  await p.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({
    path:process.argv[2]||'desktop/dist/index.html',contentType:'text/html; charset=utf-8'
  }):r.abort());
  await p.goto('http://family-hud.test/',{timeout:90000});
  await p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&window.household?.save!=null,null,{timeout:90000});
  const rows=await ev(()=>{
    lifeFlags.peoplePending=false;document.querySelector('dialog.kin[open]')?.close();closeGuide();closePicker();closeRing();
    prefs.guided=true;prefs.autosave=false;speed=0;
    Object.assign(sim,{place:'home',mode:'idle',act:null,item:null,talk:null,windup:null,idleUntil:Infinity,t:720,graceUntil:0});
    for(const k in sim.needs)sim.needs[k]=83;
    socialState.nextCall=socialState.nextVisit=1e9;cardMoment=rollCard=rollEvents=()=>false;
    const raw=new Set([...doll.NAMES.f,...doll.NAMES.m]);
    buddyI18n.apply('en');
    for(const z of raw){
      const latin=doll.rolledName(z);
      if(!/^[a-zü' ]+$/i.test(latin)||doll.normalize({...look,name:latin}).name!==latin)throw Error(z+' / '+latin);
    }
    const sample=['林知夏','佐藤美咲','艾米'].map(doll.rolledName);
    buddyI18n.apply('zh-CN');
    setScale(50);fit();syncUI();household.open();
    return [raw.size,...sample];
  });
  assert.deepEqual(rows.slice(1),['Lin Zhixia','Misaki Sato','Amy']);
  const act=k=>p.locator('#household [data-action="'+k+'"]').first().click({timeout:6000});
  await act('add');await act('rollName');
  const name=p.locator('#household-name'),zh=await name.inputValue();
  assert.match(zh,/[\u4e00-\u9fff]/);
  await ev(()=>buddyI18n.apply('en'));assert.equal(await name.inputValue(),zh);
  await act('rollName');const en=await name.inputValue();assert.match(en,/^[a-zü' ]+$/i);
  await act('random');assert.equal(await name.inputValue(),en);
  await wait(400);await shot('rollEnglish','#household');
  await ev(()=>buddyI18n.apply('zh-CN'));assert.equal(await name.inputValue(),en);
  await name.fill('小满');await act('random');await wait(420);assert.equal(await name.inputValue(),'小满');await shot('rollChinese','#household');
  await act('cancel');await act('close');
  const small=id=>p.locator('.family-faces button[data-id="'+id+'"]');
  const order=()=>ev(()=>[household.activeId,...Array.from(document.querySelectorAll('.family-faces button'),b=>b.dataset.id)]);
  const home=await ev(()=>{
    const l=homeLayout.familyPlan(),model=workshop.interiors.m,bed=l.items.find(i=>model.spec(i).role==='bed');
    l.floors=3;l.stairs.push({...l.stairs[0],floor:1});l.paper.push(l.paper[0].slice());
    l.items.push({...bed,x:12,floor:2,id:'spare'},{...bed,x:86,floor:2,id:'twin'});
    if(model.check(l,false).length)throw Error(model.check(l,false).join(' '));
    homeLayout.install({...homeLayout.saved,free:l});workshop.resetActors();household.remodel();
    const people=['Buddy','阿布','小满','June','Milo','小树'].map((name,i)=>{
      const appearance=i?socialState.world[i+2].look:look;
      const needs={...sim.needs};if(i===2)needs.fun=25;if(i===3)needs.social=24;
      return {id:'p'+i,name,look:{...appearance,name,gender:i===1||i>=4?'m':'f'},kid:i>1,
        x:[195,90,146,278,133,304][i],y:FLOOR_Y[[0,1,0,0,2,1][i]],bed:i<2?bed.id:i<4?'twin':'spare',travel:true,
        needs,mode:'idle',moods:[],traits:{care:20,social:30,sensitivity:0},until:860};
    });
    const pairs=[[0,1,'partners'],[2,3,'siblings'],[0,2,'parent'],[1,2,'parent'],[0,3,'parent'],[1,3,'parent']]
      .map(([a,b,kind])=>({a:'p'+a,b:'p'+b,kind,bond:70}));
    for(let i=4;i<6;i++)for(let j=0;j<i;j++)pairs.push({a:'p'+j,b:'p'+i,kind:j<2?'parent':'siblings',bond:70});
    household.restore({members:people,mode:'faces',next:6,activeId:'p0',pairs,version:1,seen:[],records:[],recent:[],nextAt:1500});
    fit();render();return household.members.length;
  });
  assert.equal(home,6);
  await wait(750);assert.deepEqual(await order(),['p0','p1','p2','p3','p4','p5']);
  await shot('hud');
  const tip=p.locator('.family-nameplate');
  await small('p2').hover();await wait(320);assert.equal(await tip.innerText(),'小满');
  await shot('hoverEmoji');
  // An unresolved choice still belongs to the current person.
  await ev(()=>{const saved=card;try{card={};document.querySelector(".family-faces [data-id=p2]").click();}finally{card=saved;}});
  assert.equal(await ev(()=>household.activeId),"p0");
  await small('p2').click();await wait(800);
  assert.deepEqual(await order(),['p2','p0','p1','p3','p4','p5']);
  await p.mouse.move(1,1);await wait(260);await shot('childControl');
  const keys=await ev(()=>{
    document.querySelector('.family-faces [data-id=p0]').click();
    return Array.from(document.querySelectorAll('.family-flight'),g=>{
      const a=g.getAnimations()[0];a.pause();a.currentTime=260;
      const k=a.effect.getKeyframes();return [g.dataset.id,k.length,k[0].transform,k.at(-1).transform];
    });
  });
  assert.deepEqual(keys.map(k=>k[0]).sort(),['p0','p1','p2']);
  assert.ok(keys.every(([,n,first,last])=>n>30&&first!==last));
  await shot('swapMidpoint');
  await ev(()=>document.querySelectorAll('.family-flight').forEach(el=>el.getAnimations()[0].play()));
  await wait(600);
  assert.deepEqual(await order(),['p0','p1','p2','p3','p4','p5']);
  await ev(()=>{for(const id of ['p3','p1','p2'])document.querySelector('.family-faces [data-id='+id+']').click();});
  await wait(700);assert.deepEqual(await order(),['p2','p0','p1','p3','p4','p5']);
  assert.equal(await p.locator('.family-flight').count(),0);
  await p.locator('#moodFace').hover();await wait(340);assert.equal(await tip.innerText(),'小满');
  await shot('activeHover');
  await p.mouse.move(1,1);
  for(const z of [50,75,100,25]){
    await ev(z=>{setScale(z);fit();},z);await wait(550);
    const [need,time,sky,panel,expected]=await ev(()=>[
      document.querySelector('.needs-summary').getBoundingClientRect().width,skyEl.clientWidth,skyCanvas.width,
      document.getElementById('needsPanel').offsetWidth,Math.round(Math.max(168,(document.querySelector('.status-row').offsetWidth-6)/2))]);
    assert.ok(Math.abs(need-time)<=1&&Math.abs(time-sky)<=1&&Math.abs(panel-expected)<=1,
      JSON.stringify({z,need,time,sky,panel,expected}));
  }
  await wait(550);await small('p1').hover();await wait(330);await shot('compactHud');
  await ev(()=>{const s=JSON.parse(JSON.stringify(snapshot()));restore(s);speed=0;});
  await wait(600);assert.deepEqual(await order(),['p2','p0','p1','p3','p4','p5']);
  assert.deepEqual(errors,[]);console.log('PASS:',rows[0],'bilingual name entries, language changes, hover, partial reorder, repeated switches, saved order');
 }finally{await b.close();}
})().catch(e=>{console.error(e.stack?.slice(-1200));process.exitCode=1;});
