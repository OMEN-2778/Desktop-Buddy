// All labels use the offline catalog. Names, conversations and imported looks
// are data; never insert them as HTML.
function householdUI(c,life){
  const {get,hero,tr,others,beds,rules,pair,model:m,copy}=c;
  const paint=workshop.interiors.paint;
  function node(tag,parent,cls='',text=''){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text!=='')el.textContent=text;
    parent.append(el);return el;
  }
  const panel=node('dialog',document.body,'family-sheet');
  panel.style.setProperty('--step-clip',roundClip(9,2));
  panel.style.setProperty('--dot-clip',roundClip(5,2));
  panel.id='household';panel.setAttribute('aria-labelledby','household-heading');
  const bar=node('header',panel), nav=node('nav',panel),body=node('main',panel);
  const alert=node('output',panel),footer=node('footer',panel);
  alert.setAttribute('aria-live','polite');
  const strip=document.createElement('div');
  strip.className='family-faces';strip.hidden=true;needsEl.before(strip);
  let page='members',target=null,study=null,form=null,focusBed=null,selected=null,changes=null;
  let external=null,redraw=false,returnToForm=false,tickAt=-1,signature='';
  const seats=()=>external?.layout||c.plan;
  const assignments=()=>Object.fromEntries(c.state.members.map(p=>[p.id,p.bed]));
  function warn(key=''){
    alert.textContent=key?tr(key):'';alert.hidden=!key;
    if(key&&!reduceMotionUI)alert.animate([{translate:'-3px 0'},{translate:'3px 0'},{translate:'0 0'}],{duration:200});
  }
  function btn(parent,key,run,cls='',text=null){
    const b=node('button',parent,'family-btn '+cls,text??tr(key));b.type='button';b.dataset.action=key;
    b.addEventListener('click',()=>{warn();run();});return b;
  }
  function portrait(host,p,big=false){
    const canvas=node('canvas',host,big?'family-portrait big':'family-portrait');
    canvas.width=canvas.height=40;canvas.ariaHidden='true';drawContactAvatar(canvas,p);return canvas;
  }
  function row(parent=body){return node('div',parent,'family-row');}
  function label(parent,text){return node('small',parent,'family-label',text);}
  function choice(host,opts,value,run){
    for(const [id,title]of opts){
      const b=btn(host,id,()=>run(id),'',title);
      b.setAttribute('aria-pressed',String(id===value));
    }
  }
  function relation(p){
    if(p===hero())return tr('active');
    const e=pair(p.id),male=p.look.gender==='m',older=e.a===p.id;
    if(e.kind==='siblings')return tr(older?(male?'brother':'sister'):(male?'youngerBrother':'youngerSister'));
    if(e.kind==='parent')return tr(older?(male?'father':'mother'):(male?'son':'daughter'));
    return tr(e.married?'married':e.kind);
  }
  function bedName(id,layout=seats()){
    const list=beds(layout),i=list.findIndex(b=>b.id===id);
    return i<0?tr('noBed'):tr('bed',{f:list[i].floor+1,n:i+1});
  }
  function action(p){
    if(p.work)return c.work.label(p);
    if(life.threads.mark(p))return tr('waitingFor',{a:get(life.threads.current().a).name});
    if(!c.inHome()&&p.travel)return tr('outside');
    if(p===hero())return tr('active');
    return tr(p.mode==='walk'?'walking':p.act||'idle');
  }
  function manage(){
    const group=row();
    node('b',group,'',tr('homeParty',{n:c.state.members.length,p:PetRules.activeCount(petState)}));
    if(c.state.members.length<rules.limit)btn(group,'add',()=>newForm('roommates'),'primary');
    const grid=node('div',body,'family-grid');
    for(const p of c.state.members){
      const b=btn(grid,'member',()=>show('person',p.id),'family-member','');
      b.dataset.id=p.id;b.setAttribute('aria-pressed',String(p===hero()));
      portrait(b,p);
      const info=node('span',b);node('strong',info,'',p.name);
      node('small',info,'',relation(p)+(p!==hero()?' · '+action(p):''));
      node('small',info,'',bedName(p.bed));node('i',b,'','›');
    }
    const tools=row(footer);
    btn(tools,'decorate',decorate);
    if(others().length){
      btn(tools,c.state.mode,()=>{c.state.mode=c.state.mode==='faces'?'hoverOnly':'faces';autoSave();render();});
      label(body,tr('help'));
    }
  }
  function decorate(){
    returnToForm=page==='add';
    close(false);homeLayout.open();
    if(!workshop.editing)returnToForm=false;
  }
  function commonInfo(p){
    const head=node('div',body,'family-profile');
    portrait(head,p,true);
    const desc=node('div',head);node('strong',desc,'',p.name);
    label(desc,[relation(p),tr(p.kid?'kid':'adult'),bedName(p.bed)].join(' · '));
    if(p!==hero()){
      const e=pair(p.id);
      label(desc,[tr('bond',{n:e.bond}),e.kind==='partners'?tr('heart',{n:e.heart??e.bond}):'',e.tension?tr('fuss'):e.married?tr('anniv',{n:1+Math.floor((sim.t-e.wedding)/1440)}):''].filter(Boolean).join(' · '));
    }
    const feelings=p===hero()?[...moods]:p.moods;
    const feeling=feelings.find(([id,info])=>id.startsWith('house_')&&info.until>sim.t);
    if(feeling)label(desc,uiLabel(ML[feeling[0]].name));
    const meters=node('div',body,'family-needs');
    for(const [k,v] of Object.entries(p.needs)){
      const slot=node('label',meters,'',buddyI18n.text('hud.need.'+k));const bar=node('meter',slot);
      bar.min=0;bar.max=100;bar.value=v;bar.low=30;bar.high=60;bar.optimum=90;bar.title=String(Math.round(v));
    }
  }
  function person(){
    const p=get(target);commonInfo(p);
    const actions=node('div',body,'family-actions'),e=pair(p.id);
    if(e){
      btn(actions,'switch',()=>{const err=switchTo(p.id);if(err)warn(err);},'primary');
      const thread=life.threads.current();
      if(life.threads.canReply(p.id))btn(actions,'checkIn',()=>show('visit',p.id),'warm');
      else if(thread?.b===p.id&&thread.a!==hero().id&&life.threads.mark(p)){
        btn(actions,'switchCheckIn',()=>{
          const err=switchTo(thread.a);
          if(err)return warn(err);
          if(life.threads.canReply(p.id)){launch();show('visit',p.id);}
        },'warm',tr('switchCheckIn',{name:get(thread.a).name}));
      }
      btn(actions,'talk',()=>perform(()=>life.interact(p.id,'talk')));
      btn(actions,'activities',()=>show('activities',p.id));
      btn(actions,'choice',()=>perform(()=>life.interact(p.id,'choice')));
      if(e.tension)btn(actions,'makeUp',()=>perform(()=>life.interact(p.id,'makeUp')),'warm');
      const dating=rules.mate(c.state,hero().id);
      if(!p.kid&&!hero().kid&&!e.married&&(!dating||dating===e)){
        const marry=e.kind==='partners';
        if(!rules.union(copy(c.state),hero().id,p.id,marry,sim.t)){
          btn(actions,marry?'marry':'date',()=>show(marry?'marry':'date',p.id),'warm');
        }
      }
      if(e.married&&c.state.members.length>=rules.limit)label(body,tr('full'));
      if(e.married&&c.state.members.length<rules.limit){
        const arrival=node('div',body,'family-options');
        if(hero().look.gender!==p.look.gender)btn(arrival,'birth',()=>newForm('birth'),'warm');
        btn(arrival,'adopt',()=>newForm('adopt'),'warm');
      }
      const trip=row();btn(trip,p.travel?'onTrip':'stay',()=>{p.travel=!p.travel;autoSave();render();})
        .setAttribute('aria-pressed',String(!!p.travel));
      label(trip,tr(p.travel?'going':'staying'));
      if(c.movable(p))btn(actions,'leave',()=>show('leave',p.id));
    }else btn(actions,'look',()=>{close();openWardrobe();});
    btn(footer,'bedChange',()=>showBeds(p.id));
    if(e)btn(footer,'back',()=>show('members'));
  }
  function activities(){
    const p=get(target),group=node('div',body,'family-couple');
    portrait(group,hero(),true);node('strong',group,'','+');portrait(group,p,true);
    const actions=node('div',body,'family-actions');
    for(const k of ['coRead','coGame','coSnack','coTV','coDance']){
      btn(actions,k,()=>perform(()=>life.interact(p.id,k)));
    }
    btn(footer,'back',()=>show('person',target));
  }
  function perform(fn){
    const err=fn();if(err){warn(err);return;}
    close();tickAt=-1;tick();
  }
  function confirm(){
    const p=get(target), marry=page==='marry',leaving=page==='leave';
    const group=node('div',body,'family-couple');
    if(!leaving){portrait(group,hero(),true);node('span',group,'family-heart','♥');}
    portrait(group,p,true);
    node('strong',body,'family-question',tr(page+'Ask',{a:leaving?p.name:hero().name,b:p.name}));
    btn(footer,'cancel',()=>show('person',p.id));
    btn(footer,page,()=>{
      const error=leaving?c.leave(p):c.unite(p.id,marry);
      if(error)return warn(error);
      if(marry)show('celebrate',p.id);else close();
    },leaving?'':'primary');
  }
  function celebrate(){
    const group=node('div',body,'family-couple wedding');
    portrait(group,hero(),true);node('span',group,'family-heart','♥');portrait(group,get(target),true);
    node('strong',body,'family-question',tr('celebrate'));
    node('div',body,'family-vows',hero().name+'  &  '+get(target).name);
    label(body,tr('day',{n:c.times()}));
    btn(footer,'ok',()=>show('person',target),'primary');
  }
  let deadline=0,autoReply=0;
  function cancelReply(){clearTimeout(autoReply);deadline=autoReply=0;}
  function visit(){
    const p=get(target),data=life.threads.view(target);
    if(!data)return show('person',target);
    const line=row();portrait(line,p,true);
    const copy=node('div',line,'family-chat');
    label(copy,p.name+' · '+relation(p));
    node('strong',copy,'',data.question);
    label(body,data.stage==='start'?data.opening:data.stage==='later'?tr('waitingTime',{n:data.left}):tr('missedTime'));
    const reply=node('div',body,'family-replies');
    for(const step of data.options){
      const text=({now:data.answer,later:data.promise,space:data.space,back:data.back,madeUp:data.sorry})[step];
      const button=btn(reply,'answer_'+step,()=>perform(()=>life.threads.decide(p.id,step)),step===data.options[0]?'primary':'',text);
      if(step!==data.options[0])continue;
      // Only the immediate, positive reply is automatic. Never make a
      // promise, spend anything or let a stale timer choose in another menu.
      const now=performance.now();
      if(!deadline)deadline=now+CARD_WAIT;
      const left=Math.max(0,deadline-now);
      button.classList.add('family-default');
      button.title=tr('autoReply');
      button.setAttribute('aria-label',text+' · '+tr('autoReply'));
      button.style.setProperty('--elapsed',(left-CARD_WAIT)+'ms');
      button.style.setProperty('--total',CARD_WAIT+'ms');
      clearTimeout(autoReply);
      autoReply=setTimeout(()=>{
        if(!panel.open||!button.isConnected||page!=='visit'||target!==p.id)return;
        if(!life.threads.canReply(p.id)){close();return;}
        button.click();
      },left);
    }
    btn(footer,'profile',()=>show('person',p.id),'',tr('personDetails'));
  }
  function album(){
    if(!c.state.records.length)label(body,tr('empty'));
    for(const rec of c.state.records){
      const script=life.recap(rec)?.talk?.length;
      const card=node(script?'details':'div',body,'family-log');
      const s=node(script?'summary':'div',card);
      label(s,tr('day',{n:rec.day})+(script?' · '+rec.a+' / '+rec.b:''));
      node('span',s,'',life.summary(rec));
      if(script)card.addEventListener('toggle',()=>{
        if(card.open&&!card.querySelector('p'))for(const [name,line] of life.recap(rec).talk)node('p',card,'',name+line);
      });
    }
  }
  function newForm(role,contact=null,wedding=false){
    if(c.state.members.length>=rules.limit)return warn('full');
    const anchor=hero().id, baby=['adopt','birth'].includes(role);
    const lk=contact?copy(contact.look):npcLook();
    lk.name=contact?displayContact(contact):randomName(lk.gender);
    const p=c.newMember(lk,baby);
    if(contact){
      p.contactId=contact.id;p.traits=normalizePersonality(personalityOf(contact));
    }
    form={role,person:p,anchor,baby,step:0,wedding};
    if(wedding&&c.state.members.some(q=>q.name===doll.cleanName(p.name))){
      // A contact's nickname can coincide with an existing household member.
      form.rename=true;
    }
    show('add');
  }
  function randomName(gender,previous){
    return doll.randomName(gender,previous,c.state.members.map(p=>p.name));
  }
  function invite(){
    const list=socialState.contacts.filter(c.availableContact);
    if(!list.length)label(body,tr('noInvite'));
    for(const p of list){
      const dating=p===window.loveBook?.partner();
      const b=btn(body,'invite',()=>newForm(dating?'partners':'friends',p),'family-member','');
      portrait(b,p);node('strong',b,'',displayContact(p));label(b,tr(dating?'partners':'friends'));
    }
    btn(footer,'back',()=>show('add'));
  }
  // Keep the draft local until the player confirms a real bed. The same draft
  // goes through the studio and can come back from a renovation.
  function add(){
    const {person:p,baby,step}=form, fixed=!!(baby||p.contactId);
    const steps=form.wedding&&!form.rename?['beds']:fixed?['character','beds']:['character','relationship','beds'];
    const next=n=>{form.step=n;render();};
    const check=()=>!!doll.cleanName(p.name)&&!c.state.members.some(q=>q.name===doll.cleanName(p.name));
    const progress=node('ol',nav,'family-steps');
    steps.forEach((key,i)=>{
      const li=node('li',progress,i===step?'current':i<step?'done':'');
      node('b',li,'',i<step?'✓':String(i+1));node('span',li,'',tr(key));
      if(i===step)li.setAttribute('aria-current','step');
    });
    panel.dataset.step=steps[step];
    btn(footer,step?'back':'cancel',()=>step?next(step-1):form.wedding?close():show('members'));
    if(step<steps.length-1){
      btn(footer,'next',()=>{
        if(!check())return warn('nameError');
        if(steps[step]==='relationship'){
          const {error}=c.draft(form);if(error)return warn(error);
        }
        next(step+1);
      },'primary');
    }
    if(steps[step]==='character'){
      const birthday=baby?rules.mate(c.state,form.anchor):null;
      if(birthday)label(body,tr('arrival',{a:get(birthday.a).name,b:get(birthday.b).name}));
      const head=node('section',body,'family-profile new-person'),stand=node('div',head,'family-stage');
      const actor={look:p.look,ramps:doll.rampsOf(p.look),cache:new Map(),kid:p.kid};
      const sprite=npcCanvas(actor,{expr:'happy',look:0,bob:0,sway:0,wave:1},'stand',false);
      const preview=node('canvas',stand);preview.width=DW;preview.height=DH;preview.ariaHidden='true';
      preview.getContext('2d').drawImage(sprite,0,0);
      const fields=node('div',head,'family-fields');
      const labelName=node('label',fields,'family-label',tr('name'));
      const line=node('div',fields,'family-name');
      const name=node('input',line);name.value=p.name;name.maxLength=doll.NAME_MAX||12;
      name.id=labelName.htmlFor='household-name';name.placeholder=tr('name');name.autocomplete='off';
      name.oninput=()=>{p.name=name.value;p.look.name=name.value;warn();};
      const die=btn(line,'rollName',()=>{
        name.value=p.name=p.look.name=randomName(p.look.gender,p.name);
        if(!reduceMotionUI)die.animate([{rotate:'0deg'},{rotate:'-18deg',offset:.15},{rotate:'90deg'}],{duration:320,easing:'ease-out'});
        gameAudio.sound('fabric',.26);
      },'family-die','');
      die.title=die.ariaLabel=uiLabel('随机起个名字');
      const tools=node('div',fields,'family-options');
      btn(tools,'look',()=>show('studio'),'warm');
      if(!p.contactId)btn(tools,'random',()=>{
        const lk=npcLook();p.look={...lk,gender:p.look.gender,name:p.name};render();
      });
      if(!fixed)btn(tools,'invite',()=>show('invite'));
      if(p.contactId){
        if(form.wedding){label(body,tr('nameError'));return;}
        label(body,tr(form.role)+' · '+get(form.anchor).name);
        btn(body,'invite',()=>show('invite'));
        return;
      }
      const meta=node('section',body,'family-meta');
      function field(title,opts,val,run){
        const box=node('div',meta);label(box,tr(title));
        choice(node('div',box,'family-options'),opts.map(k=>[k,tr(k)]),val,run);
      }
      field('gender',['f','m'],p.look.gender,k=>{p.look.gender=k;render();});
      if(!baby)field('age',['adult','kid'],p.kid?'kid':'adult',k=>{
        p.kid=k==='kid';
        if((p.kid&&['parent','partners'].includes(form.role))||(!p.kid&&form.role==='child'))form.role='roommates';
        render();
      });
      const traits=node('section',body,'family-traits');
      for(const k of ['social','care','sensitivity']){
        const field=node('label',traits);node('span',field,'',tr(k));const slider=node('input',field);
        slider.type='range';slider.min=-100;slider.max=100;slider.value=p.traits[k];slider.ariaLabel=tr(k);
        const level=node('b',field,'',String(p.traits[k]));
        function update(){
          const n=Number(slider.value);p.traits[k]=n;level.textContent=(n>0?'+':'')+n;
          slider.style.setProperty('--level',(n+100)/2+'%');
        }
        slider.oninput=update;update();
      }
      return;
    }
    if(steps[step]==='relationship'){
      label(body,tr('role'));
      const anchors=node('div',body,'family-options');
      for(const q of c.state.members){
        const b=btn(anchors,q.id,()=>{form.anchor=q.id;render();},'family-target','');
        b.setAttribute('aria-pressed',String(form.anchor===q.id));portrait(b,q);node('span',b,'',q.name);
      }
      const host=node('section',body,'family-relations');
      node('b',host,'',tr('asWho',{a:p.name,b:get(form.anchor).name}));
      const group=node('div',host,'family-options');
      for(const k of ['roommates','friends','siblings','partners','parent','child']){
        const btnRole=btn(group,k,()=>{
          form.role=k;
          if(k==='child')p.kid=true;
          if(['partners','parent'].includes(k))p.kid=false;
          render();
        },'',tr(k));
        const issue=rules.join(copy(c.state),form.anchor,k,{...p,kid:k==='child'||p.kid});
        btnRole.setAttribute('aria-pressed',String(form.role===k));
        if(issue){btnRole.disabled=true;btnRole.title=tr(issue);}
      }
      label(host,tr('sharing'));
      return;
    }
    const select=bed=>{p.bed=bed.id;render(true);};
    const {next:house,error}=c.draft(form);
    if(form.wedding){
      const group=node('div',body,'family-couple');
      portrait(group,hero());node('span',group,'family-heart','♥');portrait(group,p);
      label(body,tr('marryAsk',{a:hero().name,b:p.name}));
    }
    node('b',body,'',tr('bedFor',{name:p.name}));
    const pins=bedMap(c.plan,p.bed,select),list=node('div',body,'family-grid bed-list');
    let available=0,chosen=false;
    for(const b of beds()){
      const draft=house.members.at(-1);if(!error)draft.bed=b.id;
      const issue=error||rules.checkBeds(house,c.ids());
      const btnBed=bedChip(list,b,c.plan,!issue&&p.bed===b.id,()=>select(b));
      if(issue){
        for(const button of [btnBed,pins.get(b.id)])if(button){
          button.disabled=true;button.title=tr(issue);button.setAttribute('aria-pressed','false');
        }
      }else{available++;if(p.bed===b.id)chosen=true;}
    }
    if(error)warn(error);
    else if(!available)warn('missingBed');
    if(!available&&!error)btn(footer,'decorate',decorate,'warm');
    const submit=btn(footer,baby?form.role:'move',()=>{
      const err=c.add(form);
      if(err)return warn(err);
      const married=form.wedding;
      form=null;
      if(married)show('celebrate',c.state.members.at(-1).id);
      else show('members');
    },'primary',form.wedding?tr('moveMarried'):null);
    submit.disabled=!chosen;
  }
  function appearance(){
    const p=form.person,host=node('div',body,'family-studio');
    const root=node('div',host);
    study=BuddyStudio(root,doll,D.doll,{look:p.look,draw:window.paintBuddy,modes:true,
      previewScale:3,thumbH:36,detectiveCoatUnlocked:()=>window.seasonMapTest?.state.autumn?.state.quest>=6,
      onChange:lk=>{p.look={...lk,name:p.name};},onClose:()=>show('add')});
    root.querySelector('.st-namerow').hidden=true;
    study.start();btn(footer,'ready',()=>show('add'),'primary');
  }
  function showBeds(id,bed=null){
    selected=id;focusBed=bed;changes=assignments();show('beds');
  }
  function bedChip(parent,b,layout,on,run){
    const chip=btn(parent,'bed',run,'family-bed','');
    chip.dataset.id=b.id;chip.setAttribute('aria-pressed',String(on));
    const pic=paint.sprite(b),cv=node('canvas',chip);cv.width=pic.width;cv.height=pic.height;
    cv.getContext('2d').drawImage(pic,0,0);
    const copy=node('span',chip);node('b',copy,'',bedName(b.id,layout));
    const names=c.state.members.filter(p=>(page==='add'?p.bed:changes[p.id])===b.id).map(p=>p.name);
    node('small',copy,'',names.join(' · ')||tr('vacant'));
    return chip;
  }
  function bedMap(layout,on,select){
    const pins=new Map(),items=beds(layout);
    if(items.length<2)return pins;
    const map=node('div',body,'family-bed-map');
    const canvas=node('canvas',map);canvas.width=W;canvas.height=m.height(layout);
    const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
    paint.shell(ctx,layout);
    for(const i of m.ordered(layout))paint.furniture(ctx,layout,i,m.spec(i).role==='bed'?1:.64);
    items.forEach((bed,i)=>{
      const pin=btn(map,'pin',()=>select(bed),'',String(i+1));
      pin.setAttribute('aria-pressed',String(on===bed.id));
      pin.ariaLabel=pin.title=bedName(bed.id,layout);pin.dataset.id=bed.id;
      pin.style.left=m.center(bed)/W*100+'%';
      pin.style.top=(m.feet(layout,bed.floor)-24)/canvas.height*100+'%';
      pins.set(bed.id,pin);
    });
    return pins;
  }
  function bedPanel(){
    const layout=seats(),group=node('div',body,'family-grid bed-people');
    for(const p of c.state.members){
      const b=btn(group,'member',()=>{selected=p.id;render(true);},'family-member','');
      b.dataset.id=p.id;b.setAttribute('aria-pressed',String(selected===p.id));portrait(b,p);
      const box=node('span',b);node('b',box,'',p.name);node('small',box,'',bedName(changes[p.id],layout));
    }
    label(body,tr('bedHelp'));
    const select=bed=>{changes[selected]=bed.id;render(true);};
    bedMap(layout,changes[selected],select);
    const list=node('div',body,'family-grid bed-list');
    for(const bed of beds(layout)){
      const b=bedChip(list,bed,layout,changes[selected]===bed.id,()=>select(bed));
      if(focusBed===bed.id)b.classList.add('source');
    }
    const error=c.validateAssignments(changes,layout);
    if(error)warn(error);
    if(!external&&focusBed===hero().bed)btn(footer,'sleepHere',()=>{close();command('sleep');});
    btn(footer,'cancel',()=>external?close():show('members'));
    btn(footer,'save',()=>{
      if(error)return warn(error);
      if(external){external.apply(changes);close();}
      else perform(()=>c.assign(changes));
    },'primary').disabled=!!error;
  }
  function show(name,id=null){
    cancelReply();page=name;target=id;render();
  }
  function render(keepScroll=false){
    const top=keepScroll?body.scrollTop:0;
    study?.destroy();study=null;warn();
    for(const el of [bar,nav,body,footer])el.replaceChildren();
    panel.dataset.page=page;
    const heading=({visit:'checkIn',celebrate:'marry',activities:'activities',studio:'look',invite:'invite',add:form?.wedding?'moveMarried':form?.baby?'baby':'addTitle',beds:'assign',
      date:'date',marry:'marry',leave:'leave',album:'memory'})[page]||'title';
    node('strong',bar,'',tr(heading)).id='household-heading';
    const x=btn(bar,'close',close,'family-x','×');x.ariaLabel=tr('close');x.title=x.ariaLabel;
    nav.hidden=!!external||!['members','person','album','beds'].includes(page);
    if(page==='add')nav.hidden=false;
    else if(!nav.hidden)choice(nav,['members','beds','album'].map(k=>[k,tr(k)]),page==='person'?'members':page,
      k=>k==='beds'?showBeds(hero().id):show(k));
    ({visit,members:manage,person,activities,add,beds:bedPanel,album,studio:appearance,invite,date:confirm,marry:confirm,leave:confirm,celebrate})[page]();
    body.scrollTop=top;footer.hidden=!footer.children.length;
    if(!keepScroll&&!reduceMotionUI)body.animate([{opacity:.2,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:210,easing:'ease-out'});
  }
  function close(clear=true){
    cancelReply();
    clearTip();settle();study?.destroy();study=null;
    if(panel.open)panel.close();
    if(clear!==false){form=null;returnToForm=false;}
    external=null;body.replaceChildren();signature='';
  }
  panel.addEventListener('cancel',e=>{e.preventDefault();if(page==='studio')show('add');else close();});
  panel.addEventListener('keydown',e=>e.stopPropagation());
  function launch(){
    clearTip();settle();closeRing();setDiaryOpen(false);showMoodTip(false);
    if(!panel.open)panel.showModal();
  }
  function open(id,bed){
    launch();
    if(bed)showBeds(hero().id,bed);
    else show(id?'person':'members',id);
  }
  function assignDraft(layout,apply,id=null){
    external={layout,apply};launch();
    changes={...assignments(),...layout.familyBeds};focusBed=id;
    selected=c.state.members.find(p=>!c.ids(layout).includes(changes[p.id]))?.id||hero().id;
    show('beds');
  }
  function afterEdit(){
    if(!returnToForm)return;
    returnToForm=false;launch();show('add');
  }
  // The big slot follows the active person. Small slots always follow the
  // saved join order, even when a member leaves or an older save is restored.
  const tip=node('div',document.body,'family-nameplate');tip.hidden=true;tip.ariaHidden='true';
  let tipHost=null;
  function clearTip(){
    tipHost=null;tip.hidden=true;tip.replaceChildren();
  }
  function identify(el,who){
    const show=()=>{
      if(!others().length||panel.open||!c.showFaces()||!who()||flights.length)return;
      clearTip();tipHost=el;
      portrait(tip,who());node('strong',tip,'',who().name);
      tip.hidden=false;
      const r=el.getBoundingClientRect(),w=tip.offsetWidth;
      const widget=document.getElementById('widget').getBoundingClientRect();
      const left=Math.max(4,widget.left),right=Math.min(innerWidth-4,widget.right);
      tip.style.left=Math.round(Math.max(left,Math.min(right-w,r.x+(r.width-w)/2)))+'px';
      tip.style.top=Math.round(Math.max(4,r.y-tip.offsetHeight-5))+'px';
      if(!reduceMotionUI)tip.animate([{opacity:0,translate:'0 5px',scale:.92},{opacity:1,translate:'0 0',scale:1}],
        {duration:225,easing:'cubic-bezier(.2,1.23,.36,1)'});
    };
    const hide=()=>{if(tipHost===el)clearTip();};
    el.addEventListener('pointerenter',show);el.addEventListener('pointerleave',hide);
    el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))show();});
    el.addEventListener('blur',hide);
  }
  identify(moodFace,hero);
  // The clock face stays square even after the remaining width is divided
  // between the two bars. Redraw the tiny gradient only when its width changes.
  new ResizeObserver(entries=>{
    const w=Math.round(entries[0].contentRect.width);
    if(w<SKY_ICON*skyGeo.b||w===skyCanvas.width)return;
    skyGeo.w=w;skyGeo.cols=Math.floor(w/skyGeo.b);skyCanvas.width=w;
    buildSkyTrack();renderSky();
  }).observe(skyEl);
  let flights=[];
  function settle(){
    for(const {ghost,canvas,animation} of flights){
      animation.cancel();ghost.remove();canvas.style.removeProperty('opacity');
    }
    flights=[];
  }
  window.addEventListener('resize',()=>{clearTip();settle();});
  window.addEventListener('blur',clearTip);
  function slotMap(snapshot){
    const slots=new Map();
    const add=(id,canvas)=>{
      const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
      const slot={canvas,x:r.x+r.width/2,y:r.y+r.height/2,d:r.width};
      if(snapshot){
        const ghost=document.createElement('canvas');ghost.width=canvas.width;ghost.height=canvas.height;
        ghost.className='family-flight';ghost.ariaHidden='true';ghost.dataset.id=id;
        ghost.getContext('2d').drawImage(canvas,0,0);slot.ghost=ghost;
      }
      slots.set(id,slot);
    };
    add(hero().id,moodCanvas);
    for(const b of strip.children)add(b.dataset.id,b.firstChild);
    return slots;
  }
  // Quintic smootherstep has zero velocity and acceleration at both ends.
  // Opposite arcs separate the two crossing faces. Other people only slide
  // horizontally if the vacated slot is between their old and new places.
  function animateSwitch(before,outgoing){
    const after=slotMap(false),left=strip.getBoundingClientRect().left;
    for(const [id,dest] of after){
      const start=before.get(id);if(!start)continue;
      const dx=dest.x-start.x,dy=dest.y-start.y,length=Math.hypot(dx,dy);
      if(length<1)continue;
      const large=id===outgoing||id===hero().id;
      const bend=large?Math.min(26,length*.31):0;
      const ghost=start.ghost;
      ghost.style.width=start.d+'px';ghost.style.zIndex=id===hero().id?10003:large?10002:10001;
      document.body.append(ghost);dest.canvas.style.opacity=0;
      const frames=Array.from({length:41},(_,i)=>{
        const t=i/40,q=t*t*t*(10+t*(-15+t*6)),arc=bend*4*q*(1-q);
        const scale=1+(dest.d/start.d-1)*q;
        const x=Math.max(left+start.d*scale/2,start.x+dx*q+dy/length*arc);
        const y=start.y+dy*q-dx/length*arc;
        return {transform:'translate3d('+(x-start.d/2)+'px,'+(y-start.d/2)+'px,0) scale('+scale+')'};
      });
      const animation=ghost.animate(frames,{duration:520,easing:'linear',fill:'both'});
      flights.push({ghost,canvas:dest.canvas,animation});
    }
    const run=flights;
    Promise.allSettled(run.map(f=>f.animation.finished)).then(()=>{if(run===flights)settle();});
  }
  function switchTo(id){
    clearTip();settle();
    if(!c.inHome())return c.returnAs(id);
    const outgoing=hero().id;
    const before=reduceMotionUI||strip.hidden||getComputedStyle(strip).opacity==='0'?null:slotMap(true);
    const err=c.focus(id);if(err)return err;
    if(panel.open)close();
    // The flight handles the size change. Avoid the regular mood-change
    // animation collapsing the destination face a second time.
    moodState.from=null;moodState.t0=realClock-1;renderMood();
    tickAt=-1;tick();
    if(before)animateSwitch(before,outgoing);
    return '';
  }
  function tick(){
    if(realClock<tickAt)return;
    tickAt=realClock+.24;
    if(returnToForm&&!workshop.editing)afterEdit();
    const members=others(),visible=!!members.length&&c.showFaces()&&!wardrobeOpen&&!guideOn&&!moodrow.classList.contains("contacts-open")&&
      !phoneHolds()&&!storySpeechOpen()&&!document.body.classList.contains('idle-mode');
    const key=visible?members.map(p=>p.id+p.name).join()+'|'+c.state.mode:'hidden';
    if(signature!==key){
      clearTip();settle();signature=key;strip.hidden=!visible;strip.replaceChildren();
      strip.classList.toggle('hover',c.state.mode==='hoverOnly');
      strip.parentElement.style.setProperty('--housemates',visible?members.length:0);
      if(visible)for(const p of members){
        const b=btn(strip,'switch',()=>{
          const err=switchTo(p.id);if(err)showHint(tr(err));
        },'','');
        b.dataset.id=p.id;identify(b,()=>get(p.id));
        const cv=node('canvas',b);cv.width=cv.height=26;
      }

    }
    if(!visible)return;
    members.forEach((p,i)=>{
      const b=strip.children[i],cv=b.firstChild,ctx=cv.getContext('2d');
      const mood=life.face(p),key=IMG_MOOD[mood]?mood:'fine';
      if(!IMG_MOOD[key])return;
      b.ariaLabel=c.inHome()?tr('faceTip',{name:p.name,activity:action(p)}):tr('backToSwitch',{name:p.name});
      const frames=IMG_MOOD[key],index=reduceMotionUI?0:Math.floor(realClock*2)%frames.length;
      if(b.dataset.mood===key&&b.dataset.frame===String(index))return;
      b.dataset.mood=key;b.dataset.frame=index;
      ctx.clearRect(0,0,26,26);ctx.imageSmoothingEnabled=false;
      ctx.drawImage(moodFrame(MOOD[key].color),0,0);
      ctx.drawImage(frames[index],5,5,16,16);
    });
  }
  window.addEventListener('buddy:language',()=>{signature='';if(panel.open)render();});
  return {propose(p){launch();newForm('partners',p,true);},revisit(id){launch();show('visit',id);},open,close,assignDraft,assignments,tick,afterEdit,switchTo,get paused(){return panel.open;}};
}
