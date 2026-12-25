/* Block 7: Routing Policy and Firewall Filters. Original text, checked against the sources linked in each lesson. */
window.STUDY = window.STUDY || {}; STUDY.content = STUDY.content || {};
Object.assign(STUDY.sources, {
  defpolicy: { t: 'Default Routing Policies', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/routing-policy/topics/concept/policy-routing-policies-actions-defaults.html' },
  match: { t: 'Routing Policy Match Conditions', u: 'https://www.juniper.net/documentation/us/en/software/junos/routing-policy/topics/concept/policy-configuring-match-conditions-in-routing-policy-terms.html' },
  routefilter: { t: 'Route Filters', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/routing-policy/topics/concept/policy-configuring-route-lists-for-use-in-routing-policy-match-conditions.html' },
  filtercfg: { t: 'Configuring Firewall Filters', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/routing-policy/topics/task/firewall-filter-qfx-series-cli.html' },
  urpf: { t: 'Understanding Unicast RPF', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/security-services/topics/topic-map/interfaces-configuring-unicast-rpf.html' }
});
STUDY.content[7] = {
  lessons: [
    {
      id: '7-1', title: 'Import, export y políticas por defecto', refs: ['defpolicy'],
      html: `
<p>Una <b>routing policy</b> controla qué rutas entran y salen de la routing table.</p>
<ul>
<li><b>Import</b>: rutas que un protocolo aprende, <b>antes</b> de entrar a la tabla.</li>
<li><b>Export</b>: rutas que salen <b>de la tabla</b> hacia un protocolo. Solo actúa sobre rutas <b>activas</b>.</li>
</ul>
<h3>Qué pasa si no configuras nada</h3>
<table><thead><tr><th>Protocolo</th><th>Import</th><th>Export</th></tr></thead><tbody>
<tr><td>BGP</td><td>Acepta lo que envían los vecinos</td><td>Anuncia las rutas BGP activas (sin pasar IBGP a IBGP)</td></tr>
<tr><td>OSPF, IS-IS</td><td>Aceptan todo</td><td>No exportan: la información se propaga por flooding</td></tr>
<tr><td>RIP</td><td>Acepta lo de sus vecinos</td><td><b>No anuncia nada</b> sin una export policy</td></tr>
</tbody></table>
<div class="tip"><b>Para el examen:</b> las rutas <b>direct y static no se anuncian solas</b> en ningún protocolo. Para eso hace falta una export policy.</div>`
    },
    {
      id: '7-2', title: 'Estructura de una política: terms, match y actions', refs: ['match', 'defpolicy'],
      html: `
<pre class="exhibit">policy-options {
    policy-statement ANUNCIAR {
        term estaticas {
            from protocol static;
            then accept;
        }
        term resto {
            then reject;
        }
    }
}</pre>
<ul>
<li><b>from</b>: condiciones (protocol, route-filter, neighbor, interface, area, as-path, community…). Condiciones distintas se combinan con <b>AND</b>; varios valores de la misma, por ejemplo <code>protocol [ ospf static ]</code>, con <b>OR</b>.</li>
<li>Un term <b>sin from</b> coincide con <b>todo</b>.</li>
<li><b>then</b>: qué hacer.</li>
</ul>
<h3>Actions</h3>
<table><thead><tr><th>Tipo</th><th>Ejemplos</th><th>Efecto</th></tr></thead><tbody>
<tr><td>Terminantes</td><td><code>accept</code>, <code>reject</code></td><td>Termina la evaluación</td></tr>
<tr><td>Control de flujo</td><td><code>next term</code>, <code>next policy</code></td><td>Salta a otro punto</td></tr>
<tr><td>Modificadoras</td><td><code>metric</code>, <code>preference</code>, <code>local-preference</code>, <code>community</code></td><td>Cambian la ruta y siguen</td></tr>
</tbody></table>
<h3>Aplicarla</h3>
<pre class="exhibit">set protocols ospf export ANUNCIAR
set protocols bgp group ISP import FILTRO-ENTRADA</pre>
<p>Crear la política <b>no hace nada</b> hasta que la aplicas.</p>`
    },
    {
      id: '7-3', title: 'Flujo de evaluación y route filters', refs: ['routefilter', 'defpolicy'],
      html: `
<ol>
<li>Los <b>terms</b> se evalúan de arriba abajo.</li>
<li>La primera acción terminante que se cumpla decide y se detiene todo.</li>
<li>Con varias políticas, <code>export [ P1 P2 ]</code>, se evalúan de izquierda a derecha.</li>
<li>Si nada decide, se aplica la <b>política por defecto</b> del protocolo.</li>
</ol>
<p>Para agregar un term nuevo en el lugar correcto se usa <code>insert</code>, porque <code>set</code> lo pone al final.</p>
<h3>Route filters</h3>
<pre class="exhibit">from route-filter 10.0.0.0/8 orlonger;</pre>
<table><thead><tr><th>Match type</th><th>Con 10.0.0.0/8 coincide…</th></tr></thead><tbody>
<tr><td><code>exact</code></td><td>Solo 10.0.0.0/8</td></tr>
<tr><td><code>longer</code></td><td>Cualquiera dentro, más específico que /8 (no el /8)</td></tr>
<tr><td><code>orlonger</code></td><td>El /8 y todo lo más específico</td></tr>
<tr><td><code>upto /16</code></td><td>Del /8 al /16</td></tr>
<tr><td><code>prefix-length-range /16-/24</code></td><td>Dentro de 10/8 con longitud de /16 a /24</td></tr>
</tbody></table>
<p class="small">Si un term tiene varios route-filter, Junos toma primero el prefijo que mejor coincide (longest match) y evalúa solo su match type.</p>`
    },
    {
      id: '7-4', title: 'Firewall filters', refs: ['filtercfg'],
      html: `
<p>Un <b>firewall filter</b> decide qué hacer con <b>paquetes</b>. Es <b>stateless</b>: evalúa cada paquete por separado, así que el tráfico de regreso también debe permitirse.</p>
<pre class="exhibit">firewall {
    family inet {
        filter PROTEGER-RE {
            term ssh-admin {
                from {
                    source-address 10.0.0.0/24;
                    protocol tcp;
                    destination-port ssh;
                }
                then accept;
            }
            term otros-ssh {
                from {
                    protocol tcp;
                    destination-port ssh;
                }
                then {
                    count ssh-rechazado;
                    discard;
                }
            }
            term resto {
                then accept;
            }
        }
    }
}</pre>
<h3>Reglas</h3>
<ul>
<li>Los terms se evalúan <b>en orden</b>; el primero que coincide decide.</li>
<li>Dentro de <code>from</code>, condiciones distintas son AND; varios valores de una, OR.</li>
<li>Al final hay un <b>discard implícito</b>: lo que no coincide con ningún term se descarta.</li>
<li>Acciones: <code>accept</code>, <code>discard</code> (silencioso), <code>reject</code> (avisa con ICMP). Modificadores: <code>count</code>, <code>log</code>, <code>syslog</code>, <code>policer</code>. Si un term solo tiene modificadores, <b>acepta</b>.</li>
</ul>
<h3>Aplicar</h3>
<pre class="exhibit">set interfaces lo0 unit 0 family inet filter input PROTEGER-RE
set interfaces ge-0/0/0 unit 0 family inet filter output SALIDA</pre>
<p><b>input</b> filtra lo que entra; <b>output</b>, lo que sale. Un filtro en <code>lo0</code> protege al <b>Routing Engine</b>. Los contadores se ven con <code>show firewall</code>.</p>
<div class="tip"><b>Policy vs filter:</b> la routing policy actúa sobre <b>rutas</b> (control plane); el firewall filter, sobre <b>paquetes</b>.</div>`
    },
    {
      id: '7-5', title: 'Unicast RPF', refs: ['urpf'],
      html: `
<p><b>Unicast Reverse Path Forwarding</b> revisa la dirección <b>origen</b> de cada paquete para frenar tráfico falsificado (<i>spoofing</i>).</p>
<table><thead><tr><th>Modo</th><th>El paquete pasa si…</th></tr></thead><tbody>
<tr><td><b>Strict</b> (por defecto)</td><td>Hay ruta hacia el origen <b>y</b> llegó por la interfaz que se usaría para alcanzarlo</td></tr>
<tr><td><b>Loose</b></td><td>Hay alguna ruta hacia el origen, sin importar la interfaz</td></tr>
</tbody></table>
<pre class="exhibit">set interfaces ge-0/0/0 unit 0 family inet rpf-check
set interfaces ge-0/0/1 unit 0 family inet rpf-check mode loose</pre>
<ul>
<li>Lo que falla se descarta, salvo que un <code>fail-filter</code> indique otra cosa (por ejemplo, dejar pasar DHCP o registrar).</li>
<li>Úsalo en interfaces de <b>borde o clientes</b>. En el core, con <b>routing asimétrico</b>, strict descartaría tráfico legítimo.</li>
</ul>`
    }
  ],
  cards: [
    ['Import vs export policy', 'Import: antes de entrar a la tabla. Export: de la tabla hacia un protocolo.', 'politicas-defecto'],
    ['¿RIP anuncia rutas por defecto?', 'No: necesita una export policy.', 'politicas-defecto'],
    ['¿Se anuncian solas las rutas static o direct?', 'No.', 'politicas-defecto'],
    ['from con dos condiciones distintas', 'AND.', 'estructura'],
    ['Term sin from', 'Coincide con todo.', 'estructura'],
    ['Acciones terminantes de una policy', 'accept y reject.', 'estructura'],
    ['exact, longer, orlonger', 'Solo ese prefijo; más específicos sin él; él y los más específicos.', 'route-filter'],
    ['¿En qué orden se evalúan políticas encadenadas?', 'De izquierda a derecha.', 'route-filter'],
    ['¿Qué hay al final de un firewall filter?', 'Un discard implícito.', 'filtros'],
    ['discard vs reject en un filtro', 'discard no responde; reject envía ICMP.', 'filtros'],
    ['Filtro en lo0', 'Protege al Routing Engine.', 'filtros'],
    ['Stateless', 'Cada paquete se evalúa solo; no recuerda conexiones.', 'filtros'],
    ['uRPF strict', 'El origen debe ser alcanzable por la misma interfaz de entrada.', 'urpf'],
    ['uRPF loose', 'Basta con que exista una ruta hacia el origen.', 'urpf']
  ],
  questions: [
    { l: '7-1', q: 'Which policy type filters routes before they are installed in the routing table?', o: ['Import', 'Export', 'Firewall', 'Forwarding'], a: 0, t: 'politicas-defecto', e: 'Import actúa al aprender; export al anunciar.' },
    { l: '7-1', q: 'You configured a static route and OSPF, but neighbors do not learn the static route. What is needed?', o: ['An export policy that accepts the static route', 'An import policy on the neighbors', 'A lower preference for the static route', 'A firewall filter that accepts OSPF'], a: 0, t: 'politicas-defecto', e: 'Las rutas estáticas no se anuncian sin export policy.' },
    { l: '7-1', q: 'What is the default export policy of RIP?', o: ['Reject all routes', 'Advertise all active routes', 'Advertise only RIP routes', 'Advertise direct routes only'], a: 0, t: 'politicas-defecto', e: 'RIP no anuncia nada hasta que configures una export policy.' },
    { l: '7-2', q: 'Which routes are accepted by this term?', x: 'term T1 {\n    from {\n        protocol [ static direct ];\n        route-filter 10.0.0.0/8 orlonger;\n    }\n    then accept;\n}', o: ['Static or direct routes within 10.0.0.0/8', 'All static and direct routes, plus all of 10.0.0.0/8', 'Only the route 10.0.0.0/8', 'Routes that are both static and direct'], a: 0, t: 'estructura', e: 'Entre condiciones distintas hay AND; entre los protocolos, OR.' },
    { l: '7-2', q: 'Which action stops the evaluation of a routing policy and discards the route?', o: ['reject', 'next term', 'next policy', 'discard'], a: 0, t: 'estructura', e: 'En routing policy se usa reject; discard es de firewall filters y static routes.' },
    { l: '7-2', q: 'You created a policy-statement and committed, but nothing changed. What is missing?', o: ['Applying it as import or export on a protocol', 'A final term with no from statement', 'Restarting the routing protocol daemon', 'A firewall filter with the same name'], a: 0, t: 'estructura', e: 'Una política sin aplicar no tiene efecto.' },
    { l: '7-3', q: 'Which routes match this route filter?', x: 'from route-filter 192.168.0.0/16 longer;', o: ['Prefixes inside 192.168.0.0/16 that are longer than /16', 'Only 192.168.0.0/16', '192.168.0.0/16 and all prefixes inside it', 'Prefixes shorter than /16'], a: 0, t: 'route-filter', e: 'longer excluye el propio prefijo; orlonger lo incluye.' },
    { l: '7-3', q: 'Policies are applied as export [ P1 P2 ]. P1 accepts a route. What happens?', o: ['The route is exported and P2 is not evaluated', 'P2 is evaluated and can still reject it', 'The default policy makes the final decision', 'The route is exported twice'], a: 0, t: 'route-filter', e: 'accept es terminante.' },
    { l: '7-3', q: 'Which command moves term T2 so that it is evaluated before term T1?', o: ['insert term T2 before term T1', 'set term T2 before term T1', 'rename term T2 to term T0', 'move term T2 above term T1'], a: 0, t: 'route-filter', e: 'insert reordena elementos en la configuración.' },
    { l: '7-4', q: 'What happens to a UDP packet received on an interface with this input filter?', x: 'filter F1 {\n    term web {\n        from {\n            protocol tcp;\n            destination-port [ http https ];\n        }\n        then accept;\n    }\n}', o: ['It is discarded', 'It is accepted', 'It is rejected with an ICMP message', 'It is logged and accepted'], a: 0, t: 'filtros', e: 'No coincide con ningún term: aplica el discard implícito.' },
    { l: '7-4', q: 'What happens to a packet that matches this term?', x: 'term T1 {\n    from protocol icmp;\n    then count pings;\n}', o: ['It is counted and accepted', 'It is counted and discarded', 'It is counted and checked by the next term', 'It is rejected'], a: 0, t: 'filtros', e: 'Un term con solo modificadores acepta el paquete.' },
    { l: '7-4', q: 'Where do you apply a filter to protect the Routing Engine?', o: ['As an input filter on lo0', 'As an output filter on every physical port', 'As an import policy on each protocol', 'As an input filter on the console port'], a: 0, t: 'filtros', e: 'El tráfico hacia el RE pasa por el filtro de lo0.' },
    { l: '7-5', q: 'Which unicast RPF mode requires the packet to arrive on the interface used to reach its source?', o: ['Strict', 'Loose', 'Fail', 'Default route'], a: 0, t: 'urpf', e: 'Strict es el modo por defecto.' },
    { l: '7-5', q: 'What kind of problem does unicast RPF help prevent?', o: ['Packets with spoofed source addresses', 'Routing loops between OSPF areas', 'Duplicate MAC addresses', 'Unauthorized CLI logins'], a: 0, t: 'urpf', e: 'Verifica que el origen sea plausible.' },
    { l: '7-5', q: 'Where is strict unicast RPF most likely to drop legitimate traffic?', o: ['On paths with asymmetric routing', 'On a single-homed customer link', 'On an access port for one host', 'On an interface with a static route'], a: 0, t: 'urpf', e: 'Si la ida y la vuelta usan caminos distintos, strict falla.' }
  ]
};
