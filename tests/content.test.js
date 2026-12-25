const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ctx = { window: {} };
ctx.STUDY = ctx.window.STUDY = {};
for (const f of ['blocks', 'block1', 'block2', 'block3']) vm.runInNewContext(fs.readFileSync(path.join(__dirname, `../js/content/${f}.js`), 'utf8'), ctx);
const S = ctx.STUDY;

test('questions have four distinct options and a valid answer', () => {
  for (const [id, b] of Object.entries(S.content)) {
    const seen = new Set();
    b.questions.forEach((q) => {
      assert.equal(new Set(q.o).size, 4, q.q);
      assert.ok(q.a >= 0 && q.a < 4 && q.e && q.t, q.q);
      assert.ok(!seen.has(q.q), 'duplicate ' + q.q);
      seen.add(q.q);
    });
    b.cards.forEach((c) => assert.equal(c.length, 3, `block ${id} card ${c[0]}`));
  }
});

test('lesson references exist', () => {
  Object.values(S.content).forEach((b) => b.lessons.forEach((l) => l.refs.forEach((r) => assert.ok(S.sources[r], l.id + ' ' + r))));
});
