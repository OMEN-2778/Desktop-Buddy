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
  return sleep ? hudText('sleep',{name:sleep[1]}) : line;
}
