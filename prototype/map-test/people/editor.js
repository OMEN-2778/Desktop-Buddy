// Keep the modal in the top layer until the last frame, including on WebKit.
async function kinDismiss(box){
  if(!box.open || box.inert)return;
  box.inert=true;
  if(!reduceMotionUI && box.animate){
    await box.animate([{opacity:0,transform:'translateY(6px) scale(.974)'}],
      {duration:145,easing:'cubic-bezier(.4,0,.8,.45)'}).finished.catch(()=>{});
  }
  box.close();
  box.remove();
}
// Shared by the album and the drawing desk. Keep the underlying draft inert until exit.
function kinAsk(title,message,action,discard=false){
  if(document.querySelector('.kin-ask[open]'))return Promise.resolve(false);
  return new Promise(resolve=>{
    const box=document.createElement('dialog');
    box.className='kin kin-ask';
    box.setAttribute('aria-labelledby','kinAskTitle');
    box.setAttribute('aria-describedby','kinAskNote');
    box.innerHTML=`<div class="ask-head"><i aria-hidden="true"></i><strong id="kinAskTitle"></strong></div>
      <p id="kinAskNote"></p><div class="ask-actions"><button autofocus>取消</button><button></button></div>`;
    const [back,yes]=box.querySelectorAll('button');
    box.querySelector('strong').textContent=title;
    box.querySelector('p').textContent=message;
    yes.textContent=action;yes.className=discard?'discard':'mint';
    document.body.append(box);
    let busy=false;
    async function end(ok){
      if(busy)return;
      busy=true;
      gameAudio.sound(ok?'ui-message':'ui-close',.42);
      await kinDismiss(box);resolve(ok);
    }
    box.onkeydown=e=>e.stopPropagation();
    box.oncancel=e=>{e.preventDefault();end(false);};
    back.onclick=()=>end(false);yes.onclick=()=>end(true);
    box.showModal();gameAudio.sound('ui-open',.38);
  });
}
window.peopleBook=(()=>{
  // The map test page keeps the desktop viewport for the house and guide.
  function sizeDialogs(){
    const preferred=matchMedia('(pointer:coarse)').matches?Math.max(1,innerWidth/Math.max(screen.width,320)):1;
    const root=document.documentElement, house=document.getElementById('view');
    const rect=house?.getBoundingClientRect();
    const left=rect?.width?Math.max(8,Math.ceil(rect.left)):8;
    const right=rect?.width?Math.min(root.clientWidth-8,Math.floor(rect.right)):root.clientWidth-8;
    const width=Math.max(1,right-left);
    const ratio=Math.min(preferred,width/340);
    root.style.setProperty('--kin-left',left/ratio+'px');
    root.style.setProperty('--kin-right',(innerWidth-right)/ratio+'px');
    root.style.setProperty('--kin-scale',String(ratio));
    root.style.setProperty('--kin-width',Math.floor(width/ratio)+'px');
    root.style.setProperty('--kin-fit',Math.floor(width)+'px');
    root.classList.toggle('kin-stack',width/ratio<810);
    root.classList.toggle('kin-small',width/ratio<510);
  }
  sizeDialogs();
  const house=document.getElementById('view');
  if(house)new ResizeObserver(sizeDialogs).observe(house);
  window.addEventListener('resize',sizeDialogs);
  const roles={friend:'朋友',new:'刚认识',brother:'哥哥',sister:'姐姐',youngerBrother:'弟弟',youngerSister:'妹妹',dad:'爸爸',mom:'妈妈'};
  const parent=id=>id==='dad'||id==='mom';
  const label=c=>c.kin&&roles[c.kin] ? (c.family?roles[c.kin]+' · '+bond(c.affinity):['friend','new'].includes(c.kin)?c.affinity<20?'刚认识':null:roles[c.kin]):null;
  function bond(n){return n<20?'关系紧张':n<45?'疏远':n<70?'平常':'亲密';}
  function loadContact(c,s){
    if(!Object.hasOwn(roles,s.kin)||parent(s.kin)&&s.kin!==c.id||c.family&&c.family!==s.kin)return;
    c.kin=s.kin;
    c.nickname=doll.cleanName(String(s.nickname||''));
    c.customTraits=normalizePersonality(s.customTraits,c.id+'_custom');
  }
  function syncWorld(){
    for(const c of socialState.contacts.filter(c=>c.kin&&!c.family)){
      let p=socialState.world.find(p=>p.id===c.id);
      if(!p){p={id:c.id,child:false};socialState.world.push(p);}
      Object.assign(p,{name:c.name,look:c.look,personality:personalityOf(c)});
    }
  }
  function download(){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));
    a.download='Buddy-改动前-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }
  function open(first=false){
    if(document.querySelector('dialog.kin[open]'))return;
    if(!first&&(sim.place!=='home'||cnyPresent()||socialState.guest||friendVisit||friendOutingState||socialBusy()||phoneCall.phase!=='idle'||wiping||storyLocked()||card)){
      showHint('等这阵忙完再打开命运重来器吧。');return;
    }
    const modal=document.createElement('dialog');
    modal.className='kin album';modal.setAttribute('aria-label','命运重来器');
    modal.innerHTML=`<header><b>命运重来器</b><small>亲友册</small><button data-act="backup">备份存档</button><button data-act="cancel">${first?'沿用原设定':'取消'}</button><button class="mint" data-act="done">完成</button></header>
    <div class="album-scroll"><div class="kin-index"></div><div class="kin-main"><div class="kin-studio"></div><aside class="kin-bio"></aside></div><div class="kin-traits kin-bio"></div>
    <footer><output></output><button data-act="remove">移出草稿</button></footer></div>`;
    document.body.append(modal);
    const $=s=>modal.querySelector(s),index=$('.kin-index'),bio=$('.kin-bio'),notice=$('output');
    const people=sortedContacts().filter(c=>c.family||c.kin||(!c.child&&!c.id.startsWith('bay_')&&c.id!=='autumn_jian')).map(c=>({
      stage:loveBook.status(c),style:c.love?.style||'auto',id:c.id,role:c.family||c.kin||(c.affinity<20?'new':'friend'),name:c.name,nickname:c.nickname||'',
      look:doll.normalize({...c.look,name:c.name}),traits:{...personalityOf(c)},affinity:c.affinity,house:friendHomes[c.id]?.houseId||'',changed:false
    }));
    let current,studio,route=lifeFlags.orchardRoute||'family',saving=false;
    const oldRoute=route;
    const changed=()=>route!==oldRoute||people.some(p=>p.changed);
    function chip(text,action,host,pressed=false){
      const b=document.createElement('button');b.textContent=text;b.onclick=action;b.setAttribute('aria-pressed',pressed);host.append(b);return b;
    }
    function portrait(canvas,p){
      const ctx=canvas.getContext('2d');ctx.clearRect(0,0,20,20);
      ctx.drawImage(doll.toCanvas(doll.pixels(p.look,{}),20,28),0,0);
    }
    function roster(){
      const scroll=index.scrollLeft;index.replaceChildren();
      for(const p of people){
        const b=chip('',()=>select(p),index,p===current);
        const cv=document.createElement('canvas');cv.width=cv.height=20;portrait(cv,p);
        const title=document.createElement('span');title.textContent=p.name;
        const sub=document.createElement('small');sub.textContent=parent(p.role)?bond(p.affinity):roles[p.role];
        b.append(cv,title,sub);
      }
      chip('＋ 新建小人',()=>{
        const name=doll.randomName('f'),id='kin_'+Date.now().toString(36);
        const p={stage:'none',style:'auto',id,role:'friend',name,nickname:'',look:doll.normalize({...doll.PRESETS.f,name}),traits:seededPersonality(id),affinity:40,house:'',changed:true,fresh:true};
        people.push(p);select(p);
      },index);
      index.scrollLeft=scroll;
    }
    const traits=$('.kin-traits');
    function field(title,host=bio){
      const box=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=title;box.append(legend);host.append(box);return box;
    }
    function controls(){
      bio.replaceChildren();traits.replaceChildren();const p=current;
      const groups=field('与'+nameOf()+'的关系');
      const role=document.createElement('select');role.ariaLabel='与主角的关系';
      for(const [id,text] of Object.entries(roles)){
        if(parent(p.role)&&!parent(id))continue;
        if(!p.fresh&&!parent(p.role)&&parent(id))continue;
        role.add(new Option(text,id,false,id===p.role));
      }
      groups.append(role);
      role.onchange=async()=>{
        if(parent(role.value)){
          const target=people.find(q=>q.id===role.value);
          if(p.fresh){
            if(!await kinAsk('设为'+roles[role.value]+'？','改用'+p.name+'的姓名、外貌和性格，保留原来的相处记录。','确认替换')){role.value=p.role;return;}
            Object.assign(target,{name:p.name,look:p.look,traits:p.traits,changed:true});
            people.splice(people.indexOf(p),1);
          }
          select(target);return;
        }
        p.role=role.value;if(!['friend','new'].includes(p.role))p.stage='none';p.changed=true;
        if(['friend','new'].includes(p.role))p.affinity=p.role==='new'?8:40;
        roster();controls();
      };
      const nickname=document.createElement('input');nickname.placeholder='平时怎么称呼';nickname.maxLength=doll.NAME_MAX;nickname.ariaLabel=nickname.placeholder;
      nickname.value=p.nickname;nickname.oninput=()=>{p.nickname=doll.cleanName(nickname.value);p.changed=true;};groups.append(nickname);
      const intimacy=field(parent(p.role)?'和'+roles[p.role]+'相处得怎么样？':'亲近程度');
      for(const n of [10,30,55,90])chip(bond(n),()=>{p.affinity=n;p.changed=true;roster();controls();},intimacy,bond(n)===bond(p.affinity));
      if(parent(p.role)){
        const story=field('沿用作者的茵菲谷故事？');
        for(const [id,text] of [['family','是 · 父母的农庄'],['orchard','否 · 接手果园']])
          chip(text,()=>{route=id;controls();},story,route===id);
        const note=document.createElement('small');
        note.textContent=route==='orchard'?'果农桑禾来信，在农舍门口等你。':'父母住在茵菲谷，妈妈带你看地。';
        story.append(note);
      }else{
        loveBook.edit(p,field);
        const house=field('住处'),list=document.createElement('select');list.ariaLabel='住处';
        list.add(new Option('随机分配',''));for(const [id,h] of Object.entries(D.friendHouses))list.add(new Option(h.name,id));
        list.value=p.house;list.onchange=()=>{p.house=list.value;p.moved=true;p.changed=true;};house.append(list);
      }
      for(const axis of PERSONALITY_AXES){
        const box=field(axis[1],traits);
        for(const n of [-75,0,75])chip(personalityLabel(axis,n),()=>{p.traits[axis[0]]=n;p.changed=true;controls();},box,personalityLabel(axis,n)===personalityLabel(axis,p.traits[axis[0]]));
      }
      notice.textContent=route!==oldRoute?peopleStories.changeNote():parent(p.role)?'父母共用同一条果园故事线。':'在电脑里随时可以再见面。';
    }
    function select(p){
      current=p;studio?.destroy();roster();controls();
      $('[data-act=remove]').hidden=!p.fresh;
      const root=document.createElement('div');$('.kin-studio').replaceChildren(root);
      studio=BuddyStudio(root,doll,D.doll,{look:p.look,previewScale:3,thumbH:35,modes:true,draw:paintBuddy,
        detectiveCoatUnlocked:()=>window.seasonMapTest?.state.autumn?.state.quest>=6,
        onChange:l=>{p.look=l;p.name=l.name;p.changed=true;
          const b=index.children[people.indexOf(p)];b.querySelector('span').textContent=p.name;portrait(b.firstChild,p);
        }});
      root.querySelector('.st-name').textContent='人物小像';
      index.children[people.indexOf(p)].scrollIntoView({block:'nearest',inline:'nearest'});
      bio.scrollTop=0;studio.start();
      if(!reduceMotionUI)root.animate([{opacity:.4,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.22,1.42,.36,1)'});
    }
    async function finish(commit){
      if(saving)return;
      if(!commit&&changed()&&!await kinAsk('放弃修改？','这次新建的小人和改动过的亲友资料都不会保存。','放弃修改',true))return;
      const changes=commit?people.filter(p=>p.changed):[];
      if(commit&&people.filter(p=>p.stage==='dating').length>1){notice.textContent='已有恋人，请先调整原来的关系。';return;}
      for(const p of changes){
        if(!p.name||p.name===nameOf()||p.nickname===nameOf()||people.some(q=>q!==p&&q.name===p.name)){
          select(p);notice.textContent='名字或称呼重复了，换一个吧。';notice.scrollIntoView({block:'nearest'});return;
        }
      }
      if(commit&&route!==oldRoute&&!await kinAsk('切换茵菲谷故事？',peopleStories.changeNote(),'确认切换'))return;
      saving=true;
      changes.sort((a,b)=>Number(a.stage==='dating')-Number(b.stage==='dating'));
      for(const p of changes){
        let c=socialState.contacts.find(c=>c.id===p.id);
        if(!c){c={id:p.id,metAt:sim.t,lastSeen:sim.t,memories:[],contactCounts:{},byPlayer:true};socialState.contacts.push(c);}
        Object.assign(c,{name:p.name,look:p.look,kin:p.role,nickname:p.nickname,customTraits:p.traits,personality:p.traits,affinity:p.affinity,
          personalitySeen:PERSONALITY_AXES.map(a=>a[0]),forgotten:false,farewellPending:false});
        loveBook.set(c,p.stage,p.style);
        if(p.moved||p.fresh){
          delete friendHomes[p.id];
          if(p.house)friendHomes[p.id]={houseId:p.house,relations:[]};
          else friendHomeFor(c);
        }
        if(!parent(p.role)&&!['friend','new'].includes(p.role))friendHomeFor(c).relations=[];
      }
      if(commit&&(route!==oldRoute||changes.some(p=>parent(p.role))))peopleStories.switchRoute(route,route!==oldRoute);
      if(commit&&changed()){syncWorld();contactsSig='';cny.actors=null;cny.v={};}
      if(first)lifeFlags.peoplePending=false;
      await kinDismiss(modal);studio.destroy();gameAudio.sound('ui-close',.5);
      if((first||commit&&changed())&&!await saveGame())showHint('本次修改已应用，存档写入失败，请手动保存。');
    }
    modal.onkeydown=e=>e.stopPropagation();
    modal.oncancel=e=>{e.preventDefault();if(!first)finish(false);};
    modal.onclick=e=>{
      const button=e.target.closest('button');if(!button)return;
      gameAudio.sound('ui-message',.18);
      const act=button.dataset.act;
      if(act==='backup')download();
      if(act==='remove'&&current.fresh){people.splice(people.indexOf(current),1);select(people[0]);}
      if(act==='cancel'||act==='done')finish(act==='done');
    };
    index.onwheel=e=>{if(index.scrollWidth>index.clientWidth){e.preventDefault();index.scrollLeft+=e.deltaY||e.deltaX;}};
    modal.showModal();select(people.find(c=>c.role==='mom')||people[0]);gameAudio.sound('ui-open',.5);
  }
  return {open,label,loadContact,syncWorld,...peopleStories};
})();
