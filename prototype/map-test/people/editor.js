const fateText=(key,vars,lang)=>buddyI18n.text('people.'+key,vars,lang);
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
    back.textContent=uiLabel('取消');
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
    a.download='Buddy-'+fateText('file')+'-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }
  function open(first=false){
    if(document.querySelector('dialog.kin[open]'))return;
    if(!first&&(sim.place!=='home'||cnyPresent()||socialState.guest||friendVisit||friendOutingState||socialBusy()||phoneCall.phase!=='idle'||wiping||storyLocked()||card)){
      showHint(fateText('busy'));return;
    }
    const modal=document.createElement('dialog');
    modal.className='kin album';
    modal.setAttribute('aria-label',uiLabel('命运重来器'));
    modal.innerHTML=`<header><button data-act="back"></button><b></b><button data-act="backup"></button><button data-act="remove"></button></header>
      <nav class="kin-pages" role="group"></nav>
      <div class="album-scroll">
        <section class="kin-list"><div class="kin-list-title"><h3></h3><button data-act="add"></button></div><div class="kin-index"></div></section>
        <section class="kin-edit"><div class="kin-person"></div><div class="kin-bio"></div><div class="kin-studio"></div></section>
      </div>
      <footer><output aria-live="polite"></output><button data-act="cancel"></button><button class="mint" data-act="done"></button></footer>`;
    document.body.append(modal);
    const $=s=>modal.querySelector(s),index=$('.kin-index'),bio=$('.kin-bio'),notice=$('output');
    const scroll=$('.album-scroll'),summary=$('.kin-person'),pages=$('.kin-pages'),act=k=>$('[data-act="'+k+'"]');
    // Only mutate local drafts. A second edit, the drawing desk, and Back all
    // share these drafts. The original contacts remain untouched until Done.
    const people=sortedContacts().filter(c=>c.family||c.kin||(!c.child&&!c.id.startsWith('bay_')&&c.id!=='autumn_jian')).map(c=>({
      stage:loveBook.status(c),style:c.love?.style||'auto',id:c.id,role:c.family||c.kin||(c.affinity<20?'new':'friend'),name:c.name,nickname:c.nickname||'',
      look:doll.normalize(structuredClone({...c.look,name:c.name})),traits:{...personalityOf(c)},affinity:c.affinity,house:friendHomes[c.id]?.houseId||'',changed:false
    }));
    let current=null,studio=null,route=lifeFlags.orchardRoute||'family',saving=false,listTop=0;
    const oldRoute=route;
    const changed=()=>route!==oldRoute||people.some(p=>p.changed);
    const roleText=id=>uiLabel(roles[id]);
    const bondText=n=>fateText(n<20?'tense':n<45?'distant':n<70?'normal':'close');
    const nameText=p=>parent(p.role)&&p.name===roles[p.role]?roleText(p.role):p.name||fateText('unnamed');
    function routeNote(){
      const text=peopleStories.changeNote();
      for(const k of ['unread','unlocked','fresh'])if(fateText(k,{},'zh-CN')===text)return fateText(k);
      return text;
    }
    function button(text,action,host,pressed){
      const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;
      if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));
      host.append(b);return b;
    }
    function portrait(p){
      const box=document.createElement('span');box.className='kin-avatar';box.setAttribute('aria-hidden','true');
      const cv=document.createElement('canvas');cv.width=20;cv.height=28;
      cv.getContext('2d').drawImage(doll.toCanvas(doll.pixels(p.look,{}),20,28),0,0);
      box.append(cv);return box;
    }
    function status(message=''){
      notice.classList.toggle('kin-error',!!message);
      notice.textContent=message||(changed()?fateText('pending'):current?'':fateText('choose'));
      notice.title=message||(changed()?fateText('pendingHint'):'');
      $('header b').textContent=current?nameText(current):uiLabel('命运重来器');
      $('header b').title=$('header b').textContent;
    }
    function touch(p){p.changed=true;status();}
    function stopStudio(){
      studio?.destroy();studio=null;$('.kin-studio').replaceChildren();
    }
    function roster(focus=null){
      stopStudio();current=null;modal.dataset.page='list';
      act('back').hidden=act('remove').hidden=pages.hidden=$('.kin-edit').hidden=true;
      act('backup').hidden=$('.kin-list').hidden=false;
      index.replaceChildren();summary.replaceChildren();bio.replaceChildren();
      let selected=null;
      for(const p of people){
        const b=button('',()=>edit(p),index);b.dataset.id=p.id;
        const title=document.createElement('span');title.textContent=nameText(p);
        const sub=document.createElement('small');
        sub.textContent=parent(p.role)?(p.name===roles[p.role]?'':roleText(p.role)+' · ')+bondText(p.affinity):roleText(p.role);
        b.title=title.textContent+' · '+sub.textContent;b.append(portrait(p),title,sub);
        if(p.changed){
          const badge=document.createElement('i');badge.textContent=fateText(p.fresh?'new':'edited');b.append(badge);
        }
        if(p===focus)selected=b;
      }
      status();scroll.scrollTop=listTop;
      if(focus)(selected||act('add')).focus({preventScroll:true});
    }
    function add(){
      const name=doll.randomName('f');
      let seed=Date.now(),id;
      do{id='kin_'+(seed++).toString(36);}while(people.some(p=>p.id===id)||socialState.world.some(p=>p.id===id));
      const p={stage:'none',style:'auto',id,role:'friend',name,nickname:'',look:doll.normalize({...doll.PRESETS.f,name}),traits:seededPersonality(id),affinity:40,house:'',changed:true,fresh:true};
      people.push(p);edit(p);
      const input=summary.querySelector('input');input.focus({preventScroll:true});input.select();
    }
    function field(title){
      const box=document.createElement('fieldset'),legend=document.createElement('legend');
      legend.textContent=title;box.append(legend);bio.append(box);return box;
    }
    function selectChips(box,values,active,change){
      box.classList.add('kin-options');box.style.setProperty('--choices',values.length);
      for(const [id,text]of values){
        const b=button(text,()=>{
          change(id);
          for(const other of box.querySelectorAll('button'))other.setAttribute('aria-pressed',String(b===other));
        },box,active===id);
      }
    }
    function profile(p){
      const row=document.createElement('div');row.className='kin-identity';
      const name=document.createElement('input');name.className='st-nameinput';name.autocomplete='off';
      name.ariaLabel=uiLabel('名字');name.placeholder=uiLabel('名字');
      const original=nameText(p);
      name.value=p.name?original:'';
      name.oninput=()=>{
        const value=doll.cleanName(name.value);
        if(!name.matches(':focus')||Array.from(name.value).length>doll.NAME_MAX)name.value=value;
        p.name=value;p.look={...p.look,name:value};touch(p);
      };
      name.onchange=()=>{name.value=p.name;};
      row.append(name);
      const die=button('',()=>{
        name.value=doll.randomName(p.look.gender,p.name);name.oninput();
      },row);
      die.className='kin-die';die.title=die.ariaLabel=uiLabel('随机起个名字');
      const picture=button('',()=>edit(p,'appearance'),summary);
      picture.className='kin-portrait';picture.title=picture.ariaLabel=fateText('editLooks');picture.append(portrait(p));
      const nickname=document.createElement('input');nickname.placeholder=fateText('nickname');nickname.ariaLabel=nickname.placeholder;
      nickname.value=p.nickname;nickname.autocomplete='off';
      nickname.oninput=()=>{
        p.nickname=doll.cleanName(nickname.value);
        if(Array.from(nickname.value).length>doll.NAME_MAX)nickname.value=p.nickname;
        touch(p);
      };
      nickname.onchange=()=>{nickname.value=p.nickname;};row.append(nickname);summary.append(row);
      const groups=field(fateText('relation',{name:nameOf()}));
      const role=document.createElement('select');role.ariaLabel=fateText('role');
      for(const id of Object.keys(roles)){
        if(parent(p.role)&&!parent(id))continue;
        if(!p.fresh&&!parent(p.role)&&parent(id))continue;
        role.add(new Option(roleText(id),id,false,id===p.role));
      }
      groups.append(role);
      role.onchange=async()=>{
        if(parent(role.value)){
          const target=people.find(q=>q.id===role.value);
          if(!target){role.value=p.role;return;}
          if(p.fresh){
            if(!await kinAsk(fateText('replace',{role:roleText(role.value)}),fateText('replaceBody',{name:nameText(p)}),fateText('replaceConfirm'))){role.value=p.role;return;}
            Object.assign(target,{name:p.name,look:p.look,traits:p.traits,changed:true});
            people.splice(people.indexOf(p),1);
          }
          edit(target);return;
        }
        p.role=role.value;
        if(!['friend','new'].includes(p.role))p.stage='none';
        else p.affinity=p.role==='new'?8:40;
        touch(p);edit(p);
      };
      const intimacy=field(parent(p.role)?fateText('parentBond',{role:roleText(p.role)}):fateText('bond'));
      selectChips(intimacy,[10,30,55,90].map(n=>[n,bondText(n)]),[10,30,55,90].find(n=>bond(n)===bond(p.affinity)),n=>{p.affinity=n;touch(p);});
      if(parent(p.role)){
        const story=field(fateText('route')),note=document.createElement('small');
        function explain(){note.textContent=fateText(route+'Hint')+' '+fateText('shared');}
        selectChips(story,['family','orchard'].map(id=>[id,fateText(id)]),route,id=>{route=id;explain();status();});
        explain();story.append(note);
      }else{
        loveBook.edit(p,field);
        const house=field(fateText('home')),list=document.createElement('select');list.ariaLabel=fateText('home');
        list.add(new Option(fateText('random'),''));for(const [id,h] of Object.entries(D.friendHouses))list.add(new Option(uiLabel(h.name),id));
        list.value=p.house;list.onchange=()=>{p.house=list.value;p.moved=true;touch(p);};house.append(list);
      }
      // Keep native selects for keyboard and touch. Draw the arrow outside
      // the control because the pixel frame covers native chevrons on WebKit.
      for(const select of bio.querySelectorAll('select')){
        const wrap=document.createElement('span');wrap.className='kin-select';
        select.before(wrap);wrap.append(select);
      }
    }
    function personality(p){
      for(const axis of PERSONALITY_AXES){
        const box=field(uiLabel(axis[1])),values=[-75,0,75];
        selectChips(box,values.map(n=>[n,uiLabel(personalityLabel(axis,n))]),values.find(n=>personalityLabel(axis,n)===personalityLabel(axis,p.traits[axis[0]])),n=>{p.traits[axis[0]]=n;touch(p);});
      }
    }
    function appearance(p){
      const root=document.createElement('div');$('.kin-studio').append(root);
      studio=BuddyStudio(root,doll,D.doll,{look:p.look,previewScale:3,thumbH:35,modes:true,draw:paintBuddy,
        detectiveCoatUnlocked:()=>window.seasonMapTest?.state.autumn?.state.quest>=6,
        // Only Profile owns the name. BuddyStudio normalizes blank names to
        // Buddy, which must never enter an unfinished draft from a wardrobe edit.
        onChange:l=>{p.look={...l,name:p.name};touch(p);samples();}});
      root.querySelector('.st-namerow').hidden=true;
      root.querySelector('.st-name').textContent=fateText('portrait');
      // Expose one palette at a time without changing BuddyStudio’s swatch
      // events or its thumbnails. The active colour stays visible when closed.
      const paletteGroup='kin-'+p.id;
      for(const colors of root.querySelectorAll('.st-swatches')){
        const details=document.createElement('details'),label=document.createElement('summary');
        details.className='kin-palette';details.name=paletteGroup;
        details.ontoggle=()=>{
          if(!details.open||!details.isConnected)return;
          const overflow=details.getBoundingClientRect().bottom-scroll.getBoundingClientRect().bottom;
          if(overflow>0)scroll.scrollTop+=Math.ceil(overflow/Number(getComputedStyle(modal).getPropertyValue('--kin-scale')||1))+3;
        };
        colors.before(details);label.append(details.parentElement.querySelector('.st-label'));details.append(label,colors);
      }
      function samples(){
        for(const colors of root.querySelectorAll('.st-swatches'))colors.parentElement.style.setProperty('--sample',p.look[colors.dataset.color]);
      }
      samples();studio.start();
    }
    function edit(p,page='profile'){
      if(!current)listTop=scroll.scrollTop;
      current=p;stopStudio();modal.dataset.page=page;
      act('remove').hidden=!p.fresh;act('backup').hidden=$('.kin-list').hidden=true;
      act('back').hidden=pages.hidden=$('.kin-edit').hidden=false;
      bio.hidden=page==='appearance';summary.hidden=page!=='profile';$('.kin-studio').hidden=page!=='appearance';
      summary.replaceChildren();bio.replaceChildren();
      for(const tab of pages.children)tab.setAttribute('aria-pressed',String(tab.dataset.page===page));
      if(page==='profile')profile(p);
      else if(page==='personality')personality(p);
      else appearance(p);
      status();scroll.scrollTop=0;
      pages.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    }
    async function finish(commit){
      if(saving)return;
      if(!commit&&changed()&&!await kinAsk(fateText('discardTitle'),fateText('discardBody'),fateText('discard'),true))return;
      const changes=commit?people.filter(p=>p.changed):[];
      if(commit&&people.filter(p=>p.stage==='dating').length>1){status(fateText('partner'));return;}
      for(const p of changes){
        if(!p.name||p.name===nameOf()||p.nickname===nameOf()||people.some(q=>q!==p&&q.name===p.name)){
          edit(p);status(fateText(!p.name?'empty':'duplicate'));
          const bad=summary.querySelector(p.nickname===nameOf()?'input:last-child':'input');
          bad.focus();bad.select();return;
        }
      }
      if(commit&&route!==oldRoute&&!await kinAsk(fateText('switchTitle'),routeNote(),fateText('switch')))return;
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
      stopStudio();await kinDismiss(modal);gameAudio.sound('ui-close',.5);
      if((first||commit&&changed())&&!await saveGame())showHint(fateText('failed'));
    }
    const actions={backup:fateText('backup'),back:fateText('back'),add:fateText('add'),remove:fateText('remove'),
      cancel:first?fateText('initial'):uiLabel('取消'),done:uiLabel('完成')};
    for(const [key,text]of Object.entries(actions))act(key).textContent=text;
    act('back').title=fateText('backHint');act('done').title=fateText('pendingHint');
    $('.kin-list-title h3').textContent=fateText('book');
    pages.ariaLabel=fateText('tabs');
    for(const key of ['profile','appearance','personality']){
      const tab=button(key==='personality'?uiLabel('性格'):fateText(key),()=>edit(current,key),pages);
      tab.dataset.page=key;
    }
    bio.addEventListener('change',()=>status());
    modal.onkeydown=e=>e.stopPropagation();
    modal.oncancel=e=>{
      e.preventDefault();
      if(saving)return;
      if(current)roster(current);
      else if(!first)finish(false);
    };
    modal.onclick=async e=>{
      const button=e.target.closest('button');if(!button||saving)return;
      gameAudio.sound('ui-message',.18);
      const key=button.dataset.act;
      if(key==='backup')download();
      if(key==='add')add();
      if(key==='back')roster(current);
      if(key==='remove'&&current?.fresh&&await kinAsk(fateText('removeTitle'),fateText('removeBody',{name:nameText(current)}),fateText('remove'),true)){
        people.splice(people.indexOf(current),1);roster(current);
      }
      if(key==='cancel'||key==='done')finish(key==='done');
    };
    modal.showModal();roster();gameAudio.sound('ui-open',.5);
  }
  return {open,label,loadContact,syncWorld,...peopleStories};
})();
