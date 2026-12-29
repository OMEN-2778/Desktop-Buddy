// Fixed homes have 58px storeys, variable widths and a number of bespoke
// fixtures. Keep their authored entrances, feet and seat positions. Import
// each native stamp into its own read-only plan, never the player's save.
function homePresets(assets,paint) {
  const cache=new WeakMap(), seasonal=new Map();
  const papers={
    cream:['mistPink','sprig'],mint:['mint','stripe'],japan:['warm','plain'],
    oak:['stripe','plain'],retro:['butter','diamond'],slate:['frost','stripe'],
    garden:['sprig','sprig'],town:['cool','stripe'],music:['mistPeach','plain'],
    library:['warm','plain']
  };
  function friendRooms(h){
    return h.rooms.map(r=>({...r,paper:
      ['bath','laundry'].includes(r.role)?['cool','tile']:
      r.role.startsWith('kitchen')?['tile','tile']:
      r.role.endsWith('stair')?['stripe','plain']:papers[h.theme]}));
  }
  function makePlan(base,rooms,fixtures,extras,castShadow=true){
    const floors=Math.round((base.height-4)/58);
    const plan={version:2,floors,items:[],walls:[],stairs:[],rooms};
    const catalog=Object.create(assets.catalog);
    const model=makeHomeModel({catalog});
    const canvas=paint.canvas(base.width,base.height), g=canvas.getContext('2d');
    g.drawImage(base,0,0);
    function put(kind,x,bottom,color=''){
      const floor=Math.max(0,floors-1-Math.floor(Math.max(0,bottom-1)/58));
      const item={kind,x,floor,id:'preset'+plan.items.length,lift:model.feet(plan,floor)-bottom,color};
      plan.items.push(item);
      return item;
    }
    // The same alpha masks drive the pointer and painter. Cut out the
    // original stamps once so a single baked PNG is not layered over itself.
    for(const {id,x,y,img} of fixtures){
      const kind='native_'+plan.items.length;
      const shape=paint.canvas(img.width,img.height), s=shape.getContext('2d');
      s.drawImage(img,0,0);
      s.globalCompositeOperation='source-in';
      s.drawImage(base,-x,-y);
      catalog[kind]={w:img.width,h:img.height,layer:'floor',role:id,castShadow};
      const stamp=put(kind,x,y+img.height);
      stamp.image=shape;
      g.globalCompositeOperation='destination-out';g.drawImage(img,x,y);
    }
    g.globalCompositeOperation='source-over';
    // Paper is bounded by the actual room, including the smaller single-storey
    // plans. Keep the coving, woodwork, rugs, painted tile and original trim.
    if(rooms.length){
      const layer=paint.canvas(base.width,base.height), wall=layer.getContext('2d');
      for(const r of rooms){
        if(!r.paper)continue;
        const [color,motif]=r.paper;
        paint.wallpaper(wall,r.x+2,r.y+3,r.w-4,25,color,motif);
      }
      const pixels=g.getImageData(0,0,base.width,base.height), data=pixels.data;
      const plaster=new Set([0xece2d9,0xe2e8e4,0xe3e6d5,0xeee4d1,0xeae4d8,0xe8dfd2]);
      for(let i=0;i<data.length;i+=4)
        if(plaster.has(data[i]<<16|data[i+1]<<8|data[i+2]))data[i+3]=0;
      // Fill only pixels belonging to plaster inside a papered area.
      const mask=paint.canvas(base.width,base.height);
      mask.getContext('2d').putImageData(pixels,0,0);
      wall.globalCompositeOperation='destination-out';wall.drawImage(mask,0,0);
      wall.globalCompositeOperation='destination-in';wall.drawImage(canvas,0,0);
      g.drawImage(layer,0,0);
    }
    for(const [kind,x,bottom,color] of extras)put(kind,x,bottom,color);
    for(const item of model.ordered(plan))paint.furniture(g,plan,item,1,item.image,model);
    return canvas;
  }
  function additions(h){
    const out=[];
    for(const {x,w,y,floor,role} of h.rooms){
      if(role==='bed'&&w>=112)out.push(['trip_plum',x+54,floor]);
      if(role==='living'&&w>=122)out.push(['trip_wave',x+w-47,y+19]);
      if(role==='tea'&&w>=96)out.push(['trip_red_lantern',x+w-17,y+22]);
      if(role==='music'&&w>=110)out.push(['trip_uke',x+34,y+22]);
      if(role==='dining'&&w>=82)out.push(['trip_tea',x+w-27,y+19]);
      if(role==='kitchen'&&w>=98)out.push(['trip_tea',x+52,y+18]);
    }
    return out;
  }
  function friend(id,night){
    const h=D.friendHouses[id],imgs=IMG.friendHouses[id],base=night?imgs.night:imgs.day;
    if(!cache.has(base)){
      const fixtures=h.furniture.filter(a=>!a.front&&imgs.objects[a.id])
        .map(a=>({id:a.kind,x:a.x,y:a.y,img:imgs.objects[a.id]}));
      cache.set(base,makePlan(base,friendRooms(h),fixtures,additions(h)));
    }
    return cache.get(base);
  }
  function season(id,base){
    if(cache.has(base))return cache.get(base);
    const key=id==='hotel'?'autumn':id;
    if(!seasonal.has(key))seasonal.set(key,sceneTargetsFor(SEASON_FURNITURE[key]));
    const masks=seasonal.get(key);
    if(!masks.every(t=>t.img.complete&&t.img.naturalWidth))return base;
    const [dx,dy]=id==='summer'?[40,28]:id==='spring'?[27,0]:[0,0];
    const fixtures=masks.filter(t=>id!=='hotel'||!['jianBed','desk'].includes(t.id))
      .map(t=>({...t,x:t.x-dx,y:t.y-dy}));
    const extras={
      spring:[['trip_scroll',12,39]],
      summer:[],
      autumn:[['trip_board_map',158,84],['trip_files',104,108],['trip_plum',125,108]],
      hotel:[['trip_cases',90,49],['trip_keys',184,84],['trip_bell',155,94],['trip_palm',130,108]]
    };
    // The bay lodge already has its shadows painted into the original pixels.
    const result=makePlan(base,[],fixtures,extras[id],id!=='summer');
    cache.set(base,result);
    return result;
  }
  return {friend,season};
}
