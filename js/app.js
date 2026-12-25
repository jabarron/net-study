/* Net Study: views, progress (stored only in this browser) and study plan. */
(function () {
  'use strict';
  const S = window.STUDY;
  const view = document.getElementById('view');
  const KEY = 'netstudy.v1';
  const DAY = 86400000;
  const available = Object.keys(S.content).map(Number);
  const TOPICS = {
    binario: 'Binario', ethernet: 'Ethernet, switches y routers', direcciones: 'Direcciones y ARP', ipv4: 'IPv4', subredes: 'Subredes', ipv6: 'IPv6', longest: 'Longest match', protocolos: 'TCP y UDP', cos: 'CoS',
    arquitectura: 'Arquitectura de Junos', procesos: 'Procesos', 're-pfe': 'RE y PFE', tablas: 'Routing y forwarding table', trafico: 'Transit y exception traffic',
    modos: 'Modos de la CLI', ayuda: 'Ayuda y autocompletado', teclado: 'Atajos de teclado', pipe: 'Filtros con pipe', navegacion: 'Navegación', commit: 'Commit',
    rollback: 'Rollback', rescue: 'Rescue', load: 'Load', configure: 'Modos de configure', jweb: 'J-Web',
    vlans: 'VLANs y trunks', nombres: 'Nombres de interfaces', interfaces: 'Interfaces', inicial: 'Configuración inicial', usuarios: 'Usuarios y login classes', autenticacion: 'Autenticación', 'ntp-snmp': 'NTP y SNMP', grupos: 'Groups y archival', logging: 'Syslog y tracing', apis: 'APIs',
    show: 'Comandos show y monitor', errores: 'Errores de interfaz', herramientas: 'Ping, traceroute y SSH', software: 'Instalación de software', apagado: 'Apagado', recuperacion: 'Recuperar root',
    'tablas-rutas': 'Routing tables', preference: 'Route preference', estaticas: 'Rutas estáticas', instancias: 'Routing instances', dinamicos: 'Protocolos dinámicos', ospf: 'OSPF',
    'politicas-defecto': 'Políticas por defecto', estructura: 'Terms y actions', 'route-filter': 'Route filters', filtros: 'Firewall filters', urpf: 'Unicast RPF'
  };

  /* ---------- storage ---------- */
  const blank = () => ({ read: {}, cards: {}, q: {}, ex: {}, drills: {}, exams: [], plan: { weeks: 4, start: today(), exam: '', done: 0, manual: {} } });
  function normalize(d) {
    const b = blank();
    const o = Object.assign(b, d && typeof d === 'object' ? d : {});
    o.plan = Object.assign(blank().plan, o.plan);
    return o;
  }
  let data;
  try { data = normalize(JSON.parse(localStorage.getItem(KEY))); } catch (e) { data = blank(); }
  let storageOk = true;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { storageOk = false; }
  }

  /* ---------- helpers ---------- */
  function today() { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
  const addDays = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
  const nice = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('es', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = (a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const $ = (sel) => view.querySelector(sel);
  function on(sel, fn, ev) { view.querySelectorAll(sel).forEach((el) => el.addEventListener(ev || 'click', (e) => fn(el, e))); }
  const block = (id) => S.blocks.find((b) => b.id === id);
  const listText = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]);
  const drillOk = (k) => { const r = data.drills[k]; return Boolean(r && r.n >= 10 && r.ok / r.n >= 0.8); };
  const questions = (ids) => ids.flatMap((b) => S.content[b].questions.map((q) => Object.assign({ b, id: b + ':' + q.q }, q)));
  const cards = (ids) => ids.flatMap((b) => S.content[b].cards.map((c) => ({ b, id: b + ':' + c[0], front: c[0], back: c[1], t: c[2] })));
  const bar = (n, total) => `<div class="bar"><b style="width:${total ? Math.round((n / total) * 100) : 0}%"></b></div>`;

  function stats(id) {
    const c = S.content[id];
    if (!c) return null;
    const read = c.lessons.filter((l) => data.read[l.id]).length;
    const cs = cards([id]);
    const known = cs.filter((x) => (data.cards[x.id] || {}).box >= 2).length;
    const seenCards = cs.filter((x) => data.cards[x.id]).length;
    const qs = questions([id]).map((q) => data.q[q.id]).filter(Boolean);
    const answered = qs.length;
    const right = qs.filter((x) => x.last).length;
    const acc = answered ? Math.round((right / answered) * 100) : null;
    const done = read === c.lessons.length && seenCards === cs.length && answered >= 15 && acc >= 80;
    const started = read + seenCards + answered > 0;
    return { read, lessons: c.lessons.length, known, seenCards, cards: cs.length, answered, total: c.questions.length, acc, done, started };
  }

  /* ---------- plan: follows the module order of the course ---------- */
  const allLessons = () => available.flatMap((b) => S.content[b].lessons);
  const lesson = (id) => allLessons().find((l) => l.id === id);
  const hours = (min) => (min < 60 ? min + ' min' : (min / 60).toFixed(1).replace('.0', '') + ' h');
  const isDone = (t) => (t.auto && t.auto()) || Boolean(data.plan.manual[t.id]);
  function weeks() {
    const p = data.plan;
    return S.splitWeeks(p.done, p.weeks).map((mods, i) => {
      const from = addDays(p.start, i * 7), to = addDays(from, 6);
      const tasks = [];
      const hasLessons = mods.some((m) => m.l.some(lesson));
      if (i === 0 && p.done > 0) tasks.push({ id: 'w-base', t: `Practicar en la app lo que ya viste (módulos 1 a ${p.done})`, href: 'preguntas' });
      if (i === 0 && lesson(S.courseExtra.l[0])) tasks.push({ id: 'w-cos', t: S.courseExtra.label + ': lee la lección en la app', href: 'guia-' + S.courseExtra.l[0], auto: () => Boolean(data.read[S.courseExtra.l[0]]) });
      if (hasLessons) tasks.push({ id: 'w-cards-' + i, t: 'Repasar las tarjetas pendientes', href: 'tarjetas' });
      if (i > 0) tasks.push({ id: 'w-review-' + i, t: 'Una ronda de preguntas de semanas anteriores', href: 'preguntas' });
      if (i === p.weeks - 1) tasks.push({ id: 'rev-exam', t: 'Hacer un simulacro y sacar 80 % o más', href: 'simulacro', auto: () => data.exams.some((e) => e.score / e.total >= 0.8) });
      return { n: i + 1, from, to, current: today() >= from && today() <= to, mods, min: mods.reduce((s, m) => s + m.min, 0), tasks };
    });
  }
  const moduleHtml = (m) => {
    const links = m.l.map(lesson).filter(Boolean).map((l) => `<li><a href="#guia-${l.id}">${esc(l.title)}</a>${data.read[l.id] ? ' <span class="tag ok">Leída</span>' : ''}</li>`);
    (m.ex || []).forEach((id) => { const e = S.exercises.find((x) => x.id === id); if (e) links.push(`<li><a href="#terminal-${id}">Terminal: ${esc(e.title.replace(/^\d+\. /, ''))}</a>${data.ex[id] ? ' <span class="tag ok">Hecho</span>' : ''}</li>`); });
    if (m.drill) links.push(`<li><a href="#ejercicios-${m.drill}">Ejercicios de ${esc(S.drills.kinds[m.drill])}</a></li>`);
    if (m.sim) links.push('<li><a href="#simulacro">Practica antes con el simulacro</a></li>');
    return `<li class="module"><div class="task"><input type="checkbox" id="task-m${m.n}" data-task="m${m.n}" ${m.n <= data.plan.done ? 'checked disabled' : data.plan.manual['m' + m.n] ? 'checked' : ''}>
      <label for="task-m${m.n}"><b>Módulo ${m.n}</b> · ${esc(m.label)}</label><span class="small muted">${hours(m.min)}</span></div>
      ${links.length ? `<ul class="small">${links.join('')}</ul>` : ''}${m.note ? `<p class="small muted">${esc(m.note)}</p>` : ''}</li>`;
  };
  const doneHtml = () => {
    const mods = S.course.filter((m) => m.n <= data.plan.done);
    return mods.length ? `<details class="panel"><summary><b>Módulos que ya completaste (1 a ${data.plan.done})</b> · tócalo para repasarlos</summary><ol class="plain">${mods.map(moduleHtml).join('')}</ol></details>` : '';
  };
  const taskHtml = (t) => `<li class="task"><input type="checkbox" id="task-${t.id}" data-task="${t.id}" ${isDone(t) ? 'checked' : ''} ${t.auto && t.auto() ? 'disabled' : ''}>
    <label for="task-${t.id}">${esc(t.t)}</label>${t.href ? `<a class="small" href="#${t.href}">Abrir</a>` : ''}</li>`;
  const weekHtml = (w) => `<p class="small muted">Curso de HPE: ${hours(w.min)}, cerca de ${hours(Math.ceil(w.min / 25) * 5)} al día en 5 días.</p>
    <ol class="plain">${w.mods.map(moduleHtml).join('')}</ol>
    ${w.tasks.length ? `<h3>Además, en la app</h3><ul class="plain">${w.tasks.map(taskHtml).join('')}</ul>` : ''}`;
  function bindTasks() {
    on('[data-task]', (el) => { if (el.checked) data.plan.manual[el.dataset.task] = true; else delete data.plan.manual[el.dataset.task]; save(); }, 'change');
  }
  const doneSelect = () => `<label for="done">Ya completé en HPE hasta el módulo</label><select id="done">${[{ n: 0, label: 'Ninguno' }].concat(S.course.slice(0, -1)).map((m) => `<option value="${m.n}" ${data.plan.done === m.n ? 'selected' : ''}>${m.n ? m.n + ' · ' + esc(m.label) : m.label}</option>`).join('')}</select>`;
  const bindDone = (fn) => on('#done', (el) => { data.plan.done = Number(el.value); save(); fn(); }, 'change');

  /* ---------- views ---------- */
  const views = {};

  views.inicio = () => {
    const ws = weeks();
    const w = ws.find((x) => x.current) || (today() < ws[0].from ? ws[0] : ws[ws.length - 1]);
    const exam = data.plan.exam ? Math.ceil((Date.parse(data.plan.exam) - Date.parse(today())) / DAY) : null;
    const ports = S.blocks.map((b) => {
      const s = stats(b.id);
      const cls = !s ? 'soon' : s.done ? 'on' : s.started ? 'part' : '';
      const label = !s ? 'pendiente' : s.done ? 'dominado' : s.started ? 'en progreso' : 'sin empezar';
      return `<a class="port ${cls}" href="#${s ? 'guia-' + b.id : 'guia'}" title="${esc(b.es)}: ${label}" aria-label="Bloque ${b.id}, ${esc(b.es)}: ${label}"><i></i>${b.id}</a>`;
    }).join('');
    view.innerHTML = `
      <h1>Prepara tu ${S.exam.code}</h1>
      <p class="muted">${S.exam.questions} preguntas de opción múltiple, ${S.exam.minutes} minutos, en inglés, sobre ${S.exam.version}.${exam !== null && exam >= 0 ? ` <b>Faltan ${exam} días.</b>` : ''}</p>
      <div class="faceplate">${ports}</div>
      <p class="legend">Un puerto por bloque del examen. Verde: dominado. Ámbar: en progreso.${available.length < 7 ? ' Punteado: contenido aún no disponible.' : ''}</p>
      <div class="panel">
        <div class="row between"><h2 style="margin:0">Semana ${w.n} de ${data.plan.weeks}</h2><span class="muted small">${nice(w.from)} a ${nice(w.to)}</span></div>
        <div class="row">${doneSelect()}</div>
        ${weekHtml(w)}
        ${doneHtml()}
        <a href="#plan">Ver todo el plan o cambiar el ritmo</a>
      </div>
      <div class="row">
        <a class="btn primary" href="#guia">Estudiar la guía</a>
        ${data.diag ? '' : '<a class="btn" href="#diagnostico">Hacer la prueba diagnóstica</a>'}
        <a class="btn" href="#tarjetas">Repasar tarjetas</a>
        <a class="btn" href="#terminal">Practicar en la terminal</a>
      </div>
      ${storageOk ? '' : '<p class="small muted">Este navegador no permite guardar el avance; se perderá al cerrar.</p>'}`;
    bindTasks();
    bindDone(() => views.inicio());
  };

  views.guia = (b, n) => {
    const bid = Number(b);
    const c = S.content[bid];
    if (!c) {
      view.innerHTML = `<h1>Guía de estudio</h1><p class="muted">Los 7 bloques del examen.${available.length < 7 ? ` Ya están los bloques ${listText(available)}; los demás llegan en las siguientes entregas.` : ' Las lecciones marcadas como «Extra» vienen del curso y van más allá de los objetivos.'}</p>
      <ul class="block-list">${S.blocks.map((x) => {
        const s = stats(x.id);
        return `<li><span class="num">${x.id}</span><div>
          <div class="row"><b>${s ? `<a href="#guia-${x.id}">${esc(x.name)}</a>` : esc(x.name)}</b>
          ${s ? `<span class="tag ${s.read === s.lessons ? 'ok' : ''}">${s.read}/${s.lessons} lecciones</span>` : '<span class="tag">Próximamente</span>'}</div>
          <div class="small">${esc(x.es)}</div><div class="small muted">${esc(x.topics)}</div></div></li>`;
      }).join('')}</ul>
      <p class="small"><a href="${S.sources.exam.u}" target="_blank" rel="noopener">${S.sources.exam.t}</a></p>`;
      return;
    }
    const i = c.lessons.findIndex((l) => l.id === `${bid}-${n}`);
    if (i < 0) {
      view.innerHTML = `<p><a href="#guia">← Todos los bloques</a></p><h1>${bid}. ${esc(block(bid).name)}</h1><p class="muted">${esc(block(bid).es)}</p>
        <ul class="block-list">${c.lessons.map((l, k) => `<li><span class="num">${k + 1}</span><div class="row between"><a href="#guia-${l.id}">${esc(l.title)}</a>${data.read[l.id] ? '<span class="tag ok">Leída</span>' : ''}</div></li>`).join('')}</ul>`;
      return;
    }
    const l = c.lessons[i], next = c.lessons[i + 1];
    const check = shuffle(questions([bid]).filter((q) => q.l === l.id)).slice(0, 4);
    view.innerHTML = `<p><a href="#guia-${bid}">← ${esc(block(bid).name)}</a></p>
      <article class="panel lesson"><h1>${esc(l.title)}</h1>${l.html}
        <h3>Para verificar y profundizar</h3>
        <ul class="small">${l.refs.map((r) => `<li><a href="${S.sources[r].u}" target="_blank" rel="noopener">${esc(S.sources[r].t)}</a></li>`).join('')}</ul>
      </article>
      ${check.length ? `<h2>Comprueba lo que leíste</h2>${check.map((q, k) => quizHtml(q, k)).join('')}<p id="score" aria-live="polite"></p>` : ''}
      <div class="row between"><button id="mark" aria-pressed="${Boolean(data.read[l.id])}">${data.read[l.id] ? 'Leída ✓' : 'Marcar como leída'}</button>
      ${next ? `<a class="btn primary" href="#guia-${next.id}">Siguiente lección</a>` : '<a class="btn primary" href="#preguntas">Practicar preguntas</a>'}</div>`;
    const setMark = (value) => {
      if (value) data.read[l.id] = true; else delete data.read[l.id];
      save();
      const btn = $('#mark'); btn.setAttribute('aria-pressed', value); btn.textContent = value ? 'Leída ✓' : 'Marcar como leída';
    };
    on('#mark', () => setMark(!data.read[l.id]));
    let answered = 0, right = 0;
    check.forEach((q, k) => bindQuiz(q, k, (ok) => {
      answered++; if (ok) right++;
      if (answered === check.length) {
        $('#score').innerHTML = `<b>${right} de ${check.length} correctas.</b> ${right === check.length ? 'Lección marcada como leída.' : 'Repasa lo que fallaste antes de seguir.'}`;
        if (right === check.length) setMark(true);
      }
    }));
  };

  /* one question card, used by lessons and practice */
  function quizHtml(q, k) {
    const order = shuffle([0, 1, 2, 3]);
    return `<div class="panel" data-quiz="${k}">${q.x ? `<pre class="exhibit">${esc(q.x)}</pre>` : ''}<p lang="en"><b>${esc(q.q)}</b></p>
      <div class="options" lang="en">${order.map((n) => `<button data-k="${n}">${esc(q.o[n])}</button>`).join('')}</div><div class="fb" aria-live="polite"></div></div>`;
  }
  function bindQuiz(q, k, after) {
    const root = view.querySelector(`[data-quiz="${k}"]`);
    root.querySelectorAll('[data-k]').forEach((el) => el.addEventListener('click', () => {
      const ok = Number(el.dataset.k) === q.a;
      record(q, ok); save();
      root.querySelectorAll('[data-k]').forEach((x) => { x.disabled = true; if (Number(x.dataset.k) === q.a) x.classList.add('right'); });
      if (!ok) el.classList.add('wrong');
      root.querySelector('.fb').innerHTML = `<p><b>${ok ? 'Correcto.' : 'No es esa.'}</b> ${esc(q.e)}</p>`;
      after(ok, root.querySelector('.fb'));
    }));
  }

  let pick = 0; /* 0 = every available block, -1 = only lessons marked as read */
  const chosen = () => (pick > 0 ? [pick] : available);
  const chips = () => `<div class="row" role="group" aria-label="Bloques">${[0, -1].concat(available).map((id) => `<button data-pick="${id}" aria-pressed="${pick === id}">${id > 0 ? 'Bloque ' + id : id ? 'Lo que ya leí' : 'Todos'}</button>`).join('')}</div>`;
  /* cards carry a topic, not a lesson: a topic counts as read when a lesson that asks about it is read */
  const readTopics = () => new Set(questions(available).filter((q) => data.read[q.l]).map((q) => q.t));
  const bindChips = (fn) => on('[data-pick]', (el) => { pick = Number(el.dataset.pick); fn(); });

  views.tarjetas = () => {
    const topics = readTopics();
    const all = pick === -1 ? cards(available).filter((c) => topics.has(c.t)) : cards(chosen());
    const due = shuffle(all.filter((c) => !data.cards[c.id] || data.cards[c.id].due <= today()));
    let queue = due, total = due.length;
    function draw(flipped) {
      const c = queue[0];
      view.innerHTML = `<h1>Tarjetas de repaso</h1>${chips()}
        ${c ? `<p class="muted small">Quedan ${queue.length} de ${total} por repasar hoy.</p>${bar(total - queue.length, total)}
          <button class="panel flash" id="flip"><span>${esc(c.front)}</span>${flipped ? `<span class="back">${esc(c.back)}</span>` : '<span class="small muted">Toca para ver la respuesta</span>'}</button>
          ${flipped ? '<div class="row"><button id="again">Repasar otra vez</button><button id="know" class="primary">La sé</button></div>' : ''}`
        : `<div class="panel"><p>No tienes tarjetas pendientes hoy. Vuelven según lo bien que las recuerdes.</p><button id="all">Repasar todas de nuevo</button></div>`}`;
      bindChips(() => views.tarjetas());
      on('#flip', () => { draw(!flipped); const f = $('#flip'); if (f) f.focus(); });
      on('#know', () => {
        const box = Math.min(((data.cards[c.id] || {}).box || 0) + 1, 3);
        data.cards[c.id] = { box, due: addDays(today(), [0, 1, 3, 7][box]) };
        save(); queue.shift(); draw(false);
      });
      on('#again', () => { data.cards[c.id] = { box: 0, due: today() }; save(); queue.push(queue.shift()); draw(false); });
      on('#all', () => { queue = shuffle(all); total = queue.length; draw(false); });
    }
    draw(false);
  };

  const order = () => shuffle([0, 1, 2, 3]);
  function record(q, ok) {
    const r = data.q[q.id] || { n: 0, ok: 0 };
    data.q[q.id] = { n: r.n + 1, ok: r.ok + (ok ? 1 : 0), last: ok, t: q.t, b: q.b };
  }

  views.preguntas = () => {
    const rank = (q) => { const r = data.q[q.id]; return !r ? 1 : r.last ? 2 : 0; };
    const pool = questions(chosen()).filter((q) => pick !== -1 || data.read[q.l]);
    const set = shuffle(pool).sort((a, b) => rank(a) - rank(b)).slice(0, 10);
    let i = 0, right = 0;
    function draw() {
      const q = set[i];
      if (!set.length) {
        view.innerHTML = `<h1>Preguntas de práctica</h1>${chips()}<div class="panel"><p>Aún no has marcado lecciones como leídas. Empieza por la <a href="#guia">guía</a>.</p></div>`;
        bindChips(() => views.preguntas());
        return;
      }
      if (!q) {
        view.innerHTML = `<h1>Ronda terminada</h1><div class="panel"><p><b>${right} de ${set.length}</b> correctas.</p>
          <div class="row"><button class="primary" id="more">Otra ronda</button><a class="btn" href="#progreso">Ver mis temas débiles</a></div></div>`;
        on('#more', () => views.preguntas());
        return;
      }
      view.innerHTML = `<h1>Preguntas de práctica</h1>${chips()}
        <p class="muted small">Pregunta ${i + 1} de ${set.length}. Primero salen las que fallaste y las nuevas.</p>${bar(i, set.length)}${quizHtml(q, 0)}`;
      bindChips(() => views.preguntas());
      bindQuiz(q, 0, (ok, fb) => {
        if (ok) right++;
        fb.insertAdjacentHTML('beforeend', `<div class="row"><button class="primary" id="next">Siguiente</button><a class="small" href="#guia-${q.l}">Repasar la lección</a></div>`);
        on('#next', () => { i++; draw(); });
        $('#next').focus();
      });
    }
    draw();
  };

  /* diagnostic: three questions per block, then a route to what needs work */
  let diag = null;
  views.diagnostico = () => {
    if (!diag) {
      const last = data.diag;
      view.innerHTML = `<h1>Prueba diagnóstica</h1>
        <p class="muted">Tres preguntas por bloque, sin reloj. Sirve para saber por dónde empezar; no hace falta haber estudiado.</p>
        <div class="row"><button class="primary" id="go">${last ? 'Repetir la prueba' : 'Empezar'}</button></div>
        ${last ? `<h2>Tu última prueba (${nice(last.date)})</h2>${diagTable(last.blocks)}` : ''}`;
      on('#go', () => {
        diag = { i: 0, ans: [], qs: available.flatMap((b) => shuffle(questions([b]).filter((q) => !(lesson(q.l) || {}).extra)).slice(0, 3)) };
        views.diagnostico();
      });
      return;
    }
    const q = diag.qs[diag.i], n = diag.qs.length;
    view.innerHTML = `<h1>Prueba diagnóstica</h1><p class="muted small">Pregunta ${diag.i + 1} de ${n}.</p>${bar(diag.i, n)}
      <div class="panel">${q.x ? `<pre class="exhibit">${esc(q.x)}</pre>` : ''}<p lang="en"><b>${esc(q.q)}</b></p>
      <div class="options" lang="en">${order().map((k) => `<button data-k="${k}">${esc(q.o[k])}</button>`).join('')}</div></div>
      <div class="row"><button id="skip">No lo sé</button></div>`;
    const answer = (ok) => {
      diag.ans.push(ok);
      if (++diag.i < n) return views.diagnostico();
      const blocks = {};
      diag.qs.forEach((x, k) => { const r = blocks[x.b] || (blocks[x.b] = { ok: 0, n: 0 }); r.n++; if (diag.ans[k]) r.ok++; });
      data.diag = { date: today(), blocks };
      diag = null; save(); views.diagnostico();
    };
    on('[data-k]', (el) => answer(Number(el.dataset.k) === q.a));
    on('#skip', () => answer(false));
  };
  const diagTable = (blocks) => `<ul class="plain">${Object.entries(blocks).map(([b, r]) => `<li class="panel row between"><span><b>Bloque ${b}</b> · ${esc(block(Number(b)).es)}</span>
    <span class="tag ${r.ok === r.n ? 'ok' : ''}">${r.ok} de ${r.n}</span>${r.ok < r.n ? `<a class="small" href="#guia-${b}">${r.ok <= 1 ? 'Estudiar primero' : 'Repasar'}</a>` : ''}</li>`).join('')}</ul>`;

  let exam = null, tickTimer = null;
  views.simulacro = () => {
    const pool = questions(available).filter((q) => !(lesson(q.l) || {}).extra);
    if (!exam) {
      const sizes = [20, 30, Math.min(S.exam.questions, pool.length)];
      const last = data.exams.slice(-5).reverse();
      view.innerHTML = `<h1>Simulacro</h1>
        <p class="muted">Con reloj y sin respuestas hasta el final, al mismo ritmo del examen real (${S.exam.questions} preguntas en ${S.exam.minutes} minutos).${available.length < 7 ? ` Por ahora usa solo los bloques ${listText(available)}.` : ' Mezcla preguntas de los 7 bloques, sin los temas extra.'}</p>
        <div class="row">${sizes.map((n) => `<button class="primary" data-n="${n}">${n} preguntas, ${Math.round((n * S.exam.minutes) / S.exam.questions)} min</button>`).join('')}</div>
        ${last.length ? `<h2>Últimos resultados</h2><ul>${last.map((e) => `<li>${nice(e.date)}: ${e.score}/${e.total} (${Math.round((e.score / e.total) * 100)} %)</li>`).join('')}</ul>` : ''}
        <p class="small muted">La nota mínima oficial no está publicada. Como meta propia, apunta a 80 % o más.</p>`;
      on('[data-n]', (el) => {
        const n = Number(el.dataset.n);
        exam = { qs: shuffle(pool).slice(0, n).map((q) => Object.assign({ order: order() }, q)), ans: [], i: 0, end: Date.now() + Math.round((n * S.exam.minutes) / S.exam.questions) * 60000, over: false };
        views.simulacro();
      });
      return;
    }
    if (exam.over) return result();
    const q = exam.qs[exam.i], n = exam.qs.length;
    const answered = exam.ans.filter((a) => a !== undefined).length;
    view.innerHTML = `<div class="row between"><h1>Simulacro</h1><span class="timer" id="clock"></span></div>
      <p class="muted small">Pregunta ${exam.i + 1} de ${n}. Respondidas: ${answered}.</p>${bar(answered, n)}
      <div class="panel">${q.x ? `<pre class="exhibit">${esc(q.x)}</pre>` : ''}<p lang="en"><b>${esc(q.q)}</b></p>
      <div class="options" lang="en">${q.order.map((k) => `<button data-k="${k}" aria-pressed="${exam.ans[exam.i] === k}">${esc(q.o[k])}</button>`).join('')}</div></div>
      <div class="row between"><button id="prev" ${exam.i ? '' : 'disabled'}>Anterior</button><button id="end">Terminar y calificar</button><button id="next" class="primary" ${exam.i < n - 1 ? '' : 'disabled'}>Siguiente</button></div>`;
    on('[data-k]', (el) => { exam.ans[exam.i] = Number(el.dataset.k); views.simulacro(); });
    on('#prev', () => { exam.i--; views.simulacro(); });
    on('#next', () => { exam.i++; views.simulacro(); });
    on('#end', (el) => {
      if (answered < n && !el.dataset.sure) { el.dataset.sure = '1'; el.textContent = `Faltan ${n - answered}. Tocar otra vez para calificar`; return; }
      finish();
    });
    clock();
    clearInterval(tickTimer);
    tickTimer = setInterval(clock, 1000);
  };
  function clock() {
    const el = $('#clock');
    if (!exam || exam.over) return clearInterval(tickTimer);
    const left = Math.max(0, Math.round((exam.end - Date.now()) / 1000));
    if (el) el.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    if (!left) { finish(); }
  }
  function finish() {
    clearInterval(tickTimer);
    exam.over = true;
    exam.qs.forEach((q, i) => { if (exam.ans[i] !== undefined) record(q, exam.ans[i] === q.a); });
    exam.score = exam.qs.filter((q, i) => exam.ans[i] === q.a).length;
    data.exams.push({ date: today(), score: exam.score, total: exam.qs.length });
    data.exams = data.exams.slice(-30);
    save();
    if (route()[0] === 'simulacro') result();
  }
  function result() {
    const n = exam.qs.length;
    const wrong = exam.qs.map((q, i) => ({ q, a: exam.ans[i] })).filter((x) => x.a !== x.q.a);
    view.innerHTML = `<h1>Resultado: ${exam.score} de ${n} (${Math.round((exam.score / n) * 100)} %)</h1>
      <div class="panel">${available.map((b) => {
        const ids = exam.qs.map((q, i) => (q.b === b ? i : -1)).filter((i) => i >= 0);
        const ok = ids.filter((i) => exam.ans[i] === exam.qs[i].a).length;
        return `<p>Bloque ${b}, ${esc(block(b).es)}: ${ok}/${ids.length}</p>${bar(ok, ids.length)}`;
      }).join('')}</div>
      <button class="primary" id="again">Nuevo simulacro</button>
      ${wrong.length ? `<h2>Para revisar (${wrong.length})</h2>${wrong.map((x) => `<div class="panel">${x.q.x ? `<pre class="exhibit">${esc(x.q.x)}</pre>` : ''}<p lang="en"><b>${esc(x.q.q)}</b></p>
        <p class="small">Tu respuesta: <span lang="en">${x.a === undefined ? 'sin responder' : esc(x.q.o[x.a])}</span><br>Correcta: <b lang="en">${esc(x.q.o[x.q.a])}</b></p><p class="small muted">${esc(x.q.e)}</p></div>`).join('')}` : ''}`;
    on('#again', () => { exam = null; views.simulacro(); });
  }

  /* ---------- terminal ---------- */
  let term = null;
  function newTerm(exId) {
    const ex = S.exercises.find((e) => e.id === exId) || null;
    term = {
      ex, step: 0, sim: S.createCli({ mode: (ex && ex.start) || 'oper' }), log: [], history: [], h: 0, killed: '',
      intro: 'Simulador. Escribe ? para ayuda.'
    };
  }
  views.terminal = (exId) => {
    if (exId && S.exercises.some((e) => e.id === exId) && (!term || !term.ex || term.ex.id !== exId)) newTerm(exId);
    if (!term) newTerm(S.exercises[0].id);
    const t = term;
    view.innerHTML = `<h1>Terminal de práctica</h1>
      <div class="row"><label for="ex">Ejercicio</label><select id="ex"><option value="">Modo libre</option>${S.exercises.map((e) => `<option value="${e.id}" ${t.ex === e ? 'selected' : ''}>${esc(e.title)}${data.ex[e.id] ? ' ✓' : ''}</option>`).join('')}</select><button id="reset">Reiniciar</button></div>
      <div id="guide"></div>
      <div class="term" id="term"><pre id="log"></pre><pre class="dim" id="banner"></pre>
        <div class="line"><label for="cmd" id="prompt"></label><input id="cmd" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="send"></div></div>
      <div class="row keys"><button data-key="tab">Tab</button><button data-key="help">?</button><button data-key="up" aria-label="Comando anterior">↑</button><button data-key="down" aria-label="Comando siguiente">↓</button><button data-key="enter">Enter</button><button id="tick" hidden>Adelantar 5 minutos</button></div>
      <p class="small muted">Imita una parte pequeña de la CLI para practicar. Los detalles de salida pueden variar en un equipo real.</p>`;
    const input = $('#cmd'), box = $('#term');

    function print(text, cls) { t.log.push({ text, cls }); }
    function paint() {
      const log = $('#log');
      log.textContent = '';
      [{ text: t.intro, cls: 'dim' }].concat(t.log).forEach((l) => {
        const span = document.createElement('span');
        if (l.cls) span.className = l.cls;
        span.textContent = l.text + '\n';
        log.appendChild(span);
      });
      $('#banner').textContent = t.sim.banner();
      $('#prompt').textContent = t.sim.asking ? '>>' : t.sim.prompt();
      $('#tick').hidden = !t.sim.confirmPending;
      box.scrollTop = box.scrollHeight;
    }
    function guide() {
      const g = $('#guide');
      if (!t.ex) { g.innerHTML = ''; return; }
      const finished = t.step >= t.ex.steps.length;
      const next = S.exercises[S.exercises.indexOf(t.ex) + 1];
      g.innerHTML = `<div class="panel"><p style="margin:0">${esc(t.ex.intro)}</p>
        <ol class="steps">${t.ex.steps.map((s, i) => `<li class="${i < t.step ? 'done' : i === t.step ? 'now' : ''}">${esc(s.text)}</li>`).join('')}</ol>
        ${finished ? `<p><b>Ejercicio completado.</b> ${next ? '<button class="primary" id="nextex">Siguiente ejercicio</button>' : 'Terminaste todos.'}</p>` : '<button id="hint">Ver pista</button> <code id="hinttext"></code>'}</div>`;
      on('#hint', () => { $('#hinttext').textContent = t.ex.steps[t.step].hint; });
      on('#nextex', () => { newTerm(next.id); views.terminal(); });
    }
    function check(r) {
      if (!t.ex || t.step >= t.ex.steps.length || !t.ex.steps[t.step].done(r, t.sim)) return;
      t.step++;
      if (t.step === t.ex.steps.length) { data.ex[t.ex.id] = true; save(); }
      guide();
    }
    const where = () => (t.sim.banner() ? t.sim.banner() + '\n' : '') + (t.sim.asking ? '>>' : t.sim.prompt()) + ' ';
    function submit() {
      const line = input.value;
      input.value = '';
      if (!t.sim.asking && line.trim()) { t.history.push(line); }
      t.h = t.history.length;
      const at = where();
      const r = t.sim.exec(line);
      print(at + line);
      if (r.out) print(r.out, r.error ? 'err' : '');
      paint(); check(r);
    }
    function help(line) {
      print(where() + line + '?');
      print(t.sim.help(line));
      paint(); check({ kind: 'help', canonical: '' });
    }
    function complete(line, key) {
      const r = t.sim.complete(line, key);
      input.value = r.line;
      if (r.options && key === 'tab') { print(where() + line); print('Possible completions:\n  ' + r.options.join('\n  ')); paint(); }
    }
    function recall(step) {
      t.h = Math.max(0, Math.min(t.history.length, t.h + step));
      input.value = t.history[t.h] || '';
    }
    input.addEventListener('keydown', (e) => {
      if (e.isComposing) return;
      const k = e.key.toLowerCase();
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
      else if (e.key === 'Tab' && !e.shiftKey && input.value) { e.preventDefault(); complete(input.value, 'tab'); }
      else if (e.key === '?' && !t.sim.asking) { e.preventDefault(); help(input.value); }
      else if (e.key === 'ArrowUp' || (e.ctrlKey && k === 'p')) { e.preventDefault(); recall(-1); }
      else if (e.key === 'ArrowDown' || (e.ctrlKey && k === 'n')) { e.preventDefault(); recall(1); }
      else if (e.ctrlKey && ['a', 'e', 'u', 'x', 'k', 'y'].includes(k)) {
        if (k === 'x' && input.selectionStart !== input.selectionEnd) return;
        e.preventDefault();
        const p = input.selectionStart, v = input.value;
        if (k === 'a') input.setSelectionRange(0, 0);
        else if (k === 'e') input.setSelectionRange(v.length, v.length);
        else if (k === 'u' || k === 'x') { t.killed = v; input.value = ''; }
        else if (k === 'k') { t.killed = v.slice(p); input.value = v.slice(0, p); }
        else { input.value = v.slice(0, p) + t.killed + v.slice(p); input.setSelectionRange(p + t.killed.length, p + t.killed.length); }
      }
    });
    /* phone keyboards do not always send usable key events, so ? and space are also read from the text */
    input.addEventListener('input', (e) => {
      const v = input.value;
      if (e.data && e.data.endsWith('?') && v.endsWith('?') && !t.sim.asking) { input.value = v.slice(0, -1); help(input.value); }
      else if (e.data === ' ' && input.selectionStart === v.length && v.endsWith(' ') && !t.sim.asking) complete(v.slice(0, -1), 'space');
    });
    on('[data-key]', (el) => {
      const k = el.dataset.key;
      if (k === 'tab') complete(input.value, 'tab');
      else if (k === 'help') help(input.value);
      else if (k === 'enter') submit();
      else recall(k === 'up' ? -1 : 1);
      input.focus({ preventScroll: true });
    });
    on('#tick', () => { const r = t.sim.tick(5); print(r.out, 'dim'); paint(); check({ kind: 'tick', canonical: '', rolledBack: r.rolledBack }); });
    on('#ex', (el) => { newTerm(el.value); if (exId) location.hash = 'terminal'; else views.terminal(); }, 'change');
    on('#reset', () => { newTerm(t.ex && t.ex.id); views.terminal(); });
    box.addEventListener('click', () => { if (!String(window.getSelection())) input.focus({ preventScroll: true }); });
    guide(); paint();
  };

  let drill = { kind: 'ipv4', item: null, done: false };
  views.ejercicios = (kind) => {
    const D = S.drills;
    if (D.kinds[kind] && drill.from !== kind) drill = { kind, item: null, done: false, from: kind };
    if (!drill.item || drill.done) drill = { kind: drill.kind, item: D.make(drill.kind), done: false, from: drill.from };
    const it = drill.item, r = data.drills[drill.kind] || { n: 0, ok: 0 };
    view.innerHTML = `<h1>Ejercicios de cálculo</h1>
      <p class="muted">Se generan al momento, así que no se acaban. Hazlos sin calculadora.</p>
      <div class="row" role="group" aria-label="Tipo">${Object.entries(D.kinds).map(([k, n]) => `<button data-kind="${k}" aria-pressed="${drill.kind === k}">${n}</button>`).join('')}</div>
      <p class="small muted">${D.kinds[drill.kind]}: ${r.ok} de ${r.n} correctos.</p>
      <div class="panel"><p style="overflow-wrap:anywhere"><b>${esc(it.prompt)}</b></p>
        ${it.options ? `<div class="options">${it.options.map((o, i) => `<button data-o="${i}">${esc(o)}</button>`).join('')}</div>`
        : `<form id="form" class="row"><input id="answer" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(it.hint)}" aria-label="Tu respuesta" style="flex:1;min-width:0"><button class="primary" id="go">Comprobar</button></form>`}
        <div id="fb" aria-live="polite"></div></div>`;
    on('[data-kind]', (el) => { drill = { kind: el.dataset.kind, item: null, done: false, from: kind }; views.ejercicios(kind); });
    function answer(value) {
      if (drill.done) return;
      drill.done = true;
      const ok = it.check(value);
      data.drills[drill.kind] = { n: r.n + 1, ok: r.ok + (ok ? 1 : 0) };
      save();
      view.querySelectorAll('[data-o]').forEach((b) => { b.disabled = true; if (it.options[b.dataset.o] === it.answer) b.classList.add('right'); else if (it.options[b.dataset.o] === value) b.classList.add('wrong'); });
      const go = $('#go');
      if (go) { go.disabled = true; $('#answer').readOnly = true; }
      $('#fb').innerHTML = `<p style="overflow-wrap:anywhere"><b>${ok ? 'Correcto.' : 'No es esa. Respuesta: ' + esc(it.answer)}</b><br>${esc(it.explain)}</p><button class="primary" id="next">Otro ejercicio</button>`;
      on('#next', () => { drill = { kind: drill.kind, item: null, done: false, from: drill.from }; views.ejercicios(kind); const a = $('#answer'); if (a) a.focus(); });
      $('#next').focus();
    }
    on('[data-o]', (el) => answer(it.options[el.dataset.o]));
    on('#form', (el, e) => { e.preventDefault(); const v = $('#answer').value; if (v.trim()) answer(v); }, 'submit');
  };

  views.plan = () => {
    const p = data.plan;
    const end = addDays(p.start, p.weeks * 7 - 1);
    view.innerHTML = `<h1>Plan de estudio</h1>
      <p class="small"><a href="#diagnostico">Prueba diagnóstica: descubre qué bloques necesitas más</a></p>
      <p class="muted">Sigue el orden del curso gratuito JNCIA-Junos de HPE: ves el módulo allí y el mismo día practicas aquí. Si no tomas el curso, úsalo como orden de lectura.</p>
      <div class="panel">
        <div class="row">${doneSelect()}</div>
        <div class="row" role="group" aria-label="Duración" style="margin-top:12px">${[2, 4, 8].map((n) => `<button data-weeks="${n}" aria-pressed="${p.weeks === n}">${n} semanas</button>`).join('')}</div>
        <div class="row" style="margin-top:12px"><label for="start">Empiezo el</label><input type="date" id="start" value="${p.start}">
        <label for="examdate">Fecha del examen (opcional)</label><input type="date" id="examdate" value="${p.exam}"></div>
        ${p.exam && p.exam <= end ? `<p class="small" style="color:var(--warn)">Tu examen (${nice(p.exam)}) llega antes de terminar el plan (${nice(end)}). Considera uno más corto.</p>` : ''}
      </div>
      ${doneHtml()}
      ${weeks().map((w) => `<div class="panel" ${w.current ? 'style="border-color:var(--accent)"' : ''}>
        <div class="row between"><h2 style="margin:0">Semana ${w.n}</h2><span class="small muted">${nice(w.from)} a ${nice(w.to)}${w.current ? ' · esta semana' : ''}</span></div>
        ${weekHtml(w)}</div>`).join('')}`;
    on('[data-weeks]', (el) => { p.weeks = Number(el.dataset.weeks); save(); views.plan(); });
    on('#start', (el) => { if (el.value) { p.start = el.value; save(); views.plan(); } }, 'change');
    on('#examdate', (el) => { p.exam = el.value; save(); views.plan(); }, 'change');
    bindTasks();
    bindDone(() => views.plan());
  };

  views.progreso = () => {
    const groups = {};
    Object.values(data.q).forEach((r) => { const g = groups[r.t] || (groups[r.t] = { n: 0, ok: 0, b: r.b }); g.n += r.n; g.ok += r.ok; });
    const weak = Object.entries(groups).map(([t, g]) => ({ t, b: g.b, n: g.n, acc: Math.round((g.ok / g.n) * 100) })).filter((g) => g.n >= 2 && g.acc < 70).sort((a, b) => a.acc - b.acc);
    view.innerHTML = `<h1>Tu progreso</h1>
      ${available.map((id) => { const s = stats(id); return `<div class="panel"><div class="row between"><b>Bloque ${id}: ${esc(block(id).es)}</b>${s.done ? '<span class="tag ok">Dominado</span>' : ''}</div>
        <p class="small">Lecciones leídas: ${s.read}/${s.lessons}</p>${bar(s.read, s.lessons)}
        <p class="small">Tarjetas que ya dominas: ${s.known}/${s.cards}</p>${bar(s.known, s.cards)}
        <p class="small">Preguntas respondidas: ${s.answered}/${s.total}${s.acc === null ? '' : `, ${s.acc} % de aciertos en el último intento`}</p>${bar(s.answered, s.total)}</div>`; }).join('')}
      <p class="small">Ejercicios de cálculo: ${Object.entries(S.drills.kinds).map(([k, n]) => { const r = data.drills[k] || { n: 0, ok: 0 }; return `${n} ${r.ok}/${r.n}`; }).join(' · ')}</p>
      <p class="small">Ejercicios de terminal completados: ${S.exercises.filter((e) => data.ex[e.id]).length}/${S.exercises.length}</p>
      <h2>Temas débiles</h2>
      ${weak.length ? `<ul>${weak.map((w) => `<li>${esc(TOPICS[w.t] || w.t)}: ${w.acc} % (<a href="#guia-${w.b}">repasar bloque ${w.b}</a>)</li>`).join('')}</ul>` : '<p class="muted">Ninguno por ahora. Aparecen aquí los temas con menos de 70 % de aciertos.</p>'}
      <h2>Pasar tu avance a otro dispositivo</h2>
      <p class="muted small">No hay cuentas: el avance vive en este navegador. Copia el código y pégalo en el otro equipo.</p>
      <div class="row"><button id="export">Mostrar mi código</button><button id="import">Cargar código pegado</button><button id="wipe">Borrar mi avance</button></div>
      <textarea id="code" rows="4" style="width:100%;margin-top:8px" aria-label="Código de avance"></textarea><p id="msg" class="small" aria-live="polite"></p>`;
    on('#export', () => { const c = $('#code'); c.value = JSON.stringify(data); c.focus(); c.select(); $('#msg').textContent = 'Copia todo el texto del cuadro.'; });
    on('#import', () => {
      try {
        const d = JSON.parse($('#code').value);
        if (!d || typeof d !== 'object' || !d.read || !d.cards) throw new Error('bad');
        data = normalize(d); save(); views.progreso(); $('#msg').textContent = 'Avance cargado.';
      } catch (e) { $('#msg').textContent = 'Ese texto no es un código válido. Cópialo completo y vuelve a intentar.'; }
    });
    on('#wipe', (el) => {
      if (!el.dataset.sure) { el.dataset.sure = '1'; el.textContent = 'Tocar otra vez para borrar todo'; return; }
      data = blank(); save(); term = null; exam = null; views.progreso();
    });
  };

  /* ---------- router ---------- */
  const route = () => (location.hash.slice(1) || 'inicio').split('-');
  function render() {
    clearInterval(tickTimer);
    const [name, a, ...rest] = route();
    const b = rest.join('-');
    const fn = Object.prototype.hasOwnProperty.call(views, name) ? views[name] : views.inicio;
    document.querySelectorAll('#nav a').forEach((l) => {
      if (l.getAttribute('href') === '#' + name) { l.setAttribute('aria-current', 'page'); l.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
      else l.removeAttribute('aria-current');
    });
    fn(a, b);
  }
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); view.focus({ preventScroll: true }); });
  save();
  render();
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* offline support not available here */ }
  }
})();
