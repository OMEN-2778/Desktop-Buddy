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
        const x=m.edge(b),w=m.edge(b+1)-x, saved=plan.paper[f][b],[color,pattern]=saved.split('|'),[,base,shade]=papers[color]||papers.warm;
        const style=pattern??({wine:'sprig',ink:'stripe',sprig:'sprig',stripe:'stripe',tile:'tile'}[color]||'plain');
        rect(x,y,w,46,base);rect(x,y,w,2,shade);
        if(style==='tile'){
          rect(x,y+26,w,19,pattern?base:'#dedbd2');
          for(let row=0;row<3;row++){rect(x,y+26+row*7,w,1,shade);for(let j=x+(row%2)*5;j<x+w;j+=10)rect(j,y+27+row*7,1,6,shade);}
        }else if((style==='stripe'||style==='ink')){for(let j=x+3;j<x+w;j+=6)rect(j,y+2,1,42,shade);}
        else if((style==='sprig'||style==='wine')){for(let j=x+4;j<x+w-4;j+=9)for(let k=y+5+(j%2)*4;k<y+40;k+=11){rect(j,k,1,3,shade);rect(j-1,k-1,1,1,shade);rect(j+1,k,1,1,shade);}}
        else if(style==='brick'||style==='plank'){
          const step=style==='brick'?7:10,span=style==='brick'?16:32;
          for(let row=0;row<42/step;row++){
            rect(x,y+2+row*step,w,1,shade);
            for(let j=x+(row%2)*span/2;j<x+w;j+=span)rect(j,y+3+row*step,1,Math.min(step-1,40-row*step),shade);
          }
        }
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
  return {canvas,load,sprite,shell,flight,furniture,hit,papers,swatches,images};
}
