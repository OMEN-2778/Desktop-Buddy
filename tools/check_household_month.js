// Use the production picker and the actual event state machine. No wall-clock
// wait, no cheat menu, no calls to the OS or to a user's save directory.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const src=id=>fs.readFileSync(__dirname+'/../prototype/demo/household_'+id+'.js','utf8');
const session={clamp:n=>Math.max(0,Math.min(100,n)),window:{},sim:{t:720},SEASON_DAYS:14,
  pick:arr=>arr[0],hour(){return session.sim.t/60%24;},log(){},autoSave(){},gameAudio:{sound(){}},showSay(){},
  buddyI18n:{locale:'zh-CN'}};
const lib=vm.runInNewContext(['rules','deck','stories','cards','more_cards','spouse_stories','threads_kin','threads_bonds','threads_play','threads_married','promises','threads'].map(src).join('\n')+
  ';({stories:[...FAMILY_STORIES,...FAMILY_SPOUSE_STORIES,...FAMILY_CARDS,...FAMILY_EXTRA_CARDS],threads:FAMILY_THREADS,promises:FAMILY_PROMISES,householdThreads,householdDeck,rules:householdRules()})',session);
const {sim}=session,ids=new Set(),texts=[new Set(),new Set()],causes=new Map();
const checkPair=pair=>{
  assert.equal(pair.length,2);assert.ok(pair.every(x=>typeof x==='string'&&x.trim()));
  assert.doesNotMatch(pair[1],/[\u4e00-\u9fff]/);
  for(const str of pair)assert.doesNotMatch(str.replace(/\{(?:A|B|kid|spot)\}/g,''),/[{}]/);
};
for(const scene of lib.threads){
  assert.ok(!ids.has(scene.id));ids.add(scene.id);
  const key=scene.cause+'.'+scene.rel;
  const arr=causes.get(key)||[];arr.push(scene.id);causes.set(key,arr);
  const lines=[scene.notice,scene.question,scene.answer,scene.reply,scene.end];
  for(const v of lines)checkPair(v);
  for(const j of [0,1]){
    const txt=lines.slice(1,4).map(line=>line[j]).join('|');
    assert.ok(!texts[j].has(txt),txt);texts[j].add(txt);
  }
}
for(const reply of lib.promises)for(const k of ['promise','wait','back','missed','sorry','space','nod'])checkPair(reply[k]);
const deck=lib.householdDeck(lib.stories),roles=['friends','roommates','siblings','parent','partners','married'];
let draws=0;
for(const kind of roles)for(const location of ['home','park','book','spring','summer','autumn','winter']){
  const tags=new Set(['any',location,...(location==='book'?['home']:location==='home'?[]:['trip'])]);
  if(kind==='married')tags.add('married');
  const e={kind:kind==='married'?'partners':kind,bond:80},p={traits:{social:10,care:40}};
  let s={seen:[],recent:[],records:[]},fresh=new Set();
  for(let day=0;day<31;day++){
    for(let n=0;n<6;n++){
      const v=deck.draw(s,e,{at:day*1440+420+n*130,a:p,b:p,tags,choice:n===5,theme:location==='book'?'book':null,manual:false,
        lottery:list=>list[(day*7+n*11)%list.length][0]});
      assert.ok(v,JSON.stringify({kind,location,day,n}));
      assert.ok(!fresh.has(v.id),v.id);fresh.add(v.id);draws++;
    }
    s=JSON.parse(JSON.stringify(s));deck.restore(s,day+1);
  }
}
// Force a particular cause by replaying the relevant activity/absence, not
// by choosing the resulting story ID. Reload after every exchange.
let events=0,outcomes=0;
const regular=['quiet.siblings','quiet.parent','quiet.partners','quiet.friends','quiet.roommates','fight.siblings','fight.parent','fight.partners','fight.any','read.any','tv.any','dance.any','computer.any','snack.any','evening.partners'];
for(const key of regular){
  const [cause,role]=key.split('.'),kind=role==='any'?'friends':role,seen=new Set();
  assert.ok(causes.get(key).length>=31,key);
  let state={members:['p0','p1'].map(id=>({id,name:id,needs:{social:90,energy:90,hunger:90,bladder:90}})),
    pairs:[{a:'p0',b:'p1',kind,married:cause==='evening',wedding:0,bond:64}]};
  const ctx={rules:lib.rules,hero:()=>state.members[0],get:id=>state.members.find(v=>v.id===id),others:()=>state.members.slice(1),tr:k=>k,
    inHome:()=>true,times:()=>Math.floor(sim.t/1440)+1,get state(){return state;}};
  const hooks={action:()=>null,feel(){},record(){},release(){},changeBond(e,v){e.bond+=v;},start:()=>true};
  const run=lib.householdThreads(ctx,hooks);
  for(let i=0;i<31;i++){
    sim.t=(101+i*56)*1440+19*60;
    const e=state.pairs[0];
    e.last=sim.t-(cause==='quiet'?4000:100);e.quiet=1000;
    if(cause==='fight'){e.tension=true;e.lastFight=e.last;}
    if(role==='any'&&cause!=='fight')e.shared={at:e.last,activity:cause};
    run.restore();run.tick(1,true);
    assert.ok(state.thread,key+' #'+i);
    assert.ok(causes.get(key).includes(state.thread.thread),state.thread.thread);
    assert.ok(!seen.has(state.thread.thread));seen.add(state.thread.thread);
    const start=JSON.stringify(state);
    for(const branch of ['now','space','back','madeUp']){
      state=JSON.parse(start);
      for(const lang of ['en','zh-CN']){
        session.buddyI18n.locale=lang;
        const v=run.view('p1');
        for(const val of [v.opening,v.answer,v.promise,v.question,v.space])assert.doesNotMatch(val,/\{|undefined/);
      }
      if(['back','madeUp'].includes(branch)){
        assert.equal(run.decide('p1','later'),'');
        state=JSON.parse(JSON.stringify(state));run.restore();
        if(branch==='madeUp')run.tick(181,true);
      }
      assert.equal(run.decide('p1',branch),'');
      assert.equal(state.thread,undefined);outcomes++;
    }
    events++;
  }
}
console.log('PASS:',lib.stories.length,'talks/cards,',ids.size,'events,',draws,'distinct-in-run draws,',events,'episodes and',outcomes,'branches. Groups:',Object.fromEntries([...causes].map(([k,v])=>[k,v.length])));
