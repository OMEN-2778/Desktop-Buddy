function homeWorkshopPainter(assets,m) {
  const textures=new Map(), images={}, forms=new Map();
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
  function wallpaper(ctx,x,y,w,h,color,style,legacyTile=false){
    const [,base,shade]=papers[color]||papers.warm;
    const rect=(x,y,w,h,c=shade)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
    // All bays share the same horizontal pattern origin. Clip at a bay's
    // edges so even motifs split between two different colors stay aligned.
    const first=(step,offset=0)=>offset+Math.floor((x-offset)/step)*step;
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    rect(x,y,w,h,base);
    if(style==='tile'){
      const top=y+Math.round(h*.54);
      rect(x,top,w,y+h-top,legacyTile?'#dedbd2':base);
      for(let row=0;top+row*7<y+h;row++){
        rect(x,top+row*7,w,1);
        for(let j=first(10,(row%2)*5);j<x+w;j+=10)rect(j,top+1+row*7,1,6);
      }
    }else if(style==='stripe'||style==='ink'){
      for(let j=first(6,3);j<x+w;j+=6)rect(j,y,1,h);
    }else if(style==='brick'||style==='plank'){
      const step=style==='brick'?7:10,span=style==='brick'?16:32;
      for(let row=0;row<h/step;row++){
        rect(x,y+row*step,w,1);
        for(let j=first(span,(row%2)*span/2);j<x+w;j+=span)rect(j,y+1+row*step,1,step-1);
      }
    }else if(style!=='plain'){
      const step=style==='check'?6:12;
      for(let row=-1;row<h/step;row++)for(let a=first(step,row%2===0?step/2:0);a<x+w+4;a+=step){
        const b=y+row*step+step/2;
        if(style==='sprig'||style==='wine'){rect(a,b,1,3);rect(a-1,b-1,1,1);rect(a+1,b,1,1);}
        if(style==='stars'){rect(a-2,b,5,1);rect(a,b-2,1,5);}
        if(style==='cloud'){rect(a-2,b-1,4,1);rect(a-3,b,7,2);rect(a,b-2,2,1);}
        if(style==='diamond')for(let k=-3;k<=3;k++)rect(a-3+Math.abs(k),b+k,7-2*Math.abs(k),1);
        if(style==='dots'){rect(a,b,2,2);}
        if(style==='check'){rect(a,b,3,3);}
      }
    }
    ctx.restore();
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
  function shell(ctx,plan,openWalls=[]){
    const h=m.height(plan);
    const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
    rect(4,0,334,h-1,'#30292c');rect(6,2,330,h-5,'#65595a');
    for(let f=0;f<plan.floors;f++){
      const y=m.feet(plan,f)-48;
      for(let b=0;b<8;b++){
        const x=m.edge(b),w=m.edge(b+1)-x, saved=plan.paper[f][b],[color,pattern]=saved.split('|'),[,,shade]=papers[color]||papers.warm;
        const style=pattern??({wine:'sprig',ink:'stripe',sprig:'sprig',stripe:'stripe',tile:'tile'}[color]||'plain');
        wallpaper(ctx,x,y+2,w,41,color,style,!pattern);rect(x,y,w,2,shade);
        rect(x,y+43,w,2,shade);rect(x,y+45,w,1,'#ae9580');rect(x,y+46,w,5,style==='tile'?'#c5c2b8':'#b99069');
        rect(x,y+47,w,1,style==='tile'?'#e6e2d9':'#dcbb92');rect(x+Math.min(w-1,13+b%3*6),y+48,1,3,style==='tile'?'#aba9a2':'#987251');
      }
      rect(8,y+51,326,2,'#4a3c39');rect(8,y+53,326,1,'#766661');
      for(const w of plan.walls.filter(w=>w.floor===f)){
        const open=openWalls.some(p=>Math.abs(p.y-m.feet(plan,f))<10 && Math.abs(p.x-w.x)<12);
        rect(w.x,y-2,4,open?11:55,'#544848');rect(w.x+1,y-2,1,open?11:55,'#7b6b65');
        if(open){rect(w.x,y+8,4,2,'#493934');rect(w.x+3,y+10,2,34,'#aa8e73');}
      }
    }
    for(const s of plan.stairs)flight(ctx,m.stairX(s),m.feet(plan,s.floor));
  }
  let pane;
  function outside(plan,phase,kind,heavy,tick,snow,dusk){
    const c=canvas(W,m.height(plan)),ctx=c.getContext('2d');
    const night=phase>0.68, overcast=kind!=='clear';
    const horizon=m.feet(plan,0)-31;
    const sky=night?['#24385c','#3e5a7c','#607d94']:dusk.strength>.25?
      (dusk.mode==='rose'?['#817ba5','#d79dba','#ffd0bd']:['#827ea4','#d6a2a2','#ffcca2']):
      ['#87b6d3','#a8cee0','#cfdfdf'];
    const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
    for(let y=0;y<horizon+4;y+=4){
      const depth=Math.max(0,1-(horizon-y)/70);
      rect(0,y,W,4,sky[Math.min(2,Math.floor(depth*3))]);
    }
    if(night && !overcast){
      for(let i=0;i<80;i++)rect(Math.floor(hash(i+54)*W),Math.floor(hash(i+156)*horizon),1,1,i%3?'#a0b4c5':'#d8d8d4');
    }else{
      for(let i=0;i<23;i++){
        const x=Math.floor(hash(i+15)*W),y=Math.floor(hash(i+119)*Math.max(1,horizon-7));
        const w=8+Math.floor(hash(i+6)*13),color=overcast?(night?'#40536e':'#bed0d8'):(dusk.strength>.25?'#f1c3bf':'#e2edf0');
        rect(x+3,y,w-5,1,color);rect(x,y+1,w,2,color);rect(x+2,y+3,w-4,1,color);
      }
    }
    const grass=snow>.45?['#b8cad3','#e1ebee','#a2b9c2']:night?
      ['#405a52','#5c7462','#304a46']:['#80a879','#a9c58c','#638e6a'];
    for(let x=0;x<W;x++){
      const y=horizon+Math.round(Math.sin(x/36)*2+Math.sin(x/13));
      rect(x,y,1,c.height-y,grass[0]);rect(x,y,1,1,grass[1]);
    }
    for(let i=0;i<95;i++){
      const x=Math.floor(hash(i+36)*W),y=horizon+4+Math.floor(hash(i+16)*(c.height-horizon-4));
      rect(x,y,i%3+1,1,grass[i%2+1]);
    }
    if(overcast){
      const rain=isRain(kind);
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
    return c;
  }
  function windowView(ctx,plan,item,landscape,sway){
    const a=m.spec(item),y=m.top(plan,item),state=item.state||'closed';
    const frames=IMG.win[a.role];
    const custom=a.panes;
    if(state==='drawn'){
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
    local.globalCompositeOperation='destination-in';
    if(item.flip){local.translate(a.w,0);local.scale(-1,1);}
    local.drawImage(mask,0,0);
    ctx.drawImage(pane,item.x,y);
  }
  function flight(ctx,center,feet){
    const x=center-m.stairHalf,w=m.stairHalf*2;
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(images.stairs,x,feet-53,w,images.stairs.height);
    ctx.drawImage(images.rail,x,feet-72,w,images.rail.height);
    ctx.restore();
  }
  function furniture(ctx,plan,item,alpha=1){
    const pic=sprite(item);if(!pic)return;
    const y=m.top(plan,item),a=m.spec(item);
    ctx.save();ctx.globalAlpha=alpha;
    if(a.layer!=='rug'){
      if(!forms.has(pic)){
        const c=canvas(pic.width,pic.height),cx=c.getContext('2d');
        cx.drawImage(pic,0,0);cx.globalCompositeOperation='source-in';cx.fillStyle='#56473c';cx.fillRect(0,0,c.width,c.height);forms.set(pic,c);
      }
      ctx.globalAlpha=alpha*.16;ctx.drawImage(forms.get(pic),item.x+2,y+1);ctx.globalAlpha=alpha;
    }
    ctx.drawImage(pic,item.x,y);ctx.restore();
  }
  function hit(plan,x,y){
    const list=m.ordered(plan).map(i=>({item:i,img:sprite(i),x:i.x,y:m.top(plan,i)}));
    return sceneTargetAt(list,x,y)?.item;
  }
  return {canvas,load,sprite,shell,flight,furniture,hit,papers,patterns,paperSample,swatches,images,outside,windowView};
}
