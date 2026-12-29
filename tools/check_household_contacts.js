// Run against a built desktop page. Access the private phone book factory
// in this test tab only. The regular game keeps its household closure intact.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
  const src=fs.readFileSync(process.argv[2]||'desktop/dist/index.html','utf8');
  assert.ok(src.includes('function householdContacts('),'Rebuild the desktop page with the household modules first.');
  const html=src.replace('window.household=(()=>','window.testContacts=householdContacts;window.household=(()=>');
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),
    args:['--no-sandbox']
  });
  try{
    const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'}),errors=[];
    page.on('pageerror',e=>errors.push(e.stack?.slice(0,500)||e.message));
    await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({
      body:html,contentType:'text/html; charset=utf-8'
    }):r.abort());
    await page.goto('http://household-contacts.test/',{timeout:90000});
    await page.waitForFunction(()=>typeof booted!=='undefined'&&booted&&window.household?.save!=null,null,{timeout:90000});
    const cases=await page.evaluate(()=>{
      const logs=[];
      function ok(v,s){if(!v)throw Error(s);logs.push(s);}
      lifeFlags.peoplePending=false;
      document.querySelector('dialog.kin[open]')?.close();
      closeGuide();closePicker();closeRing();
      prefs.autosave=false;speed=0;sim.t=720;

      // Reuse the real HUD, shared NPC world and save functions. Substitute
      // only the member list so invitations and calls can be staged directly.
      let i=0;
      const members=Array.from({length:6},(_,n)=>({id:'p'+n}));
      const ctx={state:{members},copy:structuredClone,hero:()=>members[i]};
      Object.defineProperty(household,'activeId',{get(){return members[i].id;}});
      household.resident=id=>members.some(p=>p.contactId===id);
      const book=testContacts(ctx);
      const go=next=>{book.remember(members[i]);i=next;book.activate(members[i]);};
      const world=socialState.world,abu=contactFor('friend','abu');
      abu.affinity=87;abu.kin='friend';abu.nickname='Buddie';
      abu.memories=[{t:712,title:'Memory',text:'First!'}];
      loveBook.set(abu,'dating');
      const x={id:'kin_888',name:'Chris',look:doll.normalize({...doll.PRESETS.m,name:'Chris'}),kin:'friend',affinity:95};
      socialState.contacts.push(x);peopleBook.syncWorld();
      socialState.archive.person_22={id:'person_22',name:'Test Name',memories:[{t:300,title:'Test archive',text:'A'}]};
      socialState.guest={id:'abu',phase:'scheduled',at:990,until:1200};
      Object.assign(phoneCall,{phase:'waiting',kind:'video',contactId:'abu'});
      giftCalls=[{id:'xiaoyu',lines:['A']}];
      lifeFlags.npcChatSeen={one:[1,2]};
      lifeFlags.mail={queue:[{from:'abu'},{from:null}],box:[{from:'mom',springFarm:true}],sent:3,day:0,planned:0};

      go(1);
      ok(!socialState.contacts.length,'empty contact list');
      ok(!canDial('dad')&&!canDial('friend')&&world===socialState.world,'shared world without inherited phone numbers');
      ok(!socialState.guest&&!giftCalls.length&&phoneCall.phase==='idle','pending calls and visits stay private');
      ok(!Object.keys(lifeFlags.npcChatSeen).length&&lifeFlags.mail.box.length===1&&
        !lifeFlags.mail.queue.length&&!lifeFlags.mail.sent,'personal mail separated from shared quests');
      ok(peopleBook.letter()===null,'farm invitation fallback without a mother contact');
      const first=meetWorldNpc({personId:'abu'});
      ok(first.affinity===8&&first.memories[0].title==='第一次认识'&&!first.love&&!first.nickname,'first meeting');
      first.affinity=48;first.memories[0].text='Independent';
      go(2);
      ok(!socialState.contacts.length,'another member starts empty');
      const second=meetWorldNpc({personId:'person_22'});
      ok(second.memories[0].title==='第一次认识','someone else’s archive cannot trigger a reunion');

      go(0);
      const again=contactFor('friend','abu');
      ok(again.affinity===87&&again.memories[0].text==='First!'&&again.love.stage==='dating'&&
        again.nickname==='Buddie','original affinity, nickname, memories and romance');
      ok(lifeFlags.npcChatSeen.one.length===2&&lifeFlags.mail.box.length===1&&lifeFlags.mail.queue.length===2&&
        lifeFlags.mail.sent===3,'history and letters restored');
      ok(socialState.guest.id==='abu'&&phoneCall.contactId==='abu'&&phoneCall.phase==='waiting'&&
        giftCalls[0].id==='xiaoyu','calls and guest restored');
      ok(socialState.archive.person_22.memories[0].title==='Test archive','archive restored');

      go(1);
      ok(contactFor('friend','abu').affinity===48,'second friendship preserved');
      const saved=JSON.parse(JSON.stringify(socialSnapshot()));
      restoreSocial(saved,true);book.restore(saved);
      ok(!contactFor('mom')&&socialState.contacts.length===1&&contactFor('friend','abu').affinity===48,'save while playing another member');
      ok(socialState.world.some(p=>p.id==='kin_888'&&p.name==='Chris'),'custom NPC identity retained after reload');
      const q=members[5];
      Object.assign(q,{contactId:'abu',sourceContact:first,name:'New name',look:first.look,traits:personalityOf(first)});
      book.moveIn(q);
      ok(!socialState.contacts.length&&!members[0].contacts.abu&&!meetWorldNpc({personId:'abu'}),'resident absent from external contacts');
      members.pop();book.moveOut(q);
      ok(contactFor('friend','abu').affinity===48&&members[0].contacts.abu.affinity===87&&
        !members[2].contacts.abu,'moving out restores only former acquaintances');
      go(0);
      ok(contactFor('friend','abu').name==='New name'&&contactFor('mom').affinity===96,'shared identity and original family restored');

      members.push({id:'p6'});
      for(let n=0;n<members.length;n++){
        if(n)go(n);
        const contact=meetWorldNpc({personId:'person_57'});
        ok(contact.affinity===8,'stranger to '+members[n].id);
        contact.affinity=34+n;
      }
      for(let n=0;n<members.length;n++){
        go(n);
        ok(socialState.contacts.find(c=>c.id==='person_57').affinity===34+n,'independent affinity for '+members[n].id);
      }
      return logs;
    });
    assert.deepEqual(errors,[]);
    console.log('PASS',cases.length,'household contact checks');
  }finally{await browser.close();}
})().catch(e=>{console.error(e.stack?.slice(0,1200)||e);process.exitCode=1;});
