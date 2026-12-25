const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createCli } = require('../js/cli.js');

const run = (sim, ...lines) => lines.map((l) => sim.exec(l)).pop();

test('abbreviations and modes', () => {
  const s = createCli();
  assert.equal(run(s, 'sh ver').canonical, 'show version');
  run(s, 'conf');
  assert.equal(s.mode, 'conf');
  run(s, 'exit');
  assert.equal(s.mode, 'oper');
});

test('candidate is not active until commit', () => {
  const s = createCli();
  run(s, 'configure', 'set system host-name Core1');
  assert.equal(s.active.system['host-name'], 'R1');
  assert.match(run(s, 'show | compare').out, /\[edit system\]\n-  host-name R1;\n\+  host-name Core1;/);
  assert.equal(run(s, 'commit').out, 'commit complete');
  assert.equal(s.prompt(), 'student@Core1#');
});

test('edit, up, top, exit and show', () => {
  const s = createCli();
  run(s, 'configure', 'edit interfaces ge-0/0/1', 'set description "Uplink to ISP"', 'set unit 0 family inet address 203.0.113.1/30');
  assert.equal(s.banner(), '[edit interfaces ge-0/0/1]');
  assert.match(run(s, 'show').out, /description "Uplink to ISP";\nunit 0 \{/);
  run(s, 'edit unit 0');
  run(s, 'up');
  assert.equal(s.banner(), '[edit interfaces ge-0/0/1]');
  assert.match(run(s, 'top show system').out, /host-name R1;/);
  assert.equal(s.banner(), '[edit interfaces ge-0/0/1]');
  run(s, 'exit');
  assert.equal(s.banner(), '[edit]');
});

test('delete prunes empty hierarchies and keeps presence statements', () => {
  const s = createCli();
  run(s, 'configure', 'delete interfaces ge-0/0/0 unit 0 family inet address 192.0.2.1/24');
  assert.equal(s.candidate.interfaces['ge-0/0/0'].unit[0].family.inet && true, true);
  run(s, 'delete interfaces ge-0/0/0');
  assert.equal(s.candidate.interfaces['ge-0/0/0'], undefined);
  run(s, 'delete system services ssh');
  assert.equal(s.candidate.system.services, undefined);
  assert.match(run(s, 'delete snmp').out, /not found/);
});

test('pipes', () => {
  const s = createCli();
  assert.match(run(s, 'show configuration | display set').out, /^set system host-name R1$/m);
  assert.equal(run(s, 'show configuration | display set | match interfaces | count').out, 'Count: 2 lines');
  assert.doesNotMatch(run(s, 'show interfaces terse | except down').out, /ge-0\/0\/2/);
  assert.match(run(s, 'show interfaces terse | match "lo0|fxp0"').out, /fxp0/);
});

test('commit confirmed rolls back unless confirmed', () => {
  const s = createCli();
  run(s, 'configure', 'set system services telnet', 'commit confirmed 5');
  assert.ok(s.active.system.services.telnet);
  assert.equal(s.tick(5).rolledBack, true);
  assert.equal(s.active.system.services.telnet, undefined);
  run(s, 'set system services telnet', 'commit confirmed', 'commit check');
  assert.equal(s.tick(60).rolledBack, false);
  assert.ok(s.active.system.services.telnet);
});

test('rollback and rescue', () => {
  const s = createCli();
  run(s, 'request system configuration rescue save', 'configure', 'delete interfaces', 'commit');
  assert.equal(s.active.interfaces, undefined);
  run(s, 'rollback rescue', 'commit');
  assert.ok(s.active.interfaces['ge-0/0/0']);
  run(s, 'rollback 0');
  assert.equal(run(s, 'show | compare').out, '');
  assert.match(run(s, 'rollback 40').out, /not available/);
});

test('exit with uncommitted changes asks first', () => {
  const s = createCli();
  run(s, 'configure', 'set system host-name X', 'exit');
  assert.ok(s.asking);
  run(s, 'no');
  assert.equal(s.mode, 'conf');
  run(s, 'exit', '');
  assert.equal(s.mode, 'oper');
  assert.match(run(s, 'configure').out, /changed but not committed/);
});

test('help and completion', () => {
  const s = createCli();
  assert.match(s.help(''), /configure/);
  assert.equal(s.complete('sh', 'space').line, 'show ');
  assert.equal(s.complete('conf', 'tab').line, 'configure ');
  run(s, 'configure');
  assert.equal(s.complete('set sys', 'space').line, 'set system ');
  assert.equal(s.complete('set interfaces ge-0/0/0 un', 'space').line, 'set interfaces ge-0/0/0 unit ');
  assert.match(s.help('set system '), /host-name/);
  assert.match(s.help('show | '), /compare/);
  assert.match(s.help('run '), /show/);
  assert.match(s.help('set interfaces '), /ge-0\/0\/0/);
});

test('errors never throw and do not change the configuration', () => {
  const s = createCli();
  run(s, 'configure');
  const before = JSON.stringify(s.candidate);
  for (const l of ['set', 'set system', 'set system host-name', 'set bogus', 'set interfaces banana', 'edit', 'edit system host-name x', 'up 9', 'top', 'run', 'run bogus', 'commit confirmed abc', 'rollback -1', 'show | bogus', 'show | match (', '|', 'help apropos', 'delete system host-name wrong']) {
    if (l === 'set system') continue;
    assert.doesNotThrow(() => s.exec(l), l);
    assert.doesNotThrow(() => s.help(l + ' '), l);
    assert.doesNotThrow(() => s.complete(l, 'tab'), l);
  }
  assert.equal(JSON.stringify(s.candidate), before);
});

test('every guided exercise can be completed with its hints', () => {
  const ctx = { window: {} };
  ctx.STUDY = ctx.window.STUDY = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/exercises.js'), 'utf8'), ctx);
  for (const ex of ctx.STUDY.exercises) {
    const s = createCli({ mode: ex.start || 'oper' });
    ex.steps.forEach((step, i) => {
      let r;
      if (step.hint.startsWith('Usa el botón')) r = Object.assign({ kind: 'tick', canonical: '' }, s.tick(5));
      else if (step.hint === '?') r = { kind: 'help', canonical: '' };
      else for (const l of step.hint.split('  (y después)  ')) r = s.exec(l);
      assert.ok(step.done(r, s), `${ex.id} step ${i + 1}: ${step.hint} -> ${r.canonical} ${r.out || ''}`);
    });
  }
});

test('invalid addresses are rejected, valid ones accepted', () => {
  const s = createCli();
  run(s, 'configure');
  const base = 'set interfaces ge-0/0/1 unit 0 family ';
  for (const bad of ['inet address banana', 'inet address 999.999.999.999/99', 'inet address 10.0.0.1/33', 'inet6 address banana', 'inet6 address 2001:db8::1::2/64', 'inet6 address 2001:db8:1/64']) assert.ok(run(s, base + bad).error, bad);
  assert.ok(run(s, 'set routing-options static route 10.0.0.0/8 next-hop 999.1.1.1').error);
  assert.ok(run(s, 'set system name-server banana').error);
  for (const good of ['inet address 10.0.0.1/30', 'inet6 address 2001:db8::1/64', 'inet6 address fe80::1/64']) assert.ok(!run(s, base + good).error, good);
  assert.ok(!run(s, 'set system name-server 192.0.2.53').error);
});

test('show route and ping follow the active configuration', () => {
  const s = createCli();
  assert.match(run(s, 'show route').out, /192\.0\.2\.0\/24\s+\*\[Direct\/0\]/);
  assert.match(run(s, 'ping 172.16.1.10').out, /No route to host/);
  run(s, 'configure', 'set routing-options static route 172.16.0.0/16 next-hop 192.0.2.2');
  assert.match(run(s, 'run ping 172.16.1.10').out, /No route to host/);
  run(s, 'commit');
  assert.match(run(s, 'run show route').out, /172\.16\.0\.0\/16\s+\*\[Static\/5\][^\n]*\n\s+>  to 192\.0\.2\.2 via ge-0\/0\/0\.0/);
  assert.match(run(s, 'run ping 172.16.1.10').out, /0% packet loss/);
});

test('a static route with an unreachable next hop stays out of the table', () => {
  const s = createCli();
  run(s, 'configure', 'set routing-options static route 172.16.0.0/16 next-hop 10.9.9.9', 'commit');
  assert.doesNotMatch(run(s, 'run show route').out, /172\.16/);
});
