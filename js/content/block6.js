/* Block 6: Routing Fundamentals. Original text, checked against the sources linked in each lesson. */
window.STUDY = window.STUDY || {}; STUDY.content = STUDY.content || {};
Object.assign(STUDY.sources, {
  routing: { t: 'Routing Protocols Overview (PDF)', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/routing-overview/routing-overview.pdf' },
  preference: { t: 'Route preference values', u: 'https://networkingdocs.hpe.com/documentation/en_US/junos13.2/topics/reference/general/routing-protocols-default-route-preference-values.html' },
  static: { t: 'Static routes (Protocol-Independent Routing Properties, PDF)', u: 'https://www.juniper.net/documentation/us/en/software/junos/static-routing/static-routing.pdf' },
  qualified: { t: 'Static Route Preferences and Qualified Next Hops', u: 'https://www.juniper.net/documentation/us/en/software/junos/static-routing/topics/topic-map/static-route-prefer-qualified-next-hop.html' },
  ospfverify: { t: 'Verifying and Monitoring OSPF', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/ospf/topics/topic-map/verifying-and-monitoring-ospf-configuration.html' }
});
STUDY.content[6] = {
  lessons: [
    {
      id: '6-1', title: 'Routing table y forwarding table', refs: ['routing', 'beginner'],
      html: `
<p>La <b>routing table</b> (RIB) guarda <b>todo lo aprendido</b> por todos los protocolos. La <b>forwarding table</b> (FIB) guarda solo las <b>rutas activas</b> y es la que usa el PFE para reenviar.</p>
<table><thead><tr><th>Tabla</th><th>Contiene</th></tr></thead><tbody>
<tr><td><code>inet.0</code></td><td>IPv4 unicast</td></tr>
<tr><td><code>inet6.0</code></td><td>IPv6 unicast</td></tr>
<tr><td><code>mpls.0</code></td><td>Etiquetas MPLS</td></tr>
</tbody></table>
<h3>Leer show route</h3>
<pre class="exhibit">user@R1> show route

inet.0: 3 destinations, 4 routes (3 active, 0 holddown, 0 hidden)
+ = Active Route, - = Last Active, * = Both

10.1.1.0/24        *[Direct/0] 1d 02:10:11
                    >  via ge-0/0/0.0
10.1.1.1/32        *[Local/0] 1d 02:10:11
                       Local via ge-0/0/0.0
172.16.0.0/16      *[Static/5] 00:04:02
                    >  to 10.1.1.2 via ge-0/0/0.0
                    [OSPF/150] 00:03:40, metric 20
                    >  to 10.1.1.3 via ge-0/0/0.0</pre>
<ul>
<li><code>*</code> marca la ruta <b>activa</b>.</li>
<li><code>[Protocolo/preferencia]</code>.</li>
<li><code>&gt;</code> el next hop elegido.</li>
<li><b>Direct</b>: la red conectada. <b>Local</b>: la dirección propia (/32).</li>
<li><b>Hidden</b>: rutas que no se pueden usar (next hop inalcanzable o rechazadas por política). Se ven con <code>show route hidden</code>.</li>
</ul>
<p>La FIB se ve con <code>show route forwarding-table</code>.</p>`
    },
    {
      id: '6-2', title: 'Elegir la ruta: longest match y route preference', refs: ['preference', 'routing'],
      html: `
<p>Son <b>dos decisiones distintas</b>:</p>
<ol>
<li>Si hay varias rutas al <b>mismo prefijo</b>, gana la de <b>menor preference</b>. Esa es la activa.</li>
<li>Al reenviar un paquete, entre los prefijos que coinciden gana el <b>más específico</b> (longest match), sin importar la preference.</li>
</ol>
<h3>Preference por defecto (menor = mejor)</h3>
<table><thead><tr><th>Origen</th><th>Preference</th></tr></thead><tbody>
<tr><td>Direct y Local</td><td>0</td></tr>
<tr><td>Static</td><td>5</td></tr>
<tr><td>OSPF internal</td><td>10</td></tr>
<tr><td>IS-IS L1 / L2 internal</td><td>15 / 18</td></tr>
<tr><td>RIP</td><td>100</td></tr>
<tr><td>Aggregate</td><td>130</td></tr>
<tr><td>OSPF AS external</td><td>150</td></tr>
<tr><td>BGP</td><td>170</td></tr>
</tbody></table>
<p>La preference se puede cambiar (en una ruta estática, por protocolo o con routing policy). La <b>metric</b> compara rutas <i>dentro</i> de un mismo protocolo.</p>
<div class="tip"><b>Para el examen:</b> memoriza 0, 5, 10, 100, 150 y 170.</div>`
    },
    {
      id: '6-3', title: 'Rutas estáticas', refs: ['static', 'qualified'],
      html: `
<pre class="exhibit">set routing-options static route 172.16.0.0/16 next-hop 10.1.1.2
set routing-options static route 0.0.0.0/0 next-hop 10.1.1.254
set routing-options rib inet6.0 static route ::/0 next-hop 2001:db8:1::254</pre>
<p>La ruta solo se activa si el <b>next hop es alcanzable</b>.</p>
<h3>Next hops especiales</h3>
<table><tbody>
<tr><td><code>discard</code></td><td>Descarta en silencio</td></tr>
<tr><td><code>reject</code></td><td>Descarta y responde ICMP unreachable</td></tr>
</tbody></table>
<h3>Ruta de respaldo (floating static)</h3>
<pre class="exhibit">set routing-options static route 172.16.0.0/16 next-hop 10.1.1.2
set routing-options static route 172.16.0.0/16 qualified-next-hop 10.2.2.2 preference 25</pre>
<p>La principal usa preference 5. La de respaldo (25) solo entra si la principal deja de ser utilizable.</p>
<h3>Otras opciones</h3>
<ul>
<li><code>no-readvertise</code>: no anunciarla por protocolos dinámicos (típico para la red de administración).</li>
<li><code>retain</code>: mantenerla en la forwarding table aunque se detenga el proceso de routing.</li>
</ul>`
    },
    {
      id: '6-4', title: 'Routing instances', refs: ['routing'],
      html: `
<p>Una <b>routing instance</b> es un router virtual dentro del equipo: sus propias interfaces, tablas y protocolos. La principal se llama <b>master</b> y usa <code>inet.0</code>.</p>
<table><thead><tr><th>Tipo</th><th>Uso</th></tr></thead><tbody>
<tr><td><code>virtual-router</code></td><td>Separar redes sin VPN</td></tr>
<tr><td><code>vrf</code></td><td>Layer 3 VPN (MPLS)</td></tr>
<tr><td><code>forwarding</code></td><td>Filter-based forwarding</td></tr>
</tbody></table>
<pre class="exhibit">set routing-instances RED instance-type virtual-router
set routing-instances RED interface ge-0/0/2.0
set routing-instances RED routing-options static route 0.0.0.0/0 next-hop 10.9.9.1</pre>
<p>Sus tablas llevan el nombre de la instancia:</p>
<pre class="exhibit">show route table RED.inet.0
ping 10.9.9.1 routing-instance RED</pre>`
    },
    {
      id: '6-5', title: 'Protocolos de routing dinámicos', refs: ['routing'],
      html: `
<table><thead><tr><th></th><th>Estáticas</th><th>Dinámicos</th></tr></thead><tbody>
<tr><td>Ante una falla</td><td>No cambian solas</td><td>Se adaptan</td></tr>
<tr><td>Escala</td><td>Redes pequeñas o stub</td><td>Redes grandes o cambiantes</td></tr>
<tr><td>Costo</td><td>Sin consumo extra</td><td>Usan CPU y ancho de banda</td></tr>
</tbody></table>
<h3>Dos familias</h3>
<ul>
<li><b>IGP</b> (dentro de un sistema autónomo): OSPF, IS-IS, RIP.</li>
<li><b>EGP</b> (entre sistemas autónomos): BGP.</li>
</ul>
<h3>Cómo calculan</h3>
<table><tbody>
<tr><td><b>Link-state</b>: OSPF, IS-IS</td><td>Cada router conoce el mapa del área y calcula con Dijkstra (SPF).</td></tr>
<tr><td><b>Distance-vector</b>: RIP</td><td>Cada router sabe lo que le cuentan sus vecinos (Bellman-Ford). Métrica: saltos, máximo 15.</td></tr>
<tr><td><b>Path-vector</b>: BGP</td><td>Anuncia la ruta de sistemas autónomos y decide por atributos y políticas.</td></tr>
</tbody></table>`
    },
    {
      id: '6-6', title: 'Extra: configurar OSPF', refs: ['ospfverify', 'routing'], extra: true,
      html: `
<p class="small muted">El examen pide saber para qué sirven los protocolos dinámicos; la configuración de OSPF va más allá. No entra en el simulacro.</p>
<pre class="exhibit">set routing-options router-id 10.255.0.1
set protocols ospf area 0.0.0.0 interface ge-0/0/0.0
set protocols ospf area 0.0.0.0 interface lo0.0 passive</pre>
<ul>
<li>Se configura <b>por interfaz lógica</b>, dentro de un área. El área <code>0.0.0.0</code> es el <b>backbone</b>.</li>
<li><code>passive</code>: anuncia la red de la interfaz, pero no busca vecinos en ella.</li>
<li>Los vecinos se descubren con mensajes <b>hello</b>. Deben coincidir el área y los temporizadores.</li>
<li>En redes broadcast se elige un <b>DR</b> y un <b>BDR</b>.</li>
</ul>
<h3>Verificar</h3>
<pre class="exhibit">show ospf neighbor
show ospf interface
show ospf route</pre>
<p>El estado esperado del vecino es <b>Full</b>. Si se queda en Init, 2Way u otro por más de unos 30 segundos, revisa la configuración de ambos lados.</p>`
    }
  ],
  cards: [
    ['Routing table vs forwarding table', 'RIB: todo lo aprendido. FIB: solo rutas activas, usada por el PFE.', 'tablas-rutas'],
    ['inet.0 e inet6.0', 'Tablas unicast IPv4 e IPv6.', 'tablas-rutas'],
    ['¿Qué significa * en show route?', 'Ruta activa (y lo era antes).', 'tablas-rutas'],
    ['Ruta Local', 'La dirección /32 propia de la interfaz.', 'tablas-rutas'],
    ['Preference de Direct, Static, OSPF', '0, 5, 10.', 'preference'],
    ['Preference de RIP, OSPF externo, BGP', '100, 150, 170.', 'preference'],
    ['¿Menor o mayor preference gana?', 'Menor.', 'preference'],
    ['discard vs reject', 'discard: en silencio. reject: responde ICMP unreachable.', 'estaticas'],
    ['qualified-next-hop', 'Next hop con su propia preference; sirve de respaldo.', 'estaticas'],
    ['Condición para que una estática se active', 'Que su next hop sea alcanzable.', 'estaticas'],
    ['Tabla IPv4 de la instancia RED', 'RED.inet.0', 'instancias'],
    ['Tipos de instancia', 'virtual-router, vrf, forwarding (entre otros).', 'instancias'],
    ['OSPF es…', 'IGP link-state.', 'dinamicos'],
    ['BGP es…', 'EGP, path-vector.', 'dinamicos'],
    ['Estado correcto de un vecino OSPF', 'Full.', 'ospf']
  ],
  questions: [
    { l: '6-1', q: 'Which table does the PFE use to forward transit packets?', o: ['Forwarding table', 'Routing table', 'ARP policy table', 'Configuration database'], a: 0, t: 'tablas-rutas', e: 'El PFE usa su copia de la forwarding table.' },
    { l: '6-1', q: 'Which route is active for 172.16.0.0/16?', x: '172.16.0.0/16      *[Static/5] 00:04:02\n                    >  to 10.1.1.2 via ge-0/0/0.0\n                    [OSPF/150] 00:03:40, metric 20\n                    >  to 10.1.1.3 via ge-0/0/0.0', o: ['The static route via 10.1.1.2', 'The OSPF route via 10.1.1.3', 'Both routes, with load balancing', 'Neither route'], a: 0, t: 'tablas-rutas', e: 'El asterisco marca la activa: la de menor preference.' },
    { l: '6-1', q: 'Which is the default routing table for IPv6 unicast routes?', o: ['inet6.0', 'inet.6', 'inet.0', 'ipv6.0'], a: 0, t: 'tablas-rutas', e: 'inet6.0.' },
    { l: '6-2', q: 'A router has a static route and an OSPF internal route to the same prefix. Which becomes active by default?', o: ['The static route, preference 5', 'The OSPF route, preference 10', 'The route learned first', 'The route with the lowest next-hop address'], a: 0, t: 'preference', e: 'Gana la menor preference: static 5 contra OSPF 10.' },
    { l: '6-2', q: 'Which next hop is used for a packet to 10.1.2.3?', x: '10.0.0.0/8         *[Static/5]\n                    >  to 192.0.2.1\n10.1.0.0/16        *[OSPF/10]\n                    >  to 192.0.2.2\n10.1.2.0/24        *[BGP/170]\n                    >  to 192.0.2.3', o: ['192.0.2.3', '192.0.2.1', '192.0.2.2', 'The packet is discarded'], a: 0, t: 'preference', e: 'Primero longest match: /24 es el más específico, aunque su preference sea peor.' },
    { l: '6-2', q: 'What is the default route preference of a BGP route?', o: ['170', '150', '100', '10'], a: 0, t: 'preference', e: 'BGP 170; OSPF externo 150.' },
    { l: '6-3', q: 'Which next-hop type drops packets and sends an ICMP unreachable message to the source?', o: ['reject', 'discard', 'retain', 'no-readvertise'], a: 0, t: 'estaticas', e: 'discard no avisa.' },
    { l: '6-3', q: 'When does the router use next hop 10.2.2.2?', x: 'routing-options {\n    static {\n        route 172.16.0.0/16 {\n            next-hop 10.1.1.2;\n            qualified-next-hop 10.2.2.2 {\n                preference 25;\n            }\n        }\n    }\n}', o: ['Only when 10.1.1.2 is not usable', 'Always, because 25 is higher than 5', 'For half of the traffic', 'Only for packets from 10.2.2.0/24'], a: 0, t: 'estaticas', e: 'Menor preference gana: la principal (5) es la activa y la de 25 es respaldo.' },
    { l: '6-3', q: 'Under which hierarchy do you configure an IPv4 static route in the master instance?', o: ['[edit routing-options]', '[edit protocols static]', '[edit interfaces]', '[edit policy-options]'], a: 0, t: 'estaticas', e: 'routing-options static route …' },
    { l: '6-4', q: 'Which routing instance type separates routing tables without using VPN features?', o: ['virtual-router', 'vrf', 'forwarding', 'master'], a: 0, t: 'instancias', e: 'vrf es para L3VPN; forwarding, para filter-based forwarding.' },
    { l: '6-4', q: 'Which command displays the IPv4 routes of the routing instance BLUE?', o: ['show route table BLUE.inet.0', 'show route BLUE', 'show routing-instances BLUE inet.0', 'show route instance inet.0 BLUE'], a: 0, t: 'instancias', e: 'La tabla se llama <instancia>.inet.0.' },
    { l: '6-5', q: 'What is a main advantage of dynamic routing over static routing?', o: ['It adapts automatically to topology changes', 'It uses no bandwidth', 'It needs no configuration', 'It has a lower preference value than static routes'], a: 0, t: 'dinamicos', e: 'Se adapta a fallas y cambios; a cambio consume recursos.' },
    { l: '6-5', q: 'Which protocol is used to route between autonomous systems?', o: ['BGP', 'OSPF', 'IS-IS', 'RIP'], a: 0, t: 'dinamicos', e: 'BGP es el EGP.' },
    { l: '6-5', q: 'Which pair of protocols are link-state protocols?', o: ['OSPF and IS-IS', 'RIP and BGP', 'OSPF and RIP', 'BGP and IS-IS'], a: 0, t: 'dinamicos', e: 'Ambos usan SPF (Dijkstra).' },
    { l: '6-6', q: 'Which neighbor state indicates a fully established OSPF adjacency?', o: ['Full', '2Way', 'Init', 'Attempt'], a: 0, t: 'ospf', e: 'Full es el estado final.' }
  ]
};
