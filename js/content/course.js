/* Study route that follows the module order and durations of HPE's free JNCIA-Junos course.
   Labels are our own; `l` lists the app lessons that practise each module. */
window.STUDY = window.STUDY || {};
(function () {
  const m = (n, min, label, l, extra) => Object.assign({ n, min, label, l }, extra || {});
  STUDY.course = [
    m(1, 7, 'Introducción al curso', []),
    m(2, 48, 'Junos OS y su hardware', ['2-1']),
    m(3, 103, 'SSH y operational mode', ['3-1', '3-2', '3-3', '3-4'], { ex: ['modos', 'ayuda'] }),
    m(4, 32, 'Repaso de IPv6', ['1-6', '1-7'], { drill: 'ipv6' }),
    m(5, 49, 'Nombres de interfaces y unidades lógicas', ['4-1']),
    m(6, 78, 'Ver y filtrar el detalle de interfaces', ['4-2', '5-2'], { ex: ['pipes'] }),
    m(7, 120, 'Leer una configuración', ['3-5'], { ex: ['jerarquia'] }),
    m(8, 142, 'Configuración básica', ['3-6', '4-3'], { ex: ['cambio'] }),
    m(9, 102, 'Configuración para usuarios avanzados', ['3-7', '3-8'], { ex: ['confirmed', 'rollback', 'rescue'] }),
    m(10, 93, 'Routing tables, preference y longest match', ['6-1', '6-2', '1-8'], { drill: 'longest' }),
    m(11, 82, 'Rutas estáticas', ['6-3']),
    m(12, 34, 'Protocolos dinámicos: teoría', ['6-5']),
    m(13, 72, 'Configurar OSPF', ['6-5'], { note: 'La configuración de OSPF va más allá de los objetivos oficiales, que piden casos de uso.' }),
    m(14, 34, 'Switching: VLANs y tablas MAC', ['1-2'], { note: 'Las VLANs no aparecen en los objetivos oficiales.' }),
    m(15, 48, 'Switching: puertos trunk', ['1-2'], { note: 'Los puertos trunk no aparecen en los objetivos oficiales.' }),
    m(16, 58, 'Administración del equipo', ['4-4', '4-5']),
    m(17, 95, 'Preparar un equipo nuevo', ['4-3', '4-6']),
    m(18, 41, 'Control plane y data plane', ['2-2', '2-3']),
    m(19, 24, 'El software de Junos OS', ['2-1']),
    m(20, 121, 'Logging, troubleshooting y monitoreo', ['4-8', '5-1']),
    m(21, 121, 'Firewall filters: teoría', ['7-4']),
    m(22, 36, 'Firewall filters: práctica', ['7-4']),
    m(23, 105, 'Configuración a fondo', ['4-7', '4-8']),
    m(24, 124, 'Interfaces a fondo', ['4-2']),
    m(25, 14, 'APIs y automatización', [], { note: 'No está en los objetivos oficiales.' }),
    m(26, 20, 'Siguientes pasos', []),
    m(27, 50, 'Routing a fondo', ['6-3', '6-4']),
    m(28, 80, 'Firewall filters a fondo', ['7-4', '7-5']),
    m(29, 60, 'Monitoreo a fondo', ['5-1', '5-3']),
    m(30, 40, 'Administración a fondo', ['5-5', '5-6']),
    m(31, 70, 'Routing policy', ['7-1', '7-2', '7-3']),
    m(32, 45, 'Actualizar Junos OS', ['5-4']),
    m(33, 60, 'J-Web', ['3-9']),
    m(34, 40, 'Repaso: cables y Ethernet', ['1-2']),
    m(35, 30, 'Repaso: IPv4 y subnetting', ['1-1', '1-4', '1-5'], { drill: 'ipv4' }),
    m(36, 30, 'Repaso: switches, MAC y broadcast domains', ['1-2', '1-3']),
    m(37, 25, 'Repaso: TCP y UDP', ['1-9']),
    m(38, 80, 'Evaluación para el descuento (voucher)', [])
  ];
  /* Topics in the official objectives with no module of their own in the course index. */
  STUDY.courseExtra = { l: ['1-10'], label: 'CoS no tiene módulo propio en el índice del curso' };

  /* Split the modules after `done` into `weeks` consecutive groups of similar length. */
  STUDY.splitWeeks = function (done, weeks) {
    const left = STUDY.course.filter((x) => x.n > done);
    const total = left.reduce((s, x) => s + x.min, 0);
    const out = Array.from({ length: weeks }, () => []);
    let acc = 0;
    for (const x of left) {
      const i = Math.min(weeks - 1, Math.floor(((acc + x.min / 2) / total) * weeks));
      out[i].push(x);
      acc += x.min;
    }
    return out;
  };
})();
