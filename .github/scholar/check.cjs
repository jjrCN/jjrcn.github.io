const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const src = ['citations.js','papers.js'].map(f => fs.readFileSync(f,'utf8')).join('\n');
const {papers, counts} = vm.runInNewContext(src + '\n;({papers,counts:scholarSnapshot.papers})');
assert.equal(papers.length, Object.keys(counts).length);
assert.equal(new Set(papers.map(p=>p.id)).size, papers.length);
for (const p of papers) {
  assert(Number.isSafeInteger(counts[p.id]) && counts[p.id] >= 0, p.title);
  assert.equal(p.cites, counts[p.id]);
}
console.log('Verified all '+papers.length+' publication IDs and counters.');
