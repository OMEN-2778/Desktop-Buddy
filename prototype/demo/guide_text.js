// Numbered markers refer to the same screenshot in both languages.
const guideText = key => buddyI18n.text('guide.' + key);
function guidePages(mobile, home, people) {
  const chapters = [
    ['overview', 3, true],
    ['furniture', 3, false],
    ['ring', 2, false],
    ['needs', 6, true],
    ['mood', 2, false],
    ['contacts', 2, false],
    ['heartMenu', 2, true],
    ['family', 2, true],
    ['paint', 2, false],
    ['rooms', 2, true],
    ['petBowl', 2, false],
    ['door', 3, true],
    ['card', 2, true],
    ['settings', 3, true],
  ];
  return chapters.filter(([shot]) => {
    if (shot === 'rooms') return home;
    if (['heartMenu','family','paint'].includes(shot)) return people;
    return true;
  }).map(([shot, count, tip]) => {
    function line(id) {
      const key = shot + '.' + id;
      return guideText(mobile && buddyI18n.has('guide.' + key + '.mobile') ? key + '.mobile' : key);
    }
    const n = mobile && shot === 'settings' ? 2 : count;
    return {shot, title:line(0), lead:line(1), points:Array.from({length:n},(_,i)=>line(i+2)),
      tip:tip && (shot !== 'card' || people) ? line('tip') : null};
  });
}
let GUIDE = [];
