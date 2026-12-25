/* Block 2: Junos OS Fundamentals. Original text, checked against the sources linked in each lesson. */
window.STUDY = window.STUDY || {}; STUDY.content = STUDY.content || {};
STUDY.content[2] = {
  lessons: [
    {
      id: '2-1', title: 'Arquitectura modular de Junos OS', refs: ['arch', 'procs', 'beginner', 'evo'],
      html: `
<p><b>Junos OS</b> es el sistema operativo de los routers, switches y firewalls de Juniper. La idea central para el examen es que es <b>modular</b>: cada función corre como un <b>proceso</b> (<i>daemon</i>) separado, en su propio espacio de memoria protegida, encima de un <b>kernel</b>.</p>
<p>¿Por qué importa? Si un proceso falla, los demás siguen funcionando y ese proceso se puede reiniciar sin reiniciar el equipo completo.</p>
<p>El kernel coordina la comunicación entre procesos y es el enlace con la parte que reenvía paquetes. <b>Junos OS</b> (el que cubren el examen y el curso) corre sobre <b>FreeBSD</b>. Existe una variante, <b>Junos OS Evolved</b>, que corre sobre <b>Linux</b>.</p>
<h3>Procesos que conviene reconocer</h3>
<table><thead><tr><th>Proceso</th><th>Nombre común</th><th>Qué hace</th></tr></thead><tbody>
<tr><td><code>rpd</code></td><td>routing protocol daemon</td><td>Corre los protocolos de routing (OSPF, BGP, RIP) y elige las rutas activas.</td></tr>
<tr><td><code>mgd</code></td><td>management daemon</td><td>Atiende la CLI y J-Web y administra la configuración.</td></tr>
<tr><td><code>chassisd</code></td><td>chassis daemon</td><td>Vigila el hardware: componentes, sensores y alarmas.</td></tr>
<tr><td><code>dcd</code></td><td>device control daemon</td><td>Configura y vigila las interfaces.</td></tr>
</tbody></table>
<div class="tip"><b>Para el examen:</b> “modular”, “separate processes” y “protected memory” van juntos. La respuesta correcta suele ser que la falla de un proceso <i>no</i> tumba al sistema.</div>`
    },
    {
      id: '2-2', title: 'Control plane y forwarding plane (RE y PFE)', refs: ['arch', 'beginner'],
      html: `
<p>Junos separa <b>decidir</b> de <b>mover</b> los paquetes.</p>
<table><thead><tr><th></th><th>Routing Engine (RE)</th><th>Packet Forwarding Engine (PFE)</th></tr></thead><tbody>
<tr><td><b>Plano</b></td><td>Control plane (y management plane)</td><td>Forwarding plane (data plane)</td></tr>
<tr><td><b>Hace</b></td><td>Protocolos de routing, CLI, J-Web, SNMP, administración del chasis</td><td>Route lookup, switching y reenvío entre interfaces</td></tr>
<tr><td><b>Hardware</b></td><td>Un computador de propósito general</td><td>Chips especializados (ASICs)</td></tr>
<tr><td><b>Tabla</b></td><td>Routing table(s)</td><td>Copia de la forwarding table</td></tr>
</tbody></table>
<h3>Cómo se conectan las tablas</h3>
<ol>
<li>El RE construye la <b>routing table</b> con todas las rutas que aprende.</li>
<li>De las rutas activas obtiene la <b>forwarding table</b>.</li>
<li>Copia la forwarding table al <b>PFE</b>, que la usa para reenviar. La actualización se puede hacer sin interrumpir el reenvío.</li>
</ol>
<p>Como el PFE tiene su propia copia, puede seguir reenviando tráfico de tránsito aunque el RE esté ocupado. Los dos están unidos por un <b>enlace interno</b>.</p>
<h3>Qué hace el PFE con un paquete de tránsito (simplificado)</h3>
<ol>
<li>Recibe el paquete por la interfaz de entrada.</li>
<li>Aplica el firewall filter y el policer de <b>entrada</b>.</li>
<li>Busca el destino en la <b>forwarding table</b> (longest match).</li>
<li>Reduce el TTL y prepara la nueva cabecera de capa 2.</li>
<li>Aplica el filtro de <b>salida</b> y las colas de CoS.</li>
<li>Envía por la interfaz de salida. El RE no interviene.</li>
</ol>
<div class="tip"><b>Para el examen:</b> el RE <i>no</i> reenvía el tráfico de tránsito. Si la pregunta habla de ASICs, es el PFE; si habla de protocolos de routing o administración, es el RE.</div>`
    },
    {
      id: '2-3', title: 'Transit traffic y exception traffic', refs: ['beginner', 'arch', 'overview'],
      html: `
<p><b>Transit traffic</b>: paquetes que <b>entran</b> por una interfaz y <b>salen</b> por otra, con origen y destino distintos al propio equipo. Los maneja el <b>PFE</b> usando la forwarding table, sin pasar por el RE.</p>
<p><b>Exception traffic</b>: paquetes que no siguen el camino normal de tránsito y necesitan al <b>RE</b>. Hay dos grupos:</p>
<ul>
<li>Tráfico <b>dirigido al propio equipo</b>: actualizaciones de protocolos de routing, SSH, Telnet, HTTP/HTTPS, SNMP, NTP, VRRP.</li>
<li>Paquetes que el PFE <b>no puede resolver solo</b>: por ejemplo, cuando hay que enviar un mensaje ICMP de <b>TTL expirado</b> o <b>destino inalcanzable</b>.</li>
</ul>
<p class="small"><b>Matiz:</b> según la plataforma, el PFE puede atender por sí mismo un ping (ICMP echo) y la mayoría de las IP options. Solo los casos poco comunes suben al RE.</p>
<h3>Protección del RE</h3>
<p>El tráfico que sube del PFE al RE por el enlace interno está <b>limitado en velocidad</b> (<i>rate limiting</i>). Así un ataque de denegación de servicio no satura al RE.</p>
<p>La interfaz de administración (por ejemplo <code>fxp0</code> o <code>me0</code>) <b>no transporta transit traffic</b>.</p>
<div class="tip"><b>Truco:</b> pregúntate “¿este paquete es <i>para</i> el equipo o solo <i>pasa</i> por él?”. Si solo pasa y es un paquete normal, es transit.</div>`
    }
  ],
  cards: [
    ['¿Qué significa que Junos OS sea modular?', 'Cada función corre como un proceso separado, con memoria protegida, sobre un kernel.', 'arquitectura'],
    ['¿Qué pasa si un proceso de Junos falla?', 'Los demás siguen funcionando y ese proceso se puede reiniciar sin reiniciar el equipo.', 'arquitectura'],
    ['rpd', 'Routing protocol daemon: protocolos de routing y selección de rutas activas.', 'procesos'],
    ['mgd', 'Management daemon: CLI, J-Web y configuración.', 'procesos'],
    ['chassisd', 'Chassis daemon: hardware, sensores y alarmas.', 'procesos'],
    ['dcd', 'Device control daemon: interfaces.', 'procesos'],
    ['RE', 'Routing Engine: control plane y management plane.', 're-pfe'],
    ['PFE', 'Packet Forwarding Engine: forwarding plane, normalmente con ASICs.', 're-pfe'],
    ['¿Quién corre los protocolos de routing?', 'El Routing Engine.', 're-pfe'],
    ['¿Quién reenvía el transit traffic?', 'El Packet Forwarding Engine.', 're-pfe'],
    ['¿Dónde se construye la routing table?', 'En el Routing Engine.', 'tablas'],
    ['¿Qué copia el RE hacia el PFE?', 'La forwarding table, obtenida de las rutas activas.', 'tablas'],
    ['Transit traffic', 'Entra por una interfaz y sale por otra; origen y destino no son el equipo.', 'trafico'],
    ['Exception traffic', 'Tráfico dirigido al equipo, o que el PFE no puede resolver solo y pasa al RE.', 'trafico'],
    ['Tres ejemplos de exception traffic', 'SSH al equipo, actualizaciones de routing para el equipo y un paquete cuyo TTL expira.', 'trafico'],
    ['¿Cómo se protege el RE de un exceso de exception traffic?', 'Con rate limiting en el enlace interno entre PFE y RE.', 'trafico'],
    ['¿La interfaz de administración transporta transit traffic?', 'No.', 'trafico'],
    ['¿Dónde corre la CLI?', 'En el Routing Engine, atendida por mgd.', 're-pfe']
  ],
  questions: [
    { l: '2-1', q: 'Which statement describes the modular design of Junos OS?', o: ['Processes run separately in protected memory', 'All functions run in a single process', 'Each interface runs its own copy of the OS', 'The PFE runs every software process'], a: 0, t: 'arquitectura', e: 'Junos separa las funciones en procesos con memoria protegida, así una falla queda contenida.' },
    { l: '2-1', q: 'What is a benefit of running functions as separate processes?', o: ['A failed process can be restarted without rebooting the device', 'The device no longer needs a kernel', 'Transit traffic is processed by the RE', 'Configuration changes apply without a commit'], a: 0, t: 'arquitectura', e: 'Al estar aislados, un proceso se puede reiniciar solo.' },
    { l: '2-1', q: 'Which process is responsible for running routing protocols?', o: ['rpd', 'mgd', 'chassisd', 'dcd'], a: 0, t: 'procesos', e: 'rpd = routing protocol daemon.' },
    { l: '2-1', q: 'Which process handles CLI sessions and the configuration?', o: ['mgd', 'rpd', 'dcd', 'chassisd'], a: 0, t: 'procesos', e: 'mgd es el management daemon.' },
    { l: '2-1', q: 'Which process monitors hardware components and alarms?', o: ['chassisd', 'rpd', 'mgd', 'snmpd'], a: 0, t: 'procesos', e: 'chassisd vigila el chasis: componentes, sensores y alarmas.' },
    { l: '2-2', q: 'Which component of a Junos device performs packet forwarding in hardware?', o: ['Packet Forwarding Engine', 'Routing Engine', 'Management daemon', 'Routing protocol daemon'], a: 0, t: 're-pfe', e: 'El PFE reenvía con ASICs.' },
    { l: '2-2', q: 'Where does the control plane run?', o: ['On the Routing Engine', 'On the Packet Forwarding Engine', 'On each physical interface', 'On the ASICs'], a: 0, t: 're-pfe', e: 'El RE aloja el control plane y el management plane.' },
    { l: '2-2', q: 'Which task is performed by the Routing Engine?', o: ['Maintaining the routing tables', 'Switching transit packets between interfaces', 'Forwarding frames with ASICs', 'Counting every transit byte in software'], a: 0, t: 're-pfe', e: 'El RE mantiene las routing tables; el reenvío es del PFE.' },
    { l: '2-2', q: 'How does the PFE learn where to forward packets?', o: ['It receives a copy of the forwarding table from the RE', 'It runs its own OSPF process', 'It asks the RE for every packet', 'It reads the candidate configuration'], a: 0, t: 'tablas', e: 'El RE deriva la forwarding table y la copia al PFE.' },
    { l: '2-2', q: 'What is the source of the forwarding table?', o: ['The active routes in the routing table', 'The rescue configuration', 'The candidate configuration only', 'The SNMP MIB'], a: 0, t: 'tablas', e: 'Solo las rutas activas pasan a la forwarding table.' },
    { l: '2-3', q: 'Which traffic is considered transit traffic?', o: ['A packet that enters one interface and leaves another toward a remote host', 'An SSH session to the device', 'An SNMP poll to the device', 'A ping to the device loopback address'], a: 0, t: 'trafico', e: 'Transit solo atraviesa el equipo; los otros van dirigidos a él.' },
    { l: '2-3', q: 'Which is an example of exception traffic?', o: ['A Telnet session destined to the device', 'A web request between two hosts crossing the device', 'A video stream routed through the device', 'A file copy between two servers through the device'], a: 0, t: 'trafico', e: 'Lo dirigido al propio equipo va al RE: es exception traffic.' },
    { l: '2-3', q: 'Which component processes exception traffic?', o: ['Routing Engine', 'Packet Forwarding Engine only', 'The ingress cable', 'The forwarding table'], a: 0, t: 'trafico', e: 'El PFE lo identifica y lo manda al RE.' },
    { l: '2-3', q: 'How is the Routing Engine protected against excessive exception traffic?', o: ['Traffic on the internal link to the RE is rate limited', 'All exception traffic is dropped', 'The PFE shuts down the ingress interface', 'The RE stops running routing protocols'], a: 0, t: 'trafico', e: 'El enlace PFE → RE tiene rate limiting.' },
    { l: '2-3', q: 'A packet with a TTL that expires at the device causes an ICMP message. How is this traffic classified?', o: ['Exception traffic', 'Transit traffic', 'Management-plane bypass', 'Forwarding-table traffic'], a: 0, t: 'trafico', e: 'Requiere procesamiento especial: es exception traffic.' },
    { l: '2-3', q: 'Which statement about the management Ethernet interface is correct?', o: ['It does not carry transit traffic', 'It is the fastest transit interface', 'It is managed by the PFE ASICs only', 'It cannot be used for SSH'], a: 0, t: 'trafico', e: 'La interfaz de administración es solo para gestionar el equipo.' },
    { l: '2-2', q: 'The RE is busy, but transit packets keep flowing. Why is this possible?', o: ['The PFE has its own copy of the forwarding table', 'The CLI forwards the packets', 'Transit packets use the rescue configuration', 'The routing table is stored in the interfaces'], a: 0, t: 're-pfe', e: 'La separación de planos permite reenviar sin depender del RE para cada paquete.' },
    { l: '2-2', q: 'Which two planes run on the Routing Engine? (choose the best answer)', o: ['Control and management', 'Forwarding and data', 'Data and management', 'Forwarding and control'], a: 0, t: 're-pfe', e: 'Control y management en el RE; forwarding en el PFE.' },
    { l: '2-2', q: 'What does the PFE consult to decide where to send a transit packet?', o: ['Its copy of the forwarding table', 'The routing protocol database', 'The candidate configuration', 'The routing table on the RE, for every packet'], a: 0, t: 're-pfe', e: 'El PFE no consulta al RE por cada paquete.' }
  ]
};
