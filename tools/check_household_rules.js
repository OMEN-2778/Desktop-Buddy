// Run without building the game. Exercise a cross product of roles, genders and
// actual bed IDs, plus the offline bilingual data read by the browser.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const src=n=>fs.readFileSync(__dirname+'/../prototype/demo/household_'+n+'.js','utf8');
const R=vm.runInNewContext(src('rules')+';householdRules()');
const member=(gender,bed,kid=false)=>({look:{gender},bed,kid,id:'p0'});
const beds=['a','b','c','d'],fresh=g=>R.fresh(member(g,'a'));
const genders=['m','f'];
let cases=0;
for(const g of genders)for(const h of genders){
 for(const k of ['roommates','friends','parent','child','siblings','partners']){
  const s=fresh(g);
  assert.equal(R.join(s,'p0',k,member(h,'a')),'');
  assert.equal(R.checkBeds(s,beds),k==='partners'||k==='siblings'&&g===h?'':'incompatible');
  s.members[1].bed='b';assert.equal(R.valid(s,beds),true);
  assert.equal(R.checkBeds(s,['a']),'missingBed');
  if(!['partners','friends','roommates'].includes(k))assert.equal(R.union(s,'p0','p1',false,100),'relation');
  cases++;
 }
 for(const child1 of genders)for(const child2 of genders){
  const s=fresh(g);
  assert.equal(R.join(s,'p0','partners',member(h,'a')),'');
  assert.equal(R.join(s,'p0','adopt',member(child1,'b')),'marriageFirst');
  assert.equal(R.union(s,'p0','p1',true,500),'');
  assert.equal(R.join(s,'p1','partners',member('f','d')),'taken');
  if(g===h)assert.equal(R.join(s,'p0','birth',member(child1,'b')),'adoptOnly');
  assert.equal(R.join(s,'p0',g===h?'adopt':'birth',member(child1,'b')),'');
  assert.equal(R.join(s,'p1','adopt',member(child2,'c')),'');
  assert.equal(R.limit,6);
  assert.equal(R.union(s,'p2','p3',false,60),'relation');
  assert.equal(R.edge(s,'p2','p3').kind,'siblings');
  assert.equal(s.pairs.filter(e=>e.kind==='parent').length,4);
  assert.ok(R.valid(JSON.parse(JSON.stringify(s)),beds));
  const bad=fn=>{const tmp=structuredClone(s);fn(tmp);assert.equal(R.valid(tmp,beds),false);};
  bad(t=>t.members[0].id='p1');bad(t=>t.activeId='p9');bad(t=>t.pairs.pop());
  bad(t=>t.pairs.push(t.pairs[0]));bad(t=>t.next=1);bad(t=>t.members[0].kid=true);
  bad(t=>t.version=30);bad(t=>t.members[2].bed='deleted');
  for(const a of beds)for(const b of beds)for(const c of beds)for(const d of beds){
   const placement=[a,b,c,d];s.members.forEach((p,i)=>p.bed=placement[i]);
   const valid=a!==c&&a!==d&&b!==c&&b!==d&&(c!==d||child1===child2);
   assert.equal(!R.checkBeds(s,beds),valid,JSON.stringify([g,h,child1,child2,placement]));
   cases++;
  }
 }
}
// The six-person limit applies even if there are empty beds. Check all
// possible arrangements for a couple, two sisters, and two brothers.
{
 const h=fresh('m'),six=['a','b','c','d','e','f'];
 assert.equal(R.join(h,'p0','partners',member('f','a')),'');
 assert.equal(R.union(h,'p0','p1',true,0),'');
 for(const [sex,b] of [['f','b'],['f','b'],['m','c'],['m','c']])assert.equal(R.join(h,'p1','adopt',member(sex,b)),'');
 for(const kind of ['parent','child','adopt','birth','friends','roommates','siblings','partners']){
  const old=structuredClone(h);assert.equal(R.join(h,'p0',kind,member('m','d')),'full');assert.equal(JSON.stringify(h),JSON.stringify(old));
 }
 assert.ok(R.valid(h,six));
 for(let i=0;i<6**6;i++){
  const set=[new Set(),new Set(),new Set()];
  h.members.forEach((p,j)=>{p.bed=six[Math.floor(i/(6**j))%6];set[Math.floor(j/2)].add(p.bed);});
  const legal=set.every((group,j)=>[...group].every(b=>set.every((g,k)=>k===j||!g.has(b))));
  assert.equal(!R.checkBeds(h,six),legal);cases++;
 }
}
const s=fresh('f');
for(const [i,k] of ['parent','parent','parent'].entries())assert.equal(R.join(s,'p0',k,member('m',beds[i+1])),i===2?'parentLimit':'');
assert.equal(s.members.length,3);
assert.equal(R.join(s,'p1','parent',member('m','d')),'');
assert.equal(R.union(s,'p0','p3',false,0),'relation');
const data=vm.runInNewContext(['stories','spouse_stories','cards','more_cards'].map(src).join('\n')+';[...FAMILY_STORIES,...FAMILY_SPOUSE_STORIES,...FAMILY_CARDS,...FAMILY_EXTRA_CARDS]');
const ids=new Set(),seen=new Set(),scenes=new Set();
function line(pair){
 assert.equal(pair.length,2);
 assert.ok(pair.every(s=>typeof s==='string'&&s.trim()));
 assert.doesNotMatch(pair[1],/[\u4e00-\u9fff]/);
 assert.deepEqual((pair[0].match(/\{[AB]\}/g)||[]).sort(),(pair[1].match(/\{[AB]\}/g)||[]).sort());
}
let named=0;
for(const v of data){
 assert.ok(!ids.has(v.id),v.id);ids.add(v.id);scenes.add(v.scene);
 assert.ok(['siblings','parent','partners','friends','roommates','any'].includes(v.rel));
 const key=JSON.stringify(v.lines);assert.ok(!seen.has(key),v.id);seen.add(key);
 let count=0;
 for(const [idx,l] of v.lines.entries()){
  line(l);
  for(const id of l[0].match(/\{[AB]\}/g)||[]){
    assert.equal(id,idx%2?'{A}':'{B}',v.id+' speaker called their own name');
    count++;
  }
 }
 assert.ok(count<=1,v.id+' calls a name repeatedly');if(count)named++;
 if(!v.choice){assert.ok(v.lines.length>=3);continue;}
 line(v.choice.prompt);assert.equal(v.choice.options.length,2);
 for(const opt of v.choice.options){
  line(opt.label);line(opt.result);assert.ok(Number.isFinite(opt.bond));
  assert.ok(['fun','energy','hunger','social','hygiene','bladder'].includes(opt.need));
 }
}
assert.ok(named>data.length*.7);
console.log('PASS:',named,'conversations with direct address,',cases,'household and bed cases,',ids.size,'unique scenes/cards over',scenes.size,'contexts');
