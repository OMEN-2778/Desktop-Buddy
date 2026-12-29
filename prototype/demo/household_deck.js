// A single reading history for the save, regardless of language, sibling,
// or who has control. Time is measured in game days, not computer time.
function householdDeck(stories){
  const byId=new Map(stories.map(v=>[v.id,v]));
  function restore(s,day){
    s.readDay=Object.fromEntries(Object.entries(s.readDay||{}).filter(([id,d])=>
      byId.has(id)&&Number.isInteger(d)&&d>day-31&&d<=day));
    for(const row of s.records){
      if(byId.has(row.id)&&row.day>day-31&&row.day<=day)s.readDay[row.id]??=row.day;
    }
  }
  function draw(s,e,options){
    const {at,a,b,tags,choice,theme,manual,lottery}=options;
    const calm=e.lastFight==null||at-e.lastFight>1200;
    const day=Math.floor(at/1440)+1;
    const read=s.readDay||={};
    const possible=stories.filter(v=>!!v.choice===choice&&(v.rel===e.kind||v.rel==='any')&&tags.has(v.scene)&&
      (v.tone!=='bicker'||calm&&e.bond>=35));
    let pool=possible.filter(v=>read[v.id]==null||day-read[v.id]>=31);
    if(!pool.length){
      // Replaying a completely exhausted category is a player action only.
      if(!manual||!possible.length)return null;
      pool=possible;
    }
    const age=new Map(s.seen.map((id,i)=>[id,i]));
    const fresh=pool.filter(v=>!age.has(v.id));
    if(fresh.length)pool=fresh;
    if(theme){
      const topical=pool.filter(v=>v.scene===theme);
      if(topical.length)pool=topical;
    }
    if(!fresh.length){
      const recent=new Set(s.recent),older=pool.filter(v=>!recent.has(v.id));
      pool=(older.length?older:pool).sort((a,b)=>age.get(a.id)-age.get(b.id)).slice(0,5);
    }
    const score=v=>{
      // Specific relations and a scene the player can actually see must stand
      // out even against the much larger day-to-day conversation pool.
      let w=(v.rel===e.kind?4:1)*(v.scene==='any'?1:v.scene==='home'?2:5);
      if(v.scene==='married')w*=.48;
      if(v.tone==='bicker')w*=.2;
      if(v.tone==='warm'&&(a.traits.care+b.traits.care>30||e.tension))w*=2;
      if(v.tone==='fun'&&a.traits.social+b.traits.social>20)w*=1.4;
      return w;
    };
    const chosen=lottery(pool.map(v=>[v,score(v)]));
    s.seen=s.seen.filter(id=>id!==chosen.id);s.seen.push(chosen.id);
    s.recent=[...s.recent,chosen.id].slice(-25);
    read[chosen.id]=day;
    return chosen;
  }
  return {draw,restore,byId};
}
