// Run against the built desktop page. The ordinary player, dialogue and
// quest paths reuse the same two DOM nodes, so check changes in both directions.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium', args:['--no-sandbox']});
  try {
    const p = await browser.newPage({viewport:{width:1650,height:1080}, reducedMotion:'reduce'});
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route('http://buddy.test/', r => r.fulfill({path:'desktop/dist/index.html', contentType:'text/html; charset=utf-8'}));
    await p.goto(process.argv[2]||'http://buddy.test/', {timeout:90000});
    await p.waitForFunction(() => typeof booted !== 'undefined' && booted);
    await p.evaluate(() => {
      lifeFlags.peoplePending=false;
      document.querySelector('dialog.kin[open]')?.close();
      closeGuide(); closePicker(); closeRing(); hidePeerSay(true);
      prefs.guided=true; prefs.autosave=false; speed=0; sim.t=720;
      Object.assign(sim,{mode:'idle',act:null,talk:null,windup:null,idleUntil:Infinity});
      socialState.nextCall=socialState.nextVisit=1e9;
      cardMoment=rollCard=rollEvents=()=>false;
    });
    const report = await p.evaluate(async () => {
      const check = (v,why) => { if(!v)throw Error(why); };
      const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
      const shown = async () => {
        for(let i=0;i<60 && peerSpeech.phase!=='visible';i++)await frame();
        check(peerSpeech.phase==='visible','Missing peer bubble');
      };
      function surface(el,glass){
        const bg=el.querySelector('.bg'), face=getComputedStyle(bg), fill=getComputedStyle(bg,'::after');
        check(el.getClientRects().length && !el.closest('[hidden]'),'Unexpected hidden dialogue');
        if(glass){
          check(face.backdropFilter.includes('blur(') && getComputedStyle(el).filter==='none','Blocked backdrop');
          check(face.clipPath.startsWith('polygon(') && fill.clipPath.includes('evenodd'),'Missing pixel capsule');
          const text=el.querySelector('span');
          check(text.scrollWidth<=text.clientWidth+1 && text.scrollHeight<=el.clientHeight,'Clipped text');
        }else{
          check(face.backdropFilter==='none' && fill.backgroundImage==='none' &&
                fill.backgroundColor==='rgb(255, 255, 255)','Expected white paper on '+el.className);
        }
      }
      function shape(box,wrap){
        const label=box.querySelector('span')||box;
        check(box.classList.contains('two')===wrap,'Wrong wrapping '+box.id+' '+box.clientWidth+'x'+box.clientHeight+' text height '+label.scrollHeight+': '+label.textContent);
        const bg=box.querySelector('.bg');
        const path=bg?getComputedStyle(bg).clipPath:getComputedStyle(box,'::before').clipPath;
        const edge=Number(path.match(/100% - (\d+)px/)?.[1]);
        check(wrap ? edge<=8 : edge>=16, 'Wrong corner: '+edge+' / '+label.textContent);
      }
      const c=contactFor('friend','abu');
      const local=()=>{showSay('聊会儿？','阿布：',c); showSay('好啊');};
      local(); await shown(); surface(peerBubble,false); surface(popSay,false);
      for(const lang of ['zh-CN','en']){
        buddyI18n.apply(lang);
        for(const zoom of [25,50,75,100]){
          setScale(zoom); fit();
          for(const ch of ['text','call','video']){
            const words=lang==='en'?"wait, did you just say seven in the morning on a Saturday?":'等等，你刚才说的是周六早上七点？';
            showSay(words,'阿布：',c,ch); showSay(words,'',null,ch);
            check(peerHud.dataset.channel===ch,'Wrong handset');
            surface(peerBubble,true); surface(popSay,true);
            check(getComputedStyle(peerBubble).getPropertyValue('--chat-paper')!==getComputedStyle(popSay).getPropertyValue('--chat-paper'),'Missing mint reply');
            check(peerBubble.getBoundingClientRect().bottom<=popSay.getBoundingClientRect().top,'Rows overlap');
          }
        }
      }
      setScale(25); fit();
      const long='are you seriously asking me to get out of bed before 7 on a saturday?';
      showSay(long,'Abu: ',c,'text'); showSay('okay fine, how about 7:01 then?','',null,'text');
      shape(peerBubble,true); shape(popSay,false);
      showSay('ok','Abu: ',c,'text'); showSay('wait, are you asking me to get up at seven?','',null,'video');
      shape(peerBubble,false); shape(popSay,true);
      setScale(50); fit(); shape(popSay,false);
      showSay('one\ntwo'); shape(popSay,true); surface(popSay,false);
      buddyI18n.apply('zh-CN'); setScale(50); fit();
      const speech=createStorySpeech({view});
      speech.show('阿布','明天见？',{asNpc:true,medium:'text',special:false,choices:[{label:'好啊'},{label:'下次吧'}]});
      surface(peerBubble,false);
      for(const b of speech.choices.children){surface(b,false);shape(b,false);}
      speech.show('阿布','明天见？',{asNpc:true,medium:'text',choices:[{label:long+' '+long},{label:'好啊'}]});
      shape(speech.choices.firstChild,true); shape(speech.choices.lastChild,false);
      speech.show('阿布','出发吧',{asNpc:true,medium:'call'}); surface(peerBubble,false);
      speech.show(nameOf(),'好，走吧',{medium:'call'}); surface(popSay,false);
      speech.hide();
      showVisitOffer(c,null,true); await shown(); surface(peerBubble,false); closeSocialSheet();
      showSay('喂','阿布：',c,'call'); surface(peerBubble,true);
      local(); surface(peerBubble,false); surface(popSay,false);
      hidePeerSay(true); setDiaryUnfolded(true);
      const entry=diaryBox.querySelector('span');
      // The smaller journal type can fit two lines in a normal row.
      for(const zoom of [25,50,75,100]){
        setScale(zoom); fit();
        for(const lines of [1,2,3,2,1]){
          entry.textContent=Array(lines).fill('日记 / Journal').join('\n');
          fitDiary();
          shape(diaryBox,lines>2);
          check(entry.scrollHeight<=diaryBox.clientHeight,'Clipped diary summary');
        }
      }
      setScale(25); fit();
      entry.textContent='和阿布约好明天去公园散步。早上九点在门口碰头，顺路买两杯豆浆。';
      fitDiary(); shape(diaryBox,false);
      check(textWraps(entry) && !textWraps(entry,entry.scrollHeight,2),'Natural two-line entry');
      entry.textContent=long.repeat(3); fitDiary(); shape(diaryBox,true);
      entry.textContent='hi'; fitDiary(); shape(diaryBox,false);
      setScale(50); fit();
      const npc=makeNpcPill(widget);
      npc.style.maxWidth='110px'; npc.textContent=long;
      await frame(); await frame(); check(npc.classList.contains('two'),'NPC paragraph');
      npc.textContent='hi';
      await frame(); await frame(); check(!npc.classList.contains('two'),'NPC one-liner');
      npc.remove();
      questBoard.open();
      questBoard.detail({title:'test',kind:'scroll',done:true,log:[
        {title:'test',lines:[['阿布',long.repeat(3)],[nameOf(),'hi']]}
      ]});
      await frame(); await frame();
      const quotes=[...questBoard.panel.querySelectorAll('.qb-say span')];
      check(quotes.length===2 && quotes[0].classList.contains('two') &&
            !quotes[1].classList.contains('two'),'Quest history shapes');
      questBoard.close();
      showUpdate(long.repeat(3),{later:false});
      check(updEl.style.getPropertyValue('--up-o')===roundClip(6,2),'Multiline update');
      showUpdate('ok',{later:false});
      check(updEl.style.getPropertyValue('--up-o')===roundClip(Math.floor(updEl.offsetHeight/4),2),'Short update');
      hideUpdate();
      return getComputedStyle(diaryBox).backdropFilter;
    });
    assert.equal(report,'none');
    assert.deepEqual(errors,[]);
    console.log('PASS: both speech rows, 3 channels, 2 languages, 4 zooms, local/quest/choice/visit speech, diary, NPC, quest history, update notice, single & multiline corners');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
