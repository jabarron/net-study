/* Block 3: User Interfaces. Original text, checked against the sources linked in each lesson. */
window.STUDY = window.STUDY || {}; STUDY.content = STUDY.content || {};
STUDY.content[3] = {
  lessons: [
    {
      id: '3-1', title: 'Acceso y modos de la CLI', refs: ['beginner', 'getstarted', 'cliguide'],
      html: `
<p>La <b>CLI</b> es la interfaz principal. El prompt te dice dónde estás:</p>
<table><thead><tr><th>Modo</th><th>Prompt</th><th>Para qué</th></tr></thead><tbody>
<tr><td><b>Shell</b> (Unix)</td><td><code>root@router%</code></td><td>Depuración avanzada. Es lo que aparece al entrar como <code>root</code> por consola.</td></tr>
<tr><td><b>Operational mode</b></td><td><code>user@router&gt;</code></td><td>Ver y diagnosticar: <code>show</code>, <code>monitor</code>, <code>ping</code>, <code>request</code>.</td></tr>
<tr><td><b>Configuration mode</b></td><td><code>user@router#</code></td><td>Cambiar la configuración. Arriba del prompt aparece el nivel, por ejemplo <code>[edit]</code>.</td></tr>
</tbody></table>
<h3>Cómo moverte entre modos</h3>
<ul>
<li>Shell → operational: <code>cli</code></li>
<li>Operational → shell: <code>start shell</code></li>
<li>Operational → configuration: <code>configure</code> (también <code>edit</code>)</li>
<li>Configuration → operational: <code>exit</code> desde <code>[edit]</code>, o <code>exit configuration-mode</code> desde cualquier nivel</li>
</ul>`
    },
    {
      id: '3-2', title: 'Ayuda y autocompletado', refs: ['help', 'explore', 'cliguide'],
      html: `
<p>El signo <code>?</code> muestra los comandos u opciones disponibles en ese punto. <code>c?</code> lista lo que empieza con “c”.</p>
<table><thead><tr><th>Comando</th><th>Qué muestra</th></tr></thead><tbody>
<tr><td><code>help apropos <i>texto</i></code></td><td>Comandos o statements cuyo nombre o ayuda contienen el texto. Úsalo cuando no sabes cómo se llama.</td></tr>
<tr><td><code>help topic <i>palabra</i></code></td><td>Guía de uso de un tema (como el manual).</td></tr>
<tr><td><code>help reference <i>statement</i></code></td><td>Resumen de la sintaxis de un statement.</td></tr>
<tr><td><code>help syslog <i>TAG</i></code></td><td>Explica un mensaje del system log.</td></tr>
</tbody></table>
<h3>Autocompletado</h3>
<ul>
<li><b>Spacebar</b> completa comandos y palabras clave.</li>
<li><b>Tab</b> además completa nombres definidos por el usuario, como el nombre de una policy, y nombres de archivo.</li>
<li>Si lo escrito es ambiguo, la CLI muestra las posibilidades.</li>
<li><code>set cli complete-on-space off</code> deja el autocompletado solo en Tab.</li>
</ul>`
    },
    {
      id: '3-3', title: 'Atajos de teclado', refs: ['getstarted', 'explore'],
      html: `
<p>Son de estilo Emacs:</p>
<table><thead><tr><th>Atajo</th><th>Acción</th></tr></thead><tbody>
<tr><td><code>Ctrl+a</code> / <code>Ctrl+e</code></td><td>Ir al inicio / al final de la línea</td></tr>
<tr><td><code>Ctrl+b</code> / <code>Ctrl+f</code></td><td>Moverse un carácter atrás / adelante</td></tr>
<tr><td><code>Ctrl+p</code> / <code>Ctrl+n</code></td><td>Comando anterior / siguiente del historial</td></tr>
<tr><td><code>Ctrl+r</code></td><td>Buscar hacia atrás en el historial</td></tr>
<tr><td><code>Ctrl+k</code></td><td>Borrar del cursor al final</td></tr>
<tr><td><code>Ctrl+u</code> o <code>Ctrl+x</code></td><td>Borrar toda la línea</td></tr>
<tr><td><code>Ctrl+y</code></td><td>Pegar lo último borrado</td></tr>
</tbody></table>`
    },
    {
      id: '3-4', title: 'Filtrar la salida con pipe ( | )', refs: ['pipe', 'explore', 'cliguide'],
      html: `
<p>Después de un comando puedes poner <code>|</code> y un filtro. Puedes encadenar varios y se aplican en orden.</p>
<table><thead><tr><th>Filtro</th><th>Hace</th></tr></thead><tbody>
<tr><td><code>| match <i>regex</i></code></td><td>Solo las líneas que coinciden. Con <code>"a|b"</code> entre comillas coincide una u otra.</td></tr>
<tr><td><code>| except <i>regex</i></code></td><td>Oculta las líneas que coinciden.</td></tr>
<tr><td><code>| find <i>regex</i></code></td><td>Empieza a mostrar desde la primera coincidencia.</td></tr>
<tr><td><code>| last <i>n</i></code></td><td>Las últimas n líneas.</td></tr>
<tr><td><code>| count</code></td><td>Cuenta las líneas.</td></tr>
<tr><td><code>| no-more</code></td><td>Sin paginación.</td></tr>
<tr><td><code>| save <i>archivo</i></code></td><td>Guarda la salida en un archivo.</td></tr>
<tr><td><code>| display set</code></td><td>Muestra la configuración como comandos <code>set</code>.</td></tr>
<tr><td><code>| compare</code></td><td>Diferencias de la configuración (<code>+</code> agregado, <code>-</code> quitado).</td></tr>
</tbody></table>
<div class="tip"><b>No confundir:</b> <code>match</code> se queda con lo que coincide; <code>except</code> lo quita; <code>find</code> muestra <i>a partir de</i> ahí.</div>`
    },
    {
      id: '3-5', title: 'Jerarquía de configuración y navegación', refs: ['configmode', 'explore'],
      html: `
<p>La configuración es un árbol: <code>system</code>, <code>interfaces</code>, <code>protocols</code>, <code>routing-options</code>, etc.</p>
<table><thead><tr><th>Comando</th><th>Efecto</th></tr></thead><tbody>
<tr><td><code>edit <i>ruta</i></code></td><td>Entra a ese nivel. El banner cambia, por ejemplo <code>[edit interfaces ge-0/0/0]</code>.</td></tr>
<tr><td><code>up</code> / <code>up 2</code></td><td>Sube uno o varios niveles.</td></tr>
<tr><td><code>top</code></td><td>Regresa a <code>[edit]</code>.</td></tr>
<tr><td><code>exit</code></td><td>Regresa al nivel anterior; desde <code>[edit]</code> sale de configuration mode.</td></tr>
<tr><td><code>set</code> / <code>delete</code></td><td>Crea o borra statements <b>sin</b> cambiar de nivel.</td></tr>
<tr><td><code>show</code></td><td>Muestra la configuración candidata desde el nivel actual.</td></tr>
<tr><td><code>run <i>comando</i></code></td><td>Ejecuta un comando de operational mode sin salir, por ejemplo <code>run show interfaces terse</code>.</td></tr>
</tbody></table>
<p><code>top</code> y <code>up</code> se pueden anteponer a otro comando: <code>top show system</code>.</p>`
    },
    {
      id: '3-6', title: 'Candidate, active y commit', refs: ['commit', 'configmode', 'explore', 'modifycfg'],
      html: `
<p>Al configurar editas la <b>candidate configuration</b>, una copia de trabajo. El equipo sigue funcionando con la <b>active configuration</b> hasta que haces <code>commit</code>.</p>
<p>Al hacer commit, Junos revisa la configuración; si está bien, la activa, y la anterior queda guardada como <b>rollback 1</b>.</p>
<table><thead><tr><th>Variante</th><th>Qué hace</th></tr></thead><tbody>
<tr><td><code>commit check</code></td><td>Solo revisa, no activa.</td></tr>
<tr><td><code>commit confirmed [minutos]</code></td><td>Activa de forma temporal. Si no confirmas (<code>commit</code> o <code>commit check</code>) antes de que venza, hace rollback automático. Por defecto, <b>10 minutos</b>.</td></tr>
<tr><td><code>commit and-quit</code></td><td>Activa y sale de configuration mode.</td></tr>
<tr><td><code>commit comment "texto"</code></td><td>Deja una nota en el historial.</td></tr>
<tr><td><code>commit at "hh:mm"</code></td><td>Programa el commit.</td></tr>
<tr><td><code>commit synchronize</code></td><td>Copia y activa la configuración en el otro Routing Engine.</td></tr>
</tbody></table>
<h3>Más comandos para editar</h3>
<table><thead><tr><th>Comando</th><th>Para qué</th></tr></thead><tbody>
<tr><td><code>deactivate</code> / <code>activate</code></td><td>Dejar una sección en la configuración pero ignorada (<code>inactive:</code>), y volver a usarla</td></tr>
<tr><td><code>rename</code></td><td><code>rename interfaces ge-0/0/1 unit 0 family inet address 192.0.2.1/24 to address 192.0.2.2/24</code></td></tr>
<tr><td><code>copy</code></td><td>Duplicar una sección, por ejemplo una interfaz</td></tr>
<tr><td><code>insert</code></td><td>Mover un elemento donde el orden importa (terms de políticas y filtros)</td></tr>
<tr><td><code>replace pattern X with Y</code></td><td>Sustituir texto en toda la configuración</td></tr>
<tr><td><code>annotate</code></td><td>Agregar un comentario a un statement</td></tr>
<tr><td><code>save archivo</code></td><td>Guardar la candidate (desde el nivel donde estés) en un archivo, para usar <code>load</code> después</td></tr>
</tbody></table>
<div class="tip"><b>Caso típico de examen:</b> vas a cambiar algo que podría dejarte sin acceso remoto → <code>commit confirmed</code>.</div>`
    },
    {
      id: '3-7', title: 'Compare, rollback, rescue y load', refs: ['rollback', 'rescue', 'load'],
      html: `
<h3>Comparar</h3>
<p><code>show | compare</code> muestra los cambios de la candidate contra la active. <code>show | compare rollback 2</code> compara contra una anterior.</p>
<h3>Rollback</h3>
<p>Se guardan las configuraciones numeradas <b>0 a 49</b>: la 0 es la activa (la más reciente) y la 49 la más vieja.</p>
<ul>
<li><code>rollback</code> o <code>rollback 0</code>: descarta tus cambios sin commit.</li>
<li><code>rollback <i>n</i></code>: carga esa versión en la candidate. <b>Falta hacer commit</b> para que se active.</li>
</ul>
<h3>Rescue configuration</h3>
<p>Una configuración que sabes que funciona.</p>
<ul>
<li>Guardar: <code>request system configuration rescue save</code> (operational mode).</li>
<li>Volver a ella: <code>rollback rescue</code> y después <code>commit</code> (configuration mode).</li>
<li>Borrar: <code>request system configuration rescue delete</code>.</li>
</ul>
<h3>Load (cargar desde archivo o terminal)</h3>
<table><thead><tr><th>Opción</th><th>Resultado</th></tr></thead><tbody>
<tr><td><code>load merge</code></td><td>Combina lo cargado con lo que ya hay.</td></tr>
<tr><td><code>load override</code></td><td>Reemplaza <b>toda</b> la configuración.</td></tr>
<tr><td><code>load replace</code></td><td>Reemplaza solo los statements marcados con la etiqueta <code>replace:</code>.</td></tr>
<tr><td><code>load update</code></td><td>Como override, pero solo marca como cambiado lo que de verdad cambió.</td></tr>
<tr><td><code>load patch</code></td><td>Aplica solo las partes indicadas en un patch.</td></tr>
<tr><td><code>load set</code></td><td>Ejecuta líneas con comandos <code>set</code> (y <code>edit</code>, <code>exit</code>, <code>top</code>).</td></tr>
</tbody></table>
<p>Con <code>terminal</code> pegas el texto y terminas con <code>Ctrl+d</code>. Con <code>relative</code> (merge o replace) no necesitas la jerarquía completa.</p>`
    },
    {
      id: '3-8', title: 'configure, configure exclusive y configure private', refs: ['configure', 'commit'],
      html: `
<table><thead><tr><th>Modo</th><th>Cómo se comporta</th></tr></thead><tbody>
<tr><td><code>configure</code></td><td>Todos comparten la misma candidate. El commit de cualquiera activa los cambios de todos. Si sales sin commit, los cambios se quedan en la candidate.</td></tr>
<tr><td><code>configure exclusive</code></td><td>Bloquea la candidate: solo tú puedes hacer commit. Al salir, lo que no tenga commit se descarta.</td></tr>
<tr><td><code>configure private</code></td><td>Cada quien tiene su propia candidate y su commit activa solo sus cambios.</td></tr>
</tbody></table>
<p>En modo compartido pueden estar hasta 32 usuarios configurando a la vez.</p>`
    },
    {
      id: '3-9', title: 'J-Web (básico)', refs: ['jweb'],
      html: `
<p><b>J-Web</b> es la interfaz gráfica que se usa desde el navegador en equipos como switches EX y firewalls SRX. Sus áreas principales en EX:</p>
<table><thead><tr><th>Menú</th><th>Para qué</th></tr></thead><tbody>
<tr><td><b>Dashboard</b></td><td>Estado general al entrar.</td></tr>
<tr><td><b>Configure</b></td><td>Cambiar la configuración y ver su historial.</td></tr>
<tr><td><b>Monitor</b></td><td>Ver configuración, hardware, eventos y routing.</td></tr>
<tr><td><b>Maintain</b></td><td>Actualizar Junos, licencias, archivos, reiniciar.</td></tr>
<tr><td><b>Troubleshoot</b></td><td>Ping, traceroute, packet capture y una terminal CLI.</td></tr>
</tbody></table>
<p>También tiene un editor <b>Point &amp; Click CLI</b> para recorrer la jerarquía sin escribir comandos. Los menús cambian según el modelo y la versión.</p>
<p>Para usarlo hay que habilitar el servicio web en el equipo:</p>
<pre class="exhibit">set system services web-management https system-generated-certificate</pre>`
    }
  ],
  cards: [
    ['Prompt de operational mode', '>', 'modos'],
    ['Prompt de configuration mode', '#', 'modos'],
    ['Prompt de la shell', '%', 'modos'],
    ['De la shell a la CLI', 'cli', 'modos'],
    ['De operational mode a la shell', 'start shell', 'modos'],
    ['De operational a configuration mode', 'configure (o edit)', 'modos'],
    ['¿Qué hace ? en la CLI?', 'Muestra los comandos u opciones disponibles en ese punto.', 'ayuda'],
    ['No sabes el nombre de un comando. ¿Qué usas?', 'help apropos <texto>', 'ayuda'],
    ['Diferencia entre Tab y Spacebar', 'Ambos completan comandos; Tab además completa nombres definidos por el usuario y archivos.', 'ayuda'],
    ['Ctrl+a / Ctrl+e', 'Inicio / final de la línea.', 'teclado'],
    ['Ctrl+u', 'Borra toda la línea.', 'teclado'],
    ['Ctrl+r', 'Busca hacia atrás en el historial.', 'teclado'],
    ['| except', 'Oculta las líneas que coinciden.', 'pipe'],
    ['| find', 'Muestra desde la primera coincidencia.', 'pipe'],
    ['| display set', 'Configuración en formato de comandos set.', 'pipe'],
    ['Cómo ejecutar un comando show desde configuration mode', 'run show ...', 'navegacion'],
    ['¿Qué hace top?', 'Regresa al nivel [edit].', 'navegacion'],
    ['up 2', 'Sube dos niveles de la jerarquía.', 'navegacion'],
    ['Candidate configuration', 'Copia de trabajo que editas; no afecta al equipo hasta el commit.', 'commit'],
    ['Active configuration', 'La que está funcionando.', 'commit'],
    ['Tiempo por defecto de commit confirmed', '10 minutos.', 'commit'],
    ['commit check', 'Revisa la configuración sin activarla.', 'commit'],
    ['¿Qué rango tienen los rollback?', '0 a 49 (0 es la configuración activa).', 'rollback'],
    ['rollback 0', 'Descarta los cambios sin commit.', 'rollback'],
    ['Guardar la rescue configuration', 'request system configuration rescue save', 'rescue'],
    ['Volver a la rescue configuration', 'rollback rescue y luego commit.', 'rescue'],
    ['load override', 'Reemplaza toda la configuración.', 'load'],
    ['load merge', 'Combina lo cargado con la configuración existente.', 'load'],
    ['configure exclusive', 'Bloquea la candidate; al salir descarta lo que no tenga commit.', 'configure'],
    ['configure private', 'Candidate propia; el commit activa solo tus cambios.', 'configure'],
    ['J-Web', 'Interfaz web de administración de Junos.', 'jweb'],
    ['deactivate', 'La sección queda en la configuración pero el equipo la ignora.', 'commit']
  ],
  questions: [
    { l: '3-1', q: 'Which prompt indicates that you are in operational mode?', o: ['user@router>', 'user@router#', 'root@router%', '[edit]'], a: 0, t: 'modos', e: '> es operational, # es configuration, % es la shell.' },
    { l: '3-1', q: 'You log in as root on the console and see root@router%. What should you type to reach operational mode?', o: ['cli', 'configure', 'start shell', 'edit'], a: 0, t: 'modos', e: 'Desde la shell, cli abre operational mode.' },
    { l: '3-1', q: 'Which command moves you from operational mode to configuration mode?', o: ['configure', 'cli', 'start shell', 'request configuration'], a: 0, t: 'modos', e: 'configure (o edit) entra a configuration mode.' },
    { l: '3-2', q: 'Which command searches command names and help text for a string?', o: ['help apropos', 'help topic', 'help reference', 'show cli'], a: 0, t: 'ayuda', e: 'apropos busca por coincidencia de texto.' },
    { l: '3-2', q: 'Which key completes a user-defined name, such as a policy name?', o: ['Tab', 'Spacebar', 'Enter', 'Ctrl+d'], a: 0, t: 'ayuda', e: 'Spacebar completa comandos; Tab además nombres definidos por el usuario.' },
    { l: '3-3', q: 'Which keyboard sequence moves the cursor to the beginning of the command line?', o: ['Ctrl+a', 'Ctrl+e', 'Ctrl+b', 'Ctrl+u'], a: 0, t: 'teclado', e: 'Ctrl+a inicio, Ctrl+e final.' },
    { l: '3-3', q: 'Which keyboard sequence deletes the entire command line?', o: ['Ctrl+u', 'Ctrl+k', 'Ctrl+a', 'Ctrl+p'], a: 0, t: 'teclado', e: 'Ctrl+u (o Ctrl+x) borra toda la línea; Ctrl+k solo del cursor al final.' },
    { l: '3-4', q: 'You want to display only the lines of output that do NOT contain the string "down". Which filter do you use?', o: ['| except down', '| match down', '| find down', '| count down'], a: 0, t: 'pipe', e: 'except oculta lo que coincide.' },
    { l: '3-4', q: 'Which filter starts the output at the first line that matches an expression?', o: ['| find', '| match', '| last', '| hold'], a: 0, t: 'pipe', e: 'find muestra desde la primera coincidencia en adelante.' },
    { l: '3-4', q: 'Which command shows the configuration as a list of set commands?', o: ['show configuration | display set', 'show configuration | compare', 'show configuration | set', 'show | display commands'], a: 0, t: 'pipe', e: 'display set convierte la jerarquía en comandos set.' },
    { l: '3-5', q: 'You are at [edit interfaces ge-0/0/0 unit 0]. Which command returns you to [edit] in one step?', o: ['top', 'up', 'exit', 'rollback'], a: 0, t: 'navegacion', e: 'top va directo a [edit]; up sube un nivel.' },
    { l: '3-5', q: 'How do you run "show interfaces terse" while in configuration mode?', o: ['run show interfaces terse', 'do show interfaces terse', 'show run interfaces terse', 'exec show interfaces terse'], a: 0, t: 'navegacion', e: 'En Junos se usa run.' },
    { l: '3-6', q: 'You change the configuration but have not committed. What is the device running?', o: ['The active configuration', 'The candidate configuration', 'The rescue configuration', 'The factory default'], a: 0, t: 'commit', e: 'La candidate no tiene efecto hasta el commit.' },
    { l: '3-6', q: 'You will change a remote device and might lose access. Which command protects you?', o: ['commit confirmed', 'commit check', 'commit and-quit', 'commit synchronize'], a: 0, t: 'commit', e: 'Si no confirmas, vuelve sola a la configuración anterior.' },
    { l: '3-6', q: 'What is the default rollback timer of commit confirmed?', o: ['10 minutes', '5 minutes', '15 minutes', '60 minutes'], a: 0, t: 'commit', e: 'Por defecto son 10 minutos.' },
    { l: '3-6', q: 'Which command validates the candidate configuration without activating it?', o: ['commit check', 'commit confirmed', 'show | compare', 'commit at'], a: 0, t: 'commit', e: 'commit check solo revisa. Ojo: también sirve para confirmar un commit confirmed pendiente.' },
    { l: '3-7', q: 'What does rollback 0 do?', o: ['Discards uncommitted changes by reloading the active configuration', 'Loads the factory default configuration', 'Loads the oldest saved configuration', 'Loads the rescue configuration'], a: 0, t: 'rollback', e: 'rollback 0 copia la active sobre la candidate.' },
    { l: '3-7', q: 'You enter rollback 1. What must you do to activate that configuration?', o: ['Commit', 'Nothing, it is already active', 'Reboot the device', 'Run request system configuration rescue save'], a: 0, t: 'rollback', e: 'rollback solo carga en la candidate.' },
    { l: '3-7', q: 'Which command saves the current committed configuration as the rescue configuration?', o: ['request system configuration rescue save', 'rollback rescue', 'save rescue', 'commit rescue'], a: 0, t: 'rescue', e: 'Se guarda con request desde operational mode.' },
    { l: '3-7', q: 'How do you restore the rescue configuration and make it active?', o: ['rollback rescue, then commit', 'load rescue, then reboot', 'request system rescue', 'rollback 49'], a: 0, t: 'rescue', e: 'rollback rescue la carga; commit la activa.' },
    { l: '3-7', q: 'Which load option replaces the entire configuration with the loaded one?', o: ['load override', 'load merge', 'load replace', 'load set'], a: 0, t: 'load', e: 'override descarta todo y carga lo nuevo. replace solo cambia lo etiquetado con replace:.' },
    { l: '3-7', q: 'You paste lines that begin with "set" into the configuration. Which command reads them?', o: ['load set terminal', 'load merge terminal', 'load override terminal', 'load patch terminal'], a: 0, t: 'load', e: 'load set interpreta comandos; merge espera formato con llaves.' },
    { l: '3-8', q: 'Which mode locks the candidate configuration so that only you can commit?', o: ['configure exclusive', 'configure private', 'configure', 'configure batch'], a: 0, t: 'configure', e: 'exclusive bloquea la candidate.' },
    { l: '3-8', q: 'Which mode gives each user a separate candidate configuration?', o: ['configure private', 'configure exclusive', 'configure', 'edit exclusive'], a: 0, t: 'configure', e: 'private: cada quien confirma solo sus cambios.' },
    { l: '3-9', q: 'Which interface provides web-based management of a Junos device?', o: ['J-Web', 'The shell', 'NTP', 'SNMP'], a: 0, t: 'jweb', e: 'J-Web es la interfaz gráfica en el navegador.' },
    { l: '3-6', q: 'You want to keep an interface configuration but have Junos ignore it for now. Which command do you use?', o: ['deactivate', 'delete', 'disable-commit', 'annotate'], a: 0, t: 'commit', e: 'deactivate marca la sección como inactive; activate la recupera.' }
  ]
};
