/* Block 5: Operational Monitoring and Maintenance. Original text, checked against the sources linked in each lesson. */
window.STUDY = window.STUDY || {}; STUDY.content = STUDY.content || {};
Object.assign(STUDY.sources, {
  monif: { t: 'Monitor Interfaces and Switching Functions', u: 'https://www.juniper.net/documentation/us/en/software/junos/network-mgmt/topics/topic-map/monitoring-interfaces-and-switching-functions.html' },
  showif: { t: 'show interfaces (Gigabit Ethernet)', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/cli-reference/topics/ref/command/show-interfaces-gigabit-ethernet.html' },
  ping: { t: 'ping (command)', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/cli-reference/topics/ref/command/ping.html' },
  install: { t: 'Software Installation and Upgrade Guide (PDF)', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/junos-install-upgrade/junos-install-upgrade.pdf' },
  rootpw: { t: 'Recover a Root Password', u: 'https://www.juniper.net/documentation/us/en/software/junos/user-access/topics/topic-map/recovering-root-password.html' }
});
STUDY.content[5] = {
  lessons: [
    {
      id: '5-1', title: 'Comandos show y monitor', refs: ['monif', 'beginner'],
      html: `
<p><b>show</b> es una foto del momento. <b>monitor</b> se actualiza en vivo hasta que lo detienes.</p>
<table><thead><tr><th>Quiero saber…</th><th>Comando</th></tr></thead><tbody>
<tr><td>Versión de Junos y modelo</td><td><code>show version</code></td></tr>
<tr><td>Hora, arranque y último commit</td><td><code>show system uptime</code></td></tr>
<tr><td>Alarmas</td><td><code>show chassis alarms</code>, <code>show system alarms</code></td></tr>
<tr><td>Hardware y números de serie</td><td><code>show chassis hardware</code></td></tr>
<tr><td>CPU y memoria del RE</td><td><code>show chassis routing-engine</code></td></tr>
<tr><td>Temperatura y ventiladores</td><td><code>show chassis environment</code></td></tr>
<tr><td>Procesos</td><td><code>show system processes extensive</code></td></tr>
<tr><td>Espacio en disco</td><td><code>show system storage</code></td></tr>
<tr><td>Usuarios conectados</td><td><code>show system users</code></td></tr>
</tbody></table>
<h3>monitor</h3>
<table><tbody>
<tr><td><code>monitor interface ge-0/0/0</code></td><td>Contadores, errores y tasas de una interfaz, en vivo</td></tr>
<tr><td><code>monitor interface traffic</code></td><td>Todas las interfaces juntas</td></tr>
<tr><td><code>monitor start messages</code></td><td>Muestra en pantalla lo nuevo de un log. Se detiene con <code>monitor stop</code></td></tr>
<tr><td><code>monitor traffic interface ge-0/0/0</code></td><td>Captura paquetes, pero <b>solo los que llegan o salen del Routing Engine</b></td></tr>
</tbody></table>
<div class="tip"><b>Para el examen:</b> <code>monitor traffic</code> no ve el transit traffic, porque ese nunca sube al RE.</div>`
    },
    {
      id: '5-2', title: 'Estadísticas y errores de interfaz', refs: ['showif', 'monif'],
      html: `
<p>El mismo comando tiene cuatro niveles de detalle:</p>
<table><thead><tr><th>Nivel</th><th>Qué añade</th></tr></thead><tbody>
<tr><td><code>show interfaces terse</code></td><td>Estado y direcciones, una línea por interfaz</td></tr>
<tr><td><code>show interfaces brief</code></td><td>Resumen de la configuración física y lógica</td></tr>
<tr><td><code>show interfaces detail</code></td><td>MAC, último flap, estadísticas de tráfico, colas</td></tr>
<tr><td><code>show interfaces extensive</code></td><td>Lo anterior más <b>contadores de errores</b> de entrada y salida</td></tr>
</tbody></table>
<h3>Contadores que conviene reconocer</h3>
<table><tbody>
<tr><td><b>Framing errors / CRC</b></td><td>Tramas con la verificación (FCS) mala. Sospecha de cable o puerto.</td></tr>
<tr><td><b>Runts</b></td><td>Tramas demasiado cortas.</td></tr>
<tr><td><b>Drops</b></td><td>Descartes por colas llenas (congestión).</td></tr>
<tr><td><b>Policed discards</b></td><td>Tramas descartadas por no ser reconocidas, normalmente protocolos que Junos no maneja.</td></tr>
<tr><td><b>Carrier transitions</b></td><td>Veces que el enlace subió. Si crece rápido: cable o equipo remoto.</td></tr>
<tr><td><b>MTU errors</b></td><td>Paquetes más grandes que la MTU.</td></tr>
<tr><td><b>Collisions</b></td><td>En Gigabit (full-duplex) deben ser 0.</td></tr>
</tbody></table>
<p>Para medir desde cero: <code>clear interfaces statistics ge-0/0/0</code> y vuelve a mirar.</p>`
    },
    {
      id: '5-3', title: 'Herramientas de red: ping, traceroute, SSH y Telnet', refs: ['ping', 'beginner'],
      html: `
<h3>ping</h3>
<pre class="exhibit">ping 192.0.2.2 count 5
ping 192.0.2.2 rapid
ping 192.0.2.2 size 1472 do-not-fragment
ping 192.0.2.2 source 198.51.100.1
ping 192.0.2.2 routing-instance RED</pre>
<p>En Junos, sin <code>count</code> el ping <b>sigue hasta que presionas Ctrl+C</b>. Con <code>rapid</code> la salida se resume:</p>
<table><tbody>
<tr><td><code>!</code></td><td>Llegó respuesta</td></tr>
<tr><td><code>.</code></td><td>No llegó a tiempo</td></tr>
<tr><td><code>x</code></td><td>Respuesta con un código de error</td></tr>
</tbody></table>
<h3>traceroute</h3>
<p><code>traceroute 203.0.113.5</code> muestra cada salto. Envía paquetes con <b>TTL</b> 1, 2, 3…; cada router donde expira responde con un ICMP <i>time exceeded</i>.</p>
<h3>Acceso remoto</h3>
<pre class="exhibit">ssh ana@192.0.2.2
telnet 192.0.2.2</pre>
<p>SSH cifra la sesión; Telnet envía todo, incluida la contraseña, en texto plano. Para que <b>otros entren a tu equipo</b> hay que habilitar el servicio en <code>system services</code>.</p>`
    },
    {
      id: '5-4', title: 'Instalar y actualizar Junos OS', refs: ['install'],
      html: `
<h3>Cómo leer una versión</h3>
<p><code>21.2R1.10</code>: <b>21.2</b> versión principal (año y trimestre) · <b>R</b> tipo de release · <b>1</b> número de release · <b>10</b> build. Una <b>S</b> al final (por ejemplo <code>R3-S2</code>) indica service release.</p>
<h3>Antes de actualizar</h3>
<ul>
<li>Revisa versión y modelo: <code>show version</code>. El paquete debe ser el de tu plataforma.</li>
<li>Libera espacio: <code>request system storage cleanup</code>.</li>
<li>Respalda configuración y sistema: <code>request system snapshot</code>.</li>
<li>Copia el paquete a <code>/var/tmp/</code>.</li>
</ul>
<h3>Instalar</h3>
<pre class="exhibit">request system software add /var/tmp/junos-install-PLATAFORMA-VERSION.tgz validate
request system reboot</pre>
<p><code>validate</code> comprueba que la configuración actual sea compatible con el software nuevo; <code>no-validate</code> lo omite. La opción <code>reboot</code> reinicia al terminar. La versión nueva se usa <b>después de reiniciar</b>.</p>
<p><code>request system software rollback</code> vuelve a la versión anterior. No confundir con <code>rollback</code>, que es de la configuración.</p>`
    },
    {
      id: '5-5', title: 'Apagar y reiniciar correctamente', refs: ['install', 'beginner'],
      html: `
<p>Junos tiene un sistema de archivos: <b>cortar la energía sin avisar puede corromperlo</b>.</p>
<table><thead><tr><th>Comando</th><th>Efecto</th></tr></thead><tbody>
<tr><td><code>request system reboot</code></td><td>Reinicia</td></tr>
<tr><td><code>request system halt</code></td><td>Detiene el sistema; el equipo sigue con energía</td></tr>
<tr><td><code>request system power-off</code></td><td>Detiene el sistema y apaga</td></tr>
</tbody></table>
<pre class="exhibit">request system reboot in 10
request system reboot at 23:00
clear system reboot          (cancela lo programado)
request system power-off both-routing-engines</pre>`
    },
    {
      id: '5-6', title: 'Recuperar el password de root', refs: ['rootpw'],
      html: `
<p>Solo se puede con <b>acceso por consola</b> y reiniciando el equipo. La idea general:</p>
<ol>
<li>Conéctate a la consola (9600 8N1, sin control de flujo).</li>
<li>Reinicia e interrumpe el arranque.</li>
<li>Entra en modo de recuperación:
<ul><li>Método clásico: en el prompt del loader, <code>boot -s</code> (single-user) y luego <code>recovery</code>.</li>
<li>Equipos con FreeBSD actualizado: Ctrl+C, menú principal, <b>More options</b> y <b>Recovery mode - CLI</b>.</li></ul></li>
<li>En modo configuración: <code>set system root-authentication plain-text-password</code>.</li>
<li><code>commit</code>, sal y reinicia.</li>
</ol>
<p>La configuración <b>se conserva</b>: solo cambias la contraseña.</p>
<div class="tip"><b>Seguridad:</b> con <code>set system ports console insecure</code> no se permite esta recuperación sin conocer la contraseña, útil si alguien puede tener acceso físico.</div>`
    }
  ],
  cards: [
    ['show vs monitor', 'show: foto del momento. monitor: en vivo hasta detenerlo.', 'show'],
    ['Ver alarmas', 'show chassis alarms y show system alarms.', 'show'],
    ['monitor traffic interface', 'Captura solo tráfico hacia o desde el Routing Engine.', 'show'],
    ['Detener monitor start', 'monitor stop', 'show'],
    ['¿Qué nivel de show interfaces trae errores?', 'extensive', 'errores'],
    ['Carrier transitions creciendo', 'El enlace está subiendo y bajando: revisa cable o equipo remoto.', 'errores'],
    ['Poner contadores en cero', 'clear interfaces statistics <interfaz>', 'errores'],
    ['ping: ! . x', 'Respuesta, sin respuesta, respuesta con error.', 'herramientas'],
    ['¿Cómo funciona traceroute?', 'Con TTL creciente; cada salto responde ICMP time exceeded.', 'herramientas'],
    ['SSH vs Telnet', 'SSH cifra; Telnet va en texto plano.', 'herramientas'],
    ['Instalar software', 'request system software add <paquete> y reiniciar.', 'software'],
    ['Opción validate', 'Comprueba que la configuración sea compatible con el software nuevo.', 'software'],
    ['21.2R1.10', 'Versión 21.2, release R1, build 10.', 'software'],
    ['halt vs power-off', 'halt detiene el sistema; power-off además apaga.', 'apagado'],
    ['¿Qué se necesita para recuperar root?', 'Acceso por consola y reiniciar en modo de recuperación.', 'recuperacion']
  ],
  questions: [
    { l: '5-1', q: 'Which command captures packets sent to or from the Routing Engine on an interface?', o: ['monitor traffic interface ge-0/0/0', 'monitor interface ge-0/0/0', 'show interfaces ge-0/0/0 extensive', 'monitor start ge-0/0/0'], a: 0, t: 'show', e: 'monitor interface muestra contadores; monitor traffic captura paquetes del RE.' },
    { l: '5-1', q: 'Which command displays new entries of the messages log on your screen as they are written?', o: ['monitor start messages', 'show log messages', 'monitor traffic messages', 'show system messages'], a: 0, t: 'show', e: 'monitor start sigue el archivo en vivo; show log lo muestra una vez.' },
    { l: '5-1', q: 'Which command shows the hardware components and their serial numbers?', o: ['show chassis hardware', 'show version', 'show system storage', 'show chassis environment'], a: 0, t: 'show', e: 'environment muestra temperatura y ventiladores.' },
    { l: '5-2', q: 'Which command output includes input and output error counters?', o: ['show interfaces ge-0/0/0 extensive', 'show interfaces ge-0/0/0 terse', 'show interfaces descriptions', 'show configuration interfaces ge-0/0/0'], a: 0, t: 'errores', e: 'extensive es el nivel con contadores de errores.' },
    { l: '5-2', q: 'What is the most likely problem?', x: 'user@R1> show interfaces ge-0/0/0 extensive | match "carrier|Framing"\n  Errors: Drops: 0, Framing errors: 4821\n  Carrier transitions: 317', o: ['A faulty cable or remote port', 'A wrong IP address on the unit', 'A missing default route', 'A firewall filter discarding traffic'], a: 0, t: 'errores', e: 'Muchos errores de trama y el enlace cayendo apuntan a la capa física.' },
    { l: '5-2', q: 'Which command resets the interface counters so you can see whether errors are still increasing?', o: ['clear interfaces statistics', 'request system reboot', 'delete interfaces statistics', 'rollback 0'], a: 0, t: 'errores', e: 'clear pone a cero los contadores sin afectar el enlace.' },
    { l: '5-3', q: 'What does this result indicate?', x: 'user@R1> ping 192.0.2.9 rapid count 5\nPING 192.0.2.9 (192.0.2.9): 56 data bytes\n!!.!!', o: ['One of the five requests received no reply', 'All five requests received a reply', 'The destination is unreachable', 'Three replies arrived with errors'], a: 0, t: 'herramientas', e: 'Cada ! es una respuesta y cada . una que no llegó.' },
    { l: '5-3', q: 'You need to test whether 1500-byte IP packets can cross a path without fragmentation. Which option is required with the size option?', o: ['do-not-fragment', 'rapid', 'ttl', 'count'], a: 0, t: 'herramientas', e: 'do-not-fragment activa el bit DF.' },
    { l: '5-3', q: 'Which mechanism does traceroute use to discover each hop?', o: ['Increasing TTL values', 'ARP requests to every router', 'The routing table of the destination', 'SNMP queries to each hop'], a: 0, t: 'herramientas', e: 'Cada router donde el TTL llega a cero responde con ICMP.' },
    { l: '5-4', q: 'Which command installs a new Junos OS package?', o: ['request system software add', 'load override', 'set system software install', 'request system snapshot'], a: 0, t: 'software', e: 'snapshot es el respaldo; load carga configuración.' },
    { l: '5-4', q: 'What does the validate option do during a software installation?', o: ['Checks that the current configuration works with the new software', 'Verifies the license of the device', 'Creates a rescue configuration', 'Reboots the device automatically'], a: 0, t: 'software', e: 'Así evitas quedarte con una configuración incompatible tras reiniciar.' },
    { l: '5-4', q: 'In the Junos OS release 22.1R1.10, what is 22.1?', o: ['The major release', 'The build number', 'The hardware platform', 'The service release number'], a: 0, t: 'software', e: '22.1 es la versión principal; 10 es el build.' },
    { l: '5-5', q: 'Which command stops Junos OS and removes power from the device?', o: ['request system power-off', 'request system halt', 'request system reboot', 'request system zeroize'], a: 0, t: 'apagado', e: 'halt detiene el sistema pero no apaga.' },
    { l: '5-5', q: 'Why should you use a system command before removing power from a Junos device?', o: ['To avoid corrupting the file system', 'To keep the candidate configuration', 'To save the interface counters', 'To release the management address'], a: 0, t: 'apagado', e: 'El apagado ordenado cierra el sistema de archivos.' },
    { l: '5-6', q: 'Which access is required to recover a lost root password?', o: ['Console access', 'SSH access', 'J-Web access', 'SNMP read-write access'], a: 0, t: 'recuperacion', e: 'La recuperación se hace durante el arranque, por consola.' },
    { l: '5-6', q: 'After entering recovery mode and setting a new root password, what must you do?', o: ['Commit the configuration', 'Run request system zeroize', 'Load the factory default', 'Install the software again'], a: 0, t: 'recuperacion', e: 'Como cualquier cambio, se activa con commit.' }
  ]
};
