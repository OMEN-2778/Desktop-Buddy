// Run after make_demo.py + make_season_game_test.py. Uses an isolated browser save.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1140,height:860},reducedMotion:'reduce'}),errors=[];
  p.setDefaultTimeout(30000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,300))});
  p.on('dialog',d=>d.accept());
  const release=process.env.PEOPLE_RELEASE==='1';
  const html=fs.readFileSync(release?'desktop/dist/index.html':'desktop/dist/map-test/index.html','utf8');
  await p.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({body:html,contentType:'text/html;charset=utf-8'}):r.abort());
  const boot=()=>p.waitForFunction(()=>typeof booted!=='undefined'&&booted&&window.seasonMapTest?.state.spring.state.loaded);
  await p.goto(release?'http://people.test/':'http://people.test/?fate=1');await boot();
  const report=await p.evaluate(()=>{
    speed=0;sim.t=720;
    const P=peopleBook,parents=['mom','dad'].map(id=>contactFor(id)),tiers=[10,30,55,90];
    const calls=new Set(),cards=new Set(),letters=new Set(),holiday=new Map();
    for(const c of parents){
      c.kin=c.id;
      for(const affinity of tiers){
        c.affinity=affinity;
        if(affinity<45){
          finishContactTalk(c.id,'call','self');
          if(c.affinity!==affinity)throw Error('passive reconciliation');
        }
        for(const kind of ['text','call','video']){
          const t=chatItem(kind,c.id,'phone',c.id).talk;
          if(!ML[t.id]||!t.lines[0].startsWith('>'))throw Error(kind);
          calls.add(t.lines.join(' '));
        }
        for(let i=0;i<3;i++)letters.add(P.familyLetter(c).lines.join(' '));
        const st={seen:[]};
        for(let i=0;i<2;i++){
          const card=P.chance(null,st);st.seen.push(card.n);cards.add(card.title);
          if(!card.a.out[0].mood||!card.b.out[0].mood||!card.text.includes(contactName(c)))throw Error(card.title);
          if(affinity<45&&card.b.out[0].friendship)throw Error('boundary');
        }
      }
      delete c.kin;
    }
    for(const c of parents)c.kin=c.id;
    for(const mom of tiers)for(const dad of tiers){
      parents[0].affinity=mom;parents[1].affinity=dad;
      for(const where of ['home','farm'])for(const step of CNY_STEPS){
        const scene=cnyVariant(step,where);
        for(const c of parents){
          const key=[where,c.id,c.affinity,step.id].join('_'),text=scene.lines.find(([id])=>id===c.id)[1];
          if(!text||holiday.has(key)&&holiday.get(key)!==text)throw Error(key);
          holiday.set(key,text);
        }
      }
    }
    sim.t=1380;
    return [calls.size,cards.size,letters.size,holiday.size,tiers.map(n=>{parents[0].affinity=n;return P.voice(parents[0],'text')[0]})];
  });
  assert.deepEqual(report,[24,16,24,160,['>你是不是又熬夜了','>睡了吗','>还没睡啊','>怎么还亮着呢']]);
  assert.deepEqual(errors,[]);console.log('PASS',report);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
