const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ctx = { window: {} };
ctx.STUDY = ctx.window.STUDY = {};
for (const f of ['blocks', 'block1', 'block2', 'block3', 'block4', 'block5', 'block6', 'block7', 'course']) vm.runInNewContext(fs.readFileSync(path.join(__dirname, `../js/content/${f}.js`), 'utf8'), ctx);
const S = ctx.STUDY;
const lessonIds = new Set(Object.values(S.content).flatMap((b) => b.lessons.map((l) => l.id)));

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

test('every question points to the lesson that teaches it', () => {
  Object.values(S.content).forEach((b) => b.questions.forEach((q) => assert.ok(lessonIds.has(q.l), q.q)));
});

test('course route lists modules 1 to 38 and splits the pending ones into weeks without losing any', () => {
  assert.deepEqual(Array.from(S.course, (m) => m.n), Array.from({ length: 38 }, (_, i) => i + 1));
  for (const done of [0, 4, 20, 37]) {
    for (const n of [2, 4, 8]) {
      const got = Array.from(S.splitWeeks(done, n)).flatMap((w) => Array.from(w, (m) => m.n));
      assert.deepEqual(got, Array.from({ length: 38 - done }, (_, i) => done + 1 + i), `done ${done}, weeks ${n}`);
    }
  }
  const mins = Array.from(S.splitWeeks(4, 4), (w) => Array.from(w).reduce((s, m) => s + m.min, 0));
  assert.ok(Math.max(...mins) - Math.min(...mins) <= 150, String(mins));
});

test('the route only links to lessons that exist, and every technical module has one', () => {
  S.course.forEach((m) => {
    m.l.forEach((id) => assert.ok(lessonIds.has(id), `module ${m.n} -> ${id}`));
    if (![1, 26, 38].includes(m.n)) assert.ok(m.l.length, `module ${m.n} has no lesson`);
  });
  lessonIds.forEach((id) => assert.ok(Object.values(S.content).some((b) => b.questions.some((q) => q.l === id)), 'no question for ' + id));
});
