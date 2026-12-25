const test = require('node:test');
const assert = require('node:assert');
const D = require('../js/drills.js');

/* independent IPv6 parser, to check the generator's two text forms against each other */
const parse = (s) => {
  const [head, tail] = s.split('::');
  const h = head ? head.split(':') : [], t = tail ? tail.split(':') : [];
  const fill = tail === undefined ? [] : Array(8 - h.length - t.length).fill('0');
  return h.concat(fill, t).map((x) => parseInt(x, 16));
};
const seeded = (s) => () => ((s = (s * 48271) % 2147483647) / 2147483647);
const toInt = (a) => a.split('.').reduce((n, x) => n * 256 + Number(x), 0);

test('every generated exercise accepts its own answer and rejects nonsense', () => {
  const rng = seeded(7);
  for (const kind of Object.keys(D.kinds)) {
    for (let i = 0; i < 3000; i++) {
      const it = D.make(kind, rng);
      assert.ok(it.check(it.answer), it.prompt);
      assert.ok(!it.check('nope'), it.prompt);
      assert.doesNotMatch(it.prompt + it.answer + it.explain, /undefined|NaN/);
      if (it.options) assert.strictEqual(new Set(it.options).size, it.options.length, it.prompt);
    }
  }
});

test('IPv4 network and broadcast answers agree with plain arithmetic', () => {
  const rng = seeded(11);
  for (let i = 0; i < 3000; i++) {
    const it = D.make('ipv4', rng);
    const m = it.prompt.match(/(dirección de red|broadcast) de ([\d.]+)\/(\d+)/);
    if (!m) continue;
    const size = 2 ** (32 - Number(m[3])), net = Math.floor(toInt(m[2]) / size) * size;
    assert.strictEqual(toInt(it.answer), m[1] === 'broadcast' ? net + size - 1 : net, it.prompt);
  }
});

test('IPv6 short form follows RFC 5952', () => {
  assert.strictEqual(D.compress(parse('2001:db8:0:0:0:0:2:1')), '2001:db8::2:1');
  assert.strictEqual(D.compress(parse('2001:db8:0:1:1:1:1:1')), '2001:db8:0:1:1:1:1:1');
  assert.strictEqual(D.compress(parse('2001:db8:0:0:1:0:0:1')), '2001:db8::1:0:0:1');
  const rng = seeded(3);
  for (let i = 0; i < 3000; i++) {
    const it = D.make('ipv6', rng);
    let m = it.prompt.match(/más corta: (.+)$/);
    if (m) assert.deepStrictEqual(parse(it.answer), parse(m[1]));
    m = it.prompt.match(/dígitos\): (.+)$/);
    if (m && !it.prompt.startsWith('Interface')) assert.deepStrictEqual(parse(it.answer), parse(m[1]));
  }
});
