// Offline catalogs are validated and bundled by make_demo.py. Never store translated strings as IDs.
const buddyI18n = window.buddyI18n = (() => {
  const catalogs = /*__CATALOGS__*/{};
  const fallback = 'zh-CN';
  let locale = fallback;
  function text(id, vars = {}, lang = locale) {
    const message = catalogs[lang]?.[id] ?? catalogs[fallback][id];
    if (typeof message !== 'string') {
      console.warn('Unknown translation', id);
      return id;
    }
    return message.replace(/\{(\w+)\}/g, (token, key) => Object.hasOwn(vars,key) ? String(vars[key]) : token);
  }
  function apply(lang) {
    const next = Object.hasOwn(catalogs,lang) ? lang : fallback;
    const changed = next !== locale;
    locale = next;
    document.documentElement.lang = locale;
    if (changed) window.dispatchEvent(new CustomEvent('buddy:language', {detail: locale}));
  }
  apply(fallback);
  return Object.freeze({text, apply, has: id => Object.hasOwn(catalogs[fallback],id), get locale(){return locale;}});
})();
const settingText = (key, vars) => buddyI18n.text('settings.' + key, vars);

// Exact matches only for legacy UI labels. Never pass player names or free text.
function uiLabel(source) {
  if (!source || buddyI18n.locale === 'zh-CN') return source;
  const id = 'labels.' + source.replace(/\s+/g, '');
  return buddyI18n.has(id) ? buddyI18n.text(id) : source;
}
const hudText = (key, vars) => buddyI18n.text('hud.' + key, vars);
function displayTime(time) {
  if (buddyI18n.locale !== 'en') return time;
  return time.replace(/^(\d\d):(\d\d)$/, (_, h, m) => (h % 12 || 12) + ':' + m + (+h < 12 ? ' AM' : ' PM'));
}
function diaryDisplay(line) {
  if (buddyI18n.locale !== 'en') return line;
  const day = /^—— 第 (\d+) 天 · ([春夏秋冬]) ——$/.exec(line);
  if (day) return hudText('day',{day:day[1],season:uiLabel(day[2])});
  const back = /^—— 回来啦 · 第 (\d+) 天 ——$/.exec(line);
  if (back) return hudText('back',{day:back[1]});
  const sleep = /^(.+)还在被窝里睡觉。$/.exec(line);
  return sleep ? hudText('sleep',{name:sleep[1]}) : activityDisplay(line);
}

const systemText = (key, vars) => buddyI18n.text('system.' + key, vars);
function goodsName(key, source, prefix = '') {
  const id = 'goods.' + (key.startsWith('town_') ? key : prefix + key);
  return buddyI18n.has(id) ? buddyI18n.text(id) : source;
}
function goodsInfo(key, item) {
  const id = 'goodsInfo.' + (item.kind === 'paper' ? 'pattern' : key);
  if (!buddyI18n.has(id)) return item.line;
  const info = buddyI18n.text(id);
  return item.origin ? uiLabel(item.origin) + ' · ' + info : info;
}

// Saved ledger entries retain their original wording. Only resolve known product names.
function transactionDisplay(line) {
  if (buddyI18n.locale !== 'en' || !line) return line;
  const stamp = /^第 (\d+) 天 (\d\d:\d\d)$/.exec(line);
  if (stamp) return systemText('ledgerTime',{day:stamp[1],time:displayTime(stamp[2])});
  const sale = /^(买下|卖掉)(?:(\d+) 份)?(.+)$/.exec(line);
  if (!sale) return uiLabel(line);
  const item = productDisplay(sale[3]);
  return item ? systemText(sale[1]==='买下'?'buyEntry':sale[2]?'sellMany':'sellEntry',{item,count:sale[2]}) : line;
}
function productDisplay(name) {
  if (!window.townMarket) return;
  const entries = [TOWN_GOODS, springFarm.X.ITEMS];
  for (const entriesById of entries) {
    const key = Object.keys(entriesById).find(k => entriesById[k].name === name);
    if (key) return goodsName(key,name);
  }
}
function activityDisplay(line) {
  const arrival = /^来到(茵菲谷|草帽湾|栗尾市|雪松镇)，先四处走走。$/.exec(line);
  if (arrival) return buddyI18n.text('signsBayValley.arrival', {place:uiLabel(arrival[1])});
  const order = /^(买了|解锁了)(.+)，花了 ([\d.]+) 丢丢币。$/.exec(line);
  if (order) {
    const item = productDisplay(order[2]);
    if (item) return systemText(order[1]==='买了'?'purchase':'design',{item,amount:order[3]});
  }
  const gift = /^把(.+?)送给了(.+)。$/.exec(line);
  if (gift) {
    const item = productDisplay(gift[1]);
    if (item) return systemText('giftLog',{item,name:gift[2]});
  }
  const choice = /^「([^」]+)」(?:（(.+?)自己拿了主意）)?(.+?)——(.+)$/.exec(line);
  if (choice && buddyI18n.has('labels.'+choice[1])) {
    // Diaries store the rendered outcome. Recover the name at the time
    // of this entry only from a matching card, choice and translated line.
    let outcome=uiLabel(choice[4]);
    if (outcome===choice[4] && typeof CARDS !== 'undefined') {
      const card=CARDS.find(c=>c.title===choice[1]);
      const branch=card && [card.a,card.b].find(b=>b.label.replace(/[。.]$/,'')===choice[3]);
      for (const {text} of branch?.out || []) {
        const [before,after]=text.split('{名字}');
        if (after===undefined || !choice[4].startsWith(before) || !choice[4].endsWith(after)) continue;
        const name=choice[4].slice(before.length,choice[4].length-after.length);
        if (!name || uiLabel(text)===text) continue;
        outcome=uiLabel(text).replace('{名字}',()=>name);
        break;
      }
    }
    return systemText(choice[2]?'autoChoice':'choice',{title:uiLabel(choice[1]),name:choice[2],
      option:uiLabel(choice[3]),outcome});
  }
  return visitDiary(line) || moodDiary(line) || uiLabel(line);
}

// Localize only the game's templates. Preserve names, nicknames and diary records.
const visitDiaryEntries = [
  [/^到了(.+)家，(.+)里收拾得挺舒服。$/,'arrive','name','home'],
  [/^准备去(.+)家做客。$/,'depart','name'],
  [/^在(.+)家聊起「(.+)」。$/,'talk','name','topic'],
  [/^问(.+)能不能借住一晚，对方答应了。$/,'stay','name'],
  [/^(.+)今晚不太方便留宿，约好到点再回家。$/,'decline','name'],
  [/^(.+)打电话邀请我去家里坐坐。$/,'invited','name'],
  [/^想去(.+)家坐坐，对方正在休息，约好晚点再联系。$/,'rest','name'],
  [/^和(.+)道别，接着去(.+)家坐坐。$/,'switch','from','to'],
  [/^在朋友家吃了(.+)。$/,'eat','food'],
  [/^借用朋友家的厨房，准备(.+)。$/,'cook','food'],
  [/^和朋友坐在沙发上看《(.+)》。$/,'tv','show']
];
function visitDiary(line) {
  for (const [pattern,key,first,second] of visitDiaryEntries) {
    const match=pattern.exec(line);
    if (!match) continue;
    const args={[first]:first==='food'||first==='show'?uiLabel(match[1]):match[1]};
    if(second)args[second]=second==='to'?match[2]:uiLabel(match[2]);
    return buddyI18n.text('visits.'+key,args);
  }
}

// Old saves contain rendered diary entries. Match only known mood sentences
// and catalogue values. Keep names, free text and all source records intact.
let diaryPatterns;
function moodDiary(line) {
  if (!diaryPatterns) {
    diaryPatterns = [];
    for (const mood of Object.values(T.moodlets)) {
      for (const source of [mood.diary].flat()) {
        if (typeof source !== "string" || !source.includes("{") || uiLabel(source) === source) continue;
        const parts = source.split(/\{([^{}]+)\}/);
        if (parts.length === 3 && catalogValues.has(parts[1])) diaryPatterns.push(parts);
      }
    }
  }
  for (const [start,key,end] of diaryPatterns) {
    if (!line.startsWith(start) || !line.endsWith(end)) continue;
    const value = line.slice(start.length,line.length-end.length).trim();
    if (!value || uiLabel(value) === value) continue;
    return spokenFill(start+'{'+key+'}'+end, {[key]:value});
  }
}
