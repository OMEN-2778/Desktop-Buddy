// Furniture uses a two-pixel placement grid inside eight structural bays.
// Heights are measured from the walking surface, so adding a storey never
// changes saved positions.
function makeHomeModel(assets) {
  const catalog = assets.catalog;
  const left = 10, right = 332, pitch = 56;
  const edge = bay => Math.round(left + (right-left)*bay/8);
  const bayAt = x => Math.max(0, Math.min(7, Math.floor((x-left)*8/(right-left))));
  const height = plan => 6 + pitch*plan.floors;
  const feet = (plan,floor) => height(plan)-9-pitch*floor;
  const spec = item => catalog[item.kind];
  const center = item => item.x + Math.floor(spec(item).w/2);
  const top = (plan,item) => feet(plan,item.floor)-item.lift-spec(item).h;
  const stairX = stair => typeof stair==='object' ? (stair.x ?? edge(stair.bay+1)-12) : edge(stair+1)-12;
  const stairHalf=7;
  const stairClear=(x,start,width)=>!within(x-stairHalf,x+stairHalf,start,start+width);
  function stairTarget(plan,floor,pointer){
    const onLevel=s=>s.floor===floor;
    const existing=plan.stairs.find(s=>onLevel(s)&&Math.abs(stairX(s)-pointer)<stairHalf);
    if(existing)return {x:stairX(existing),existing};
    const snap=x=>Math.max(left+stairHalf,Math.min(right-stairHalf,Math.round(x/2)*2));
    const x=snap(pointer),lands=i=>i.floor===floor||i.floor===floor+1;
    const free=x=>!plan.walls.some(w=>lands(w)&&!stairClear(x,w.x,4)) &&
      !plan.items.some(i=>lands(i)&&spec(i).layer!=='wall'&&spec(i).role!=='mat'&&!stairClear(x,i.x,spec(i).w)) &&
      !plan.stairs.some(s=>onLevel(s)&&Math.abs(stairX(s)-x)<2*stairHalf);
    const lower=plan.stairs.find(s=>Math.abs(s.floor-floor)===1&&Math.abs(stairX(s)-pointer)<stairHalf);
    if(lower){
      const base=stairX(lower),dir=pointer<=base?-1:1;
      for(const side of [dir,-dir]){
        const other=snap(base+side*16), landing=Math.max(floor,lower.floor);
        if(Math.abs(other-base)>=2*stairHalf && free(other) &&
           !plan.walls.some(w=>w.floor===landing&&within(Math.min(base,other),Math.max(base,other),w.x,w.x+4)))return {x:other};
      }
    }
    return {x,blocked:!free(x)};
  }
  const layer = item => spec(item).tabletop && item.support ? 'top' : spec(item).layer;
  const surfaces = item => ['table','stand'].includes(spec(item).role);
  const within = (a,b,c,d) => a<d && b>c;
  const ranks = {wall:0,door:1,rug:2,floor:3,chair:4,front:5,top:6};
  function ordered(plan) {
    // A pet bed stands in the foreground, unlike a flat rug. Hit testing
    // and the editor use the same order as the living room renderer.
    const depth=i=>spec(i).role==='mat'?7:ranks[layer(i)];
    return [...plan.items].sort((a,b)=>depth(a)-depth(b));
  }
  function wallsOn(plan,floor) { return plan.walls.filter(w=>w.floor===floor); }
  // Wallpaper follows fixed bays. Flooring follows the real room boundaries,
  // including legacy rooms whose walls fall between bays. A room keeps its
  // left edge as its key when a different room is partitioned or removed.
  function floorRooms(plan,floor) {
    const rooms=[];
    let x=left;
    const add=end=>{
      const key=floor+':'+x;
      if(end>x)rooms.push({floor,x,end,key,color:plan.floorColors?.[key]||''});
    };
    for(const wall of wallsOn(plan,floor).sort((a,b)=>a.x-b.x)){
      add(wall.x);x=wall.x+4;
    }
    add(right);
    return rooms;
  }
  const floorRoomAt=(plan,floor,x)=>floorRooms(plan,floor).find(r=>x>=r.x&&x<r.end);
  function setFloorColor(plan,key,color){
    if(color)(plan.floorColors??={})[key]=color;
    else if(plan.floorColors){
      delete plan.floorColors[key];
      if(!Object.keys(plan.floorColors).length)delete plan.floorColors;
    }
  }
  function partition(plan,floor,x,existing){
    if(existing){
      const old=floorRoomAt(plan,floor,x+4);
      plan.walls=plan.walls.filter(w=>w!==existing);
      if(!old?.color)return;
      const merged=floorRoomAt(plan,floor,x);
      setFloorColor(plan,old.key,'');
      if(merged&&!merged.color)setFloorColor(plan,merged.key,old.color);
    }else{
      const old=floorRoomAt(plan,floor,x);
      plan.walls.push({floor,x});
      if(old?.color)setFloorColor(plan,floor+':'+(x+4),old.color);
    }
  }
  // A handrail is one level above its own treads. Match the rendered
  // flight itself, not the current floor or the nearest build slot.
  function stairAt(plan,x,y){
    let hit,dist=Infinity;
    for(const stair of plan.stairs){
      const dx=Math.abs(stairX(stair)-x),dy=feet(plan,stair.floor)-y;
      if(dy>=-1&&dy<=72&&dx<=stairHalf+1&&dx<dist){hit=stair;dist=dx;}
    }
    return hit;
  }
  function inRoom(plan,floor,x,item) {
    const end=center(item);
    return floor===item.floor && !wallsOn(plan,floor).some(w=>within(Math.min(x,end),Math.max(x,end),w.x,w.x+4));
  }
  function sameRoom(plan,a,b) {
    return inRoom(plan,a.floor,center(a),b);
  }
  function staircaseAt(plan,floor,bay) {
    return plan.stairs.filter(s=>s.bay===bay && (s.floor===floor || s.floor+1===floor));
  }
  function support(plan,item,matchHeight=true,above=null) {
    const fits=b=>b.id!==item.id && b.floor===item.floor && surfaces(b) && center(item)>=b.x+1 &&
      center(item)<b.x+spec(b).w-1 && (!matchHeight || b.lift+spec(b).h===item.lift) &&
      (above===null || above>=b.lift+spec(b).h-2 && above<=b.lift+spec(b).h+spec(item).h+4);
    const candidates=plan.items.filter(fits);
    if(above!==null)candidates.sort((a,b)=>Math.abs(above-a.lift-spec(a).h)-Math.abs(above-b.lift-spec(b).h));
    return candidates.find(b=>b.id===item.support)||candidates[0];
  }
  function collision(plan,item,ignore = new Set([item.id])) {
    const a=spec(item), placement=layer(item), x=item.x, end=x+a.w;
    if (x<left || end>right || item.floor<0 || item.floor>=plan.floors) return '摆不进这一层';
    if (wallsOn(plan,item.floor).some(w=>x<w.x+4 && end>w.x)) return '这里隔着一面墙';
    if(a.role==='mat')return '';
    if(placement==='top' && !support(plan,item))return '请放在桌面或矮柜上';
    for (const s of plan.stairs) if (placement!=='wall' && (s.floor===item.floor || s.floor+1===item.floor) &&
      !stairClear(stairX(s),x,end-x)) return '给楼梯留条路吧';
    if (placement==='door' && item.floor!==0) return '入户门要放在一楼';
    for (const b of plan.items) {
      if (ignore.has(b.id) || b.floor!==item.floor || !within(x,end,b.x,b.x+spec(b).w)) continue;
      const other=spec(b), otherLayer=layer(b), pair=[placement,otherLayer];
      if (other.role==='mat')continue;
      if (pair.includes('door')) return '门前要留空';
      if (placement==='rug' || otherLayer==='rug') { if(placement===otherLayer)return '地垫叠在一起了'; continue; }
      if (pair.includes('wall') && placement!==otherLayer) continue;
      if (pair.includes('front') && placement!==otherLayer) continue;
      if (pair.includes('chair') && placement!==otherLayer && (surfaces(b)||surfaces(item))) continue;
      if (!within(item.lift,item.lift+a.h,b.lift,b.lift+other.h)) continue;
      return '这里已经有东西啦';
    }
    return '';
  }
  function snap(plan,item,x,floor,above) {
    const def=spec(item);
    item.floor=floor;
    item.x=Math.max(left,Math.min(right-def.w,2*Math.round((x-def.w/2)/2)));
    item.lift=def.layer==='wall' ? Math.max(1,Math.min(49-def.h,Math.round(above-def.h/2))) :
      def.layer==='front'||def.layer==='rug' ? -3 : 1;
    if (def.layer==='top'||def.tabletop) {
      item.support=null;
      const surface=support(plan,item,false,above)||(def.layer==='top'?support(plan,item,false):null);
      item.support=surface?.id||null;
      if(surface)item.lift=surface.lift+spec(surface).h;
    }
    return item;
  }
  function check(plan, checkSupports=true) {
    const missing=[];
    const has=(...roles)=>plan.items.some(i=>roles.includes(spec(i).role));
    if(checkSupports && plan.items.some(i=>layer(i)==='top' && !support(plan,i)))missing.push('有桌面物件缺少支撑');
    if (!has('front_door')) missing.push('一楼需要一扇入户门');
    if (!has('bed')) missing.push('缺一张可以睡觉的床');
    if (!has('table')) missing.push('没有可以吃饭的地方');
    if (!has('stove')) missing.push('缺一个做饭的灶台');
    if (!has('fridge')) missing.push('缺一台存食物的冰箱');
    if (!has('bathtub','shower')) missing.push('缺少洗澡的地方');
    if (!has('toilet')) missing.push('缺少马桶');
    for(let f=0;f<plan.floors-1;f++) if(!plan.stairs.some(s=>s.floor===f)) missing.push('第'+(f+2)+'层还没有楼梯');
    return missing;
  }
  function valid(raw) {
    if (![1,2].includes(raw?.version) || !Number.isInteger(raw.floors) || raw.floors<1 || raw.floors>4 ||
        !['items','walls','stairs','paper'].every(k=>Array.isArray(raw[k]))) return false;
    const floor=f=>Number.isInteger(f)&&f>=0&&f<raw.floors;
    const bay=b=>Number.isInteger(b)&&b>=0&&b<8;
    const ids=new Set();
    if(!raw.items.every(i=>i && Object.hasOwn(catalog,i.kind) && typeof i.id==='string' && !ids.has(i.id) && ids.add(i.id) &&
      floor(i.floor) && Number.isInteger(i.x) && i.x>=left && i.x+spec(i).w<=right &&
      Number.isInteger(i.lift) && i.lift>=-5 && i.lift<52))return false;
    return raw.stairs.every(s=>s&&floor(s.floor)&&floor(s.floor+1)&&bay(s.bay)) &&
      raw.walls.every(w=>w&&floor(w.floor)&&Number.isInteger(w.x)&&w.x>left&&w.x<right) &&
      raw.paper.every(row=>Array.isArray(row)&&row.length===8&&row.every(p=>typeof p==='string')) && raw.paper.length===raw.floors;
  }
  function upgrade(raw) {
    // Extra finishes are optional in both save versions. A damaged or
    // retired swatch should never invalidate the rest of a furnished home.
    const known=k=>typeof k==='string'&&Object.hasOwn(assets.ramps||{},k);
    for(const stair of raw.stairs)if(!known(stair.color))delete stair.color;
    if('floorColors' in raw){
      const colors={};
      for(let f=0;f<raw.floors;f++)for(const room of floorRooms(raw,f)){
        if(known(room.color))colors[room.key]=room.color;
      }
      if(Object.keys(colors).length)raw.floorColors=colors;
      else delete raw.floorColors;
    }
    if(raw.version>=2)return;
    for(const item of raw.items.filter(i=>layer(i)==='top')){
      const base=raw.items.find(b=>spec(b).rise && b.floor===item.floor &&
        center(item)>=b.x+1 && center(item)<b.x+spec(b).w-1 && (!item.support || item.support===b.id) &&
        b.lift+spec(b).h-spec(b).rise===item.lift);
      if(base){item.lift+=spec(base).rise;item.support=base.id;}
    }
    raw.version=2;
  }
  function fromLegacy(legacy,base,offsets) {
    const roomFor=(x,f)=>Object.keys(base.roomX).find(k=>{const [st,a,b]=base.roomX[k];return st===f&&x>=a&&x<b;})||'stairs';
    const items=assets.initial.map((raw,n)=>{
      const def=spec(raw), owner=roomFor(center(raw),raw.floor), d=offsets[owner];
      return {...raw,id:'f'+n,x:raw.x+d.dx,floor:owner==='stairs'?raw.floor:d.floor,color:legacy.furniture[raw.kind]||''};
    });
    const paper=Array.from({length:2},(_,f)=>Array.from({length:8},(_,b)=>{
      const x=edge(b)+20, room=Object.keys(base.roomX).find(k=>{const d=offsets[k],r=base.roomX[k];return d.floor===f && x>=r[1]+d.dx && x<r[2]+d.dx;});
      return legacy.finishes[room] || ({bedroom:'rose',kitchen:'tile',bath:'tile',study:'leaf'}[room]||'warm');
    }));
    const walls=[];
    for(const [id,[,x0]] of Object.entries(base.roomX)){
      const d=offsets[id],x=x0+d.dx-4;
      if(x>left)walls.push({floor:d.floor,x});
    }
    const stairLeft=base.stair.x0+offsets.stairs.dx;
    if(stairLeft>left)for(let f=0;f<2;f++)walls.push({floor:f,x:stairLeft-4});
    return {version:2,floors:2,items,walls,stairs:[{floor:0,x:base.stair.x+offsets.stairs.dx,bay:bayAt(base.stair.x+offsets.stairs.dx)}],paper};
  }
  function route(plan,fx,fy,tx,ty) {
    const level=y=>Math.max(0,Math.min(plan.floors-1,Math.round((feet(plan,0)-y)/pitch)));
    const start=level(fy),end=level(ty),points=[[fx,fy]];
    let x=fx;
    if(fy!==feet(plan,start))points.push([fx,feet(plan,start)]);
    for(let f=start;f!==end;){
      const next=f+Math.sign(end-f);
      const stairs=plan.stairs.filter(s=>s.floor===Math.min(f,next)).sort((a,b)=>
        Math.abs(stairX(a)-x)+Math.abs(stairX(a)-tx)-Math.abs(stairX(b)-x)-Math.abs(stairX(b)-tx));
      if(!stairs.length)return points;
      x=stairX(stairs[0]);
      points.push([x,feet(plan,f)],[x,feet(plan,next)]); f=next;
    }
    points.push([tx,ty]);return points;
  }
  return {left,right,pitch,edge,bayAt,height,feet,spec,layer,upgrade,center,top,stairX,stairHalf,stairClear,stairTarget,stairAt,floorRooms,floorRoomAt,setFloorColor,partition,ordered,inRoom,sameRoom,staircaseAt,support,collision,snap,check,valid,fromLegacy,route};
}
