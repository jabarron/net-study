/* Simplified, simulated Junos-style CLI for study purposes. Not an emulator of a real device. */
(function (root) {
  'use strict';

  /* ---------- configuration schema (small subset) ---------- */
  const F = (h) => ({ k: 'flag', h });
  const V = (h, label, re) => ({ k: 'value', h, label, re });
  const L = (h, label, re) => ({ k: 'list', h, label, re });
  const C = (h, c, presence, w) => ({ k: 'cont', h, c: c || {}, presence: !!presence, w });
  const N = (h, label, node, opt) => Object.assign({ k: 'named', h, label, node }, opt || {});

  const v4 = (s) => /^\d{1,3}(\.\d{1,3}){3}$/.test(s) && s.split('.').every((o) => Number(o) <= 255);
  const v6 = (s) => {
    const half = s.split('::');
    if (half.length > 2) return false;
    const groups = half.flatMap((h) => (h ? h.split(':') : []));
    return groups.every((g) => /^[0-9a-f]{1,4}$/i.test(g)) && (half.length === 2 ? groups.length < 8 : groups.length === 8);
  };
  /* an address with an optional prefix length */
  const withPrefix = (valid, max) => ({ test: (s) => { const [a, len, extra] = s.split('/'); return extra === undefined && valid(a) && (len === undefined || (/^\d{1,3}$/.test(len) && Number(len) <= max)); } });
  const IPV4 = withPrefix(v4, 32);
  const IPV6 = withPrefix(v6, 128);
  const HOST4 = { test: v4 };
  const ANYIP = { test: (s) => v4(s) || v6(s) };
  const IFNAME = /^((ge|xe|et|fe)-\d+\/\d+\/\d+|lo0|fxp0|me0|em0|irb)$/;

  const family = C('Protocol family', {
    inet: C('IPv4 parameters', { address: N('Interface address', '<address/prefix>', C('', {}, true), { re: IPV4 }) }, true),
    inet6: C('IPv6 parameters', { address: N('Interface address', '<address/prefix>', C('', {}, true), { re: IPV6 }) }, true)
  });
  const ifNode = C('Interface', {
    description: V('Text description of interface', '<text>'),
    disable: F('Disable this interface'),
    unit: N('Logical interface', '<unit-number>', C('', { description: V('Text description', '<text>'), family }), { re: /^\d+$/ })
  });
  const SCHEMA = C('', {
    system: C('System parameters', {
      'host-name': V('Hostname for this router', '<name>'),
      'domain-name': V('Domain name', '<domain>'),
      'time-zone': V('Time zone', '<zone>'),
      'name-server': L('DNS name servers', '<address>', ANYIP),
      services: C('System services', {
        ssh: C('Allow ssh access', {}, true),
        telnet: C('Allow telnet login', {}, true),
        netconf: C('NETCONF sessions', { ssh: C('NETCONF over SSH', {}, true) }),
        'web-management': C('Web management (J-Web)', {
          http: C('Unencrypted HTTP', {}, true),
          https: C('Encrypted HTTPS', { 'system-generated-certificate': F('Use a self-signed certificate') }, true)
        })
      }),
      login: C('Login configuration', { message: V('System login message', '<message>') }),
      ntp: C('Network Time Protocol', { server: L('NTP server', '<address>') })
    }),
    interfaces: C('Interface configuration', {}, false, { label: '<interface-name>', re: IFNAME, node: ifNode }),
    'routing-options': C('Protocol-independent routing options', {
      static: C('Static routes', { route: N('Static route', '<destination>', C('', { 'next-hop': V('Next hop', '<address>', HOST4) }), { re: IPV4, oneLine: 'next-hop' }) })
    }),
    protocols: C('Routing protocols', {
      lldp: C('Link Layer Discovery Protocol', { interface: N('Interface', '<interface-name>', C('', {}, true)) }, true),
      ospf: C('OSPF', { area: N('OSPF area', '<area-id>', C('', { interface: N('Interface', '<interface-name>', C('', {}, true)) })) })
    }),
    snmp: C('Simple Network Management Protocol', { location: V('Physical location', '<text>'), contact: V('Contact information', '<text>') })
  });

  /* ---------- helpers ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const unq = (s) => s.replace(/^"/, '').replace(/"$/, '');
  const quote = (s) => (/[\s;{}|#]/.test(s) || s === '' ? '"' + s + '"' : s);
  const isEmpty = (o) => o && typeof o === 'object' && Object.keys(o).length === 0;

  function tokenize(s) {
    const out = [];
    const re = /"[^"]*"?|[^\s"]+/g;
    let m;
    while ((m = re.exec(s))) out.push({ t: m[0], i: m.index });
    return out;
  }
  function splitPipes(line) {
    const parts = [];
    let cur = '', q = false;
    for (const ch of line) {
      if (ch === '"') q = !q;
      if (ch === '|' && !q) { parts.push(cur); cur = ''; } else cur += ch;
    }
    parts.push(cur);
    return parts;
  }
  function matchKw(tok, keys) {
    if (keys.includes(tok)) return { key: tok };
    const m = keys.filter((k) => k.startsWith(tok));
    if (m.length === 1) return { key: m[0] };
    return { key: null, matches: m };
  }
  const commonPrefix = (a) => a.reduce((p, s) => { let i = 0; while (i < p.length && p[i] === s[i]) i++; return p.slice(0, i); });

  /* ---------- rendering ---------- */
  function childNode(node, key) { return node.c[key] || (node.w ? node.w.node : null); }
  function orderedKeys(data, node) {
    const known = Object.keys(node.c).filter((k) => k in data);
    return known.concat(Object.keys(data).filter((k) => !node.c[k]));
  }
  function block(head, data, node, ind) {
    if (isEmpty(data)) return [ind + head + ';'];
    return [ind + head + ' {', ...render(data, node, ind + '    '), ind + '}'];
  }
  function namedEntry(key, name, data, spec, ind) {
    const keys = Object.keys(data);
    if (spec.oneLine && keys.length === 1 && keys[0] === spec.oneLine) return [`${ind}${key} ${name} ${keys[0]} ${data[keys[0]]};`];
    return block(`${key} ${name}`, data, spec.node, ind);
  }
  function stmt(key, val, spec, ind) {
    if (spec.k === 'value') return [`${ind}${key} ${quote(val)};`];
    if (spec.k === 'list') return val.map((v) => `${ind}${key} ${quote(v)};`);
    if (spec.k === 'flag') return [`${ind}${key};`];
    if (spec.k === 'named') return Object.keys(val).flatMap((n) => namedEntry(key, n, val[n], spec, ind));
    return block(key, val, spec, ind);
  }
  function render(data, node, ind) {
    ind = ind || '';
    return orderedKeys(data, node).flatMap((k) => stmt(k, data[k], childNode(node, k), ind));
  }
  function toSet(data, node, prefix) {
    const out = [];
    for (const key of orderedKeys(data, node)) {
      const spec = childNode(node, key), val = data[key], p = prefix.concat(key);
      if (spec.k === 'value') out.push('set ' + p.concat(quote(val)).join(' '));
      else if (spec.k === 'list') val.forEach((v) => out.push('set ' + p.concat(quote(v)).join(' ')));
      else if (spec.k === 'flag') out.push('set ' + p.join(' '));
      else if (spec.k === 'named') {
        for (const n of Object.keys(val)) {
          if (isEmpty(val[n])) out.push('set ' + p.concat(n).join(' '));
          else out.push(...toSet(val[n], spec.node, p.concat(n)));
        }
      } else if (isEmpty(val)) out.push('set ' + p.join(' '));
      else out.push(...toSet(val, spec, p));
    }
    return out;
  }
  function diff(a, b, node, path) {
    const direct = [], subs = [];
    const keys = orderedKeys(Object.assign({}, a, b), node);
    const mark = (sign, lines) => lines.forEach((l) => direct.push(sign + '  ' + l));
    for (const key of keys) {
      const spec = childNode(node, key), x = a[key], y = b[key];
      if (spec.k === 'value' || spec.k === 'flag') {
        if (x !== y) {
          if (x !== undefined) mark('-', stmt(key, x, spec, ''));
          if (y !== undefined) mark('+', stmt(key, y, spec, ''));
        }
      } else if (spec.k === 'list') {
        (x || []).filter((v) => !(y || []).includes(v)).forEach((v) => mark('-', stmt(key, [v], spec, '')));
        (y || []).filter((v) => !(x || []).includes(v)).forEach((v) => mark('+', stmt(key, [v], spec, '')));
      } else if (spec.k === 'named') {
        for (const n of Object.keys(Object.assign({}, x, y))) {
          if (!x || !(n in x)) mark('+', namedEntry(key, n, y[n], spec, ''));
          else if (!y || !(n in y)) mark('-', namedEntry(key, n, x[n], spec, ''));
          else subs.push(...diff(x[n], y[n], spec.node, path.concat(key, n)));
        }
      } else if (x === undefined) mark('+', stmt(key, y, spec, ''));
      else if (y === undefined) mark('-', stmt(key, x, spec, ''));
      else subs.push(...diff(x, y, spec, path.concat(key)));
    }
    const head = direct.length ? ['[edit' + (path.length ? ' ' + path.join(' ') : '') + ']', ...direct] : [];
    return head.concat(subs);
  }

  /* ---------- configuration path parsing ---------- */
  function parseCfg(node, data, toks) {
    const steps = [];
    let i = 0, d = data;
    while (i < toks.length) {
      const tok = toks[i].t;
      if (!node) return { error: 'syntax error.', at: i, steps };
      const m = matchKw(tok, Object.keys(node.c));
      if (!m.key) {
        if (node.w && !(m.matches && m.matches.length)) {
          if (!node.w.re.test(tok)) return { error: `invalid interface name '${tok}'.`, at: i, steps };
          steps.push({ type: 'cont', key: tok });
          d = d && d[tok];
          node = node.w.node;
          i++;
          continue;
        }
        if (m.matches && m.matches.length > 1) return { error: `'${tok}' is ambiguous.\nPossible completions: ${m.matches.join(', ')}`, at: i, steps };
        return { error: 'syntax error.', at: i, steps };
      }
      const key = m.key, spec = node.c[key];
      if (spec.k === 'cont') { steps.push({ type: 'cont', key }); d = d && d[key]; node = spec; i++; }
      else if (spec.k === 'flag') { steps.push({ type: 'flag', key }); node = null; i++; }
      else if (spec.k === 'value' || spec.k === 'list') {
        if (i + 1 >= toks.length) return { incomplete: true, steps, key, next: { arg: spec.label, h: spec.h } };
        const value = unq(toks[i + 1].t);
        if (spec.re && !spec.re.test(value)) return { error: `invalid value '${value}', expecting ${spec.label}.`, at: i + 1, steps };
        steps.push({ type: spec.k, key, value });
        node = null; i += 2;
      } else {
        if (i + 1 >= toks.length) return { incomplete: true, steps, key, named: spec, next: { arg: spec.label, h: spec.h, names: Object.keys((d && d[key]) || {}) } };
        const name = unq(toks[i + 1].t);
        if (spec.re && !spec.re.test(name)) return { error: `invalid value '${name}', expecting ${spec.label}.`, at: i + 1, steps };
        steps.push({ type: 'named', key, name });
        d = d && d[key] && d[key][name];
        node = spec.node; i += 2;
      }
    }
    return { steps, node, next: node ? { node, names: node.w ? Object.keys(d || {}) : [] } : null };
  }
  const pathText = (steps) => steps.map((s) => (s.type === 'named' ? s.key + ' ' + s.name : s.key));
  function nodeAt(steps) {
    let n = SCHEMA;
    for (const s of steps) n = s.type === 'named' ? n.c[s.key].node : childNode(n, s.key);
    return n;
  }
  function dataAt(data, steps) {
    let d = data;
    for (const s of steps) {
      d = s.type === 'named' ? d[s.key] && d[s.key][s.name] : d[s.key];
      if (d === undefined) return undefined;
    }
    return d;
  }
  function applySet(data, steps) {
    let d = data;
    for (const s of steps) {
      if (s.type === 'cont') d = d[s.key] || (d[s.key] = {});
      else if (s.type === 'named') { d = d[s.key] || (d[s.key] = {}); d = d[s.name] || (d[s.name] = {}); }
      else if (s.type === 'value') d[s.key] = s.value;
      else if (s.type === 'flag') d[s.key] = true;
      else { d[s.key] = d[s.key] || []; if (!d[s.key].includes(s.value)) d[s.key].push(s.value); }
    }
  }
  function applyDelete(data, steps) {
    const trail = [];
    let d = data, node = SCHEMA;
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i], last = i === steps.length - 1;
      if (!(s.key in d)) return false;
      if (s.type === 'named') {
        if (!(s.name in d[s.key])) return false;
        const coll = d[s.key];
        trail.push({ parent: d, key: s.key, presence: false });
        const spec = node.c[s.key];
        if (last) { delete coll[s.name]; break; }
        trail.push({ parent: coll, key: s.name, presence: spec.node.presence });
        d = coll[s.name]; node = spec.node;
      } else if (s.type === 'list') {
        const at = d[s.key].indexOf(s.value);
        if (at < 0) return false;
        d[s.key].splice(at, 1);
        if (!d[s.key].length) delete d[s.key];
      } else if (last) {
        if (s.type === 'value' && d[s.key] !== s.value) return false;
        delete d[s.key];
      } else {
        node = childNode(node, s.key);
        trail.push({ parent: d, key: s.key, presence: node.presence });
        d = d[s.key];
      }
    }
    for (let i = trail.length - 1; i >= 0; i--) {
      const t = trail[i];
      if (isEmpty(t.parent[t.key]) && !t.presence) delete t.parent[t.key]; else break;
    }
    return true;
  }

  /* ---------- initial lab ---------- */
  function lab(hostname) {
    return {
      system: { 'host-name': hostname, services: { ssh: {} } },
      interfaces: {
        'ge-0/0/0': { unit: { 0: { family: { inet: { address: { '192.0.2.1/24': {} } } } } } },
        lo0: { unit: { 0: { family: { inet: { address: { '198.51.100.1/32': {} } } } } } }
      }
    };
  }

  /* ---------- command descriptions ---------- */
  const PIPES = {
    compare: 'Compare configuration changes with prior version', count: 'Count occurrences', display: 'Show additional kinds of information',
    except: 'Show only text that does not match a pattern', find: 'Search for first occurrence of pattern', last: 'Display end of output only',
    match: 'Show only text that matches a pattern', 'no-more': "Don't paginate output"
  };
  const OPER = {
    configure: { h: 'Manipulate software configuration information', c: { exclusive: { h: 'Lock the candidate configuration' }, private: { h: 'Use a private candidate configuration' } }, runnable: true },
    exit: { h: 'Exit the management session', runnable: true },
    help: { h: 'Provide help information', c: { apropos: { h: 'Find help information about a topic', arg: '<string>' }, reference: { h: 'Reference material', arg: '<statement>' }, topic: { h: 'Help for high level topics', arg: '<word>' } }, runnable: true },
    ping: { h: 'Ping remote target', arg: '<host>' },
    quit: { h: 'Exit the management session', runnable: true },
    request: { h: 'Make system-level requests', c: { system: { h: 'Request system-level actions', c: { configuration: { h: 'Configuration actions', c: { rescue: { h: 'Rescue configuration', c: { delete: { h: 'Delete the rescue configuration', runnable: true }, save: { h: 'Save the committed configuration as rescue', runnable: true } } } } } } } } },
    set: { h: 'Set CLI properties', c: { cli: { h: 'Set CLI properties', c: { 'complete-on-space': { h: 'Complete commands with the spacebar', c: { off: { h: 'Only Tab completes', runnable: true }, on: { h: 'Spacebar and Tab complete', runnable: true } } } } } } },
    show: { h: 'Show system information', c: {
      cli: { h: 'Show CLI settings', runnable: true },
      configuration: { h: 'Show the active configuration', runnable: true, cfg: 'show' },
      interfaces: { h: 'Show interface information', c: { terse: { h: 'Display terse output', runnable: true } } },
      route: { h: 'Show routing table information', runnable: true },
      system: { h: 'Show system information', c: { commit: { h: 'Show commit history', runnable: true }, uptime: { h: 'Show time since system and processes started', runnable: true } } },
      version: { h: 'Show software version', runnable: true }
    } },
    start: { h: 'Start shell', c: { shell: { h: 'Start a UNIX shell', runnable: true } } }
  };
  const CONF = {
    commit: { h: 'Commit current set of changes', runnable: true, c: { 'and-quit': { h: 'Quit configuration mode after commit', runnable: true }, check: { h: 'Check correctness of syntax', runnable: true }, comment: { h: 'Message to write into commit log', arg: '<comment>' }, confirmed: { h: 'Automatically rollback if not confirmed', runnable: true, optArg: '<minutes>' } } },
    delete: { h: 'Delete a data element', cfg: 'delete', runnable: true },
    edit: { h: 'Edit a sub-element', cfg: 'edit' },
    exit: { h: 'Exit from this level', runnable: true, c: { 'configuration-mode': { h: 'Exit from configuration mode', runnable: true } } },
    help: OPER.help,
    quit: { h: 'Quit from this level', runnable: true },
    rollback: { h: 'Roll back to a previous commit', runnable: true, optArg: '<number>', c: { rescue: { h: 'Roll back to the rescue configuration', runnable: true } } },
    run: { h: 'Run an operational-mode command', sub: 'oper' },
    set: { h: 'Set a parameter', cfg: 'set' },
    show: { h: 'Show the candidate configuration', runnable: true, cfg: 'show' },
    top: { h: 'Exit to top level of configuration', runnable: true, sub: 'conf' },
    up: { h: 'Exit one level of configuration', runnable: true, sub: 'conf', optArg: '<levels>' }
  };

  function createCli(options) {
    const opt = options || {};
    const stamp = () => new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    const entry = (cfg, comment) => ({ cfg: clone(cfg), time: stamp(), comment: comment || '' });
    const st = {
      mode: opt.mode || 'oper', history: [entry(lab('R1')), entry(lab('router'))], candidate: lab('R1'),
      path: [], stack: [], rescue: null, confirm: null, completeOnSpace: true, kind: 'shared', pending: null
    };
    const active = () => st.history[0].cfg;
    const dirty = () => JSON.stringify(st.candidate) !== JSON.stringify(active());
    const host = () => (active().system && active().system['host-name']) || 'Amnesiac';

    function prompt() {
      if (st.pending) return '';
      if (st.mode === 'shell') return `root@${host()}%`;
      return `student@${host()}${st.mode === 'conf' ? '#' : '>'}`;
    }
    const banner = () => (st.mode === 'conf' && !st.pending ? '[edit' + (st.path.length ? ' ' + pathText(st.path).join(' ') : '') + ']' : '');

    /* ----- commit ----- */
    function check() {
      const routes = (((st.candidate['routing-options'] || {}).static || {}).route) || {};
      const bad = Object.keys(routes).filter((r) => !routes[r]['next-hop']);
      return bad.map((r) => `[edit routing-options static]\n  'route ${r}'\n    missing next-hop\nerror: configuration check-out failed`);
    }
    function commit(words, args) {
      const errors = check();
      if (errors.length) return { out: errors.join('\n'), error: true };
      if (words[1] === 'check') {
        let out = 'configuration check succeeds';
        if (st.confirm) { st.confirm = null; out += '\n(commit confirmed pendiente: quedó confirmado)'; }
        return { out };
      }
      const prev = clone(active());
      st.history.unshift(entry(st.candidate, words[1] === 'comment' ? args[0] : ''));
      st.history.length = Math.min(st.history.length, 50);
      if (words[1] === 'confirmed') {
        const min = args.length ? parseInt(args[0], 10) : 10;
        if (!(min >= 1)) { st.history.shift(); return { out: 'error: invalid number of minutes', error: true }; }
        st.confirm = { left: min, prev };
        return { out: `commit confirmed will be automatically rolled back in ${min} minutes unless confirmed\ncommit complete` };
      }
      st.confirm = null;
      if (words[1] === 'and-quit') { leave(); return { out: 'commit complete\nExiting configuration mode' }; }
      return { out: 'commit complete' };
    }
    function tick(minutes) {
      if (!st.confirm) return { out: '(no hay ningún commit confirmed pendiente)', rolledBack: false };
      st.confirm.left -= minutes;
      if (st.confirm.left > 0) return { out: `(pasaron ${minutes} min; quedan ${st.confirm.left} para confirmar)`, rolledBack: false };
      st.history.unshift(entry(st.confirm.prev, 'automatic rollback'));
      st.candidate = clone(st.confirm.prev);
      st.confirm = null;
      return { out: 'Broadcast Message: Commit was not confirmed; automatic rollback complete.', rolledBack: true };
    }
    function leave() { st.mode = 'oper'; st.path = []; st.stack = []; }

    /* ----- show ----- */
    function interfaces() {
      const cfg = active().interfaces || {};
      const names = ['ge-0/0/0', 'ge-0/0/1', 'ge-0/0/2', 'fxp0', 'lo0'];
      Object.keys(cfg).forEach((n) => { if (!names.includes(n)) names.push(n); });
      const linked = ['ge-0/0/0', 'ge-0/0/1', 'fxp0', 'lo0'];
      const row = (n, a, l, p, addr) => (n.padEnd(24) + a.padEnd(6) + l.padEnd(5) + (p || '').padEnd(9) + (addr || '')).trimEnd();
      const out = [row('Interface', 'Admin', 'Link', 'Proto', 'Local')];
      for (const n of names) {
        const c = cfg[n] || {};
        const admin = c.disable ? 'down' : 'up';
        const link = !c.disable && linked.includes(n) ? 'up' : 'down';
        out.push(row(n, admin, link));
        for (const u of Object.keys(c.unit || {})) {
          const fam = c.unit[u].family || {};
          const protos = Object.keys(fam);
          if (!protos.length) out.push(row(`${n}.${u}`, admin, link));
          protos.forEach((p, i) => {
            const addrs = Object.keys(fam[p].address || {});
            out.push(row(i ? '' : `${n}.${u}`, i ? '' : admin, i ? '' : link, p, addrs[0]));
            addrs.slice(1).forEach((x) => out.push(row('', '', '', '', x)));
          });
        }
      }
      return out.join('\n');
    }
    function showCfg(data, steps) {
      const d = dataAt(data, steps);
      if (d === undefined) return { out: '', cfg: { data, steps } };
      const node = nodeAt(steps);
      const out = typeof d === 'object' ? render(d, node, '').join('\n') : String(d);
      return { out, cfg: { data, steps } };
    }

    /* ----- routing: connected networks and static routes of the active configuration ----- */
    const toNum = (a) => a.split('.').reduce((n, o) => n * 256 + Number(o), 0);
    const inNet = (ip, prefix) => { const [a, len] = prefix.split('/'); const size = 2 ** (32 - Number(len === undefined ? 32 : len)); return Math.floor(toNum(ip) / size) === Math.floor(toNum(a) / size); };
    const netOf = (prefix) => { const [a, len] = prefix.split('/'); const size = 2 ** (32 - Number(len)); const n = Math.floor(toNum(a) / size) * size; return [3, 2, 1, 0].map((i) => Math.floor(n / 256 ** i) % 256).join('.') + '/' + len; };
    const LINKED = ['ge-0/0/0', 'ge-0/0/1', 'fxp0', 'lo0'];
    function routes() {
      const list = [];
      const ifs = active().interfaces || {};
      Object.keys(ifs).forEach((name) => {
        if (ifs[name].disable || !LINKED.includes(name)) return;
        Object.keys(ifs[name].unit || {}).forEach((u) => {
          const addrs = ((ifs[name].unit[u].family || {}).inet || {}).address || {};
          Object.keys(addrs).forEach((a) => {
            const [ip, len] = a.split('/');
            const via = `${name}.${u}`;
            if (len === undefined || len === '32') { list.push({ dest: ip + '/32', proto: 'Direct', pref: 0, via }); return; }
            list.push({ dest: netOf(a), proto: 'Direct', pref: 0, via });
            list.push({ dest: ip + '/32', proto: 'Local', pref: 0, via });
          });
        });
      });
      const connected = list.filter((r) => r.proto === 'Direct');
      const statics = (((active()['routing-options'] || {}).static || {}).route) || {};
      Object.keys(statics).forEach((d) => {
        const nh = statics[d]['next-hop'];
        const out = connected.find((c) => inNet(nh, c.dest));
        if (out) list.push({ dest: netOf(d.includes('/') ? d : d + '/32'), proto: 'Static', pref: 5, via: out.via, nh });
      });
      return list.sort((x, y) => toNum(x.dest.split('/')[0]) - toNum(y.dest.split('/')[0]) || x.dest.split('/')[1] - y.dest.split('/')[1] || x.pref - y.pref);
    }
    function showRoute() {
      const list = routes();
      const dests = new Set(list.map((r) => r.dest));
      const out = [`inet.0: ${dests.size} destinations, ${list.length} routes (${dests.size} active, 0 holddown, 0 hidden)`, '+ = Active Route, - = Last Active, * = Both', ''];
      let last = '';
      list.forEach((r) => {
        out.push((r.dest === last ? '' : r.dest).padEnd(19) + (r.dest === last ? ' ' : '*') + `[${r.proto}/${r.pref}]`);
        if (r.proto === 'Local') out.push(`                       Local via ${r.via}`);
        else out.push(`                    >  ${r.nh ? 'to ' + r.nh + ' ' : ''}via ${r.via}`);
        last = r.dest;
      });
      return out.join('\n');
    }
    /* In this lab every address inside a connected network answers; remote ones need a route. */
    function ping(target) {
      if (!v4(target)) return { out: `ping: cannot resolve ${target}: este simulador solo acepta direcciones IPv4`, error: true };
      const hit = routes().filter((r) => inNet(target, r.dest)).sort((x, y) => y.dest.split('/')[1] - x.dest.split('/')[1] || x.pref - y.pref)[0];
      const head = `PING ${target} (${target}): 56 data bytes`;
      if (!hit) return { out: `${head}\nping: sendto: No route to host\nping: sendto: No route to host\n^C\n--- ${target} ping statistics ---\n2 packets transmitted, 0 packets received, 100% packet loss` };
      const replies = [0, 1, 2].map((i) => `64 bytes from ${target}: icmp_seq=${i} ttl=64 time=${(0.4 + i / 10).toFixed(3)} ms`);
      return { out: `${head}\n${replies.join('\n')}\n^C\n--- ${target} ping statistics ---\n3 packets transmitted, 3 packets received, 0% packet loss` };
    }

    /* ----- resolve a command line against the tree ----- */
    function resolve(toks, mode, level) {
      let tree = mode === 'conf' ? CONF : OPER;
      const words = [], args = [];
      let node = null, i = 0;
      while (i < toks.length) {
        const tok = toks[i].t;
        const m = matchKw(tok, Object.keys(tree));
        if (!m.key) {
          if (node && (node.arg || node.optArg) && !args.length) { args.push(unq(tok)); i++; if (node.sub) break; continue; }
          if (m.matches && m.matches.length > 1) return { error: `'${tok}' is ambiguous.\nPossible completions: ${m.matches.join(', ')}`, at: i };
          return { error: words.length ? 'syntax error.' : 'unknown command.', at: i };
        }
        words.push(m.key);
        node = tree[m.key];
        tree = node.c || {};
        i++;
        if (node.cfg) {
          const base = mode === 'conf' && node !== OPER.show.c.configuration ? level : [];
          const data = node === OPER.show.c.configuration ? active() : st.candidate;
          const parsed = parseCfg(nodeAt(base), dataAt(data, base), toks.slice(i));
          if (parsed.error) return { error: parsed.error, at: i + parsed.at };
          return { words, args, node, cfg: parsed, base, data, rest: toks.slice(i) };
        }
        if (node.sub === 'oper') return { words, args, node, sub: toks.slice(i), subMode: 'oper', at: i };
        if (node.sub === 'conf') {
          let n = 1;
          if (node.optArg && toks[i] && /^\d+$/.test(toks[i].t)) { n = parseInt(toks[i].t, 10); args.push(toks[i].t); i++; }
          return { words, args, node, sub: toks.slice(i), subMode: 'conf', n, at: i };
        }
      }
      return { words, args, node, tree };
    }

    const canonicalCfg = (r) => {
      const t = [];
      for (const s of r.cfg.steps) {
        t.push(s.key);
        if (s.type === 'named') t.push(s.name);
        if (s.value !== undefined) t.push(quote(s.value));
      }
      return t;
    };

    function run(toks, mode, level) {
      const r = resolve(toks, mode, level);
      if (r.error) return r;
      const words = r.words;
      let canonical = words.concat(r.args);

      if (r.subMode === 'oper') {
        if (!r.sub.length) return { error: 'syntax error, expecting <command>.', at: toks.length };
        const inner = run(r.sub, 'oper', []);
        if (inner.error) return Object.assign(inner, { at: r.at + inner.at });
        return Object.assign(inner, { canonical: 'run ' + inner.canonical });
      }
      if (r.subMode === 'conf') {
        const word = words[0];
        const newLevel = word === 'top' ? [] : level.slice(0, Math.max(0, level.length - r.n));
        if (!r.sub.length) { st.stack = []; st.path = newLevel; return { out: '', canonical: canonical.join(' ') }; }
        const keep = st.path;
        st.path = newLevel;
        const inner = run(r.sub, 'conf', newLevel);
        const moved = inner.canonical && inner.canonical.startsWith('edit');
        if (!moved && st.mode === 'conf') st.path = keep;
        if (inner.error) return Object.assign(inner, { at: r.at + inner.at });
        return Object.assign(inner, { canonical: canonical.join(' ') + ' ' + inner.canonical });
      }

      if (r.cfg) {
        const c = r.cfg, verb = r.node.cfg;
        canonical = words.concat(canonicalCfg(r));
        const full = r.base.concat(c.steps);
        const missing = () => ({ error: `syntax error, expecting ${c.next.arg}.`, at: toks.length });
        if (verb === 'show') {
          let res;
          if (c.incomplete) {
            canonical.push(c.key);
            const d = dataAt(r.data, full);
            const spec = nodeAt(full).c[c.key];
            const val = d && d[c.key];
            res = { out: val === undefined ? '' : stmt(c.key, val, spec, '').join('\n'), cfg: { data: r.data, steps: full } };
          } else res = showCfg(r.data, full);
          return Object.assign(res, { canonical: canonical.join(' ') });
        }
        if (verb === 'edit') {
          if (c.incomplete) return missing();
          if (!c.steps.length) return { error: 'syntax error, expecting a hierarchy to edit.', at: toks.length };
          if (c.steps.some((s) => s.type !== 'cont' && s.type !== 'named')) return { error: 'syntax error: that statement is not a hierarchy level.', at: toks.length - 1 };
          st.stack.push(st.path);
          st.path = full;
          return { out: '', canonical: canonical.join(' ') };
        }
        if (verb === 'set') {
          if (c.incomplete) return missing();
          if (!c.steps.length) return { error: 'syntax error, expecting a statement.', at: toks.length };
          applySet(st.candidate, full);
          return { out: '', canonical: canonical.join(' ') };
        }
        /* delete */
        if (c.incomplete) {
          canonical.push(c.key);
          const d = dataAt(st.candidate, full);
          if (!d || !(c.key in d)) return { out: 'warning: statement not found', canonical: canonical.join(' ') };
          applyDelete(st.candidate, full.concat({ type: 'flag', key: c.key }));
          return { out: '', canonical: canonical.join(' ') };
        }
        if (!c.steps.length) {
          st.pending = { q: 'Delete everything under this level? [yes,no] (no)', def: 'no', yes: () => {
            if (!st.path.length) st.candidate = {};
            else { const d = dataAt(st.candidate, st.path); if (d) Object.keys(d).forEach((k) => delete d[k]); }
            return '';
          }, no: () => '' };
          return { out: st.pending.q, canonical: 'delete' };
        }
        if (!applyDelete(st.candidate, full)) return { out: 'warning: statement not found', canonical: canonical.join(' ') };
        return { out: '', canonical: canonical.join(' ') };
      }

      const hasRequiredArg = r.node && r.node.arg && r.args.length;
      if (!hasRequiredArg && !(r.node && r.node.runnable)) return { error: `syntax error, expecting ${r.node && r.node.arg ? r.node.arg : '<command>'}.`, at: toks.length };
      const cmd = words.join(' ');
      const done = (res) => Object.assign({ canonical: canonical.map((w) => (/\s/.test(w) ? `"${w}"` : w)).join(' ') }, res);

      if (words[0] === 'help') {
        if (cmd === 'help') return done({ out: 'Escribe ? para ver las opciones. Prueba: help apropos <texto>, help topic <tema>, help reference <statement>.' });
        const q = (r.args[0] || '').toLowerCase();
        if (words[1] === 'apropos') {
          const found = [];
          const walk = (tree, prefix, label) => Object.keys(tree).forEach((k) => {
            const n = tree[k], full = prefix.concat(k);
            if ((full.join(' ') + ' ' + n.h).toLowerCase().includes(q)) found.push(`${label}${full.join(' ')}\n    ${n.h}`);
            if (n.c && k !== 'help') walk(n.c, full, label);
          });
          walk(OPER, [], ''); walk(CONF, [], '(configuration mode) ');
          const walkCfg = (node, prefix) => Object.keys(node.c).forEach((k) => {
            const n = node.c[k], full = prefix.concat(k);
            if ((k + ' ' + n.h).toLowerCase().includes(q)) found.push(`set ${full.join(' ')}\n    ${n.h}`);
            if (n.k === 'cont') walkCfg(n, full);
          });
          walkCfg(SCHEMA, []);
          return done({ out: found.length ? found.join('\n') : 'Nothing found.' });
        }
        return done({ out: `(Simulador) En un equipo real, "help ${words[1]} ${q}" muestra ${words[1] === 'topic' ? 'la guía de uso del tema' : 'el resumen de sintaxis del statement'}.` });
      }

      if (mode === 'oper') {
        if (words[0] === 'ping') return done(ping(r.args[0]));
        switch (cmd) {
          case 'configure': case 'configure exclusive': case 'configure private': {
            st.mode = 'conf'; st.path = []; st.stack = [];
            st.kind = words[1] || 'shared';
            if (st.kind !== 'shared') st.candidate = clone(active());
            let out = 'Entering configuration mode';
            if (dirty()) out += '\nThe configuration has been changed but not committed';
            if (st.kind === 'exclusive') out = 'warning: uncommitted changes will be discarded on exit\n' + out;
            return done({ out });
          }
          case 'exit': case 'quit': return done({ out: '(En un equipo real aquí se cierra la sesión. El simulador sigue abierto.)' });
          case 'start shell': st.mode = 'shell'; return done({ out: '' });
          case 'show version': return done({ out: `Hostname: ${host()}\nModel: lab-router (simulado)\nJunos: 21.2R1` });
          case 'show cli': return done({ out: `CLI complete-on-space set to ${st.completeOnSpace ? 'on' : 'off'}\nCLI screen-length set to 24\nCLI screen-width set to 80` });
          case 'show interfaces terse': return done({ out: interfaces() });
          case 'show route': return done({ out: showRoute() });
          case 'show system uptime': return done({ out: `Current time: ${stamp()}\nLast configured: ${st.history[0].time} by student` });
          case 'show system commit': return done({ out: st.history.map((h, i) => `${String(i).padEnd(4)}${h.time} by student via cli${h.comment ? '\n    ' + h.comment : ''}`).join('\n') });
          case 'set cli complete-on-space on': st.completeOnSpace = true; return done({ out: 'Enabling complete-on-space' });
          case 'set cli complete-on-space off': st.completeOnSpace = false; return done({ out: 'Disabling complete-on-space' });
          case 'request system configuration rescue save': st.rescue = clone(active()); return done({ out: '(rescue configuration guardada)' });
          case 'request system configuration rescue delete': st.rescue = null; return done({ out: '(rescue configuration borrada)' });
        }
      } else {
        switch (words[0]) {
          case 'commit': return done(commit(words, r.args));
          case 'rollback': {
            if (words[1] === 'rescue') {
              if (!st.rescue) return done({ out: 'error: rescue configuration not found', error: true });
              st.candidate = clone(st.rescue);
              return done({ out: 'load complete' });
            }
            const n = r.args.length ? Number(r.args[0]) : 0;
            if (!Number.isInteger(n) || n < 0 || n > 49 || !st.history[n]) return done({ out: `error: rollback ${r.args[0]} is not available (hay ${st.history.length} guardadas: 0 a ${st.history.length - 1})`, error: true });
            st.candidate = clone(st.history[n].cfg);
            return done({ out: 'load complete' });
          }
          case 'exit': case 'quit': {
            if (words[1] !== 'configuration-mode' && st.path.length) { st.path = st.stack.pop() || []; return done({ out: '' }); }
            const finish = () => { if (st.kind !== 'shared') st.candidate = clone(active()); leave(); return 'Exiting configuration mode'; };
            if (dirty() && words[1] !== 'configuration-mode') {
              const q = 'Exit with uncommitted changes? [yes,no] (yes)';
              st.pending = { q, def: 'yes', yes: finish, no: () => '' };
              return done({ out: (st.kind === 'shared' ? 'warning: the configuration has been changed but not committed' : 'warning: uncommitted changes will be discarded') + '\n' + q });
            }
            return done({ out: finish() });
          }
        }
      }
      return { error: 'syntax error.', at: 0 };
    }

    /* ----- pipes ----- */
    function applyPipes(res, pipes) {
      let lines = res.out ? res.out.split('\n') : [];
      const canon = [];
      for (const raw of pipes) {
        const toks = tokenize(raw);
        if (!toks.length) return { error: 'syntax error, expecting a filter after |.' };
        const m = matchKw(toks[0].t, Object.keys(PIPES));
        if (!m.key) return { error: `syntax error: unknown filter '${toks[0].t}'.` };
        const arg = toks[1] ? unq(toks[1].t) : null;
        const name = m.key;
        let re = null;
        if (['match', 'except', 'find'].includes(name)) {
          if (arg === null) return { error: `syntax error, expecting <pattern> after ${name}.` };
          try { re = new RegExp(arg); } catch (e) { return { error: 'error: invalid regular expression.' }; }
        }
        if (name === 'match') lines = lines.filter((l) => re.test(l));
        else if (name === 'except') lines = lines.filter((l) => !re.test(l));
        else if (name === 'find') { const i = lines.findIndex((l) => re.test(l)); lines = i < 0 ? [] : lines.slice(i); }
        else if (name === 'count') lines = [`Count: ${lines.length} lines`];
        else if (name === 'last') lines = lines.slice(-(parseInt(arg, 10) || 10));
        else if (name === 'display') {
          if (!arg || !'set'.startsWith(arg)) return { error: 'syntax error: this simulator only supports "display set".' };
          if (!res.cfg) return { error: 'error: display set only applies to configuration output.' };
          const d = dataAt(res.cfg.data, res.cfg.steps);
          lines = d && typeof d === 'object' ? toSet(d, nodeAt(res.cfg.steps), pathText(res.cfg.steps)) : [];
        } else if (name === 'compare') {
          if (!res.cfg) return { error: 'error: compare only applies to configuration output.' };
          let n = 0;
          if (arg !== null) {
            if (!'rollback'.startsWith(arg) || !toks[2]) return { error: 'syntax error, expecting "rollback <number>".' };
            n = Number(toks[2].t);
          }
          if (!st.history[n]) return { error: `error: rollback ${toks[2].t} is not available.` };
          const a = dataAt(st.history[n].cfg, res.cfg.steps) || {};
          const b = dataAt(res.cfg.data, res.cfg.steps) || {};
          lines = diff(a, b, nodeAt(res.cfg.steps), pathText(res.cfg.steps));
        }
        const extra = name === 'display' ? ['set'] : name === 'compare' && arg !== null ? ['rollback', toks[2].t] : toks.slice(1).map((t) => t.t);
        canon.push([name].concat(extra).join(' '));
      }
      return { out: lines.join('\n'), canon };
    }

    function exec(line) {
      if (st.pending) {
        const p = st.pending;
        let a = line.trim().toLowerCase() || p.def;
        a = 'yes'.startsWith(a) ? 'yes' : 'no'.startsWith(a) ? 'no' : null;
        if (!a) return { out: p.q, canonical: '', error: true };
        st.pending = null;
        return { out: p[a](), canonical: a };
      }
      const parts = splitPipes(line);
      const toks = tokenize(parts[0]);
      if (!toks.length) return { out: '', canonical: '' };
      if (st.mode === 'shell') {
        const t = toks[0].t;
        if (t === 'cli' && toks.length === 1) { st.mode = 'oper'; return { out: '', canonical: 'cli' }; }
        return { out: `${t}: comando no disponible en este simulador (prueba: cli)`, canonical: t, error: true };
      }
      const caretAt = prompt().length + 1;
      const res = run(toks, st.mode, st.path);
      if (res.error && res.at !== undefined) {
        const pos = toks[res.at] ? toks[res.at].i : parts[0].trimEnd().length + 1;
        return { out: ' '.repeat(caretAt + pos) + '^\n' + res.error, canonical: '', error: true };
      }
      if (parts.length > 1 && !res.error) {
        const piped = applyPipes(res, parts.slice(1));
        if (piped.error) return { out: piped.error, canonical: '', error: true };
        res.out = piped.out;
        res.canonical += ' | ' + piped.canon.join(' | ');
      }
      return { out: res.out, canonical: res.canonical, error: !!res.error };
    }

    /* ----- completion and ? help ----- */
    function options_(line) {
      const parts = splitPipes(line);
      const seg = parts[parts.length - 1];
      const open = !/\s$/.test(seg) && seg.length > 0;
      const toks = tokenize(seg);
      const partial = open && toks.length ? toks.pop().t : '';
      const list = [], names = [];
      let runnable = false, pipeable = false, argLabel = null;
      const add = (tree) => Object.keys(tree).forEach((k) => list.push([k, tree[k].h]));

      if (parts.length > 1) {
        if (!toks.length) Object.keys(PIPES).forEach((k) => list.push([k, PIPES[k]]));
        else {
          const m = matchKw(toks[0].t, Object.keys(PIPES));
          if (m.key === 'display' && toks.length === 1) list.push(['set', 'Show set commands']);
          else if (m.key === 'compare' && toks.length === 1) { list.push(['rollback', 'Compare with a previous commit']); runnable = true; }
          else if (['match', 'except', 'find', 'last'].includes(m.key) && toks.length === 1) argLabel = m.key === 'last' ? '<lines>' : '<pattern>';
          else { runnable = true; pipeable = true; }
        }
        return { partial, list, names, runnable, pipeable, argLabel };
      }
      if (st.mode === 'shell') { list.push(['cli', 'Start the command-line interface']); return { partial, list, names, runnable, pipeable, argLabel }; }

      let mode = st.mode, level = st.path;
      let rest = toks;
      for (;;) {
        if (!rest.length) { add(mode === 'conf' ? CONF : OPER); break; }
        const r = resolve(rest, mode, level);
        if (r.error) return { partial, list, names, runnable, pipeable, argLabel, error: r.error };
        if (r.subMode) {
          if (r.subMode === 'conf') { level = r.words[0] === 'top' ? [] : level.slice(0, Math.max(0, level.length - r.n)); runnable = !r.sub.length; }
          mode = r.subMode; rest = r.sub;
          if (!rest.length) { add(mode === 'conf' ? CONF : OPER); break; }
          continue;
        }
        if (r.cfg) {
          const c = r.cfg, verb = r.node.cfg;
          if (c.incomplete) { argLabel = c.next.arg; names.push(...(c.next.names || [])); runnable = verb === 'show' || verb === 'delete'; }
          else {
            if (c.next) {
              const n = c.next.node;
              Object.keys(n.c).forEach((k) => list.push([k, n.c[k].h]));
              if (n.w) { argLabel = n.w.label; names.push(...(verb === 'set' || verb === 'edit' ? Array.from(new Set(c.next.names.concat(['ge-0/0/0', 'ge-0/0/1', 'lo0']))) : c.next.names)); }
            }
            runnable = verb === 'show' || verb === 'delete' || c.steps.length > 0;
          }
          pipeable = verb === 'show' && runnable;
        } else {
          add(r.tree || {});
          if (r.node) {
            runnable = !!r.node.runnable || (!!r.node.arg && r.args.length > 0);
            if ((r.node.arg || r.node.optArg) && !r.args.length) argLabel = r.node.arg || r.node.optArg;
            pipeable = runnable && r.words[0] === 'show';
          }
        }
        break;
      }
      return { partial, list, names, runnable, pipeable, argLabel };
    }

    function help(line) {
      const o = options_(line);
      if (o.error) return o.error;
      const out = ['Possible completions:'];
      if (!o.partial && o.runnable) out.push('  <[Enter]>            Execute this command');
      if (!o.partial && o.argLabel) out.push('  ' + o.argLabel);
      o.list.filter((x) => x[0].startsWith(o.partial)).sort((a, b) => a[0].localeCompare(b[0])).forEach((x) => out.push('  ' + x[0].padEnd(21) + x[1]));
      o.names.filter((n) => n.startsWith(o.partial)).forEach((n) => out.push('  ' + n));
      if (!o.partial && o.pipeable) out.push('  |                    Pipe through a command');
      return out.length > 1 ? out.join('\n') : 'No valid completions';
    }

    /* key: 'tab' or 'space'. Returns the new line and, if ambiguous, the choices. */
    function complete(line, key) {
      const same = { line: key === 'space' ? line + ' ' : line, options: null };
      if (st.pending || /\s$/.test(line) || !line) return same;
      if (key === 'space' && !st.completeOnSpace) return same;
      if ((line.match(/"/g) || []).length % 2) return same;
      const o = options_(line);
      if (o.error || !o.partial) return same;
      const kws = o.list.map((x) => x[0]);
      let hits = kws.filter((k) => k.startsWith(o.partial));
      if (kws.includes(o.partial)) hits = [o.partial];
      if (key === 'tab') hits = hits.concat(o.names.filter((n) => n.startsWith(o.partial) && !hits.includes(n)));
      if (!hits.length) return same;
      const head = line.slice(0, line.length - o.partial.length);
      if (hits.length === 1) return { line: head + hits[0] + ' ', options: null };
      if (key === 'space' && o.argLabel) return same;
      return { line: head + commonPrefix(hits), options: hits };
    }

    return {
      exec, help, complete, tick, prompt, banner,
      get mode() { return st.mode; },
      set mode(m) { st.mode = m; },
      get asking() { return !!st.pending; },
      get confirmPending() { return !!st.confirm; },
      get candidate() { return st.candidate; },
      get active() { return active(); },
      get rescue() { return st.rescue; },
      get path() { return pathText(st.path); }
    };
  }

  const api = { createCli };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.STUDY = root.STUDY || {}; root.STUDY.createCli = createCli; }
})(typeof window !== 'undefined' ? window : globalThis);
