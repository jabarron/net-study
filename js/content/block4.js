/* Block 4: Configuration Basics. Original text, checked against the sources linked in each lesson. */
window.STUDY = window.STUDY || {}; STUDY.content = STUDY.content || {};
Object.assign(STUDY.sources, {
  ifaces: { t: 'Interfaces Fundamentals (PDF)', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/interfaces-fundamentals/interfaces-fundamentals.pdf' },
  junosstart: { t: 'Getting Started with Junos OS (PDF)', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/junos-getting-started/junos-getting-started.pdf' },
  factory: { t: 'Factory Default Configuration Overview', u: 'https://www.juniper.net/documentation/us/en/software/junos/cli/topics/topic-map/junos-factory-default.html' },
  zeroize: { t: 'request system zeroize', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/cli-reference/topics/ref/command/request-system-zeroize.html' },
  users: { t: 'User Accounts', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/user-access/topics/topic-map/junos-os-user-accounts.html' },
  loginclass: { t: 'Login Classes Overview', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/user-access/topics/topic-map/junos-os-login-class-overview.html' },
  authorder: { t: 'Authentication Order for RADIUS, TACACS+, and Local Password', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/user-access/topics/topic-map/junos-os-authentication-order.html' },
  ntp: { t: 'ntp (statement)', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/cli-reference/topics/ref/statement/ntp-edit-system.html' },
  snmp: { t: 'SNMP Communities', u: 'https://www.juniper.net/documentation/us/en/software/junos/network-mgmt/topics/topic-map/snmp-communities.html' },
  syslog: { t: 'Overview of System Logging', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/network-mgmt/topics/topic-map/system-logging.html' },
  groups: { t: 'Use Configuration Groups', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/cli/topics/topic-map/configuration-groups-usage.html' },
  archival: { t: 'Back Up Configurations to an Archive Site', u: 'https://www.juniper.net/documentation/us/en/software/junos/cli/topics/task/junos-software-system-management-router-configuration-archiving.html' },
  rest: { t: 'Understanding the REST API', u: 'https://www.juniper.net/documentation/us/en/software/junos/rest-api/topics/concept/rest-api-overview.html' }
});
STUDY.content[4] = {
  lessons: [
    {
      id: '4-1', title: 'Nombres de interfaces y unidades lógicas', refs: ['ifaces'],
      html: `
<p>El nombre de una interfaz de red dice <b>qué tipo es</b> y <b>dónde está</b>:</p>
<p><code>ge-0/0/1.0</code> = tipo <code>ge</code> · FPC <b>0</b> / PIC <b>0</b> / puerto <b>1</b> · unidad lógica <b>0</b></p>
<table><thead><tr><th>Parte</th><th>Significado</th></tr></thead><tbody>
<tr><td><b>FPC</b></td><td>Flexible PIC Concentrator: la tarjeta o slot.</td></tr>
<tr><td><b>PIC</b></td><td>El módulo de interfaces dentro de esa tarjeta.</td></tr>
<tr><td><b>Puerto</b></td><td>El conector. Los tres números <b>empiezan en 0</b>.</td></tr>
</tbody></table>
<h3>Prefijos de tipo</h3>
<table><tbody>
<tr><td><code>fe</code></td><td>Fast Ethernet (100 Mbps)</td></tr>
<tr><td><code>ge</code></td><td>Gigabit Ethernet</td></tr>
<tr><td><code>xe</code></td><td>10 Gigabit Ethernet</td></tr>
<tr><td><code>et</code></td><td>Ethernet de 25, 40, 100 Gbps y más</td></tr>
<tr><td><code>ae</code></td><td>Aggregated Ethernet (varios enlaces en uno)</td></tr>
<tr><td><code>lo0</code></td><td>Loopback: siempre activa mientras el equipo funcione</td></tr>
<tr><td><code>irb</code></td><td>Interfaz de capa 3 para una VLAN</td></tr>
<tr><td><code>fxp0</code>, <code>me0</code>, <code>em0</code></td><td>Administración (el nombre depende de la plataforma)</td></tr>
</tbody></table>
<h3>Unidad lógica</h3>
<p>En Junos la dirección IP no se configura en el puerto físico sino en una <b>unidad lógica</b> (<i>unit</i>), dentro de una <b>family</b>:</p>
<pre class="exhibit">set interfaces ge-0/0/1 unit 0 family inet address 192.0.2.1/24
set interfaces ge-0/0/1 unit 0 family inet6 address 2001:db8:1::1/64</pre>
<p>Sin VLAN tagging, una interfaz Ethernet usa solo la <b>unit 0</b>. Con VLAN tagging puede tener varias unidades, una por VLAN.</p>
<div class="tip"><b>Para el examen:</b> <code>set ... address</code> <b>agrega</b> una dirección, no reemplaza la anterior. Para cambiarla hay que borrar la vieja con <code>delete</code> (o usar <code>rename</code>).</div>`
    },
    {
      id: '4-2', title: 'Tipos de interfaz y sus propiedades', refs: ['ifaces'],
      html: `
<h3>Tipos</h3>
<ul>
<li><b>Management</b>: administración fuera de banda. No reenvía tráfico de tránsito.</li>
<li><b>Internal</b>: une el Routing Engine con el PFE. No la configuras.</li>
<li><b>Network</b>: los puertos que llevan el tráfico (Ethernet, SONET, serial).</li>
<li><b>Services</b>: ofrecen funciones como cifrado o túneles.</li>
<li><b>Loopback</b> (<code>lo0</code>): identifica al equipo. Es la dirección ideal para administrarlo y para los protocolos de routing.</li>
</ul>
<h3>Propiedades físicas y lógicas</h3>
<table><thead><tr><th>Físicas (en la interfaz)</th><th>Lógicas (en la unit)</th></tr></thead><tbody>
<tr><td>speed, link-mode (duplex), mtu, description, disable</td><td>family (inet, inet6, ethernet-switching), address, vlan-id, description, disable</td></tr>
</tbody></table>
<pre class="exhibit">[edit interfaces ge-0/0/1]
description "Enlace a R2";
mtu 9192;
unit 0 {
    family inet {
        address 192.0.2.1/30;
    }
}</pre>
<h3>Deshabilitar y habilitar</h3>
<pre class="exhibit">set interfaces ge-0/0/1 disable
delete interfaces ge-0/0/1 disable</pre>
<h3>Ver el estado</h3>
<p><code>show interfaces terse</code> muestra las columnas <b>Interface, Admin, Link, Proto, Local, Remote</b>. <b>Admin</b> es lo que dice la configuración; <b>Link</b> es si hay enlace real.</p>
<table><thead><tr><th>Admin / Link</th><th>Lectura</th></tr></thead><tbody>
<tr><td>up / up</td><td>Funcionando</td></tr>
<tr><td>up / down</td><td>Habilitada, pero sin enlace: cable, puerto remoto, velocidad</td></tr>
<tr><td>down / …</td><td>Alguien puso <code>disable</code></td></tr>
</tbody></table>`
    },
    {
      id: '4-3', title: 'Factory default y configuración inicial', refs: ['factory', 'junosstart', 'zeroize'],
      html: `
<p>Un equipo nuevo arranca con la <b>factory-default configuration</b>. Entras por el <b>puerto de consola</b> como <code>root</code>, <b>sin contraseña</b>. Llegas a la shell (<code>root@%</code>) y escribes <code>cli</code>. El hostname inicial es <code>Amnesiac</code>.</p>
<h3>Pasos típicos</h3>
<pre class="exhibit">root@% cli
root> configure
root# set system root-authentication plain-text-password
root# set system host-name R1
root# set system domain-name example.net
root# set system name-server 192.0.2.53
root# set system services ssh
root# set interfaces fxp0 unit 0 family inet address 10.0.0.10/24
root# set system backup-router 10.0.0.1 destination 10.0.9.0/24
root# commit</pre>
<ul>
<li>El <b>password de root es obligatorio</b>: sin él, el commit falla.</li>
<li>SSH y Telnet están <b>deshabilitados</b> de fábrica; la consola está habilitada.</li>
<li><code>backup-router</code> da una salida de administración mientras los protocolos de routing todavía no corren (por ejemplo, al arrancar).</li>
</ul>
<h3>Volver a fábrica</h3>
<table><thead><tr><th>Comando</th><th>Efecto</th></tr></thead><tbody>
<tr><td><code>load factory-default</code> (modo configuración)</td><td>Reemplaza la candidate. Hay que poner el root password y hacer <code>commit</code>.</td></tr>
<tr><td><code>request system zeroize</code> (modo operacional)</td><td>Borra configuración, logs, claves y archivos de usuario, y reinicia. Después solo se entra por consola.</td></tr>
</tbody></table>`
    },
    {
      id: '4-4', title: 'Cuentas de usuario y login classes', refs: ['users', 'loginclass'],
      html: `
<p>La cuenta <code>root</code> siempre existe. Conviene tener además al menos un usuario local, por si fallan los servidores de autenticación.</p>
<pre class="exhibit">set system login user ana class operator
set system login user ana full-name "Ana Ruiz"
set system login user ana authentication plain-text-password</pre>
<p>Cada usuario tiene <b>nombre</b>, <b>una sola login class</b> y un método de autenticación (password o llave SSH). El <b>UID</b> se asigna solo. El password en texto plano se guarda cifrado; debe tener de 6 a 128 caracteres y mezclar tipos.</p>
<h3>Clases predefinidas (no se pueden modificar)</h3>
<table><thead><tr><th>Clase</th><th>Permisos</th></tr></thead><tbody>
<tr><td><code>super-user</code> (o <code>superuser</code>)</td><td>all</td></tr>
<tr><td><code>operator</code></td><td>clear, network, reset, trace, view</td></tr>
<tr><td><code>read-only</code></td><td>view</td></tr>
<tr><td><code>unauthorized</code></td><td>ninguno</td></tr>
</tbody></table>
<h3>Clases propias</h3>
<pre class="exhibit">set system login class soporte permissions [ view view-configuration network ]
set system login class soporte idle-timeout 15
set system login class soporte deny-commands "request system (reboot|halt)"</pre>
<p>Una clase define <b>permisos</b>, comandos permitidos o negados (<code>allow-commands</code>, <code>deny-commands</code>) y el <b>idle-timeout</b>. El permiso con sufijo <code>-control</code> permite modificar; sin él, solo ver.</p>
<div class="tip"><b>Para el examen:</b> <code>operator</code> puede limpiar contadores y hacer pruebas de red, pero <b>no configurar</b>.</div>`
    },
    {
      id: '4-5', title: 'Métodos de autenticación: local, RADIUS y TACACS+', refs: ['authorder', 'users'],
      html: `
<table><thead><tr><th></th><th>RADIUS</th><th>TACACS+</th></tr></thead><tbody>
<tr><td>Transporte</td><td>UDP</td><td>TCP (puerto 49)</td></tr>
<tr><td>Cifra</td><td>Solo el password</td><td>Todo el cuerpo del paquete</td></tr>
</tbody></table>
<pre class="exhibit">set system radius-server 192.0.2.10 secret Clave123
set system tacplus-server 192.0.2.11 secret Clave456
set system authentication-order [ radius tacplus password ]</pre>
<p>Sin <code>authentication-order</code>, Junos usa solo las cuentas <b>locales</b>.</p>
<h3>Cómo se recorre el orden</h3>
<table><thead><tr><th>Situación</th><th>¿Qué pasa?</th></tr></thead><tbody>
<tr><td>El servidor <b>acepta</b></td><td>Entra.</td></tr>
<tr><td>El servidor <b>no responde</b></td><td>Se prueba el siguiente método. Si ningún servidor responde, se usa el password local <b>aunque no esté en la lista</b>.</td></tr>
<tr><td>El servidor <b>rechaza</b> y <code>password</code> está en la lista</td><td>Se prueba el password local.</td></tr>
<tr><td>El servidor <b>rechaza</b> y <code>password</code> no está</td><td>Acceso negado (si no hay otro método en la lista).</td></tr>
</tbody></table>
<p class="small">Si hay llaves SSH configuradas, se prueban antes que el <code>authentication-order</code>.</p>
<p>Los usuarios que autentica un servidor y no tienen cuenta local reciben los permisos de un <b>usuario plantilla</b> (por ejemplo <code>remote</code>).</p>`
    },
    {
      id: '4-6', title: 'NTP y SNMP', refs: ['ntp', 'snmp'],
      html: `
<h3>NTP: la hora correcta</h3>
<p>Sin hora correcta los logs no sirven para comparar eventos entre equipos.</p>
<pre class="exhibit">set system time-zone America/Mexico_City
set system ntp server 192.0.2.20 prefer
set system ntp server 192.0.2.21</pre>
<ul>
<li><code>server</code>: el equipo es <b>cliente</b>, se sincroniza con el remoto.</li>
<li><code>peer</code>: modo simétrico, cualquiera de los dos puede sincronizar al otro.</li>
<li><code>boot-server</code>: fija la hora al arrancar. Está en desuso desde 20.4.</li>
</ul>
<p>Verifica con <code>show ntp associations</code> y <code>show system uptime</code>.</p>
<h3>SNMP: monitoreo remoto</h3>
<p>El equipo corre un <b>agente</b> que un sistema de monitoreo (NMS) consulta. El NMS hace <b>get</b> y <b>set</b> (UDP 161); el equipo envía <b>traps</b> sin que se los pidan (UDP 162).</p>
<pre class="exhibit">set snmp location "Rack 4"
set snmp community lectura authorization read-only
set snmp community lectura clients 192.0.2.30/32
set snmp trap-group nms targets 192.0.2.30</pre>
<p>La <b>community</b> funciona como contraseña. La autorización por defecto es <b>read-only</b> y, si no defines <code>clients</code>, se acepta cualquier origen.</p>`
    },
    {
      id: '4-7', title: 'Configuration groups, archival y rescue', refs: ['groups', 'archival', 'commit'],
      html: `
<h3>Configuration groups</h3>
<p>Escribes una vez lo que se repite y lo aplicas donde haga falta:</p>
<pre class="exhibit">set groups MTU-JUMBO interfaces &lt;ge-*> mtu 9192
set apply-groups MTU-JUMBO</pre>
<ul>
<li><code>&lt;ge-*></code> es un <b>comodín</b>: aplica a todas las interfaces <code>ge</code> que existan en la configuración.</li>
<li>Lo que escribes <b>directamente</b> en la interfaz <b>gana</b> sobre lo heredado.</li>
<li>Con varios grupos en la lista, gana <b>el primero</b>.</li>
<li><code>apply-groups-except</code> evita la herencia en un punto.</li>
</ul>
<p><code>show</code> no muestra lo heredado. Para verlo: <code>show interfaces | display inheritance</code>.</p>
<h3>Archival: respaldo automático</h3>
<pre class="exhibit">set system archival configuration transfer-on-commit
set system archival configuration archive-sites "scp://backup@192.0.2.40/configs" password Clave789</pre>
<p>Con <code>transfer-on-commit</code> se copia después de cada commit; con <code>transfer-interval</code>, cada cierto tiempo (15 a 2880 minutos). Si hay varios destinos, se usa el primero y los demás son respaldo.</p>
<h3>Rescue configuration</h3>
<p>Una copia que tú declaras "segura":</p>
<pre class="exhibit">request system configuration rescue save
rollback rescue        (en modo configuración)
commit</pre>`
    },
    {
      id: '4-8', title: 'System logging (syslog) y tracing', refs: ['syslog'],
      html: `
<h3>Syslog</h3>
<p>Cada mensaje tiene una <b>facility</b> (quién lo genera) y una <b>severity</b> (qué tan grave es).</p>
<p>Severidades, de más a menos grave: <b>emergency, alert, critical, error, warning, notice, info, debug</b>. Al elegir un nivel se incluyen ese y <b>todos los más graves</b>. <code>any</code> incluye todo y <code>none</code> desactiva.</p>
<pre class="exhibit">set system syslog file messages any notice
set system syslog file auth authorization info
set system syslog file cambios interactive-commands any
set system syslog host 192.0.2.50 any warning
set system syslog user * any emergency</pre>
<p>Destinos: un <b>archivo</b> local, un <b>servidor remoto</b> (<code>host</code>), <b>usuarios</b> conectados o la consola. El archivo principal es <code>messages</code>, en <code>/var/log</code>. Se lee con <code>show log messages</code>, y se filtra con <code>| match</code>.</p>
<p class="small">Los archivos rotan: 1 MB por defecto (128 KB en EX) y se conservan 10.</p>
<h3>Tracing (traceoptions)</h3>
<p>Es el "debug" de Junos: detalle de un protocolo o función, escrito en un archivo.</p>
<pre class="exhibit">set protocols ospf traceoptions file ospf-trace size 1m files 3
set protocols ospf traceoptions flag hello detail</pre>
<p>Lo lees con <code>show log ospf-trace</code> o en vivo con <code>monitor start ospf-trace</code> (y <code>monitor stop</code>). Al terminar, <b>quítalo o desactívalo</b>: consume recursos del Routing Engine.</p>`
    },
    {
      id: '4-9', title: 'Extra: APIs y automatización', refs: ['rest'], extra: true,
      html: `
<p class="small muted">Este tema está en el curso, pero no en los objetivos oficiales del examen. No entra en el simulacro.</p>
<p>La CLI es para personas. Para que un programa administre el equipo hay interfaces con datos estructurados:</p>
<table><thead><tr><th>Interfaz</th><th>Idea</th></tr></thead><tbody>
<tr><td><b>Junos XML API</b></td><td>Cada comando tiene su equivalente como RPC en XML.</td></tr>
<tr><td><b>NETCONF</b></td><td>Protocolo estándar para leer y cambiar configuración, normalmente sobre SSH (puerto 830).</td></tr>
<tr><td><b>REST API</b></td><td>Envía RPCs por HTTP o HTTPS; responde en XML, JSON o texto.</td></tr>
<tr><td><b>PyEZ</b></td><td>Librería de Python que facilita automatizar equipos Junos.</td></tr>
</tbody></table>
<pre class="exhibit">set system services netconf ssh
set system services rest https
show interfaces terse | display xml
show interfaces terse | display json
show interfaces terse | display xml rpc</pre>`
    }
  ],
  cards: [
    ['ge-0/0/1: ¿qué significa cada número?', 'FPC 0, PIC 0, puerto 1. Todos empiezan en 0.', 'nombres'],
    ['Prefijos fe, ge, xe, et', 'Fast Ethernet, Gigabit, 10 Gigabit, 25/40/100 G o más.', 'nombres'],
    ['¿Dónde se configura una dirección IP?', 'En la unidad lógica (unit), dentro de family inet o inet6.', 'nombres'],
    ['lo0', 'Loopback: interfaz lógica siempre activa, identifica al equipo.', 'nombres'],
    ['Admin up, Link down', 'Está habilitada pero no hay enlace real.', 'interfaces'],
    ['¿Cómo se deshabilita una interfaz?', 'set interfaces <nombre> disable, y commit.', 'interfaces'],
    ['Propiedades físicas de ejemplo', 'speed, link-mode, mtu.', 'interfaces'],
    ['Acceso inicial a un equipo de fábrica', 'Consola, usuario root sin contraseña, luego cli.', 'inicial'],
    ['¿Qué exige el primer commit?', 'El password de root (root-authentication).', 'inicial'],
    ['load factory-default vs request system zeroize', 'load: cambia la candidate. zeroize: borra datos del equipo y reinicia.', 'inicial'],
    ['Clases predefinidas', 'super-user, operator, read-only, unauthorized.', 'usuarios'],
    ['Permisos de operator', 'clear, network, reset, trace, view.', 'usuarios'],
    ['¿Cuántas login classes puede tener un usuario?', 'Una.', 'usuarios'],
    ['Autenticación por defecto', 'Solo password local.', 'autenticacion'],
    ['Servidor RADIUS no responde', 'Se pasa al siguiente método; el password local es el último recurso.', 'autenticacion'],
    ['TACACS+ vs RADIUS', 'TACACS+ usa TCP y cifra el cuerpo; RADIUS usa UDP y cifra solo el password.', 'autenticacion'],
    ['ntp server vs ntp peer', 'server: solo te sincronizas. peer: sincronización en ambos sentidos.', 'ntp-snmp'],
    ['SNMP trap', 'Aviso que el equipo envía al NMS sin que se lo pidan.', 'ntp-snmp'],
    ['Autorización SNMP por defecto', 'read-only.', 'ntp-snmp'],
    ['¿Qué gana: config explícita o heredada de un grupo?', 'La explícita.', 'grupos'],
    ['Ver configuración heredada', 'show | display inheritance', 'grupos'],
    ['Respaldo automático tras cada commit', 'system archival configuration transfer-on-commit', 'grupos'],
    ['Orden de severidades syslog', 'emergency, alert, critical, error, warning, notice, info, debug.', 'logging'],
    ['¿Dónde escribe traceoptions?', 'En un archivo en /var/log; se ve con show log <archivo>.', 'logging'],
    ['Puerto habitual de NETCONF sobre SSH', '830.', 'apis']
  ],
  questions: [
    { l: '4-1', q: 'In the interface name ge-1/0/3.0, what does the number 3 identify?', o: ['The port', 'The FPC', 'The PIC', 'The logical unit'], a: 0, t: 'nombres', e: 'Formato type-fpc/pic/port.unit: FPC 1, PIC 0, puerto 3, unit 0.' },
    { l: '4-1', q: 'Which interface type name is used for a 10-Gigabit Ethernet port?', o: ['xe', 'ge', 'te', 'fe'], a: 0, t: 'nombres', e: 'xe es 10 GbE. "te" no existe en Junos.' },
    { l: '4-1', q: 'What happens after you commit this change to an interface that already has 10.1.1.1/24 on unit 0?', x: 'user@R1# set interfaces ge-0/0/0 unit 0 family inet address 10.1.1.2/24', o: ['The unit has both addresses', 'The new address replaces the old one', 'The commit fails', 'A new unit is created'], a: 0, t: 'nombres', e: 'set agrega la dirección. Para reemplazarla hay que borrar la anterior.' },
    { l: '4-2', q: 'What does this output indicate about ge-0/0/1?', x: 'user@R1> show interfaces terse ge-0/0/1\nInterface               Admin Link Proto    Local\nge-0/0/1                up    down', o: ['It is enabled but has no link', 'It was disabled in the configuration', 'It has no IP address, so it is shut down', 'It is working normally'], a: 0, t: 'interfaces', e: 'Admin up = habilitada en la configuración; Link down = no hay enlace.' },
    { l: '4-2', q: 'Which property is configured at the logical unit level?', o: ['family inet address', 'link-mode', 'speed', 'Autonegotiation'], a: 0, t: 'interfaces', e: 'Las familias y direcciones van en la unit; speed y duplex son físicas.' },
    { l: '4-2', q: 'Which interface is always up as long as the device is running and is commonly used to identify it?', o: ['lo0', 'irb', 'fxp0', 'ae0'], a: 0, t: 'interfaces', e: 'La loopback no depende de ningún enlace físico.' },
    { l: '4-3', q: 'You connect to a new device through the console. Which credentials do you use?', o: ['User root with no password', 'User admin with password admin', 'User juniper with no password', 'User root with password root'], a: 0, t: 'inicial', e: 'En factory default, root no tiene password.' },
    { l: '4-3', q: 'Why does this commit fail on a factory-default device?', x: 'root# set system host-name R1\nroot# commit\n[edit]\n  \'system\'\n    Missing mandatory statement: \'root-authentication\'\nerror: commit failed: (missing statements)', o: ['The root password has not been set', 'The host name is too short', 'A management address is required first', 'SSH must be enabled before committing'], a: 0, t: 'inicial', e: 'El mensaje nombra la sentencia obligatoria que falta: root-authentication.' },
    { l: '4-3', q: 'Which command erases the configuration and user files and reboots the device?', o: ['request system zeroize', 'load factory-default', 'rollback 49', 'delete system'], a: 0, t: 'inicial', e: 'load factory-default solo cambia la candidate; zeroize limpia el equipo.' },
    { l: '4-4', q: 'Which predefined login class allows a user to view and clear statistics but not change the configuration?', o: ['operator', 'read-only', 'super-user', 'unauthorized'], a: 0, t: 'usuarios', e: 'operator: clear, network, reset, trace, view.' },
    { l: '4-4', q: 'A user belongs to the read-only class. Which permission does that class have?', o: ['view', 'all', 'view and clear', 'network and view'], a: 0, t: 'usuarios', e: 'read-only solo tiene view.' },
    { l: '4-4', q: 'How many login classes can be assigned to one user account?', o: ['One', 'Two', 'Up to eight', 'As many as needed'], a: 0, t: 'usuarios', e: 'Puedes crear muchas clases, pero cada usuario tiene una.' },
    { l: '4-5', q: 'The RADIUS server rejects a valid local user. What happens?', x: 'system {\n    authentication-order radius;\n}', o: ['Access is denied', 'The local password is checked', 'TACACS+ is tried', 'The user gets read-only access'], a: 0, t: 'autenticacion', e: 'Sin password en la lista, un rechazo es definitivo. El password local solo se usa si el servidor no responde.' },
    { l: '4-5', q: 'The configured RADIUS server is unreachable. What happens to a user with a local password?', x: 'system {\n    authentication-order radius;\n}', o: ['The local password is checked', 'Access is always denied', 'The user is accepted without a password', 'The device reboots the authentication process'], a: 0, t: 'autenticacion', e: 'Si ningún servidor responde, Junos usa el password local como último recurso.' },
    { l: '4-5', q: 'Which protocol uses TCP for authentication?', o: ['TACACS+', 'RADIUS', 'SNMP', 'NTP'], a: 0, t: 'autenticacion', e: 'TACACS+ usa TCP 49; RADIUS usa UDP.' },
    { l: '4-6', q: 'Which statement synchronizes the device clock to a time server without offering symmetric synchronization?', o: ['set system ntp server 192.0.2.1', 'set system ntp peer 192.0.2.1', 'set system time-zone UTC', 'set snmp ntp 192.0.2.1'], a: 0, t: 'ntp-snmp', e: 'server = modo cliente; peer = simétrico.' },
    { l: '4-6', q: 'Which SNMP message does the device send on its own to report an event?', o: ['Trap', 'Get', 'Set', 'Get-next'], a: 0, t: 'ntp-snmp', e: 'El agente envía traps sin solicitud del NMS.' },
    { l: '4-6', q: 'What is the default authorization of an SNMP community?', o: ['read-only', 'read-write', 'write-only', 'No access'], a: 0, t: 'ntp-snmp', e: 'read-write hay que configurarlo explícitamente.' },
    { l: '4-7', q: 'What is the MTU of ge-0/0/1?', x: 'groups {\n    JUMBO {\n        interfaces {\n            <ge-*> { mtu 9192; }\n        }\n    }\n}\napply-groups JUMBO;\ninterfaces {\n    ge-0/0/1 { mtu 1514; }\n}', o: ['1514', '9192', '1500', 'The commit fails because of the conflict'], a: 0, t: 'grupos', e: 'La configuración explícita gana sobre la heredada.' },
    { l: '4-7', q: 'Which command shows statements inherited from configuration groups?', o: ['show | display inheritance', 'show | display set', 'show | compare', 'show groups | count'], a: 0, t: 'grupos', e: 'display inheritance indica además de qué grupo viene cada línea.' },
    { l: '4-7', q: 'Which statement copies the configuration to an archive site every time you commit?', o: ['transfer-on-commit', 'transfer-interval', 'commit synchronize', 'rescue save'], a: 0, t: 'grupos', e: 'transfer-interval es periódico; transfer-on-commit, tras cada commit.' },
    { l: '4-8', q: 'Which messages are written to this file?', x: 'system {\n    syslog {\n        file eventos {\n            daemon warning;\n        }\n    }\n}', o: ['Daemon messages of severity warning and more severe', 'Daemon messages of severity warning only', 'Daemon messages of severity warning and less severe', 'All messages from every facility'], a: 0, t: 'logging', e: 'Un nivel incluye ese y los más graves.' },
    { l: '4-8', q: 'Which severity level is the most severe?', o: ['emergency', 'alert', 'critical', 'error'], a: 0, t: 'logging', e: 'emergency (0) es el más grave.' },
    { l: '4-8', q: 'Which feature records detailed protocol operations in a file for troubleshooting?', o: ['traceoptions', 'archival', 'rescue', 'apply-groups'], a: 0, t: 'logging', e: 'traceoptions es el equivalente a debug en Junos.' },
    { l: '4-9', q: 'Which pipe option shows the output of a command in JSON format?', o: ['| display json', '| display set', '| save json', '| except xml'], a: 0, t: 'apis', e: 'También existe | display xml.' }
  ]
};
