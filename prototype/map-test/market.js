// Counters share the existing tablet wallet, gift recipient picker and free-home catalogue.
window.townMarket=(()=>{
  const X=springFarm.X,{el,icon,actions}=FarmUI;
  const names={tea:'奶茶摊',boutique:'服装店',craft:'手作摊',market:'超市',ice:'冰淇淋车',
    bakery:'面包店',oldbooks:'旧书摊',arcade:'游戏厅',balloon:'气球摊',pets:'宠物店',
    flower:'花摊',sneakers:'球鞋店',candy:'糖果摊',books:'书店',blindbox:'盲盒摊'};
  const slots=new Map();
  for(const [key,it] of Object.entries(TOWN_GOODS)){
    for(const shop of it.shops){
      if(!slots.has(shop))slots.set(shop,[]);
      slots.get(shop).push(key);
    }
    if(it.kind!=='gift')continue;
    const mall=!!names[it.shops[0]],origin=mall?'商场':it.shops[0]+'市集';
    FARM_UI_ART.icons[key]=it.src;
    X.ITEMS[key]={icon:key,name:it.name,price:it.cost/2,line:origin+' · '+it.line,
      place:mall?'mall':'park',origin};
  }
  const owned=k=>!!X.F.townDesigns?.[k];
  const hasGoods=()=>!!X.F.townDesigns||Object.keys(X.F.seen).some(k=>k.startsWith('town_'));
  const destination=it=>uiLabel(it.kind==='gift'?'丢丢平板 → 仓库':it.kind==='paper'?'装修 → 墙纸 → 花纹':'装修 → 市集');
  function picture(key){
    const it=TOWN_GOODS[key],{paint,catalog}=workshop.interiors;
    let image;
    if(it.kind==='paper'){
      image=paint.canvas(48,24);
      paint.paperSample(image.getContext('2d'),it.base,key);
    }else{
      image=new Image();image.alt='';image.draggable=false;image.src=it.src||catalog[key].src;
    }
    image.className='town-art';image.dataset.kind=it.kind;
    return image;
  }
  function addDesigns(g){
    g.designs=Object.keys(X.F.townDesigns||{}).filter(k=>owned(k)&&TOWN_GOODS[k]).map(k=>{
      const it=TOWN_GOODS[k];
      return {key:k,name:goodsName(k,it.name),picture:()=>picture(k),line:systemText('unlock',{path:destination(it)}),actions:
        sim.place==='home'?[{label:'去装修',primary:true,on:()=>{
          closeSocialSheet();
          afterPanelMotion(socialSheet,false,()=>{if(socialSheet.hidden)homeLayout.open();});
        }}]:[]};
    });
    if(g.designs.length)g.tabs.push(['designs','家装']);
    if(sim.place!=='winter_test')g.empty='去商场或节日摊逛逛吧，买到的礼物会放在这里。';
  }
  function tablet(key){
    const st=X.pcState(),g=st.gifts,it=TOWN_GOODS[key];
    if(it.kind!=='gift')g.tab='designs';
    g.sel=Math.max(0,(g.tab==='designs'?g.designs:g.items).findIndex(item=>(item.key||item.icon)===key));
    FarmUI.computer('gift',st);
    requestAnimationFrame(()=>socialSheet.querySelector('.fu-cell.on')?.scrollIntoView({block:'nearest'}));
  }
  function counter(shop,valid){
    const stock=slots.get(shop);
    if(!stock||!valid()||!socialSheet.hidden)return;
    const place=names[shop]?'mall':'park',account=X.F;
    const sheet=FarmUI.sheet(uiLabel(names[shop])||systemText('limited',{festival:uiLabel(shop)}),'town-shop');
    const balance=el('span','town-balance');
    const updateBalance=()=>balance.replaceChildren(icon('coin'),systemText('balance',{amount:X.coins(X.F.coins)}));
    updateBalance();sheet.querySelector('h3').append(balance);
    const body=socialContent(sheet),grid=el('div','town-stock'),panel=el('section','town-detail');
    panel.setAttribute('aria-live','polite');
    body.append(grid,panel);
    const labels={gift:'礼物',decor:'家装',paper:'墙纸'};
    let current,scroll=0;
    const showStock=()=>{
      panel.hidden=true;grid.hidden=false;body.scrollTop=scroll;
      current?.focus({preventScroll:true});current=null;
    };
    function price(tile,key){
      const it=TOWN_GOODS[key];
      tile.classList.toggle('town-owned',owned(key));
      tile.querySelector('small').textContent=owned(key)?uiLabel('已解锁'):systemText('price',{type:uiLabel(labels[it.kind]),cost:it.cost});
    }
    function details(key,tile,done=false){
      const it=TOWN_GOODS[key],gift=it.kind==='gift';
      const missing=X.coins(it.cost-X.F.coins);
      if(!current)scroll=body.scrollTop;
      current=tile;grid.hidden=true;panel.hidden=false;panel.replaceChildren();body.scrollTop=0;
      const preview=el('div','town-sample'),copy=el('div','town-copy');
      preview.append(picture(key));
      const note=done?uiLabel(gift?'已放入仓库':'已永久解锁'):goodsInfo(key,it);
      const info=gift?systemText('stock',{count:X.F.inv[key]||0}):uiLabel(owned(key)?'已解锁':'永久解锁');
      copy.append(el('h4',null,goodsName(key,it.name)),el('p',null,note),el('small',null,info+' · '+destination(it)));
      const buttons=[{label:done?'继续逛':'返回',on:showStock}];
      if(done||owned(key))buttons.push({label:'去仓库',primary:true,on:()=>tablet(key)});
      else buttons.push({label:systemText('buy',{amount:it.cost}),primary:true,off:missing>0?systemText('short',{amount:missing}):'',
        on:()=>{
          // A detached confirmation (double click, reload or change of scene) cannot debit the wallet.
          if(!panel.isConnected||panel.hidden||sheet.hidden||sheet.inert||current!==tile||!confirm.isConnected)return;
          if(account!==X.F||!valid()){closeSocialSheet();showHint(uiLabel('摊位已经收起来了。'));return;}
          if(owned(key)||X.F.coins<it.cost)return details(key,tile);
          confirm.disabled=true;
          X.record('coin','买下'+it.name,-it.cost,place);
          if(gift)X.addItem(key);
          else (X.F.townDesigns??={})[key]=true;
          updateBalance();
          price(tile,key);
          log((gift?'买了':'解锁了')+it.name+'，花了 '+it.cost+' 丢丢币。');
          gameAudio.sound('real-checkout-cc0',.18);
          details(key,tile,true);
        }});
      const row=actions(buttons),confirm=row.lastElementChild;
      panel.append(preview,copy,row);panel.classList.toggle('town-done',done);
      row.firstElementChild.focus({preventScroll:true});
    }
    for(const key of stock){
      const tile=el('button','town-tile'),it=TOWN_GOODS[key];tile.type='button';tile.dataset.key=key;tile.dataset.kind=it.kind;
      tile.append(picture(key),el('b',null,goodsName(key,it.name)),el('small'));price(tile,key);
      tile.onclick=()=>details(key,tile);grid.append(tile);
    }
    body.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!panel.hidden){e.stopPropagation();e.preventDefault();showStock();}
    });
    showStock();
  }
  return {owned,hasGoods,addDesigns,
    mall:id=>counter(id,()=>sim.place==='mall'&&mallStallAs(mallS.stop?.it.id)===id),
    stall(s){
      const shop=festName(),stock=slots.get(shop);
      if(!stock)return null;
      return {name:'带回家',items:[{title:systemText('stall',{festival:uiLabel(shop)}),icon:TOWN_GOODS[stock[0]].src,
        line:'挑礼物、家装和墙纸',info:'丢丢币购买',item:{k:s.k,goods:shop}}]};
    },
    park:(s,shop)=>counter(shop,()=>festName()===shop&&festStallsHere().some(x=>x.k===s.k&&x.zone===s.zone))
  };
})();
