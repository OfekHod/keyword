// node tools/pics/own5_names.js : writes the meanings of tools/pics/own_words5*.js into ownpics.js (its lists HARD and HARDSKY).
const fs = require('fs'), path = require('path'), F = path.join(__dirname, '../../ownpics.js'), N = require('./own.js').names5;
const list = p => Object.keys(N).filter(k => N[k].slice(0, 2) === p).map(k => k.toLowerCase()).sort().join('|'), q = s => JSON.stringify(s);
let s = fs.readFileSync(F, 'utf8');
[['HARD', 'x-'], ['HARDSKY', 'x_']].forEach(([n, p]) => { const r = new RegExp('const ' + n + ' = "[^\\n]*";'); if (!r.test(s)) throw Error(n + ' not found'); s = s.replace(r, () => 'const ' + n + ' = ' + q(list(p)) + ';'); });
fs.writeFileSync(F, s); console.log(Object.keys(N).length + ' names');
