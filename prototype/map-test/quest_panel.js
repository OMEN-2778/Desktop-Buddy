// 任务 panel (owner 2026-11-03), game-shell test page only (never make_demo.py / releases).
// Like 人脉: hovering the diary button slides a 任务 button out to its left; hovering that opens one big
// panel on the right, from above the diary row down to the house's bottom. Unfinished quests first:
// a big title, then a small line with what to do now. Sources register with questBoard.add(fn).
const questBoard=(function(){
 const questText = (key, vars) => buddyI18n.text("quests." + key, vars);
 const sources=[];
 const css=`
.quest-trigger{position:absolute;z-index:18;width:48px;height:48px;margin:0;padding:8px;border:0;background:none;box-shadow:none;border-radius:0;cursor:pointer;opacity:0;visibility:hidden;pointer-events:none;
 transform:translateX(-46px) scale(.7);transition:transform .46s var(--hud-spring),opacity .18s,visibility 0s .46s;isolation:isolate;filter:drop-shadow(2px 2px 0 var(--shadow,#0002))}
.quest-trigger::before,.quest-trigger::after{content:"";position:absolute;pointer-events:none}
.quest-trigger::before{inset:0;z-index:-2;background:var(--ring,#bebdcc);clip-path:var(--hud-circle-clip)}
.quest-trigger::after{inset:2px;z-index:-1;background:#fff4c4;clip-path:var(--hud-circle-in);box-shadow:inset 0 2px 0 #fff,inset 0 -2px 0 #e2c98f}
.quest-trigger img{display:block;width:32px;height:32px;image-rendering:pixelated;transition:translate .12s var(--hud-settle)}
.quest-trigger:hover{background:none}.quest-trigger:hover img{translate:0 -1px}.quest-trigger:active img{translate:0 2px}
.moodrow.quest-ready .quest-trigger,.moodrow.quests-open .quest-trigger,.quest-trigger:focus-visible{z-index:23;pointer-events:auto;transform:translateX(-62px) scale(1);opacity:1;visibility:visible;transition-delay:0s}
.quest-trigger b{position:absolute;right:-2px;top:-2px;min-width:16px;height:16px;padding:0 3px;font:700 11px/16px var(--font);color:#fff;background:#d9534f;
 clip-path:var(--hud-small-clip);animation:qbPulse 1.6s ease-in-out infinite}
.quest-trigger b:empty{display:none}
.house-col>.quest-trigger{position:relative;left:auto!important;top:auto!important;justify-self:start;margin-top:6px;display:inline-flex;align-items:center;gap:6px;width:auto;min-height:44px;height:auto;padding:6px 12px;border:2px solid var(--edge);border-radius:10px;background:#fff4c4;color:var(--ink);font:inherit;transform:none;opacity:1;visibility:visible;pointer-events:auto}
.house-col>.quest-trigger::before{content:none}
.house-col>.quest-trigger::after{content:attr(aria-label);position:static;inset:auto;z-index:auto;clip-path:none;background:none;box-shadow:none}
.house-col>.quest-trigger img{width:24px;height:24px}
.moodrow.quest-peek .quest-trigger img{animation:qb-peek .5s var(--hud-settle,ease-out)}@keyframes qb-peek{0%{scale:.6;rotate:-12deg}60%{scale:1.15;rotate:6deg}100%{scale:1;rotate:0deg}}
.quest-bridge{position:absolute;z-index:22;width:72px;height:52px;display:none}
.moodrow.quest-ready .quest-bridge,.moodrow.quests-open .quest-bridge{display:block}
.quest-panel{position:absolute;z-index:70;padding:14px 14px 12px;opacity:0;visibility:hidden;pointer-events:none;isolation:isolate;color:var(--ink);
 transform:translateX(-14px) scale(.97);transform-origin:0 18%;transition:transform .44s var(--hud-spring),opacity .2s,visibility 0s .44s;filter:drop-shadow(3px 3px 0 var(--shadow,#0002));
 display:flex;flex-direction:column;gap:10px}
.quest-panel::before,.quest-panel::after{content:"";position:absolute;pointer-events:none}
.quest-panel::before{inset:0;z-index:-2;background:var(--edge);clip-path:var(--hud-panel-clip)}
.quest-panel::after{inset:2px;z-index:-1;background:var(--panel);clip-path:var(--hud-panel-in);box-shadow:inset 0 2px 0 var(--bevel-hi),inset 0 -2px 0 var(--bevel-lo)}
.quest-panel.on{opacity:1;visibility:visible;pointer-events:auto;transform:none;transition-delay:0s}
.quest-tail{position:absolute;left:-12px;top:20px;width:14px;height:20px;background:var(--edge);clip-path:polygon(100% 0,10px 0,10px 2px,8px 2px,8px 4px,6px 4px,6px 6px,4px 6px,4px 8px,2px 8px,2px 12px,4px 12px,4px 14px,6px 14px,6px 16px,8px 16px,8px 18px,10px 18px,10px 20px,100% 20px)}
.quest-tail::after{content:"";position:absolute;inset:2px -2px 2px 2px;background:var(--panel);clip-path:inherit}
.qb-head{display:flex;align-items:center;gap:10px;padding:0 4px 8px;border-bottom:2px dashed var(--bevel-lo)}
.qb-head img{width:32px;height:32px;image-rendering:pixelated}
.qb-head h3{margin:0;font:700 calc(20px * var(--fs,1))/1.1 var(--font);letter-spacing:2px}
.qb-head small{margin-left:auto;color:var(--muted);font-size:calc(12px * var(--fs,1))}
.qb-head small i{font-style:normal;color:#b5452f;font-weight:700}
.qb-list{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:8px;padding:2px 6px 4px 2px;scrollbar-width:thin;scrollbar-color:var(--bevel-lo) transparent;overscroll-behavior:contain}
.qb-group{flex:none;min-width:0}
.qb-group summary{display:flex;align-items:center;gap:8px;min-height:34px;padding:3px 8px;box-sizing:border-box;cursor:pointer;list-style:none;color:#563e30;font:700 var(--ui-font-label,14px)/1.3 var(--font);border-radius:4px;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.qb-group summary::-webkit-details-marker{display:none}
.qb-group summary::before{content:"";width:8px;height:8px;flex:none;background:#886743;clip-path:polygon(18% 0,100% 50%,18% 100%)}
.qb-group[open]>summary::before{transform:rotate(90deg)}
.qb-group summary::after{content:"";flex:1;height:1px;background:#d4c6b6}
@media (hover:hover){.qb-group summary:hover{background:#f2eadf}}
.qb-group summary:active{background:#ece0d0}
.qb-group summary:focus-visible{outline:2px solid #886743;outline-offset:-2px}
.qb-group-body{display:grid;gap:6px;padding:2px 8px 4px 24px}
.qb-card{cursor:pointer;position:relative;isolation:isolate;display:grid;grid-template-columns:var(--qb-ico,32px) minmax(0,1fr) auto;grid-template-rows:auto auto;align-content:center;align-items:center;gap:1px 10px;height:var(--qb-h,54px);padding:0 calc(var(--qb-h,54px) / 2 - 4px) 0 calc(var(--qb-h,54px) / 2 - 8px);flex:none;
 opacity:0;translate:0 8px;transition:translate .25s var(--hud-settle),filter .2s}
.qb-card::before,.qb-card::after{content:"";position:absolute;pointer-events:none}
.qb-card::before{inset:0;z-index:-2;background:var(--qb-edge,var(--bevel-lo));clip-path:var(--qb-clip)}
.qb-card::after{inset:2px;z-index:-1;background:var(--qb-bg,var(--panel-2));clip-path:var(--qb-in);box-shadow:inset 0 2px 0 var(--bevel-hi)}
.quest-panel.on .qb-card{animation:qbIn .42s var(--hud-spring) forwards;animation-delay:calc(.06s + var(--i) * .05s)}
.qb-card.live{--qb-edge:#c79a52;--qb-bg:#fff8dc}
.qb-card.live:hover{translate:0 -2px;--qb-edge:#b5452f}
.qb-card.done{--qb-bg:var(--panel);filter:saturate(.35)}
.qb-ico{grid-row:1/3;width:var(--qb-ico,32px);height:var(--qb-ico,32px);display:grid;place-items:center;position:relative}
.qb-ico img{width:var(--qb-ico,32px);height:var(--qb-ico,32px);image-rendering:pixelated}
.qb-card.live.new .qb-ico img{animation:qbBob 1.4s ease-in-out infinite}
.qb-card strong{font:700 calc(var(--qb-t,17px) * var(--fs,1))/1.2 var(--font);min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.qb-card.done strong{color:var(--muted);text-decoration:line-through 2px #b9b6c8}
.qb-card p{grid-column:2;margin:0;font-size:calc(var(--qb-s,13px) * var(--fs,1));line-height:1.3;color:var(--muted);display:flex;align-items:center;gap:6px;min-width:0;white-space:nowrap;overflow:hidden}
.qb-card.live p{color:#7a5a2c}
.qb-card.live p::before{content:"";flex:none;width:6px;height:8px;background:#c4632f;clip-path:polygon(0 0,2px 0,2px 2px,4px 2px,4px 4px,6px 4px,6px 4px,4px 4px,4px 6px,2px 6px,2px 8px,0 8px);animation:qbNudge 1.2s ease-in-out infinite}
.qb-tags{grid-row:1/3;grid-column:3;display:flex;align-items:center;gap:8px}
.qb-tags span{height:20px;padding:0 10px;font-size:calc(12px * var(--fs,1));line-height:20px;white-space:nowrap;color:#fff;background:#7aa86a;clip-path:var(--qb-pill)}
.qb-sep{display:flex;align-items:center;gap:8px;color:var(--muted);font-size:calc(12px * var(--fs,1));margin:4px 2px 0;opacity:0}
.quest-panel.on .qb-sep{animation:qbIn .42s var(--hud-spring) forwards;animation-delay:calc(.06s + var(--i) * .05s)}
.qb-sep::after{content:"";flex:1;border-top:2px dotted var(--bevel-lo)}
.qb-tags em{rotate:-8deg;padding:0 6px;font:700 12px/18px var(--font);font-style:normal;color:#b5452f;border:2px solid #b5452f;opacity:.75}
.qb-card.done .qb-tags span{background:#a9a6b8}
.quest-panel.compact{padding:10px 10px 8px;gap:6px;--qb-h:40px;--qb-ico:16px;--qb-t:14px;--qb-s:11px}
.quest-panel.compact .qb-head{padding-bottom:5px}.quest-panel.compact .qb-head img{width:16px;height:16px}.quest-panel.compact .qb-head h3{font-size:calc(16px * var(--fs,1))}
.quest-panel.compact .qb-list{gap:5px}.quest-panel.compact .qb-tags span{height:16px;line-height:16px;padding:0 6px;font-size:calc(12px * var(--fs,1))}.quest-panel.compact .qb-tags em{font-size:11px;line-height:14px}
.qb-empty{margin:auto;text-align:center;color:var(--muted);font-size:calc(14px * var(--fs,1));line-height:1.8}
.qb-log{height:20px;margin:0;padding:0 9px;border:0;box-shadow:none;background:var(--bevel-lo);color:var(--ink);font:700 calc(11px * var(--fs,1))/20px var(--font);clip-path:var(--qb-pill);cursor:pointer}
.qb-log:hover{background:#d8d5e4}
.qb-tip{position:absolute;z-index:5;max-width:80%;padding:6px 12px;font-size:calc(13px * var(--fs,1));line-height:1.4;color:#fff;background:linear-gradient(#6f9ed8,#4f7fc0);border:2px solid #34588d;
 box-shadow:2px 2px 0 #0002;pointer-events:none;animation:qbTip .22s var(--hud-spring,ease-out)}
.qb-tip.ok{background:linear-gradient(#8cc67a,#68a85a);border-color:#4b7d40}
.qb-tip::after{content:"";position:absolute;left:18px;top:-8px;border:6px solid transparent;border-bottom-color:inherit;border-top:0}
.qb-tip.out{opacity:0;transition:opacity .25s}
@keyframes qbTip{from{opacity:0;translate:0 6px}to{opacity:1;translate:0 0}}
.qb-card:focus-visible{outline:2px dashed var(--focus,#3c6e91);outline-offset:2px}
.qb-list,.qb-detail{transition:opacity .22s,translate .32s var(--hud-settle)}
.quest-panel.detail .qb-list{opacity:0;translate:-24px 0;pointer-events:none;position:absolute;visibility:hidden}
.qb-detail{display:none;flex:1;min-height:0;flex-direction:column;gap:8px;opacity:0;translate:24px 0}
.quest-panel.detail .qb-detail{display:flex;animation:qbSlide .34s var(--hud-spring) forwards}
.qb-dhead{display:flex;align-items:center;gap:10px;padding:0 2px}
.qb-back{height:28px;margin:0;padding:0 14px 0 10px;border:0;box-shadow:none;background:var(--bevel-lo);color:var(--ink);font:700 calc(13px * var(--fs,1)) var(--font);clip-path:var(--qb-pill-b);cursor:pointer;transition:translate .15s}
.qb-back:hover{background:#d8d5e4;translate:-2px 0}
.qb-dhead img{width:32px;height:32px;image-rendering:pixelated}
.qb-dhead h4{margin:0;font:700 calc(18px * var(--fs,1))/1.2 var(--font);flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.qb-dhead span{height:20px;padding:0 10px;font-size:calc(12px * var(--fs,1));line-height:20px;color:#fff;background:#7aa86a;clip-path:var(--qb-pill)}
.qb-tl{flex:1;min-height:0;overflow-y:auto;padding:4px 8px 6px 22px;position:relative;scrollbar-width:thin;scrollbar-color:var(--bevel-lo) transparent;overscroll-behavior:contain}
.qb-ent{position:relative;margin-bottom:12px;opacity:0;translate:0 8px}
.quest-panel.detail .qb-ent{animation:qbIn .4s var(--hud-spring) forwards;animation-delay:calc(.12s + var(--i) * .06s)}
.qb-ent::before{content:"";position:absolute;left:-15px;top:6px;bottom:-14px;width:2px;background:repeating-linear-gradient(var(--bevel-lo) 0 4px,transparent 4px 7px)}
.qb-ent:last-child::before{display:none}
.qb-ent::after{content:"";position:absolute;left:-19px;top:3px;width:10px;height:10px;background:#c79a52;clip-path:polygon(2px 0,8px 0,8px 2px,10px 2px,10px 8px,8px 8px,8px 10px,2px 10px,2px 8px,0 8px,0 2px,2px 2px)}
.qb-ent.now::after{background:#d9534f;animation:qbPulse 1.6s ease-in-out infinite}
.qb-ent h5{margin:0 0 6px;font:700 calc(13px * var(--fs,1)) var(--font);color:#7a5a2c}
.qb-ent h5 small{font-weight:400;color:var(--muted);margin-right:6px}
.qb-say{display:flex;flex-direction:column;align-items:flex-start;margin:0 0 4px;max-width:86%}
.qb-say b{font-size:calc(11px * var(--fs,1));color:var(--muted);font-weight:500;margin:0 0 1px 8px}
.qb-say span{display:block;padding:5px 12px;font-size:calc(13px * var(--fs,1));line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;background:#fff;clip-path:var(--clip-btn,var(--qb-bubble))}
.qb-say.me{margin-left:auto;align-items:flex-end}.qb-say.me b{margin:0 8px 1px 0}
.qb-pick{margin:2px 0 6px auto;width:max-content;max-width:86%;padding:2px 10px;font-size:calc(12px * var(--fs,1));color:#b5452f;border:2px dashed #e0b58a}
/* Let English card copy use the full row. Keep icon and metadata
   separately aligned on narrow desktop and touch displays. */
:root:lang(en) .qb-card{height:auto;min-height:var(--qb-h,54px);padding-block:6px;grid-template-columns:var(--qb-ico,32px) minmax(0,1fr);grid-template-rows:auto auto auto;row-gap:3px}
:root:lang(en) .qb-ico{grid-row:1/4}
:root:lang(en) .qb-card :is(p,strong),:root:lang(en) .qb-dhead h4{white-space:normal;overflow-wrap:anywhere;line-height:1.25}
:root:lang(en) .qb-tags{grid-area:3/2;flex-wrap:wrap;gap:4px}
:root:lang(en) .qb-tags:empty{display:none}
:root:lang(en) :is(.qb-tags,.qb-dhead) span{height:auto;white-space:normal;max-width:100%;box-sizing:border-box;text-align:center}
:root:lang(en) .qb-dhead{flex-wrap:wrap;gap:4px 8px}
:root:lang(en) .qb-dhead h4{flex-basis:45%}
.qb-letter{position:relative;margin:6px 4px 10px;padding:8px 14px 10px;background:#fbf3dc repeating-linear-gradient(transparent 0 19px,#e6d6ae 19px 20px);background-position:0 6px;
 font:calc(13px * var(--fs,1))/20px var(--font);color:#4a3a28;white-space:pre-line;box-shadow:2px 2px 0 #d6c29a,inset 0 0 0 2px #e6d6ae;rotate:-.6deg}
.qb-letter i{display:block;font-style:normal;font-size:calc(11px * var(--fs,1));color:#a4865a;margin-bottom:2px}
.qb-letter::after{content:"";position:absolute;right:10px;top:-5px;width:22px;height:9px;background:#e8d39a;opacity:.85;rotate:6deg}
.qb-nolog{color:var(--muted);font-size:calc(13px * var(--fs,1));padding:4px 0}
.quest-panel.compact .qb-say span{font-size:calc(11px * var(--fs,1));padding:3px 9px}.quest-panel.compact .qb-letter{font-size:calc(11px * var(--fs,1));line-height:17px}
.quest-panel.compact .qb-dhead h4{font-size:calc(14px * var(--fs,1))}.quest-panel.compact .qb-back{height:22px;font-size:11px}
@keyframes qbSlide{to{opacity:1;translate:0 0}}
@media (prefers-reduced-motion:reduce){.qb-detail,.qb-ent,.qb-list{animation:none!important;transition:none!important;opacity:1;translate:none}}
@keyframes qbIn{to{opacity:1;translate:0 0}}
@keyframes qbBob{50%{translate:0 -2px}}
@keyframes qbNudge{50%{translate:2px 0}}
@keyframes qbPulse{50%{scale:1.12}}
@media (prefers-reduced-motion:reduce){.quest-trigger,.quest-panel,.qb-card,.qb-sep{transition:none!important;animation:none!important;opacity:1;translate:none}.quest-trigger b,.quest-trigger img,.qb-card img,.qb-card p::before{animation:none!important}}

.qb-ent h5 img{width:16px;height:16px;image-rendering:pixelated;vertical-align:-3px;margin-right:5px}
.quest-panel.compact .qb-dhead img{width:16px;height:16px}`;
 document.head.append(Object.assign(document.createElement('style'),{textContent:css}));
 // pixel icons: art/src/concept/quest_icons.py (16x16, shown at 2x), injected by make_season_game_test.py as QUEST_ICONS
 const OLD={funny:'smile',sad:'drop',mystery:'lens',home:'house'};
 function iconCanvas(name){const im=new Image();im.alt='';im.width=im.height=16;im.src=QUEST_ICONS[name]||QUEST_ICONS[OLD[name]]||QUEST_ICONS.scroll;return im;}
 // ---------------------------------------------------------------- DOM
 const moodrow=document.getElementById('moodrow'),diary=document.getElementById('diary'),col=moodrow.parentElement;
 const trigger=document.createElement('button');trigger.type='button';trigger.className='quest-trigger';trigger.id='questTrigger';trigger.setAttribute('aria-label','任务');trigger.title='任务';
 trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls','questPanel');trigger.append(iconCanvas('scroll'),document.createElement('b'));
 const bridge=document.createElement('i');bridge.className='quest-bridge';bridge.setAttribute('aria-hidden','true');
 moodrow.append(bridge,trigger);
 const touchInput=matchMedia('(any-pointer: coarse), (hover: none)');
 function mountTrigger(){
  const host=touchInput.matches&&!document.documentElement.classList.contains('m')?col:moodrow;
  if(trigger.parentElement!==host)host.append(trigger);
 }
 mountTrigger();touchInput.addEventListener('change',mountTrigger);
 const panel=document.createElement('section');panel.className='quest-panel';panel.id='questPanel';panel.setAttribute('aria-label','任务');panel.setAttribute('aria-hidden','true');panel.inert=true;
 panel.innerHTML='<i class="quest-tail" aria-hidden="true"></i><header class="qb-head"><h3>任务</h3><small></small></header><div class="qb-list"></div><div class="qb-detail" role="region" aria-label="任务回顾"></div>';
 panel.querySelector('.qb-head').prepend(iconCanvas('scroll'));col.append(panel);
 const list=panel.querySelector('.qb-list'),detailEl=panel.querySelector('.qb-detail'),count=panel.querySelector('.qb-head small');
 function translateQuests(){
  trigger.title=trigger.ariaLabel=panel.ariaLabel=panel.querySelector('h3').textContent=hudText('quests');
  detailEl.ariaLabel=hudText('recap');
  if(panel.classList.contains('on'))fill();
 }
 window.addEventListener('buddy:language',translateQuests);
 translateQuests();
 function place(){   // trigger: left of the diary circle; panel: right of it, from the diary's top to the house's bottom
  const mr=moodrow.getBoundingClientRect(),dr=diary.getBoundingClientRect(),cr=col.getBoundingClientRect(),vr=view.getBoundingClientRect();
  trigger.style.left=(dr.left-mr.left)+'px';trigger.style.top=(dr.top-mr.top+(dr.height-48)/2)+'px';
  bridge.style.left=(dr.left-mr.left-66)+'px';bridge.style.top=(dr.top-mr.top)+'px';
  const top=dr.top-cr.top-6,left=dr.left-cr.left-6;
  const compact=vr.height<200;panel.classList.toggle('compact',compact);// Title and objective occupy separate lines, even in compact mode.
  const n=compact?5:6,[po]=pill(compact?16:20);
  panel.style.setProperty('--qb-clip',roundClip(n,2));panel.style.setProperty('--qb-in',roundClip(n-1,2));panel.style.setProperty('--qb-pill',po);panel.style.setProperty('--qb-pill-b',pill(compact?22:28)[0]);panel.style.setProperty('--qb-bubble',roundClip(4,2));
  Object.assign(panel.style,{top:top+'px',left:left+'px',width:(vr.right-cr.left-left)+'px',height:(vr.bottom-cr.top-top+6)+'px'});
 }
 // ---------------------------------------------------------------- content
 const pill=h=>[roundClip(Math.max(1,Math.round(h/4)),2),roundClip(Math.max(1,Math.round((h-4)/4)),2)];   // capsule: radius = half the height, 2px pixel steps
 const all=()=>sources.flatMap(f=>{try{return f()||[];}catch(e){console.error(e);return [];}});
 const expanded=new Map();
 function fill(){panel.classList.remove('detail');const qs=all(),live=qs.filter(q=>!q.done&&!q.offer),done=qs.filter(q=>q.done);
  for(const group of list.querySelectorAll('details'))expanded.set(group.dataset.group,group.open);
  count.innerHTML=qs.length?`${hudText('active')} <i>${live.length}</i> · ${hudText('done')} ${done.length}`:'';list.replaceChildren();let i=0;
  const card=q=>{const c=document.createElement('div');c.className='qb-card '+(q.done?'done':'live')+(q.isNew?' new':'');c.setAttribute('role','listitem');c.style.setProperty('--i',i++);
   const ico=document.createElement('span');ico.className='qb-ico';ico.append(iconCanvas(q.kind));
   const t=document.createElement('strong');t.textContent=q.title;const p=document.createElement('p');p.textContent=q.done?(q.end||uiLabel('完成了')):q.step;
   const tags=document.createElement('span');tags.className='qb-tags';
   if(q.done){const st=document.createElement('em');st.textContent=uiLabel('完成');tags.append(st);}
   if(q.place){const s=document.createElement('span');s.textContent=uiLabel(q.place);tags.append(s);}
   // owner 2026-11-10: clicking a live quest sends her there; if she can't go yet, a bubble says why (the panel stays open)
   const act=q.go&&!q.done?()=>go(q,c):()=>detail(q);
   if(q.go&&!q.done&&q.log?.length){const b=document.createElement('button');b.type='button';b.className='qb-log';b.textContent=uiLabel('记录');b.onclick=e=>{e.stopPropagation();detail(q);};tags.prepend(b);}
   c.tabIndex=0;c.onclick=act;c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act();}};
   c.append(ico,t,tags,p);
   if(q.theme==='liwei-repair'){
    c.dataset.theme=q.theme;
    const fx=document.createElement('span');fx.className='rw-card-fx';fx.setAttribute('aria-hidden','true');
    for(const [i,x,y] of [[0,18,70],[1,32,20],[2,47,78],[3,62,14],[4,75,65],[5,88,23],[6,94,63]]){
     const dot=document.createElement('i');dot.style.setProperty('--x',x+'%');dot.style.setProperty('--y',y+'%');
     dot.style.setProperty('--delay',-(i*.53)+'s');fx.append(dot);
    }
    c.append(fx);
   }
   return c;};
  for(const [key,title] of [['liwei-special','特殊任务'],['liwei','栗尾市故事'],['side','支线任务'],['cedar-offer','雪松镇 · 可接委托']]){
   const members=qs.filter(q=>(q.group||'side')===key);
   if(key!=='side'&&!members.length)continue;
   const group=document.createElement('details');
   group.className='qb-group';group.dataset.group=key;
   group.open=expanded.get(key)??members.length>0;
   const heading=document.createElement('summary');
   heading.textContent=uiLabel(title);
   const body=document.createElement('div');body.className='qb-group-body';body.setAttribute('role','list');
   for(const q of members.filter(q=>!q.done))body.append(card(q));
   const finished=members.filter(q=>q.done);
   if(finished.length){
    const sep=document.createElement('div');sep.className='qb-sep';sep.style.setProperty('--i',i++);sep.textContent=uiLabel('已完成');body.append(sep);
    for(const q of finished)body.append(card(q));
   }
   if(!members.length){const empty=document.createElement('p');empty.className='qb-empty';empty.textContent=uiLabel('暂无任务');body.append(empty);}
   group.append(heading,body);list.append(group);
  }
 }
 let tipEl=null,tipT=0;
 function tip(card,text,ok){tipEl?.remove();clearTimeout(tipT);const t=document.createElement('div');t.className='qb-tip'+(ok?' ok':'');t.textContent=text;panel.append(t);
  const pr=panel.getBoundingClientRect(),cr=card.getBoundingClientRect();t.style.left=Math.max(8,cr.left-pr.left+20)+'px';t.style.top=(cr.bottom-pr.top+6)+'px';tipEl=t;
  tipT=setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),250);},ok?1600:3200);}
 function go(q,card){let r;try{r=q.go();}catch(e){console.warn('quest go',e);r=uiLabel('现在去不了');}
  if(typeof r==='string')tip(card,r,false);else tip(card,typeof r?.say==='string'?r.say:uiLabel('这就过去～'),true);}
 // ---------------------------------------------------------------- one quest, replayed: what happened, what was said, letters
 function detail(q){const me=typeof nameOf==='function'?nameOf():'我',E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
  detailEl.replaceChildren();const head=E('div','qb-dhead'),back=E('button','qb-back',uiLabel('‹ 返回'));back.type='button';back.onclick=()=>{panel.classList.remove('detail');list.querySelector('.qb-card')?.focus({preventScroll:true});};
  head.append(back,iconCanvas(q.kind),E('h4',null,q.title));if(q.place)head.append(E('span',null,uiLabel(q.place)));
  const tl=E('div','qb-tl'),entries=q.log||[];let i=0;
  for(const ent of entries){const box=E('section','qb-ent');box.style.setProperty('--i',i++);const h=E('h5');if(Number.isFinite(ent.day))h.append(E('small',null,questText('day',{day:ent.day+1})));if(ent.icon)h.append(iconCanvas(ent.icon));h.append(document.createTextNode(ent.title||''));box.append(h);
   let last=null;for(const ln of ent.lines){
    if(ln.letter||ln[0]==='>')last=null;
    if(ln.letter){const l=E('div','qb-letter');l.append(E('i',null,ln.letter),document.createTextNode(ln.text));box.append(l);continue;}
    if(ln[0]==='>'){box.append(E('div','qb-pick',questText('chose',{choice:ln[1]})));continue;}
    const row=E('div','qb-say'+(ln[0]===me?' me':''));if(ln[0]!==last)row.append(E('b',null,ln[0]));const text=E('span',null,ln[1]);
    watchTextFrame(text);row.append(text);box.append(row);last=ln[0];}
   tl.append(box);}
  if(!q.done){const now=E('section','qb-ent now');now.style.setProperty('--i',i++);const h=E('h5');h.append(E('small',null,questText('now')),document.createTextNode(q.step||''));now.append(h);tl.append(now);}
  else{const end=E('section','qb-ent');end.style.setProperty('--i',i++);const h=E('h5');h.append(E('small',null,questText('outcome')),document.createTextNode(q.end||uiLabel('完成了')));end.append(h);tl.append(end);}
  if(!entries.length)tl.prepend(E('p','qb-nolog',questText('noLog')));
  detailEl.append(head,tl);panel.classList.remove('detail');void panel.offsetWidth;panel.classList.add('detail');back.focus({preventScroll:true});
  requestAnimationFrame(()=>{tl.scrollTop=0;});}
 function badge(){const n=all().filter(q=>!q.done&&q.isNew).length;trigger.querySelector('b').textContent=n?String(n):'';}
 setInterval(badge,1500);
 // a new quest (owner 2026-11-03): the 任务 button slides out for a second with the quest sound, then tucks back.
 // Waits until the story talk that gave it has closed; quests already in a loaded save do not announce.
 let known=null,peekT=0,pending=false;
 function peek(){pending=false;place();moodrow.classList.add('quest-ready','quest-peek');try{gameAudio.sound('infei-quest',.5);}catch(e){}
  clearTimeout(peekT);peekT=setTimeout(()=>{moodrow.classList.remove('quest-peek');if(!isOpen&&!trigger.matches(':hover'))queueHide();},1000);}
 setInterval(()=>{if(typeof booted==='undefined'||!booted)return;const ids=all().filter(q=>!q.done&&!q.offer).map(q=>q.id);   // offered ("!") is not taken yet
  if(!known){known=new Set(ids);return;}
  for(const id of ids)if(!known.has(id)){known.add(id);pending=true;}
  if(pending&&!(typeof storySpeechOpen==='function'&&storySpeechOpen())&&!wiping)peek();},400);
 // ---------------------------------------------------------------- open / close (人脉 timings)
 let closeT=0,hideT=0,isOpen=false;
 function reveal(){clearTimeout(hideT);place();moodrow.classList.add('quest-ready');}
 function queueHide(){clearTimeout(hideT);hideT=setTimeout(()=>{if(!isOpen)moodrow.classList.remove('quest-ready');},300);}
 // a quest she has taken and not finished keeps the button out (owner 2026-11-04: after an update players thought
 // their quests were gone, the button only showed on hover or for a second when a quest arrived)
 function active(){try{return all().some(q=>!q.done&&!q.offer);}catch(e){return false;}}
 // owner 2026-11-05: like the settings gear, it tucks back once the pointer leaves (a new quest still peeks out)
 setInterval(()=>{if(typeof booted==='undefined'||!booted)return;if(!isOpen&&!trigger.matches(':hover')&&!diary.matches(':hover')&&!peerHud.matches(':hover')&&!bridge.matches(':hover')&&!moodrow.classList.contains('quest-peek'))queueHide();},1000);
 function setOpen(on){clearTimeout(closeT);clearTimeout(hideT);if(on===isOpen)return;isOpen=on;
  if(on){if(typeof phoneHolds==='function'&&phoneHolds()){isOpen=false;return;}reveal();try{setContactsOpen(false);setDiaryOpen(false);setNeedsOpen(false);}catch(e){}fill();badge();}
  moodrow.classList.toggle('quests-open',on);panel.classList.toggle('on',on);panel.inert=!on;panel.setAttribute('aria-hidden',String(!on));trigger.setAttribute('aria-expanded',String(on));
  if(!on)queueHide();}
 function queueClose(){clearTimeout(closeT);closeT=setTimeout(()=>setOpen(false),280);}
 for(const row of [diary,peerHud]){
  row.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')reveal();});
  row.addEventListener('pointerleave',queueHide);
 }
 bridge.addEventListener('pointerenter',()=>clearTimeout(hideT));bridge.addEventListener('pointerleave',queueHide);
 trigger.addEventListener('pointerenter',e=>{reveal();if(e.pointerType==='mouse'&&trigger.parentElement===moodrow)setOpen(true);});
 trigger.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&trigger.parentElement===moodrow)queueClose();});
 trigger.addEventListener('focus',reveal);trigger.addEventListener('click',()=>setOpen(!isOpen));
 panel.addEventListener('pointerenter',()=>{clearTimeout(closeT);clearTimeout(hideT);});
 panel.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')queueClose();});
 document.addEventListener('pointerdown',e=>{if(isOpen&&!panel.contains(e.target)&&!trigger.contains(e.target))setOpen(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen){if(panel.classList.contains('detail'))panel.classList.remove('detail');else{setOpen(false);trigger.focus();}}});
 window.addEventListener('resize',()=>{if(isOpen||moodrow.classList.contains('quest-ready'))place();});
 return {add:f=>sources.push(f),detail,open:()=>setOpen(true),close:()=>setOpen(false),fill,get isOpen(){return isOpen;},get count(){return all().filter(q=>!q.offer).length;},panel,trigger};   // count: the 手机版 shows the button whenever there is one
})();
window.questBoard=questBoard;
