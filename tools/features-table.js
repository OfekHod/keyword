// Prints which course has what (features.js) as a Markdown table, and the gaps of the full courses.
// node tools/features-table.js
const F = require('../features.js');
const C = F.COURSES;
const rows = ['| Feature | ' + C.join(' | ') + ' |', '|---|' + C.map(function () { return '---'; }).join('|') + '|'];
rows.push('| Core: ' + Object.keys(F.CORE).join(', ') + ' | ' + C.map(function () { return '✓'; }).join(' | ') + ' |');
Object.keys(F.FEATURES).forEach(function (k) {
  const f = F.FEATURES[k];
  rows.push('| ' + f.name + ' | ' + C.map(function (c) { return F.has(c, k) ? '✓' : f.na && f.na[c] ? 'n/a' : F.FULL.indexOf(c) >= 0 && !f.optional ? '**gap**' : ''; }).join(' | ') + ' |');
});
console.log('Full courses (every feature): ' + F.FULL.join(', ') + '\n');
console.log(rows.join('\n'));
const g = F.gaps();
console.log('\nGaps (' + g.length + '):');
g.forEach(function (x) { console.log('- ' + x.course + ': ' + F.FEATURES[x.feature].name + ' — needs ' + x.needs); });
