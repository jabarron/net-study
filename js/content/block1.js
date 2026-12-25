/* Block 1: Networking Fundamentals, with IPv6. Original text; references are linked in each lesson. */
window.STUDY = window.STUDY || {}; STUDY.content = STUDY.content || {};
Object.assign(STUDY.sources, {
  learning: { t: 'HPE Open Learning (curso gratuito)', u: 'https://networking-training.hpe.com/content/user_activity_info.aspx?TrackId=jnet-docs&id=JUNIPER-OPEN-LEARNING' },
  rfc1918: { t: 'RFC 1918: direcciones IPv4 privadas', u: 'https://www.rfc-editor.org/rfc/rfc1918.html' },
  rfc4632: { t: 'RFC 4632: CIDR y agregación de rutas', u: 'https://www.rfc-editor.org/rfc/rfc4632.html' },
  rfc4291: { t: 'RFC 4291: arquitectura de direccionamiento IPv6', u: 'https://www.rfc-editor.org/rfc/rfc4291.txt' },
  rfc5952: { t: 'RFC 5952: cómo escribir direcciones IPv6', u: 'https://www.rfc-editor.org/rfc/rfc5952.html' },
  rfc4861: { t: 'RFC 4861: IPv6 Neighbor Discovery', u: 'https://www.rfc-editor.org/rfc/rfc4861.html' },
  rfc8504: { t: 'RFC 8504: requisitos de un nodo IPv6', u: 'https://www.rfc-editor.org/rfc/rfc8504.html' },
  cos: { t: 'Default forwarding classes (CoS)', u: 'https://www.juniper.net/documentation/us/en/software/junos/cos/topics/concept/forwarding-classes-default-cos-config-guide.html' }
});
STUDY.content[1] = {
  lessons: [
    {
      id: '1-1', title: 'Binario y decimal', refs: ['learning'],
      html: `
<p>Una dirección IPv4 tiene <b>32 bits</b> en 4 <b>octetos</b>. Cada bit de un octeto vale:</p>
<table><tbody><tr><th>128</th><th>64</th><th>32</th><th>16</th><th>8</th><th>4</th><th>2</th><th>1</th></tr>
<tr><td>1</td><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr></tbody></table>
<p>Ejemplo: <code>11000000</code> = 128 + 64 = <b>192</b>.</p>
<h3>De decimal a binario</h3>
<p>Ve de 128 hacia 1: si el valor cabe, escribe 1 y réstalo; si no, escribe 0. Para <b>172</b>: 128 (quedan 44), no 64, 32 (quedan 12), no 16, 8 (quedan 4), 4, no 2, no 1 → <code>10101100</code>.</p>
<p>Valores de máscara que conviene memorizar: 128, 192, 224, 240, 248, 252, 254, 255.</p>
<h3>Hexadecimal</h3>
<p>Base 16: <code>0-9</code> y <code>A-F</code> (A=10 … F=15). <b>Un dígito hex son 4 bits</b>, así que dos forman un byte. Ejemplo: <code>C0</code> = 1100 0000 = 192 y <code>FF</code> = 255. Se usa en las direcciones MAC e IPv6.</p>
<div class="tip">Practica en <a href="#ejercicios">Ejercicios</a> hasta que te salga sin pensar.</div>`
    },
    {
      id: '1-2', title: 'Ethernet, switches y routers', refs: ['learning'],
      html: `
<p><b>Collision domain</b>: zona donde dos transmisiones pueden chocar. <b>Broadcast domain</b>: hasta dónde llega una trama de broadcast.</p>
<table><thead><tr><th>Equipo</th><th>Capa</th><th>Collision domains</th><th>Broadcast domains</th></tr></thead><tbody>
<tr><td>Hub</td><td>1</td><td>Uno solo compartido</td><td>Uno</td></tr>
<tr><td>Switch</td><td>2</td><td>Uno por puerto</td><td>Uno (por VLAN)</td></tr>
<tr><td>Router</td><td>3</td><td>Uno por interfaz</td><td><b>Uno por interfaz</b>: no reenvía broadcasts</td></tr>
</tbody></table>
<h3>Cómo trabaja un switch</h3>
<ul>
<li><b>Aprende</b> la MAC de <i>origen</i> y el puerto por donde llegó.</li>
<li>Si conoce la MAC de <i>destino</i>, envía solo por ese puerto.</li>
<li>Si no la conoce, o es broadcast, <b>inunda</b> (<i>flood</i>) todos los puertos de la VLAN menos el de entrada.</li>
</ul>
<p>Ethernet usaba <b>CSMA/CD</b> para manejar colisiones en medios compartidos. Con enlaces <b>full-duplex</b> ya no hay colisiones.</p>
<h3>La trama Ethernet</h3>
<table><thead><tr><th>MAC destino</th><th>MAC origen</th><th>Tipo</th><th>Datos</th><th>FCS</th></tr></thead><tbody>
<tr><td>6 bytes</td><td>6 bytes</td><td>2 bytes</td><td>46 a 1500</td><td>4 bytes</td></tr></tbody></table>
<ul>
<li>Mide de 64 a 1518 bytes (1522 con etiqueta 802.1Q). El <b>FCS</b> detecta tramas dañadas.</li>
<li>La <b>MTU</b> es el tamaño máximo que se puede enviar sin fragmentar. En Junos, la MTU física de Ethernet por defecto es <b>1514</b> (cabecera de 14 más 1500 de datos).</li>
<li><b>Speed y duplex</b> normalmente se autonegocian. Si los dos extremos no coinciden, aparecen errores y lentitud.</li>
</ul>
<h3>¿Switch o router?</h3>
<p>Dentro de la <b>misma red</b> (o VLAN) basta un switch, que decide por <b>MAC</b>. Para pasar a <b>otra red</b> hace falta un router, que decide por <b>IP</b>.</p>`
    },
    {
      id: '1-3', title: 'Direcciones de capa 2 y 3, y ARP', refs: ['learning'],
      html: `
<table><thead><tr><th></th><th>Capa 2: MAC</th><th>Capa 3: IP</th></tr></thead><tbody>
<tr><td>Tamaño</td><td>48 bits, en hexadecimal</td><td>32 bits (IPv4) o 128 (IPv6)</td></tr>
<tr><td>Alcance</td><td>El segmento local</td><td>De extremo a extremo</td></tr>
<tr><td>Estructura</td><td>Los primeros 24 bits identifican al fabricante (OUI)</td><td>Parte de red y parte de host</td></tr>
</tbody></table>
<h3>ARP (Address Resolution Protocol)</h3>
<p>Sirve para saber la MAC que corresponde a una IPv4 de la misma red: se pregunta por <b>broadcast</b> y responde el dueño por unicast.</p>
<p>Para un destino en otra red, el host resuelve la MAC de su <b>default gateway</b>. En cada salto de router <b>cambian las MAC</b>, mientras las IP de origen y destino se mantienen (si no hay NAT).</p>`
    },
    {
      id: '1-4', title: 'IPv4 y máscaras', refs: ['rfc1918', 'rfc4632'],
      html: `
<p>La <b>subnet mask</b> marca qué bits son de red. <code>/24</code> equivale a <code>255.255.255.0</code>.</p>
<p>En una subred:</p>
<ul>
<li><b>Dirección de red</b>: todos los bits de host en 0.</li>
<li><b>Broadcast</b>: todos los bits de host en 1.</li>
<li><b>Hosts utilizables</b>: 2<sup>h</sup> − 2, donde h es el número de bits de host.</li>
</ul>
<h3>Rangos especiales</h3>
<table><thead><tr><th>Rango</th><th>Uso</th></tr></thead><tbody>
<tr><td><code>10.0.0.0/8</code></td><td>Privado (RFC 1918)</td></tr>
<tr><td><code>172.16.0.0/12</code></td><td>Privado: 172.16 a 172.31</td></tr>
<tr><td><code>192.168.0.0/16</code></td><td>Privado</td></tr>
<tr><td><code>127.0.0.0/8</code></td><td>Loopback</td></tr>
<tr><td><code>169.254.0.0/16</code></td><td>Link-local</td></tr>
<tr><td><code>224.0.0.0/4</code></td><td>Multicast</td></tr>
</tbody></table>
<p>Las antiguas clases: A (primer octeto 1 a 126), B (128 a 191), C (192 a 223), D multicast (224 a 239). Hoy se usa <b>CIDR</b>, con cualquier longitud de prefijo.</p>`
    },
    {
      id: '1-5', title: 'Subnetting y supernetting', refs: ['rfc4632'],
      html: `
<h3>Subnetting: dividir una red</h3>
<p>Truco del <b>tamaño de bloque</b>: 256 menos el valor de la máscara en el octeto que cambia.</p>
<p>Ejemplo: <code>192.168.10.77/27</code>. La máscara es .224, el bloque es 32. Los bloques empiezan en 0, 32, <b>64</b>, 96…</p>
<ul><li>Red: <code>192.168.10.64</code></li><li>Broadcast: <code>192.168.10.95</code></li><li>Hosts: .65 a .94 (30)</li></ul>
<table><thead><tr><th>Prefijo</th><th>/24</th><th>/25</th><th>/26</th><th>/27</th><th>/28</th><th>/29</th><th>/30</th></tr></thead><tbody>
<tr><td>Bloque</td><td>256</td><td>128</td><td>64</td><td>32</td><td>16</td><td>8</td><td>4</td></tr>
<tr><td>Hosts</td><td>254</td><td>126</td><td>62</td><td>30</td><td>14</td><td>6</td><td>2</td></tr></tbody></table>
<h3>Supernetting: resumir redes</h3>
<p>Varias redes contiguas se anuncian como una sola con un prefijo más corto. <code>10.1.0.0/24</code> a <code>10.1.3.0/24</code> se resumen como <code>10.1.0.0/22</code>.</p>
<p>Los bloques deben ser una potencia de 2 y empezar en un límite alineado.</p>`
    },
    {
      id: '1-6', title: 'IPv6: formato y tipos de dirección', refs: ['rfc4291', 'rfc5952'],
      html: `
<p>IPv6 usa <b>128 bits</b>, escritos como 8 grupos de 4 dígitos hexadecimales separados por <code>:</code>.</p>
<h3>Cómo acortar</h3>
<ol>
<li>Quita los ceros a la izquierda de cada grupo.</li>
<li>Cambia <b>la racha más larga</b> de grupos en cero por <code>::</code>, <b>una sola vez</b>. Si hay empate, la primera. Un solo grupo en cero se deja como <code>0</code>.</li>
<li>Usa minúsculas.</li>
</ol>
<p><code>2001:0db8:0000:0000:0008:0800:200c:417a</code> → <code>2001:db8::8:800:200c:417a</code></p>
<h3>Tipos</h3>
<table><thead><tr><th>Prefijo</th><th>Tipo</th></tr></thead><tbody>
<tr><td><code>2000::/3</code></td><td>Global unicast (lo que se asigna hoy para Internet)</td></tr>
<tr><td><code>fe80::/10</code></td><td>Link-local: solo dentro del enlace, no se enruta</td></tr>
<tr><td><code>fc00::/7</code></td><td>Unique local (uso privado)</td></tr>
<tr><td><code>ff00::/8</code></td><td>Multicast</td></tr>
<tr><td><code>::1/128</code></td><td>Loopback</td></tr>
<tr><td><code>::/128</code></td><td>Unspecified</td></tr>
<tr><td><code>::/0</code></td><td>Default route</td></tr>
</tbody></table>
<p>Hay <b>unicast</b> (a una interfaz), <b>multicast</b> (a todo un grupo) y <b>anycast</b> (a la más cercana de un grupo). <b>IPv6 no tiene broadcast.</b></p>`
    },
    {
      id: '1-7', title: 'IPv6: cómo funciona en la red', refs: ['rfc4291', 'rfc4861', 'rfc8504'],
      html: `
<h3>Prefijo e interface ID</h3>
<p>Normalmente la LAN usa <code>/64</code>: 64 bits de prefijo y 64 de <b>interface ID</b>.</p>
<p><b>Modified EUI-64</b> crea el interface ID a partir de la MAC: se parte a la mitad, se inserta <code>fffe</code> y se invierte el séptimo bit (universal/local). <code>00:1b:21:3c:4d:5e</code> → <code>021b:21ff:fe3c:4d5e</code>. Muchos equipos generan el interface ID de otras formas.</p>
<h3>Neighbor Discovery (NDP)</h3>
<p>Usa ICMPv6 y <b>reemplaza a ARP</b>. Mensajes: Router Solicitation y Advertisement, Neighbor Solicitation y Advertisement, y Redirect.</p>
<p><b>SLAAC</b> permite que un host forme su dirección a partir del prefijo que anuncia el router, sin DHCP.</p>
<h3>Multicast útiles</h3>
<ul><li><code>ff02::1</code>: todos los nodos del enlace.</li><li><code>ff02::2</code>: todos los routers del enlace.</li></ul>
<h3>Diferencias de cabecera</h3>
<p>La cabecera IPv6 es fija de 40 bytes, sin checksum, usa <b>hop limit</b> en lugar de TTL y los routers intermedios no fragmentan.</p>
<h3>En Junos</h3>
<p>Las direcciones IPv6 van en <code>family inet6</code>:</p>
<p><code>set interfaces ge-0/0/1 unit 0 family inet6 address 2001:db8:1::1/64</code></p>
<p>Cuando veas los modos de la CLI (bloque 3), practícalo en el ejercicio de IPv6 de la terminal.</p>`
    },
    {
      id: '1-8', title: 'Longest match routing', refs: ['rfc4632'],
      html: `
<p>Cuando varias rutas sirven para un destino, gana la del <b>prefijo más largo</b> (la más específica).</p>
<table><thead><tr><th>Ruta</th><th>Next hop</th></tr></thead><tbody>
<tr><td><code>0.0.0.0/0</code></td><td>A</td></tr><tr><td><code>10.0.0.0/8</code></td><td>B</td></tr><tr><td><code>10.1.0.0/16</code></td><td>C</td></tr><tr><td><code>10.1.1.0/24</code></td><td>D</td></tr></tbody></table>
<ul><li><code>10.1.1.5</code> → D</li><li><code>10.1.2.5</code> → C</li><li><code>10.2.0.1</code> → B</li><li><code>8.8.8.8</code> → A (default route)</li></ul>
<div class="tip"><b>Ojo:</b> route preference decide entre rutas al <i>mismo</i> prefijo aprendidas de distintas fuentes (lo verás en el bloque 6). Entre prefijos distintos manda el longest match.</div>`
    },
    {
      id: '1-9', title: 'Connection-oriented y connectionless', refs: ['learning'],
      html: `
<table><thead><tr><th></th><th>TCP</th><th>UDP</th></tr></thead><tbody>
<tr><td>Tipo</td><td>Connection-oriented</td><td>Connectionless</td></tr>
<tr><td>Inicio</td><td>Three-way handshake: SYN, SYN-ACK, ACK</td><td>Envía directamente</td></tr>
<tr><td>Entrega</td><td>Confiable: acknowledgments, retransmisión, orden y flow control</td><td>Sin garantías, menos overhead</td></tr>
<tr><td>Ejemplos</td><td>SSH (22), Telnet (23), HTTP (80), HTTPS (443), BGP (179)</td><td>DNS (53), SNMP (161), NTP (123), syslog (514), voz</td></tr>
</tbody></table>
<p>DNS usa sobre todo UDP, y TCP en algunos casos. IP por sí mismo es connectionless.</p>`
    },
    {
      id: '1-10', title: 'CoS (Class of Service)', refs: ['cos'],
      html: `
<p><b>CoS</b> da trato distinto al tráfico cuando hay congestión: por ejemplo, voz antes que descargas. No crea más ancho de banda; decide quién pasa primero y qué se descarta.</p>
<ul>
<li><b>Classification</b>: identificar el tráfico, a menudo con las marcas <b>DSCP</b> o IP precedence.</li>
<li><b>Forwarding class</b>: el grupo, asociado a una <b>queue</b>.</li>
<li><b>Loss priority</b>: qué tan descartable es.</li>
<li><b>Schedulers</b>: cuánto ancho de banda y prioridad recibe cada queue.</li>
<li><b>Rewrite</b>: volver a marcar al salir.</li>
</ul>
<h3>Forwarding classes por defecto en routers</h3>
<table><thead><tr><th>Queue</th><th>Forwarding class</th></tr></thead><tbody>
<tr><td>0</td><td>best-effort</td></tr><tr><td>1</td><td>expedited-forwarding</td></tr><tr><td>2</td><td>assured-forwarding</td></tr><tr><td>3</td><td>network-control</td></tr></tbody></table>
<p class="small">Algunas plataformas, como los switches QFX, usan otra asignación.</p>
<h3>Más detalle</h3>
<ul>
<li>Clasificador <b>behavior aggregate (BA)</b>: mira solo la marca de la cabecera (DSCP, IP precedence, 802.1p, EXP). Se usa sobre todo dentro de la red.</li>
<li>Clasificador <b>multifield (MF)</b>: es un firewall filter que mira varios campos (direcciones, puertos). Se usa en el borde.</li>
<li><b>Policer</b>: limita la tasa descartando o remarcando el exceso. <b>Shaper</b>: lo retiene en cola y lo envía más despacio.</li>
<li>Cuando una cola se llena, <b>RED</b> descarta antes los paquetes con mayor loss priority.</li>
</ul>
<p>Orden aproximado: <b>clasificar → policing → elegir salida → encolar y programar → reescribir la marca</b>.</p>`
    }
    ,{
      id: '1-11', title: 'Extra: VLANs y puertos trunk', refs: ['vlans'], extra: true,
      html: `
<p class="small muted">Está en el curso; la configuración de VLANs no figura en los objetivos oficiales. No entra en el simulacro.</p>
<p>Una <b>VLAN</b> divide un switch en varios dominios de broadcast. Para pasar de una VLAN a otra hace falta capa 3.</p>
<table><thead><tr><th>Modo</th><th>Conecta</th><th>Tramas</th></tr></thead><tbody>
<tr><td><b>access</b></td><td>Un equipo final (PC, teléfono, impresora)</td><td>Sin etiqueta, una sola VLAN</td></tr>
<tr><td><b>trunk</b></td><td>Otro switch o un router</td><td>Etiquetadas 802.1Q, varias VLANs</td></tr>
</tbody></table>
<pre class="exhibit">set vlans ventas vlan-id 10
set vlans soporte vlan-id 20
set interfaces ge-0/0/1 unit 0 family ethernet-switching interface-mode access
set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members ventas
set interfaces ge-0/0/23 unit 0 family ethernet-switching interface-mode trunk
set interfaces ge-0/0/23 unit 0 family ethernet-switching vlan members [ ventas soporte ]</pre>
<ul>
<li>De fábrica, los puertos están en modo access en la VLAN <code>default</code>.</li>
<li>La <b>native VLAN</b> viaja <b>sin etiqueta</b> por un trunk (<code>set interfaces ge-0/0/23 native-vlan-id 10</code>).</li>
<li>Para enrutar entre VLANs se usa una interfaz <code>irb</code>: <code>set vlans ventas l3-interface irb.10</code>.</li>
</ul>
<pre class="exhibit">show vlans
show ethernet-switching interfaces
show ethernet-switching table      (MAC aprendidas)</pre>`
    }
  ],
  cards: [
    ['Valores de los bits de un octeto', '128, 64, 32, 16, 8, 4, 2, 1', 'binario'],
    ['192 en binario', '11000000', 'binario'],
    ['10101100 en decimal', '172', 'binario'],
    ['¿Qué separa cada puerto de un switch?', 'Collision domains.', 'ethernet'],
    ['¿Qué separa cada interfaz de un router?', 'Broadcast domains (y collision domains).', 'ethernet'],
    ['¿Qué hace un switch con una MAC destino desconocida?', 'Inunda (flood) la VLAN, menos el puerto de entrada.', 'ethernet'],
    ['¿Qué MAC aprende un switch?', 'La MAC de origen.', 'ethernet'],
    ['¿Cuántos bits tiene una MAC?', '48.', 'direcciones'],
    ['¿Para qué sirve ARP?', 'Obtener la MAC que corresponde a una IPv4 de la red local.', 'direcciones'],
    ['Al pasar por un router, ¿qué direcciones cambian?', 'Las MAC. Las IP de origen y destino se mantienen (sin NAT).', 'direcciones'],
    ['Rangos privados IPv4', '10/8, 172.16/12 y 192.168/16.', 'ipv4'],
    ['Máscara de /26', '255.255.255.192', 'ipv4'],
    ['Hosts utilizables en un /28', '14', 'subredes'],
    ['Red de 192.168.10.77/27', '192.168.10.64', 'subredes'],
    ['Resumen de 10.1.0.0/24 a 10.1.3.0/24', '10.1.0.0/22', 'subredes'],
    ['¿Cuántos bits tiene IPv6?', '128.', 'ipv6'],
    ['¿Cuántas veces puede usarse :: ?', 'Una sola vez en la dirección.', 'ipv6'],
    ['Prefijo link-local IPv6', 'fe80::/10', 'ipv6'],
    ['Prefijo multicast IPv6', 'ff00::/8', 'ipv6'],
    ['Prefijo global unicast IPv6', '2000::/3', 'ipv6'],
    ['Loopback IPv6', '::1', 'ipv6'],
    ['¿Qué reemplaza a ARP en IPv6?', 'Neighbor Discovery (NDP), sobre ICMPv6.', 'ipv6'],
    ['¿Hay broadcast en IPv6?', 'No. Se usa multicast.', 'ipv6'],
    ['ff02::1 y ff02::2', 'Todos los nodos y todos los routers del enlace.', 'ipv6'],
    ['¿Qué se inserta en la MAC con EUI-64?', 'fffe en medio, y se invierte el bit universal/local.', 'ipv6'],
    ['Regla de longest match', 'Gana el prefijo más específico.', 'longest'],
    ['Three-way handshake', 'SYN, SYN-ACK, ACK.', 'protocolos'],
    ['UDP', 'Connectionless: sin confirmación ni retransmisión propia.', 'protocolos'],
    ['¿Qué resuelve CoS?', 'Priorizar y repartir recursos cuando hay congestión.', 'cos'],
    ['Queue 0 por defecto', 'best-effort', 'cos'],
    ['Queue 3 por defecto en routers', 'network-control', 'cos'],
    ['Puerto access vs trunk', 'Access: una VLAN, sin etiqueta. Trunk: varias VLANs etiquetadas 802.1Q.', 'vlans'],
    ['Native VLAN', 'La VLAN que viaja sin etiqueta por un trunk.', 'vlans'],
    ['Un dígito hexadecimal equivale a…', '4 bits.', 'binario'],
    ['MTU física Ethernet por defecto en Junos', '1514 bytes.', 'ethernet'],
    ['Clasificador BA vs MF', 'BA mira la marca de la cabecera; MF usa un filtro con varios campos.', 'cos']
  ],
  questions: [
    { l: '1-1', q: 'What is the decimal value of the binary number 11100000?', o: ['224', '192', '240', '208'], a: 0, t: 'binario', e: '128 + 64 + 32 = 224.' },
    { l: '1-1', q: 'What is the binary value of the decimal number 172?', o: ['10101100', '10101010', '11001010', '10110100'], a: 0, t: 'binario', e: '128 + 32 + 8 + 4 = 172.' },
    { l: '1-2', q: 'Which device separates broadcast domains by default?', o: ['Router', 'Hub', 'Repeater', 'Switch without VLANs'], a: 0, t: 'ethernet', e: 'Un router no reenvía broadcasts.' },
    { l: '1-2', q: 'A switch has 24 active full-duplex ports in one VLAN. How many broadcast domains are there?', o: ['1', '24', '2', '0'], a: 0, t: 'ethernet', e: 'Una VLAN es un broadcast domain; los puertos separan collision domains.' },
    { l: '1-2', q: 'What does a switch do with a unicast frame whose destination MAC address it does not know?', o: ['Floods it out all other ports in the VLAN', 'Drops it', 'Sends it to the default gateway only', 'Returns it to the sender'], a: 0, t: 'ethernet', e: 'Unknown unicast se inunda.' },
    { l: '1-3', q: 'Which protocol maps an IPv4 address to a MAC address?', o: ['ARP', 'DNS', 'ICMP', 'DHCP'], a: 0, t: 'direcciones', e: 'ARP resuelve IPv4 a MAC en la red local.' },
    { l: '1-3', q: 'A host sends a packet to a remote network. Which MAC address is the destination of the first frame?', o: ['The default gateway MAC address', 'The remote host MAC address', 'The broadcast MAC address', 'The local switch MAC address'], a: 0, t: 'direcciones', e: 'La MAC destino es la del siguiente salto.' },
    { l: '1-4', q: 'Which address is a private IPv4 address?', o: ['172.20.5.1', '172.32.5.1', '192.169.1.1', '11.0.0.1'], a: 0, t: 'ipv4', e: 'El rango privado 172.16/12 va de 172.16 a 172.31.' },
    { l: '1-4', q: 'Which subnet mask corresponds to a /28 prefix?', o: ['255.255.255.240', '255.255.255.224', '255.255.255.248', '255.255.255.192'], a: 0, t: 'ipv4', e: '/28 son 4 bits en el último octeto: 240.' },
    { l: '1-5', q: 'What is the broadcast address of 192.168.10.77/27?', o: ['192.168.10.95', '192.168.10.79', '192.168.10.127', '192.168.10.63'], a: 0, t: 'subredes', e: 'Bloque de 32: el rango es .64 a .95.' },
    { l: '1-5', q: 'How many usable host addresses are in a /26 subnet?', o: ['62', '64', '30', '126'], a: 0, t: 'subredes', e: '2^6 - 2 = 62.' },
    { l: '1-5', q: 'Which single prefix summarizes 10.1.0.0/24, 10.1.1.0/24, 10.1.2.0/24 and 10.1.3.0/24?', o: ['10.1.0.0/22', '10.1.0.0/23', '10.1.0.0/16', '10.1.0.0/26'], a: 0, t: 'subredes', e: 'Cuatro /24 alineados forman un /22.' },
    { l: '1-5', q: 'You need at least 100 hosts in one subnet with the least waste. Which prefix length do you choose?', o: ['/25', '/26', '/24', '/27'], a: 0, t: 'subredes', e: '/25 da 126 hosts; /26 solo 62.' },
    { l: '1-6', q: 'How long is an IPv6 address?', o: ['128 bits', '32 bits', '48 bits', '64 bits'], a: 0, t: 'ipv6', e: 'IPv6 usa 128 bits.' },
    { l: '1-6', q: 'Which is the correct shortest form of 2001:0db8:0000:0000:0000:ff00:0042:8329?', o: ['2001:db8::ff00:42:8329', '2001:db8:0:0:0:ff00:42:8329', '2001:db8::ff:42:8329', '2001:db8::ff00::42:8329'], a: 0, t: 'ipv6', e: 'Se quitan ceros a la izquierda y la racha de ceros se vuelve ::, solo una vez.' },
    { l: '1-6', q: 'Which IPv6 address is a link-local address?', o: ['fe80::1', '2001:db8::1', 'ff02::1', 'fd00::1'], a: 0, t: 'ipv6', e: 'Link-local es fe80::/10.' },
    { l: '1-6', q: 'Which type of address does IPv6 NOT use?', o: ['Broadcast', 'Unicast', 'Multicast', 'Anycast'], a: 0, t: 'ipv6', e: 'IPv6 no tiene broadcast.' },
    { l: '1-7', q: 'Which mechanism replaces ARP in IPv6?', o: ['Neighbor Discovery Protocol', 'IGMP', 'DHCPv6 only', 'Reverse ARP'], a: 0, t: 'ipv6', e: 'NDP usa Neighbor Solicitation y Advertisement sobre ICMPv6.' },
    { l: '1-7', q: 'Which multicast address reaches all routers on the local link?', o: ['ff02::2', 'ff02::1', 'fe80::2', '::1'], a: 0, t: 'ipv6', e: 'ff02::2 es all-routers; ff02::1 es all-nodes.' },
    { l: '1-7', q: 'What is the modified EUI-64 interface ID for MAC address 00:1b:21:3c:4d:5e?', o: ['021b:21ff:fe3c:4d5e', '001b:21ff:fe3c:4d5e', '021b:213c:fffe:4d5e', '001b:21fe:ff3c:4d5e'], a: 0, t: 'ipv6', e: 'Insertar fffe en medio e invertir el séptimo bit: 00 pasa a 02.' },
    { l: '1-7', q: 'Which statement about the IPv6 header is correct?', o: ['It has no header checksum', 'It is 20 bytes long', 'Routers along the path fragment packets', 'It uses a TTL field'], a: 0, t: 'ipv6', e: 'La cabecera fija es de 40 bytes, sin checksum, y usa hop limit.' },
    { l: '1-7', q: 'Under which protocol family do you configure an IPv6 address on a Junos interface?', o: ['inet6', 'inet', 'ipv6', 'iso'], a: 0, t: 'ipv6', e: 'family inet es IPv4; family inet6 es IPv6.' },
    { l: '1-8', q: 'A table has 0.0.0.0/0, 10.0.0.0/8, 10.1.0.0/16 and 10.1.1.0/24. Which route is used for 10.1.2.5?', o: ['10.1.0.0/16', '10.1.1.0/24', '10.0.0.0/8', '0.0.0.0/0'], a: 0, t: 'longest', e: '10.1.2.5 no está en 10.1.1.0/24; el más largo que coincide es /16.' },
    { l: '1-8', q: 'When is the default route used?', o: ['When no more specific route matches', 'Always, before other routes', 'Only for broadcast traffic', 'Only for directly connected networks'], a: 0, t: 'longest', e: '0.0.0.0/0 es el prefijo menos específico.' },
    { l: '1-9', q: 'Which protocol is connection-oriented?', o: ['TCP', 'UDP', 'IP', 'ICMP'], a: 0, t: 'protocolos', e: 'TCP establece una conexión y confirma la entrega.' },
    { l: '1-9', q: 'Which sequence establishes a TCP connection?', o: ['SYN, SYN-ACK, ACK', 'ACK, SYN, FIN', 'SYN, ACK, FIN', 'HELLO, REPLY, ACK'], a: 0, t: 'protocolos', e: 'Three-way handshake.' },
    { l: '1-10', q: 'What is the main purpose of class of service?', o: ['To treat traffic types differently during congestion', 'To increase the physical bandwidth of a link', 'To encrypt management sessions', 'To assign IP addresses to hosts'], a: 0, t: 'cos', e: 'CoS prioriza; no agrega ancho de banda.' },
    { l: '1-10', q: 'On a Junos router with default CoS settings, which forwarding class uses queue 0?', o: ['best-effort', 'network-control', 'expedited-forwarding', 'assured-forwarding'], a: 0, t: 'cos', e: '0 BE, 1 EF, 2 AF, 3 NC.' },
    { l: '1-11', q: 'Which port mode carries tagged frames from multiple VLANs?', o: ['Trunk', 'Access', 'Loopback', 'Native'], a: 0, t: 'vlans', e: 'El trunk usa etiquetas 802.1Q.' },
    { l: '1-11', q: 'Which command shows the MAC addresses learned by a Junos switch?', o: ['show ethernet-switching table', 'show vlans', 'show route', 'show interfaces terse'], a: 0, t: 'vlans', e: 'show vlans lista las VLANs y sus puertos, no las MAC.' },
    { l: '1-1', q: 'What is the decimal value of the hexadecimal number C0?', o: ['192', '120', '160', '224'], a: 0, t: 'binario', e: 'C = 12, así que 12×16 + 0 = 192.' },
    { l: '1-2', q: 'Two hosts in different IP networks need to communicate. Which device is required?', o: ['A router', 'A hub', 'A Layer 2 switch', 'A repeater'], a: 0, t: 'ethernet', e: 'Entre redes distintas se reenvía por IP.' },
    { l: '1-2', q: 'Which field of an Ethernet frame is used to detect a damaged frame?', o: ['FCS', 'Type', 'Source MAC', 'TTL'], a: 0, t: 'ethernet', e: 'El FCS es la verificación al final de la trama; TTL es de IP.' },
    { l: '1-10', q: 'Which classifier can match on source address and port number?', o: ['Multifield classifier', 'Behavior aggregate classifier', 'Rewrite rule', 'Scheduler'], a: 0, t: 'cos', e: 'El MF es un firewall filter que mira varios campos.' }
  ]
};
