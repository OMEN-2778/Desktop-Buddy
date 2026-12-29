// Run from the repository root. Old diary lines contain the name that was
// current when the player made the choice, not necessarily today's name.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync('prototype/demo/'+file,'utf8');
const catalog={'zh-CN':{},en:{}};
for(const part of ['labels','system']){
 const messages=JSON.parse(read('locales/'+part+'.json'));
 for(const [key,translations] of Object.entries(messages))
  for(const lang of Object.keys(catalog))catalog[lang][part+'.'+key]=translations[lang];
}
const code=read('i18n.js').replace('/*__CATALOGS__*/{}',()=>JSON.stringify(catalog));
const {diaryDisplay,buddyI18n,uiLabel,CARDS}=vm.runInNewContext(
 code+'\n'+read('cards_text.js')+'\n;({diaryDisplay,buddyI18n,uiLabel,CARDS})',
 {window:{dispatchEvent(){}},document:{documentElement:{}},CustomEvent:class{}}
);
const selection=CARDS.filter(card=>[1,2,3,4,155,156].includes(card.n));
assert.equal(selection.length,6);
let count=0;
for(const lang of ['zh-CN','en']){
 buddyI18n.apply(lang);
 for(const card of selection)for(const branch of [card.a,card.b])for(const out of branch.out){
  for(const line of [card.title,card.text,branch.label,out.text,out.say,out.mood?.name].filter(Boolean)){
   if(lang==='en')assert.doesNotMatch(uiLabel(line).replaceAll('{名字}','Jay'),/\p{Script=Han}/u);
   else assert.equal(uiLabel(line),line);
  }
  for(const name of ['Jay','小雨','$&'])for(const auto of [true,false]){
   const option=branch.label.replace(/[。.]$/,'');
   const choice=auto?'（'+name+'自己拿了主意）':'';
   const old='「'+card.title+'」'+choice+option+'——'+out.text.replace('{名字}',()=>name);
   const shown=diaryDisplay(old);
   if(lang==='en'){
    assert(shown.endsWith(uiLabel(out.text).replace('{名字}',()=>name)),shown);
    assert(shown.includes(uiLabel(option)),shown);
    assert.doesNotMatch(shown.replaceAll(name,''),/\p{Script=Han}/u);
   }else assert.equal(shown,old);
   count++;
  }
 }
}
console.log('PASS',count,'bilingual diary checks including manual and automatic choices');
