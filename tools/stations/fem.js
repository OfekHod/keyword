// The Hebrew scenes are played by women: what the sentences of content/ say of "I" and "you" to a man, in the feminine (their word ids stay,
// but for "you" itself). fem(text): the text as a woman says it to a woman; only where it speaks of "I" or "you" (WHERE, or a line of ALSO)
const W = {}; ('אתה את|שותה שותה|גר גרה|ישראלי ישראלית|אוכל אוכלת|אוהב אוהבת|רעב רעבה|עובד עובדת|ישן ישנה|בא באה|הולך הולכת|עייף עייפה|יכול יכולה|יודע יודעת|משחק משחקת|מדבר מדברת|מוצא מוצאת|שמח שמחה|מרגיש מרגישה|כועס כועסת|צריך צריכה|לובש לובשת|פוגש פוגשת|מבין מבינה|' +
  'נוסע נוסעת|קם קמה|רוחץ רוחצת|מתקלח מתקלחת|שומע שומעת|קורא קוראת|מקבל מקבלת|מכיר מכירה|מרוויח מרוויחה|שוטר שוטרת|רוכב רוכבת|נשאר נשארת|זוכר זוכרת|חילוני חילונית|עומד עומדת|מוכן מוכנה|מחכה מחכה|נשוי נשואה|רווק רווקה|מטגן מטגנת|מוסיף מוסיפה|מביא מביאה|מחמם מחממת|מוריד מורידה|אומר אומרת|חושב חושבת|עוזר עוזרת|מצטער מצטערת|נותן נותנת|עצבני עצבנית|מפחד מפחדת|' +
  'טיפש טיפשה|רץ רצה|מקשיב מקשיבה|מנגן מנגנת|לוקח לוקחת|מצלם מצלמת|נהנה נהנית|ער ערה|מתקשר מתקשרת|מודד מודדת|מחפש מחפשת|מסתדר מסתדרת|מעדיף מעדיפה|מציע מציעה|ממליץ ממליצה|מסיים מסיימת|מבטיח מבטיחה|חופשי חופשייה|מפריע מפריעה|מופתע מופתעת|בוכה בוכה|מקנא מקנאת|סבלני סבלנית|פסימי פסימית|משוגע משוגעת|רוקד רוקדת|רואה רואה|היסטוריון היסטוריונית|' +
  'זקן זקנה|עסוק עסוקה|חוסך חוסכת|לומד לומדת|דתי דתייה|מאמין מאמינה|רגוע רגועה|בטוח בטוחה|עולה עולה|עושה עושה|רוצה רוצה').split('|').forEach(x => { const [a, b] = x.split(' '); W[a] = b; });
const WHERE = /(^|[ ,!?."])[ושכ]?(אני|אתה)(?=[ ,!?."]|$)/;
// lines that speak of somebody else as well, or to a man: as they are; and lines of "I" and "you" with neither word in them
const KEEP = require('./fem-he.js').keep, ALSO = require('./fem-he.js').also;
const fem = t => { const k = t.replace(/[[\]]/g, ''); if (KEEP.includes(k)) return t; if (ALSO[k]) return ALSO[k]; if (!WHERE.test(k)) return t; return t.replace(/[א-ת׳]+/g, (w, i) => w in W ? W[w] : /^[וש]/.test(w) && w.length > 3 && w.slice(1) in W && !/^ש(ם|מח)/.test(w) ? w[0] + W[w.slice(1)] : w); };
module.exports = { fem, W };
