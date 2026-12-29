function homeWorkshopPainter(assets,m) {
  const textures=new Map(), images={}, forms=new WeakMap();
  const swatches={sage:'#83957a',clay:'#b0674f',oak:'#b48a62',blue:'#a3bdd8',rose:'#c59c9b',linen:'#bab7c9',teal:'#4f9f97',slate:'#656e82',walnut:'#6b4a37',white:'#dfdfda',gray:'#868888',graphite:'#4a4d50'};
  const papers={warm:['奶油灰泥','#eee4d1','#dfd3bd'],rose:['蔷薇粉','#ece2d9','#dccfc5'],
    leaf:['鼠尾草','#e3e6d5','#d3d6c3'],cool:['雾蓝','#e2e8e4','#cfd7d4'],tile:['瓷白','#e9e6de','#cbc8c0'],
    sprig:['嫩叶绿','#e5eadc','#c1cbb8'],stripe:['燕麦色','#f1e7d9','#dfccba'],
    pine:['深松绿','#364c44','#455d50'],ink:['墨蓝','#323e54','#414d65'],
    wine:['酒红','#643d49','#80535c'],charcoal:['炭灰','#414146','#505158'],
    dusk:['暮紫','#52445e','#655271'],umber:['可可棕','#614d40','#725e50'],
    tide:['深海青','#30535a','#42676a'],ochre:['秋日赭黄','#ad8156','#926d49'],
    poppy:['罂粟红','#cf4849','#a7353f'],sun:['向日葵黄','#efbf38','#cba02e'],orange:['柑橘橙','#e98034','#c45f2d'],
    cobalt:['钴蓝','#3a64c2','#304da0'],lagoon:['湖水蓝','#2ca8ac','#238486'],emerald:['翡翠绿','#259763','#20764e'],
    violet:['鸢尾紫','#9163bc','#744b9e'],berry:['覆盆子粉','#cd5386','#a33f70'],snow:['雪白','#faf7ed','#dddacc'],
    white:['浅白','#efefea','#d3d3ce'],gray:['中灰','#898b8a','#737574'],graphite:['深灰','#484b4d','#373a3c']};
  Object.assign(papers,{
    mistPink:['贝壳粉','#f6e2e5','#dfc2cb'], mistPeach:['杏仁奶','#f8e7d4','#e7c8aa'],
    butter:['淡鹅黄','#f5edc7','#ddcf9f'], mint:['薄荷奶绿','#dbeee1','#b8d5c2'],
    frost:['冰川蓝','#deedf6','#bdd5e6'], orchid:['淡丁香','#ebe1f2','#d1bfdc'],
    lilac:['蓝铃紫','#c0b1df','#a08cc4'], sky:['晴空蓝','#83b4dd','#6096c2'],
    turquoise:['松石青','#62bdb1','#449c96'], lime:['青柠绿','#bad575','#92af54'],
    honey:['蜂蜜金','#dbab61','#b78940'], salmon:['珊瑚橘','#ed9980','#cc7864'],
    blush:['干燥玫瑰','#bb7e90','#9e6376'], iris:['深鸢尾','#655890','#8071a8'],
    denim:['牛仔蓝','#486d89','#6389a2'], fern:['蕨叶绿','#68844e','#4c663a'],
    olive:['橄榄绿','#86834e','#6e6a3a'], rust:['铁锈红','#a45745','#854035'],
    purple:['葡萄紫','#4b354d','#655068'], midnight:['午夜蓝','#292f48','#404762'],
    sageGray:['苔灰','#9ea99c','#818e80'], plaster:['砂岩米','#c8b6a5','#aa9785']});
  const patterns={plain:'素面',stripe:'细条',sprig:'碎叶',tile:'瓷砖',brick:'砖墙',plank:'木板',
    stars:'星星阵列',cloud:'云朵阵列',diamond:'棱形阵列',dots:'波点',check:'方格'};
  const motifs={
    sprig:[[0,0,1,3],[-1,-1,1,1],[1,0,1,1]], stars:[[-2,0,5,1],[0,-2,1,5]],
    cloud:[[-2,-1,4,1],[-3,0,7,2],[0,-2,2,1]],
    diamond:Array.from({length:7},(_,row)=>[Math.abs(row-3)-3,row-3,7-2*Math.abs(row-3),1]),
    dots:[[0,0,2,2]], check:[[-1,-1,3,3]]
  };
  for(const [key,[name,rows]] of Object.entries(assets.seasonPatterns||{})){
    patterns[key]=name;
    motifs[key]=rows.flatMap((row,y)=>Array.from(row,(c,x)=>c==='#'?[x-3,y-3,1,1]:null).filter(Boolean));
  }
  function wallpaper(ctx,x,y,w,h,color,style,legacyTile=false,walls=[]){
    const [,base,shade]=papers[color]||papers.warm;
    const rect=(x,y,w,h,c=shade)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
    const seams=(width,offset,top,height)=>{
      const count=Math.max(1,Math.round(w/width));
      for(let n=0;n<count;n++){
        const j=x+Math.round((n+offset)*w/count);
        if(j>x && j<x+w-1)rect(j,top,1,height);
      }
    };
    rect(x,y,w,h,base);
    if(style==='tile'){
      const top=y+Math.round(h*.54);
      rect(x,top,w,y+h-top,legacyTile?'#dedbd2':base);
      for(let row=0;top+row*7<y+h;row++){
        const start=top+row*7;
        rect(x,start,w,1);
        seams(10,(row%2)/2,start+1,Math.min(6,y+h-start-1));
      }
    }else if(style==='stripe'||style==='ink'){
      seams(6,.5,y,h);
    }else if(style==='brick'||style==='plank'){
      const step=style==='brick'?7:10,span=style==='brick'?16:32;
      for(let start=y,row=0;start<y+h;start+=step,row++){
        rect(x,start,w,1);
        seams(span,(row%2)/2,start+1,Math.min(step-1,y+h-start-1));
      }
    }else{
      const motif=motifs[style==='wine'?'sprig':style];
      if(!motif)return;
      const step=style==='check'?6:12,count=Math.max(1,Math.floor(w/step));
      const left=Math.min(...motif.map(p=>p[0])),right=Math.max(...motif.map(([x,,w])=>x+w));
      const top=Math.min(...motif.map(p=>p[1])),bottom=Math.max(...motif.map(([,y,,h])=>y+h));
      // Each bay contains complete motifs with breathing room on both edges.
      // Legacy partitions can fall inside a bay, so keep their edges clear too.
      for(let row=0,b=y+step/2;b<y+h;b+=step,row++)for(let n=0;n<count;n++){
        const a=x+Math.floor((n+.5)*w/count)+(row%2?-1:1)*(style==='check'?1:2);
        if(a+left<=x || a+right>=x+w || b+top<=y || b+bottom>=y+h)continue;
        if(walls.some(w=>a+left<w.x+5 && w.x-1<a+right))continue;
        for(const [dx,dy,mw,mh] of motif)rect(a+dx,b+dy,mw,mh);
      }
    }
  }
  function paperSample(ctx,color,pattern){
    wallpaper(ctx,0,0,ctx.canvas.width,ctx.canvas.height,color,pattern);
  }
  function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  async function load(){
    await Promise.all([...Object.entries(assets.catalog).map(([id,a])=>[id,a.src]),...Object.entries(assets.catalog).flatMap(([id,a])=>Object.entries(a.panes||{}).map(([k,v])=>[id+'-'+k,v])),['stairs',assets.stairs],['rail',assets.rail]].map(async ([id,src])=>{images[id]=await loadImg(src);}));
  }
  function sprite(item,source=null) {
    const a=m.spec(item),original=source||images[item.kind];
    if(!original)return null;
    if(!item.color && !item.flip && !item.pattern && !(source && a.quilt))return original;
    const key=JSON.stringify([item.kind,item.color,item.flip,item.pattern,source?source.src||'overlay':'']);
    if(textures.has(key))return textures.get(key);
    const c=canvas(original.width,original.height),ctx=c.getContext('2d',{willReadFrequently:true});
    if(item.flip){ctx.translate(c.width,0);ctx.scale(-1,1);}
    ctx.drawImage(original,0,0);
    const ramp=assets.ramps[item.color],pattern=a.role==='bed'&&item.pattern;
    if(ramp||pattern||source&&a.quilt){
      const frame=ctx.getImageData(0,0,c.width,c.height),data=frame.data;
      const base=source && a.quilt ? assets.ramps.cover : a.ramp;
      const material=new Map(base.map((c,i)=>[parseInt(c.slice(1),16),i]));
      const cabinet=a.cabinetFinishes?.[item.color];
      const doorTones=cabinet && new Map(assets.ramps.sage.map((c,i)=>[parseInt(c.slice(1),16),i]));
      for(let i=0;i<data.length;i+=4){
        if(!data[i+3])continue;
        const rgb=(data[i]<<16)|(data[i+1]<<8)|data[i+2];
        let tone=material.get(rgb);
        const x=(i/4)%c.width,y=Math.floor(i/4/c.width);
        const u=item.flip?c.width-1-x:x, q=a.quilt;
        let colors=ramp||(source && a.quilt?a.ramp:base),levels=base.length;
        if(cabinet){
          if(doorTones.has(rgb)){
            tone=doorTones.get(rgb);colors=cabinet;levels=cabinet.length;
          }else if(u<25||y<10||(u>=28&&u<48&&y>=14&&y<19))continue;
        }
        if(tone===undefined)continue;
        const cloth=source || (q && u>=q[0] && u<q[0]+q[2] && y>=q[1] && y<q[1]+q[3]);
        if(pattern && cloth && tone>=2 && (pattern===1?(u+y)%7===0:u%7===3&&y%5<2))tone--;
        const hex=colors[Math.round(tone*(colors.length-1)/(levels-1))];
        const n=parseInt(hex.slice(1),16);data[i]=n>>16;data[i+1]=(n>>8)&255;data[i+2]=n&255;
      }
      ctx.putImageData(frame,0,0);
    }
    textures.set(key,c);return c;
  }
  // The furniture swatches have different numbers of shades. Derive a
  // common ramp from the actual chip, so pale finishes retain their edges
  // and the darkest finishes still catch the light on the step nosings.
  const finishes=new Map();
  for(const [color,chip] of Object.entries(swatches)){
    const tint=(other,t)=>[1,3,5].map(i=>Math.round(
      parseInt(chip.slice(i,i+2),16)*(1-t)+parseInt(other.slice(i,i+2),16)*t
    ).toString(16).padStart(2,'0')).join('');
    const shade=t=>'#'+tint('#211923',t),sun=t=>'#'+tint('#fffaf0',t);
    finishes.set(color,[shade(.72),shade(.54),shade(.34),shade(.16),chip,sun(.22),sun(.48),sun(.69)]);
  }
  function stairSprite(part,color){
    const original=images[part],ramp=finishes.get(color);
    if(!ramp)return original;
    const key='stairs/'+part+'/'+color;
    if(textures.has(key))return textures.get(key);
    const c=canvas(original.width,original.height),ctx=c.getContext('2d');
    ctx.drawImage(original,0,0);
    const frame=ctx.getImageData(0,0,c.width,c.height),data=frame.data;
    const material=new Map();
    // Match the native oak/walnut pixels from the original house asset,
    // leaving the plaster between the treads and the shaft untouched.
    for(const [wood,levels] of [['oak',[1,2,4,5,6]],['walnut',[0,1,3,5,6]]]){
      assets.ramps[wood].forEach((hex,i)=>material.set(parseInt(hex.slice(1),16),levels[i]));
    }
    for(let i=0;i<data.length;i+=4){
      if(!data[i+3])continue;
      const tone=material.get(data[i]<<16|data[i+1]<<8|data[i+2]);
      if(tone==null&&part!=='rail')continue;
      const rgb=parseInt(ramp[tone??(data[i+1]>155?7:4)].slice(1),16);
      data[i]=rgb>>16;data[i+1]=rgb>>8&255;data[i+2]=rgb&255;
    }
    ctx.putImageData(frame,0,0);textures.set(key,c);return c;
  }
  function flooring(rect,room,y){
    const palette=finishes.get(room.color);
    if(!palette)return;
    const {x,end}=room,w=end-x;
    rect(x,y,w,1,palette[2]);rect(x,y+1,w,5,palette[4]);
    rect(x,y+2,w,1,palette[6]);rect(x,y+5,w,1,palette[3]);
    // Anchor grain to the house, not to a wall that can move.
    for(let a=m.left+12;a<end+8;a+=26){
      if(a>=x&&a<end)rect(a,y+3,1,3,palette[2]);
      if(a+1>=x&&a+1<end)rect(a+1,y+3,1,2,palette[5]);
      const start=Math.max(x,a-8),stop=Math.min(end,a-4);
      if(start<stop)rect(start,y+4,stop-start,1,palette[3]);
    }
  }
  function finishIcon(stairs){
    const c=canvas(11,11),ctx=c.getContext('2d');
    const ink={o:assets.ramps.walnut[1],h:assets.ramps.cover[4],w:assets.ramps.oak[2],s:swatches.sage,p:swatches.rose,b:swatches.blue};
    const rows=stairs?
      ['.....ooo...','.....oho...','...ooowo...','...ohhwo...','.ooowwwo...','.ohhhwwooo.','.owwwwohbbo','.owwwwopbbo','.ooooooppo.','......ooo..']:
      ['...........','..ooooooo..','..ohwosso..','.ohwooohso.','.ooohhwowo.','ohsoowwoooo','ossoooohbbo','ooooooopbbo','owwwwwoopp.','ooooooooo..'];
    rows.forEach((row,y)=>[...row].forEach((k,x)=>{if(ink[k]){ctx.fillStyle=ink[k];ctx.fillRect(x,y,1,1);}}));
    return c.toDataURL();
  }
  function shell(ctx,plan,openWalls=[]){
    const h=m.height(plan);
    const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
    rect(4,0,334,h-1,'#30292c');rect(6,2,330,h-5,'#65595a');
    for(let f=0;f<plan.floors;f++){
      const y=m.feet(plan,f)-48, walls=plan.walls.filter(w=>w.floor===f);
      for(let b=0;b<8;b++){
        const x=m.edge(b),w=m.edge(b+1)-x, saved=plan.paper[f][b],[color,pattern]=saved.split('|'),[,,shade]=papers[color]||papers.warm;
        const style=pattern??({wine:'sprig',ink:'stripe',sprig:'sprig',stripe:'stripe',tile:'tile'}[color]||'plain');
        wallpaper(ctx,x,y+2,w,41,color,style,!pattern,walls);rect(x,y,w,2,shade);
        rect(x,y+43,w,2,shade);rect(x,y+45,w,1,'#ae9580');rect(x,y+46,w,5,style==='tile'?'#c5c2b8':'#b99069');
        rect(x,y+47,w,1,style==='tile'?'#e6e2d9':'#dcbb92');rect(x+Math.min(w-1,13+b%3*6),y+48,1,3,style==='tile'?'#aba9a2':'#987251');
      }
      if(plan.floorColors)for(const room of m.floorRooms(plan,f))flooring(rect,room,y+45);
      rect(8,y+51,326,2,'#4a3c39');rect(8,y+53,326,1,'#766661');
      for(const w of walls){
        const open=openWalls.includes(w);
        rect(w.x,y-2,4,open?11:55,'#544848');rect(w.x+1,y-2,1,open?11:55,'#7b6b65');
        if(open){rect(w.x,y+8,4,2,'#493934');rect(w.x+3,y+10,2,34,'#aa8e73');}
      }
    }
    for(const s of plan.stairs)flight(ctx,m.stairX(s),m.feet(plan,s.floor),s.color);
  }
  let pane;
  const weatherKinds=['rain','storm','snow','heavySnow'];
  function windowWeather(kind,heavy){
    const target=kind==='snow'&&heavy?'heavySnow':kind;
    return weatherKinds.map(k=>Number(k===target));
  }
  function outside(plan,phase,weatherMix,tick,snow,dusk){
    const c=canvas(W,m.height(plan)),ctx=c.getContext('2d');
    const horizon=m.feet(plan,0)-31;
    const cover=weatherMix.reduce((sum,v)=>sum+v,0);
    const evening=dusk.strength*(1-cover);
    const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
    const mix=(a,b,t)=>'#'+[1,3,5].map(i=>{
      const start=parseInt(a.slice(i,i+2),16),end=parseInt(b.slice(i,i+2),16);
      return Math.round(start+(end-start)*t).toString(16).padStart(2,'0');
    }).join('');
    const tone=(a,b,c)=>mix(mix(a,b,evening),c,phase);
    paintWindowSky(ctx,horizon,phase,evening,dusk.mode);
    function disc(x,y,r,color){
      for(let row=-r;row<=r;row++){
        const width=Math.floor(Math.sqrt(r*r-row*row));
        rect(x-width,y+row,width*2+1,1,color);
      }
    }
    ctx.globalAlpha=phase*phase*(1-cover);
    for(let i=0;i<76;i++){
      const x=Math.floor(hash(i+54)*W),y=Math.floor(hash(i+156)*Math.max(1,horizon-10));
      rect(x,y,1,1,i%3?'#a0b4c5':'#e8e6d2');
      if(i%15===0){rect(x-1,y,3,1,'#e8e6d2');rect(x,y-1,1,3,'#e8e6d2');}
    }
    const moonY=horizon-(plan.floors>1?57:14);
    disc(105,moonY,5,'#d5d5bf');
    ctx.globalAlpha=evening*(1-phase);
    disc(65,Math.round(horizon-14+(dusk.h-17)*5),5,'#ffe6b5');
    ctx.globalAlpha=1;
    for(let floor=0;floor<plan.floors;floor++){
      paintWindowClouds(ctx,0,W,4+floor*m.pitch,34,phase,evening,tick/8);
    }
    const snowLevel=Math.max(0,Math.min(1,snow||0));
    const groundTone=(day,dusk,night,winter)=>mix(tone(day,dusk,night),mix(winter,'#70869b',phase*.65),snowLevel);
    const grass=[
      groundTone('#84ab78','#81936d','#435c56','#beced8'),
      groundTone('#acca8c','#b3b77d','#6b8471','#e2ecf0'),
      groundTone('#638d66','#687b5f','#334b49','#9eb4c3')
    ];
    const ridge=groundTone('#9dbdbc','#a6a195','#536f7e','#abbeca');
    const grove=groundTone('#769e83','#769e83','#4a7065','#7e9da4');
    const fleck=groundTone('#eee1a7','#ddc998','#8b9a79','#f0f4f5');
    for(let x=0;x<W;x++){
      const far=horizon-6+Math.round(Math.sin(x/17)*2+Math.sin(x/43)*3);
      const near=horizon+Math.round(Math.sin(x/35)*2+Math.sin(x/16));
      rect(x,Math.min(far,near),1,Math.max(1,near-far+1),ridge);
      rect(x,near,1,c.height-near,grass[0]);
      const slope=near+6+Math.round(Math.sin(x/21)*2);
      rect(x,slope,1,1,grass[1]);
    }
    for(let i=0;i<17;i++){
      const x=i*22+4+Math.floor(hash(i+203)*10);
      const ground=horizon+5+Math.floor(hash(i+361)*5),height=4+Math.floor(hash(i+361)*5);
      const y=ground-height;
      rect(x,ground-3,1,4,grass[2]);
      rect(x-2,y+2,5,height-3,grove);
      rect(x-1,y+1,3,1,mix(grove,grass[1],snowLevel));
      rect(x,y,1,1,mix(grove,grass[1],snowLevel));
      rect(x+1,y+3,1,2,grass[1]);
    }
    for(let i=0;i<85;i++){
      const x=Math.floor(hash(i+36)*W),y=horizon+9+Math.floor(hash(i+16)*(c.height-horizon-9));
      rect(x,y,1+i%3,1,grass[i%2+1]);
      if(i%6===0)rect(x,y-1,1,1,fleck);
    }
    for(const [index,weight] of weatherMix.entries()){
      if(weight<.004)continue;
      const rain=index<2,heavy=index%2===1;
      ctx.globalAlpha=weight;
      const haze=rain?(heavy?'rgba(47,63,91,.57)':'rgba(58,75,101,.38)'):
        (heavy?'rgba(215,226,236,.52)':'rgba(170,188,206,.28)');
      rect(0,0,W,c.height,haze);
      const n=heavy?(rain?440:330):(rain?155:105);
      for(let i=0;i<n;i++){
        const velocity=rain?(heavy?15:6):(heavy?4:2),span=c.height+8;
        const y=Math.floor((hash(i+254)*span+tick*velocity)%span)-5;
        const x=Math.floor((hash(i+87)*W+(rain?-y/3:Math.sin(tick/5+i)*2)+W)%W);
        if(rain){
          const length=heavy?5:3;
          for(let k=0;k<length;k++)rect(x-Math.floor(k/3),y+k,1,1,heavy?'#a8bed0':'#b8ccd8');
        }else rect(x,y,heavy&&i%4===0?2:1,1,'#eaf3f5');
      }
    }
    ctx.globalAlpha=1;
    return c;
  }
  function windowView(ctx,plan,item,landscape,sway){
    const a=m.spec(item),y=m.top(plan,item),state=item.state||'closed';
    const frames=IMG.win[a.role];
    const custom=a.panes;
    if(shadeDrawn(state)){
      const frame=custom?images[item.kind+'-drawn']:frames?.drawn;
      if(frame)ctx.drawImage(sprite(item,frame),item.x,y);
      return;
    }
    const native=WMASK[a.role],opened=state==='open';
    if(opened && !custom && frames)ctx.drawImage(sprite(item,frames['day'+sway]),item.x,y);
    const mask=custom?images[item.kind+'-glass']:(opened?native?.open:native?.closed)?.glass;
    if(!mask)return;
    pane ||= canvas(1,1);
    pane.width=a.w;pane.height=a.h;
    const local=pane.getContext('2d');
    local.drawImage(landscape,-item.x,-y);
    if(custom){
      // Open the casements toward the viewer. Paint inside the pane mask,
      // leaving frames, curtains and decorative woodwork intact.
      if(opened){
        for(const right of [false,true]){
          local.save();
          if(right){local.translate(a.w,0);local.scale(-1,1);}
          const inset=Math.floor(a.w*.24);
          local.fillStyle='#72615c';local.fillRect(inset,1,1,a.h-2);
          local.fillStyle='#fff0cd';local.fillRect(inset+1,1,1,a.h-2);
          local.fillStyle='#fff7e355';local.fillRect(0,0,inset,a.h);
          local.restore();
        }
      }else{
        local.fillStyle='#dfedff33';local.fillRect(0,0,a.w,a.h);
        local.fillStyle='#fff9';for(let j=0;j<4;j++)local.fillRect(Math.floor(a.w*.35)-j,Math.floor(a.h*.31)+j,1,1);
      }
    }
    local.globalCompositeOperation='destination-in';
    if(item.flip){local.translate(a.w,0);local.scale(-1,1);}
    local.drawImage(mask,0,0);
    ctx.drawImage(pane,item.x,y);
  }
  function flight(ctx,center,feet,color){
    const x=center-m.stairHalf,w=m.stairHalf*2;
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(stairSprite('stairs',color),x,feet-53,w,images.stairs.height);
    ctx.drawImage(stairSprite('rail',color),x,feet-72,w,images.rail.height);
    ctx.restore();
  }
  function furniture(ctx,plan,item,alpha=1,native=null,model=m){
    const pic=native||sprite(item);if(!pic)return;
    const y=model.top(plan,item),a=model.spec(item);
    ctx.save();ctx.globalAlpha=alpha;
    if(a.layer!=='rug'&&a.castShadow!==false){
      if(!forms.has(pic)){
        const c=canvas(pic.width,pic.height),cx=c.getContext('2d');
        cx.drawImage(pic,0,0);cx.globalCompositeOperation='source-in';cx.fillStyle='#56473c';cx.fillRect(0,0,c.width,c.height);forms.set(pic,c);
      }
      ctx.globalAlpha=alpha*(native ? .09 : .16);ctx.drawImage(forms.get(pic),item.x+2,y+1);ctx.globalAlpha=alpha;
    }
    ctx.drawImage(pic,item.x,y);ctx.restore();
  }
  function twinkle(ctx,plan,item,time){
    const a=m.spec(item),lights=a.glints;
    if(!lights||reduceMotionUI)return;
    const index=Math.floor(time*3+item.x)% (lights.length+2);
    if(index>=lights.length)return;
    const [u,v]=lights[index],x=item.x+(item.flip?a.w-1-u:u),y=m.top(plan,item)+v;
    ctx.fillStyle='#fff6af';ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3);
    ctx.fillStyle='#fffef5';ctx.fillRect(x,y,1,1);
  }
  function hit(plan,x,y){
    const list=m.ordered(plan).map(i=>({item:i,img:sprite(i),x:i.x,y:m.top(plan,i)}));
    return sceneTargetAt(list,x,y)?.item;
  }
  return {canvas,load,sprite,shell,flight,finishIcon,furniture,twinkle,hit,wallpaper,papers,patterns,paperSample,swatches,images,windowWeather,outside,windowView};
}
