/* Generated practice: binary, IPv4 subnets, IPv6 and longest match. Answers are computed, not stored. */
(function (root) {
  'use strict';
  const int = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
  const pick = (rng, arr) => arr[int(rng, 0, arr.length - 1)];
  const ip = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
  const mask = (p) => (p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0);
  const bin8 = (n) => n.toString(2).padStart(8, '0');
  const clean = (s) => String(s).trim().toLowerCase().replace(/\s+/g, '');

  /* RFC 5952 text form of 8 groups */
  function compress(g) {
    let best = [-1, 0];
    for (let i = 0; i < 8; ) {
      if (g[i]) { i++; continue; }
      let j = i;
      while (j < 8 && !g[j]) j++;
      if (j - i > best[1]) best = [i, j - i];
      i = j;
    }
    const hex = g.map((x) => x.toString(16));
    if (best[1] < 2) return hex.join(':');
    return hex.slice(0, best[0]).join(':') + '::' + hex.slice(best[0] + best[1]).join(':');
  }
  const expand = (g) => g.map((x) => x.toString(16).padStart(4, '0')).join(':');
  function randomGroups(rng) {
    const g = [0x2001, 0x0db8];
    while (g.length < 8) g.push(int(rng, 1, 0xffff) >> pick(rng, [0, 4, 8]) || 1);
    const start = int(rng, 2, 5), len = int(rng, 2, Math.min(4, 7 - start));
    for (let i = start; i < start + len; i++) g[i] = 0;
    return g;
  }
  const text = (prompt, answer, explain, hint, norm) => ({ prompt, answer, explain, hint, check: (v) => (norm || clean)(v) === (norm || clean)(answer) });
  const choice = (rng, prompt, answer, options, explain) => {
    const o = options.slice();
    for (let i = o.length - 1; i > 0; i--) { const j = int(rng, 0, i); [o[i], o[j]] = [o[j], o[i]]; }
    return { prompt, answer, options: o, explain, check: (v) => v === answer };
  };

  const makers = {
    binario(rng) {
      const n = int(rng, 1, 255);
      if (rng() < 0.5) return text(`Escribe ${n} en binario (8 bits).`, bin8(n), `${n} = ${bin8(n)}`, '8 ceros y unos', (v) => clean(v).padStart(8, '0'));
      return text(`¿Cuánto es ${bin8(n)} en decimal?`, String(n), `${bin8(n)} = ${n}`, 'número');
    },
    ipv4(rng) {
      const p = pick(rng, [18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30]);
      const host = ((pick(rng, [10, 172, 192]) << 24) | (int(rng, 16, 31) << 16) | (int(rng, 0, 255) << 8) | int(rng, 1, 254)) >>> 0;
      const net = (host & mask(p)) >>> 0, bc = (net | (~mask(p) >>> 0)) >>> 0;
      const addr = `${ip(host)}/${p}`;
      const why = `Máscara ${ip(mask(p))}. Red ${ip(net)}, broadcast ${ip(bc)}, ${2 ** (32 - p) - 2} hosts.`;
      return pick(rng, [
        () => text(`¿Cuál es la dirección de red de ${addr}?`, ip(net), why, 'x.x.x.x'),
        () => text(`¿Cuál es el broadcast de ${addr}?`, ip(bc), why, 'x.x.x.x'),
        () => text(`¿Cuántos hosts utilizables hay en un /${p}?`, String(2 ** (32 - p) - 2), `2^${32 - p} - 2`, 'número'),
        () => text(`Escribe la máscara de /${p} en decimal.`, ip(mask(p)), why, 'x.x.x.x'),
        () => {
          const q = int(rng, 1, 3), size = 2 ** q, third = int(rng, 0, 256 / size - 1) * size;
          return text(`Resume en un solo prefijo: de 10.20.${third}.0/24 a 10.20.${third + size - 1}.0/24.`, `10.20.${third}.0/${24 - q}`, `Son ${size} redes /24 alineadas: se quitan ${q} bits.`, 'x.x.x.x/n');
        }
      ])();
    },
    ipv6(rng) {
      return pick(rng, [
        () => { const g = randomGroups(rng); return text(`Escribe en su forma más corta: ${expand(g)}`, compress(g), `Forma correcta: ${compress(g)}`, 'usa :: una sola vez'); },
        () => { const g = randomGroups(rng); return text(`Escribe completa (8 grupos de 4 dígitos): ${compress(g)}`, expand(g), `Completa: ${expand(g)}`, 'xxxx:xxxx:…'); },
        () => {
          const h = () => int(rng, 1, 0xffff).toString(16);
          const kinds = [['Global unicast', `2001:db8:${h()}::${h()}`, '2000::/3'], ['Link-local', `fe80::${h()}:${h()}`, 'fe80::/10'], ['Multicast', `ff0${pick(rng, [2, 5])}::${h()}`, 'ff00::/8'], ['Unique local', `fd${int(rng, 16, 255).toString(16)}:${h()}::${h()}`, 'fc00::/7'], ['Loopback', '::1', '::1/128']];
          const k = pick(rng, kinds);
          return choice(rng, `¿Qué tipo de dirección es ${k[1]}?`, k[0], kinds.map((x) => x[0]), `${k[0]}: ${k[2]}`);
        },
        () => {
          const m = [0, int(rng, 0, 255), int(rng, 0, 255), int(rng, 0, 255), int(rng, 0, 255), int(rng, 0, 255)];
          const h = (x) => x.toString(16).padStart(2, '0');
          const mac = m.map(h).join(':');
          const id = `${h(m[0] ^ 2)}${h(m[1])}:${h(m[2])}ff:fe${h(m[3])}:${h(m[4])}${h(m[5])}`;
          return text(`Interface ID con modified EUI-64 para la MAC ${mac} (4 grupos de 4 dígitos).`, id, `Inserta fffe e invierte el bit universal/local: ${id}`, 'xxxx:xxxx:xxxx:xxxx');
        }
      ])();
    },
    longest(rng) {
      const a = int(rng, 1, 9), b = int(rng, 1, 9);
      const routes = ['0.0.0.0/0', '10.0.0.0/8', `10.${a}.0.0/16`, `10.${a}.${b}.0/24`];
      const i = int(rng, 0, 3);
      const dest = [`${int(rng, 20, 200)}.${b}.${a}.9`, `10.${a + 10}.${b}.7`, `10.${a}.${b + 10}.7`, `10.${a}.${b}.7`][i];
      return choice(rng, `Rutas disponibles: ${routes.join(', ')}. ¿Cuál se usa para ${dest}?`, routes[i], routes, `El prefijo más largo que contiene ${dest} es ${routes[i]}.`);
    }
  };
  const api = {
    kinds: { binario: 'Binario', ipv4: 'Subredes IPv4', ipv6: 'IPv6', longest: 'Longest match' },
    make: (kind, rng) => makers[kind](rng || Math.random),
    compress
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.STUDY = root.STUDY || {}; root.STUDY.drills = api; }
})(typeof window !== 'undefined' ? window : globalThis);
