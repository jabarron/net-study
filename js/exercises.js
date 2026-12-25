/* Guided exercises for the simulated CLI. Each step is checked after every command. */
window.STUDY = window.STUDY || {};
(function () {
  const is = (re) => (r) => !r.error && re.test(r.canonical);
  const inMode = (m) => (r, sim) => sim.mode === m;
  STUDY.exercises = [
    { id: 'modos', title: '1. Moverte entre modos', start: 'shell', intro: 'Acabas de entrar como root por consola y estás en la shell.', steps: [
      { text: 'Abre la CLI.', hint: 'cli', done: inMode('oper') },
      { text: 'Entra a configuration mode.', hint: 'configure', done: inMode('conf') },
      { text: 'Regresa a operational mode.', hint: 'exit', done: inMode('oper') },
      { text: 'Vuelve a la shell.', hint: 'start shell', done: inMode('shell') }
    ] },
    { id: 'ayuda', title: '2. Ayuda y autocompletado', intro: 'Usa la ayuda de la CLI en vez de memorizar.', steps: [
      { text: 'Mira los comandos disponibles.', hint: '?', done: (r) => r.kind === 'help' },
      { text: 'Busca todo lo relacionado con "rescue".', hint: 'help apropos rescue', done: is(/^help apropos/) },
      { text: 'Muestra la versión escribiendo lo menos posible.', hint: 'sh ver', done: is(/^show version$/) }
    ] },
    { id: 'cambio', title: '3. Tu primer cambio', intro: 'Cambia el nombre del equipo y observa la diferencia entre candidate y active.', steps: [
      { text: 'Entra a configuration mode.', hint: 'configure', done: inMode('conf') },
      { text: 'Cambia el host-name a Core1.', hint: 'set system host-name Core1', done: (r, s) => s.candidate.system && s.candidate.system['host-name'] === 'Core1' },
      { text: 'Revisa qué va a cambiar antes de activar.', hint: 'show | compare', done: is(/\| compare$/) },
      { text: 'Valida sin activar.', hint: 'commit check', done: is(/^commit check$/) },
      { text: 'Activa el cambio y observa el prompt.', hint: 'commit', done: (r, s) => s.active.system && s.active.system['host-name'] === 'Core1' }
    ] },
    { id: 'jerarquia', title: '4. Navegar la jerarquía', intro: 'Configura la interfaz ge-0/0/1.', steps: [
      { text: 'Entra a configuration mode.', hint: 'configure', done: inMode('conf') },
      { text: 'Ve al nivel de la interfaz ge-0/0/1.', hint: 'edit interfaces ge-0/0/1', done: (r, s) => s.path.join(' ') === 'interfaces ge-0/0/1' },
      { text: 'Ponle una descripción.', hint: 'set description "Uplink to ISP"', done: (r, s) => Boolean(((s.candidate.interfaces || {})['ge-0/0/1'] || {}).description) },
      { text: 'Asigna la dirección 203.0.113.1/30 en la unit 0.', hint: 'set unit 0 family inet address 203.0.113.1/30', done: (r, s) => Boolean(JSON.stringify((s.candidate.interfaces || {})['ge-0/0/1'] || {}).includes('203.0.113.1/30')) },
      { text: 'Regresa a [edit] en un solo paso.', hint: 'top', done: (r, s) => s.mode === 'conf' && s.path.length === 0 },
      { text: 'Sin salir, revisa las interfaces. ¿Aparece ya la dirección?', hint: 'run show interfaces terse', done: is(/^run show interfaces terse/) },
      { text: 'Todavía no, porque no está activa. Haz commit.', hint: 'commit', done: (r, s) => JSON.stringify(s.active).includes('203.0.113.1/30') },
      { text: 'Revisa las interfaces otra vez.', hint: 'run show interfaces terse', done: is(/^run show interfaces terse/) }
    ] },
    { id: 'pipes', title: '5. Filtrar la salida', intro: 'Encuentra justo lo que buscas.', steps: [
      { text: 'Muestra la configuración como comandos set.', hint: 'show configuration | display set', done: is(/^show configuration \| display set$/) },
      { text: 'De esa salida, deja solo las líneas de interfaces.', hint: 'show configuration | display set | match interfaces', done: is(/^show configuration.*\| display set \| match "?interfaces/) },
      { text: 'Muestra las interfaces ocultando las que dicen down.', hint: 'show interfaces terse | except down', done: is(/^show interfaces terse \| except down/) },
      { text: 'Cuenta cuántas líneas tiene la configuración en formato set.', hint: 'show configuration | display set | count', done: is(/^show configuration \| display set \| count/) }
    ] },
    { id: 'confirmed', title: '6. commit confirmed', intro: 'Vas a hacer un cambio de prueba en un equipo remoto.', steps: [
      { text: 'Entra a configuration mode.', hint: 'configure', done: inMode('conf') },
      { text: 'Habilita telnet.', hint: 'set system services telnet', done: (r, s) => Boolean(((s.candidate.system || {}).services || {}).telnet) },
      { text: 'Actívalo de forma temporal, por 5 minutos.', hint: 'commit confirmed 5', done: is(/^commit confirmed 5$/) },
      { text: 'No confirmes. Toca el botón "Adelantar 5 minutos".', hint: 'Usa el botón debajo de la terminal', done: (r) => r.kind === 'tick' && r.rolledBack },
      { text: 'Comprueba que telnet ya no está activo.', hint: 'run show configuration system services', done: is(/^run show configuration system services/) }
    ] },
    { id: 'rollback', title: '7. Rollback y compare', intro: 'Recupera una configuración anterior.', steps: [
      { text: 'Entra a configuration mode.', hint: 'configure', done: inMode('conf') },
      { text: 'Carga la configuración anterior.', hint: 'rollback 1', done: is(/^rollback 1$/) },
      { text: 'Revisa qué cambiaría.', hint: 'show | compare', done: is(/\| compare$/) },
      { text: 'Actívala.', hint: 'commit', done: is(/^commit( and-quit)?$/) }
    ] },
    { id: 'rescue', title: '8. Rescue configuration', intro: 'Guarda un punto seguro antes de arriesgarte.', steps: [
      { text: 'Guarda la rescue configuration.', hint: 'request system configuration rescue save', done: (r, s) => Boolean(s.rescue) },
      { text: 'Entra a configuration mode.', hint: 'configure', done: inMode('conf') },
      { text: 'Borra todas las interfaces y haz commit.', hint: 'delete interfaces  (y después)  commit', done: (r, s) => !s.active.interfaces },
      { text: 'Carga la rescue configuration.', hint: 'rollback rescue', done: is(/^rollback rescue$/) },
      { text: 'Actívala.', hint: 'commit', done: (r, s) => Boolean(s.active.interfaces) }
    ] },
    { id: 'ipv6', title: '9. Configurar IPv6', intro: 'Dale una dirección IPv6 a ge-0/0/1.', steps: [
      { text: 'Entra a configuration mode.', hint: 'configure', done: inMode('conf') },
      { text: 'Configura 2001:db8:1::1/64 en la unit 0.', hint: 'set interfaces ge-0/0/1 unit 0 family inet6 address 2001:db8:1::1/64', done: (r, s) => JSON.stringify((s.candidate.interfaces || {})['ge-0/0/1'] || {}).includes('2001:db8:1::1/64') },
      { text: 'Activa el cambio.', hint: 'commit', done: (r, s) => JSON.stringify(s.active).includes('2001:db8:1::1/64') },
      { text: 'Verifica la dirección en las interfaces.', hint: 'run show interfaces terse', done: is(/^run show interfaces terse/) }
    ] },
    { id: 'estaticas', title: '10. Ruta estática y show route', intro: 'R1 está en la red 192.0.2.0/24. Dale salida hacia la red 172.16.0.0/16 a través de 192.0.2.2.', steps: [
      { text: 'Mira la tabla de rutas actual.', hint: 'show route', done: is(/^show route$/) },
      { text: 'Entra a configuration mode.', hint: 'configure', done: inMode('conf') },
      { text: 'Crea la ruta estática.', hint: 'set routing-options static route 172.16.0.0/16 next-hop 192.0.2.2', done: (r, s) => JSON.stringify(s.candidate['routing-options'] || {}).includes('172.16.0.0/16') },
      { text: 'Actívala.', hint: 'commit', done: (r, s) => JSON.stringify(s.active['routing-options'] || {}).includes('172.16.0.0/16') },
      { text: 'Comprueba que aparece como [Static/5].', hint: 'run show route', done: is(/^run show route$/) },
      { text: 'Haz ping a un equipo de esa red.', hint: 'run ping 172.16.1.10', done: is(/^run ping 172\.16\./) }
    ] }
  ];
})();
