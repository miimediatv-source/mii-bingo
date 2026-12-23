// Run with: node test.js
const B = require('./bingo.js'), assert = require('assert');
const seen = new Set();
for (let i = 0; i < 20000; i++) {
  const min = B.random(4194304), code = B.encode(min, B.random(8192)), p = B.parseCode(code + '-' + (1 + i % 6));
  assert(p && p.minute === min, 'code keeps its time: ' + code);
  const strip = B.makeStrip(code), all = strip.flat(2).filter(Boolean).sort((a, b) => a - b);
  assert.deepStrictEqual(all, Array.from({ length: 90 }, (_, n) => n + 1));
  strip.forEach(t => {
    t.forEach(r => assert.strictEqual(r.filter(Boolean).length, 5));
    for (let c = 0; c < 9; c++) {
      const col = t.map(r => r[c]).filter(Boolean);
      assert(col.length >= 1 && col.length <= 3);
      col.forEach((n, k) => { assert(Math.min(8, Math.floor(n / 10)) === c); assert(!k || n > col[k - 1]); });
    }
    seen.add(t.flat().join());
  });
}
assert(seen.size === 120000, 'every ticket different: ' + seen.size);
assert.deepStrictEqual(B.makeStrip('ABC-DEFG'), B.makeStrip('ABC-DEFG'));
assert.strictEqual(B.parseCode('abc defg 3').code, 'ABC-DEFG-3');
['', 'ABC', 'ABC-DEFG', 'ABC-DEFG-7', 'AB0-DEFG-1'].forEach(x => assert.strictEqual(B.parseCode(x), null));
const t = B.ticketFrom('ABC-DEFG-1'), nums = t.flat().filter(Boolean);
assert.deepStrictEqual(B.wonAt(t, nums), [5, 10, 15]);
assert.deepStrictEqual(B.wonAt(t, nums.slice(0, 14)), [5, 10, null]);
assert.strictEqual(B.NAMES.length, 90);
console.log('All tests passed on 120,000 tickets');
