// Household data is part of the save. The player-facing labels and the runtime
// sprite caches are deliberately absent here. Each unordered pair has one edge.
// Parents and older siblings are always the first speaker on their edge.
function householdRules() {
  const limit = 6, couple = e => e?.kind === 'partners';
  const member = (s,id) => s.members.find(p => p.id === id);
  const edge = (s,a,b) => s.pairs.find(e => (e.a===a&&e.b===b)||(e.a===b&&e.b===a));
  const mate = (s,id) => s.pairs.find(e => couple(e) && [e.a,e.b].includes(id));
  const other = (e,id) => e.a===id ? e.b : e.a;
  function fresh(hero) {
    return {version:1, activeId:'p0',next:1,members:[hero],pairs:[],mode:'faces',
            records:[],seen:[],recent:[],nextAt:0,lastCard:0};
  }
  function canShare(s,p,q) {
    if(!p||!q||p===q)return false;
    const e=edge(s,p.id,q.id);
    return (couple(e)&&!p.kid&&!q.kid) ||
      (e?.kind==='siblings' && p.look.gender===q.look.gender);
  }
  function checkBeds(s,ids) {
    const taken=new Map();
    for(const p of s.members){
      if(!ids.includes(p.bed))return 'missingBed';
      const q=taken.get(p.bed);
      if(q===true)return 'fullBed';
      if(q&&!canShare(s,p,q))return 'incompatible';
      taken.set(p.bed,q?true:p);
    }
    return '';
  }
  function connect(s,a,b,kind,bond) {
    const old=edge(s,a,b);
    if(old) s.pairs.splice(s.pairs.indexOf(old),1);
    s.pairs.push({a,b,kind,bond:bond??({partners:80,parent:78,siblings:65,friends:60,roommates:35})[kind]});
  }
  // Draft on a copy. Cancelling the appearance editor or failing the bed
  // check never creates a child, changes a relationship or consumes an ID.
  function join(s,anchor,role,person) {
    if(s.members.length>=limit)return 'full';
    const base=member(s,anchor), union=mate(s,anchor);
    if(!base || !['friends','roommates','siblings','partners','parent','child','adopt','birth'].includes(role))return 'relation';
    const birth=role==='birth', arrival=birth||role==='adopt';
    if(arrival){
      if(!union?.married||base.kid)return 'marriageFirst';
      const partner=member(s,other(union,anchor));
      if(!partner||partner.kid)return 'marriageFirst';
      if(birth&&base.look.gender===partner.look.gender)return 'adoptOnly';
    }
    if(role==='partners'&&(union||person.kid||base.kid))return 'taken';
    if(role==='parent'&&person.kid || role==='child'&&base.kid)return 'relation';
    if(role==='parent' && s.pairs.filter(e=>e.kind==='parent'&&e.b===anchor).length>=2)return 'parentLimit';
    const id='p'+s.next++;
    person.id=id;
    person.kid=arrival||role==='child'||!!person.kid;
    if(arrival)person.origin=role;
    for(const p of s.members)connect(s,p.id,id,'roommates');
    s.members.push(person);
    const parentsOf=child=>s.pairs.filter(e=>e.kind==='parent'&&e.b===child).map(e=>e.a);
    const childrenOf=adult=>s.pairs.filter(e=>e.kind==='parent'&&e.a===adult).map(e=>e.b);
    const siblings=child=>s.pairs.filter(e=>e.kind==='siblings'&&[e.a,e.b].includes(child)).map(e=>other(e,child));
    if(arrival||role==='child'){
      const parents=union?.married?[anchor,other(union,anchor)]:[anchor];
      for(const k of new Set(parents.flatMap(childrenOf)))connect(s,k,id,'siblings');
      for(const k of parents)connect(s,k,id,'parent');
    }else if(role==='parent'){
      for(const child of [anchor,...siblings(anchor)])connect(s,id,child,'parent');
    }else if(role==='siblings'){
      for(const k of parentsOf(anchor))connect(s,k,id,'parent');
      for(const k of [anchor,...siblings(anchor)])connect(s,k,id,'siblings');
    }else connect(s,anchor,id,role);
    return '';
  }
  function union(s,a,b,marry,time) {
    const p=member(s,a), q=member(s,b), e=edge(s,a,b);
    if(!p||!q||p.kid||q.kid||!e)return 'relation';
    if(marry){
      if(!couple(e)||e.married)return 'relation';
      e.married=true; e.wedding=time;
      // A new spouse is also a parent of the children already at home.
      for(const child of s.members.filter(k=>k.kid)){
        const parents=s.pairs.filter(x=>x.kind==='parent'&&x.b===child.id);
        if(parents.length===1&&[a,b].includes(parents[0].a)){
          const adult=other(e,parents[0].a);
          if(edge(s,adult,child.id)?.kind==='roommates')connect(s,adult,child.id,'parent');
        }
      }
    }else{
      if(!['friends','roommates'].includes(e.kind)||mate(s,a)||mate(s,b))return 'relation';
      // No dating within a family tree, even two steps removed.
      const kin=new Set([a]);
      for(let i=0;i<limit;i++)for(const k of s.pairs){
        if(!['parent','siblings'].includes(k.kind))continue;
        if(kin.has(k.a))kin.add(k.b);
        if(kin.has(k.b))kin.add(k.a);
      }
      // Unrelated co-parents may be a couple.
      const co=s.pairs.some(k=>k.kind==='parent'&&k.a===a&&s.pairs.some(l=>l.kind==='parent'&&l.a===b&&l.b===k.b));
      if(kin.has(b)&&!co)return 'relation';
      e.kind='partners'; e.since=time;
    }
    e.bond=Math.min(100,e.bond+10);
    return '';
  }
  function valid(s,ids){
    if(!s||s.version!==1||!Array.isArray(s.members)||!s.members.length||s.members.length>limit||!Array.isArray(s.pairs))return false;
    if(s.members.some(p=>!p||!/^p\d+$/.test(p.id)||!['f','m'].includes(p.look?.gender)))return false;
    const names=new Set(s.members.map(p=>p.id));
    if(names.size!==s.members.length||!names.has(s.activeId)||!names.has('p0')||!Number.isSafeInteger(s.next)||s.next<=Math.max(...s.members.map(p=>+p.id.slice(1))))return false;
    const used=new Set();
    if(s.pairs.length!==names.size*(names.size-1)/2)return false;
    for(const e of s.pairs){
      if(!e||e.a===e.b||!names.has(e.a)||!names.has(e.b)||!Number.isFinite(e.bond)||
        !['parent','partners','siblings','friends','roommates'].includes(e.kind))return false;
      const key=[e.a,e.b].sort().join('.');
      if(used.has(key))return false;
      used.add(key);
      if(e.kind==='parent'&&member(s,e.a).kid)return false;
      if(couple(e)&&[e.a,e.b].some(id=>member(s,id).kid||mate(s,id)!==e))return false;
    }
    return !checkBeds(s,ids);
  }
  return {limit,fresh,member,edge,mate,other,canShare,checkBeds,join,union,valid};
}
