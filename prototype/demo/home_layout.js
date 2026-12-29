// Functional furniture travels as a room set. A room's art and all of its
// interaction anchors have the same translation, including on another floor.
const homeLayout = (() => {
  const original = [["living", "stairs", "kitchen"], ["bath", "bedroom", "stairs", "study"]];
  const names = { living:"客厅", bath:"卫生间", bedroom:"卧室", study:"书房", kitchen:"厨房", stairs:"楼梯间" };
  const fields = ["rooms", "roomX", "spots", "stair", "doors", "clickables", "overlays",
    "windows", "weatherMasks", "screens", "fx", "lights", "sleepLying", "bathHead", "sleepover"];
  const copyGeometry = source => Object.fromEntries(fields.map(k => [k, JSON.parse(JSON.stringify(source[k]))]));
  const base = copyGeometry(D);
  base.spots.guest_seat = base.spots.guest_study;
  const walls = 4;
  const left = base.roomX.living[1];
  const right = base.roomX.kitchen[2];
  const widths = Object.fromEntries(Object.entries(base.rooms).map(([id, room]) => [id, room[2]]));
  const stairX = row => left + row.slice(0, row.indexOf("stairs")).reduce((x, id) => x + widths[id] + walls, 0);
  const footprint = row => row.reduce((sum, id) => sum + widths[id], walls * (row.length - 1));
  const ordered = items => items.length ? items.flatMap((item, i) =>
    ordered(items.filter((_, j) => i !== j)).map(rest => [item, ...rest])) : [[]];
  const plans = [];
  for (const small of ["kitchen", "bedroom", "study"]) {
    const other = ["kitchen", "bedroom", "study"].filter(id => id !== small);
    for (const a of ordered(["living", small, "stairs"]))
      for (const b of ordered(["bath", ...other, "stairs"]))
        if (footprint(a) === right-left && footprint(b) === right-left && stairX(a) === stairX(b)) plans.push([a, b], [b, a]);
  }
  const key = rows => rows.map(row => row.join(",")).join("/");
  const defaultKey = key(original);
  const allowed = new Map(plans.map(rows => [key(rows), rows]));
  const fresh = () => ({ plan: defaultKey, finishes: {}, furniture: {} });
  let design = fresh(), draft = null, originalImages = null, offsets = {};
  const rect = id => base.rooms[id];

  function normalize(raw) {
    const result = fresh();
    if (allowed.has(raw?.plan)) result.plan = raw.plan;
    for (const id of Object.keys(base.roomX)) {
      const style = raw?.finishes?.[id];
      if (Object.hasOwn(D.homeFinishes.styles,style)) result.finishes[id] = style;
    }
    for (const [id, choices] of Object.entries(D.homeFinishes.furniture)) {
      const style = raw?.furniture?.[id];
      if (Object.hasOwn(choices, style)) result.furniture[id] = style;
    }
    if ([1,2].includes(raw?.free?.version)) result.free=JSON.parse(JSON.stringify(raw.free));
    return result;
  }
  function placement(plan) {
    const result = {};
    allowed.get(plan).forEach((row, floor) => {
      let x = left;
      for (const id of row) {
        const [bx] = rect(id);
        result[id] = { dx:x-bx, dy:id === "stairs" ? 0 : FLOOR_Y[floor]-FLOOR_Y[base.roomX[id][0]], floor };
        x += widths[id] + walls;
      }
    });
    return result;
  }
  function roomOf(x, y) {
    return Object.keys(base.roomX).find(id => {
      const [left, top, width, height] = rect(id);
      return x >= left && x < left + width && y >= top && y < top + height;
    }) || "stairs";
  }
  function translated(point, by) {
    const {dx, dy} = by;
    return { ...point, x:point.x+dx, y:point.y+dy };
  }
  function delta(id) { return offsets[id] || { dx:0, dy:0 }; }
  function homePoint(id, x, y) { return translated({ x, y }, delta(id)); }

  function geometry(next) {
    const map = placement(next.plan);
    const state = copyGeometry(base);
    if (next.plan === defaultKey) return { state, map };
    const at = (x,y,id=roomOf(x,y)) => translated({x,y}, map[id]);
    for (const id of Object.keys(state.rooms)) {
      state.rooms[id][0] += map[id].dx;
      state.rooms[id][1] += map[id].dy;
    }
    for (const [id, row] of Object.entries(state.roomX)) {
      row[0] = map[id].floor;
      row[1] += map[id].dx;
      row[2] += map[id].dx;
    }
    for (const [id, row] of Object.entries(state.spots)) {
      const owner = id === "front_door" ? "stairs" : roomOf(row[1], FLOOR_Y[row[0]]);
      row[1] += map[owner].dx;
      if (owner !== "stairs") row[0] = map[owner].floor;
    }
    const owners = { front_door:"stairs", win_round:"stairs", cook:"kitchen", meal:"kitchen",
      water_living:"living", water_study:"study", sleep_cover:"bedroom", tub_front:"bath", bubbles:"bath" };
    for (const group of ["clickables", "overlays", "windows", "weatherMasks", "screens", "fx"]) {
      for (const [id, item] of Object.entries(state[group])) {
        if (id === "out_door" || !Number.isFinite(item.x)) continue;
        Object.assign(item, at(item.x,item.y,owners[id]));
      }
    }
    for (const row of Object.values(state.lights)) {
      const p = at(row[0], row[1], row[4]);
      row[0] = p.x; row[1] = p.y;
    }
    const movePair = (pair, id) => [pair[0]+map[id].dx, pair[1]+map[id].dy];
    state.sleepLying = movePair(base.sleepLying,"bedroom");
    state.bathHead = movePair(base.bathHead,"bath");
    state.sleepover = {bed:movePair(base.sleepover.bed,"bedroom"), sofa:movePair(base.sleepover.sofa,"living")};
    for (const id of ["x","x0","x1"]) state.stair[id] += map.stairs.dx;
    state.doors = doorsFor(next.plan);
    return { state, map };
  }
  function doorsFor(plan) {
    if (plan === defaultKey) return base.doors;
    return allowed.get(plan).flatMap((row, storey) => {
      let x = left;
      return row.slice(0, -1).map((id, i) => {
        x += widths[id];
        const template = base.doors.find(d => d.storey === storey);
        const door = {...template, id:`home-${storey}-${i}`, x};
        x += walls;
        return door;
      });
    });
  }
  function canvas(w=W,h=H) {
    const el = document.createElement("canvas");
    el.width = w; el.height = h;
    return el;
  }
  const pixels = new WeakMap();
  function imagePixels(image) {
    if (!pixels.has(image)) {
      const ctx = canvas(image.width,image.height).getContext("2d", {willReadFrequently:true});
      ctx.drawImage(image,0,0);
      pixels.set(image,ctx.getImageData(0,0,image.width,image.height).data);
    }
    return pixels.get(image);
  }
  function paintFurniture(ctx, id, style, x, y) {
    const original = originalImages.click[id];
    const before = imagePixels(original), after = imagePixels(originalImages.variants[id][style].sprite);
    const area = ctx.getImageData(x,y,original.width,original.height), a = area.data;
    for (let i = 0; i < a.length; i += 4) {
      // Preserve anything already in front of the original sprite.
      if (before[i+3] && a[i] === before[i] && a[i+1] === before[i+1] && a[i+2] === before[i+2])
        a.set(after.subarray(i,i+4),i);
    }
    ctx.putImageData(area,x,y);
  }
  function paint(source, next, map, doors) {
    const cv = canvas(), ctx = cv.getContext("2d", {willReadFrequently:true});
    ctx.drawImage(source,0,0);
    if (next.plan !== defaultKey) {
      // Erase the interior and the old stair opening, then assemble original
      // room plates. Copying only inside faces leaves the outer slab intact.
      const [,top,,height] = rect("stairs");
      ctx.clearRect(left,top,right-left,height);
      ctx.drawImage(source,left,base.rooms.bath[1]+base.rooms.bath[3],1,5,
        left,base.rooms.bath[1]+base.rooms.bath[3],right-left,5);
      for (const [id,[x,y,w,h]] of Object.entries(base.rooms)) {
        const {dx,dy} = map[id];
        ctx.drawImage(source,x,y,w,h,x+dx,y+dy,w,h);
      }
      const {dx} = map.stairs;
      const slab = base.rooms.bath[1]+base.rooms.bath[3];
      const interior = [base.stair.x0, slab, widths.stairs, 5];
      ctx.clearRect(interior[0]+dx,slab,interior[2],5);
      ctx.drawImage(source,...interior,interior[0]+dx,slab,interior[2],5);
      for (const door of doors) {
        const originalDoor = base.doors.find(d => d.storey === door.storey);
        const top = door.y - 8, h = door.h + 14;
        ctx.drawImage(source,originalDoor.x,top,4,h,door.x,top,4,h);
      }
    }
    for (const [id, style] of Object.entries(next.finishes)) {
      const [x,y,w,h] = rect(id), {dx,dy} = map[id];
      recolor(ctx,x+dx,y+dy,w,h,D.homeFinishes.styles[style][id]);
    }
    for (const [id, style] of Object.entries(next.furniture)) {
      const item = base.clickables[id], room = roomOf(item.x,item.y), {dx,dy} = map[room];
      paintFurniture(ctx,id,style,item.x+dx,item.y+dy);
    }
    return cv;
  }
  function recolor(ctx,x,y,w,h,ramp) {
    const image = ctx.getImageData(x,y,w,h), a = image.data;
    for (let i = 0; i < a.length; i += 4) {
      if (!a[i+3]) continue;
      const color = ramp[(a[i]<<16)|(a[i+1]<<8)|a[i+2]];
      if (color) [a[i],a[i+1],a[i+2]] = color;
    }
    ctx.putImageData(image,x,y);
  }
  function appearance(next, map, doors) {
    const vanilla = next.plan === defaultKey && !Object.keys(next.finishes).length && !Object.keys(next.furniture).length;
    IMG.day = vanilla ? originalImages.day : paint(originalImages.day,next,map,doors);
    IMG.night = vanilla ? originalImages.night : paint(originalImages.night,next,map,doors);
    IMG.gap = { ...originalImages.gap };
    if (next.plan !== defaultKey) for (const {id,x,y,h} of doors) {
      const cv = canvas(walls,h+6), ctx = cv.getContext("2d");
      ctx.drawImage(IMG.day,x-2,y,2,h+6,0,0,2,h+6);
      ctx.drawImage(IMG.day,x+walls,y,2,h+6,2,0,2,h+6);
      IMG.gap[id] = cv;
    }
    Object.assign(IMG.click,originalImages.click);
    Object.assign(IMG.ov,originalImages.overlay);
    for (const [id,image] of Object.entries(originalImages.fx)) IMG.fx[id][0] = image;
    for (const [id,style] of Object.entries(next.furniture)) {
      const variant = originalImages.variants[id][style];
      IMG.click[id] = variant.sprite;
      Object.assign(IMG.ov,variant.overlay);
      for (const [effect,image] of Object.entries(variant.fx || {})) IMG.fx[effect][0] = image;
    }
    buildClickables();
  }

  function install(next) {
    // Keep layouts from older saves available for the test build.
    design = next;
    if (!HOME_LAYOUT_ENABLED) return;
    if(workshop)FLOOR_Y.splice(0,FLOOR_Y.length,109,53);
    const { state, map } = geometry(next);
    Object.assign(D,state);
    offsets = map;
    for (const id of Object.keys(doorState)) delete doorState[id];
    for (const {id} of D.doors) doorState[id] = {angle:0,side:"r",t:0};
    for (const [id,mask] of Object.entries(WMASK)) {
      mask.x = D.weatherMasks[id].x;
      mask.y = D.weatherMasks[id].y;
    }
    buildHomeLighting();
    if (originalImages) appearance(next,map,D.doors);
    workshop?.install(next.free);
  }
  async function assetsReady() {
    if (!HOME_LAYOUT_ENABLED) return;
    if(workshop)await workshop.load();
    const variants = {};
    const overlay = {...IMG.ov}, fx = {shared_cover:IMG.fx.shared_cover[0]};
    const loadImages = async group => Object.fromEntries(await Promise.all(
      Object.entries(group || {}).map(async ([id,src])=>[id,await loadImg(src)])));
    if (typeof TRIAL === "undefined") await Promise.all(Object.entries(D.homeFinishes.furniture).map(async ([id,choices]) => {
      variants[id] = Object.fromEntries(await Promise.all(Object.entries(choices).map(async ([style,entry]) =>
        [style,{
          sprite:await loadImg(entry.sprite),
          overlay:await loadImages(entry.overlay),
          fx:await loadImages(entry.fx),
        }])));
    }));
    originalImages = {day:IMG.day,night:IMG.night,gap:IMG.gap,click:{...IMG.click},variants,overlay,fx};
    if (design.plan !== defaultKey || Object.keys(design.finishes).length || Object.keys(design.furniture).length)
      appearance(design,offsets,D.doors);
  }

  function commit() {
    const old = offsets;
    const next = normalize(draft);
    const map = placement(next.plan);
    const moved = p => {
      const room = Object.keys(D.roomX).find(id => {
        const [floor,x0,x1] = D.roomX[id];
        return floor === storeyOfY(p.y) && p.x >= x0 && p.x < x1;
      }) || "stairs";
      const x = Math.round(p.x)+(map[room].dx-(old[room]?.dx || 0));
      const y = p.y+(map[room].dy-(old[room]?.dy || 0));
      return [Math.max(left+1,Math.min(right-1,x)),FLOOR_Y[storeyOfY(y)]];
    };
    const start = moved(here());
    const end = sim.mode === "walk" ? moved({x:sim.route.at(-1)[0],y:sim.route.at(-1)[1]}) : null;
    if (next.plan !== design.plan) {
      for (const pet of petState.pets) if (pet.status === "home" && !pet.walk) withPet(pet, () => {
        const [x,y] = moved(petPoint());
        Object.assign(pet,{position:{x,y},motion:null,perch:null,interaction:null,playOrigin:null,reservedUntil:0});
      });
    }
    const changed = next.plan !== design.plan;
    install(next);
    if (changed) {
      sim.route = end ? planRoute(...start,...end) : [start];
      sim.s = 0;
      sim.target = end ? routeLength(sim.route) : 0;
      sim.crossing = end ? doorsOn(sim.route) : [];
    }
    hoverId = null; glow = null; poof = null;
    editor.close();
    autoSave();
  }

  const editor = document.createElement("dialog");
  editor.id = "homeLayoutEditor";
  editor.className = "home-layout-editor";
  editor.setAttribute("aria-label","房屋装修");
  document.body.append(editor);
  editor.addEventListener("close", () => { draft = null; });
  const control = (tag,text,parent) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  };
  const button = (text, parent, run) => {
    const el = control("button",text,parent);
    el.type = "button";
    el.onclick = run;
    return el;
  };
  function select(label, choices, current, parent, update) {
    const field = control("label",label,parent), menu = control("select",null,field);
    menu.setAttribute("aria-label",label);
    for (const [id,text] of choices) {
      const option = control("option",text,menu);
      option.value = id;
    }
    menu.value = current;
    menu.onchange = () => update(menu.value);
    return menu;
  }
  let preview, tab = "layout", activeRoom = "living";
  const labels = {sofa:"沙发", floor_lamp:"落地灯", plant_living:"盆栽", tv:"电视", art:"挂画",
    bed:"床品", bed_lamp:"台灯", wardrobe:"衣柜", bathtub:"浴缸", toilet:"马桶", vanity:"洗手台",
    bookshelf:"书架", computer:"电脑", desk_lamp:"台灯", guest_chair:"椅子", plant_study:"盆栽",
    fridge:"冰箱", stove:"灶台", table:"餐桌"};
  function drawPreview() {
    const ctx = preview.getContext("2d");
    const map = placement(draft.plan);
    ctx.clearRect(0,0,W,H);
    ctx.drawImage(paint(originalImages.day,draft,map,doorsFor(draft.plan)),0,0);
    if (tab === "colors") {
      const [x,y,w,h] = rect(activeRoom), {dx,dy} = map[activeRoom];
      ctx.strokeStyle = "#ae7a48";
      ctx.strokeRect(x+dx+.5,y+dy+.5,w-1,h-1);
    }
  }
  function setPlan(choices, preferred, priorityFloor) {
    const score = ([,rows]) => rows.reduce((sum,row,i) =>
      sum + row.reduce((n,id,j)=>n+(preferred[i][j] === id ? (priorityFloor === i ? 3 : 1) : 0),0),0);
    choices.sort((a,b)=>score(b)-score(a));
    if (choices.length) draft.plan = choices[0][0];
    fillEditor();
  }
  const rowName = row => row.map(id=>names[id]).join(" · ");
  function layoutOptions(parent) {
    const current = allowed.get(draft.plan), currentStair = stairX(current[0]);
    const positionList = [...new Set(plans.map(plan=>stairX(plan[0])))].sort((a,b)=>a-b);
    const stairNames = ["最左", "偏左", "偏右", "最右"];
    select("楼梯位置",positionList.map((x,i)=>[String(x),stairNames[i]]),String(currentStair),parent,value=>{
      setPlan([...allowed].filter(([,rows])=>stairX(rows[0])===Number(value)),current);
    });
    for (const floor of [1,0]) {
      const possible = [...allowed].filter(([,rows])=>stairX(rows[0])===currentStair);
      const rows = new Map(possible.map(([,pair])=>[pair[floor].join(","),pair[floor]]));
      select(floor ? "二楼" : "一楼", [...rows].map(([id,row])=>[id,rowName(row)]),current[floor].join(","),parent,value=>{
        const preferred = [...current];
        preferred[floor] = rows.get(value);
        setPlan(possible.filter(([,pair])=>pair[floor].join(",")===value),preferred,1-floor);
      });
    }
  }
  function paletteRow(label, choices, current, parent, update) {
    const group = control("div",null,parent);
    group.className = "home-palette";
    group.setAttribute("role","group");
    group.setAttribute("aria-label",label);
    control("span",label,group);
    for (const [id,name,color] of choices) {
      const swatch = button(id ? "" : "原色",group,()=>{
        update(id);
        for (const el of group.querySelectorAll("button")) el.setAttribute("aria-pressed",String(el === swatch));
        drawPreview();
      });
      swatch.setAttribute("aria-label",name);
      swatch.title = name;
      if (id) {
        swatch.className = "home-color";
        swatch.style.setProperty("--swatch",color);
      }
      swatch.setAttribute("aria-pressed",String(id === current));
    }
  }
  function colorOptions(parent) {
    select("房间",Object.keys(base.roomX).map(id=>[id,names[id]]),activeRoom,parent,id=>{
      activeRoom = id;
      fillEditor();
    });
    const set = (section, key, value) => {
      if (value) draft[section][key] = value;
      else delete draft[section][key];
    };
    paletteRow("墙面",[["","原色"],["warm","暖黄","#eee4d1"],["cool","浅蓝","#e2e8e4"],["leaf","浅绿","#e3e6d5"]],
      draft.finishes[activeRoom] || "",parent,value=>set("finishes",activeRoom,value));
    for (const id of D.homeFinishes.rooms[activeRoom]) {
      const choices = Object.keys(D.homeFinishes.furniture[id]);
      paletteRow(labels[id],[["","原色"],...choices.map(k=>[k,...D.homeFinishes.swatches[k]])],
        draft.furniture[id] || "",parent,value=>set("furniture",id,value));
    }
  }
  function fillEditor() {
    const y = editor.scrollTop;
    editor.replaceChildren();
    const heading = control("header",null,editor);
    control("h2","房屋装修",heading);
    button("关闭",heading,()=>editor.close());
    preview = control("canvas",null,editor);
    preview.width = W; preview.height = H;
    preview.setAttribute("aria-label","房屋布局预览");
    preview.onclick = event => {
      const box = preview.getBoundingClientRect(), map = placement(draft.plan);
      const x = (event.clientX-box.left)*W/box.width;
      const y = (event.clientY-box.top)*H/box.height;
      const room = Object.keys(base.roomX).find(id => {
        const [rx,ry,w,h] = rect(id), {dx,dy} = map[id];
        return x >= rx+dx && x < rx+dx+w && y >= ry+dy && y < ry+dy+h;
      });
      if (room) {activeRoom = room;tab = "colors";fillEditor();}
    };
    const tabs = control("nav",null,editor);
    tabs.setAttribute("aria-label","装修分类");
    for (const [id,label] of [["layout","房间布局"],["colors","墙面与家具"]]) {
      const target = button(label,tabs,()=>{tab=id;fillEditor();});
      target.setAttribute("aria-pressed",String(tab === id));
    }
    const options = control("div",null,editor);
    options.className = "home-layout-options";
    if (tab === "layout") layoutOptions(options);
    else colorOptions(options);
    const footer = control("footer",null,editor);
    button("恢复原样",footer,()=>{draft=fresh();fillEditor();});
    button("取消",footer,()=>editor.close());
    button("应用装修",footer,commit);
    drawPreview();
    editor.scrollTop = y;
  }
  function open() {
    if (!HOME_LAYOUT_ENABLED) return;
    if(workshop){workshop.open(design,base,placement(design.plan),free=>install({...design,free}));return;}
    if (sim.place !== "home" || atFriendHome() || homeGuestPresent() || friendOutingActive() ||
        sim.mode === "down" || wiping || cardHolds()) {
      showHint("等 Buddy 在家、手头方便时再装修吧。");
      return;
    }
    draft = normalize(design);
    fillEditor();
    editor.showModal();
    editor.querySelector("select").focus();
  }
  return { open, assetsReady, install, normalize, point:homePoint, baseDoors:base.doors,
    familyPlan:()=>workshop.saved() || workshop.interiors.m.fromLegacy(design,base,placement(design.plan)),
    get editing() { return editor.open || !!workshop?.editing; }, get saved() { const out=JSON.parse(JSON.stringify(design));const free=workshop?.saved();if(free)out.free=free;return out; } };
})();
