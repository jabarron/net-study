/* Exam JN0-106 blocks (objectives summarised in our own words) and shared sources. */
window.STUDY = window.STUDY || {};
STUDY.exam = { code: 'JN0-106', questions: 65, minutes: 90, language: 'English', version: 'Junos OS 21.2' };

STUDY.sources = {
  modifycfg: { t: 'Modify the Configuration of a Device', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/cli/topics/topic-map/modifying-configuration.html' },
  vlans: { t: 'Bridging and VLANs', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/multicast-l2/topics/topic-map/bridging-and-vlans.html' },
  exam: { t: 'Página oficial de la certificación (objetivos del examen)', u: 'https://networking-training.hpe.com/content/user_activity_info.aspx?id=14354&tab=jncis-enterprise' },
  overview: { t: 'Junos OS Overview (PDF)', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/junos-overview/junos-overview.pdf' },
  arch: { t: 'Junos OS Architecture Overview', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/junos-overview/topics/concept/junos-software-architecture.html' },
  procs: { t: 'Software infrastructure and processes (EX Series)', u: 'https://networkingdocs.hpe.com/documentation/en_US/release-independent/junos/topics/concept/ex-series-software-infrastructure.html' },
  evo: { t: 'Junos OS Evolved Overview (diferencia con Junos OS)', u: 'https://www.juniper.net/documentation/us/en/software/junos/overview-evo/topics/concept/evo-overview.html' },
  beginner: { t: 'Day One: Beginner’s Guide to Learning Junos (libro gratuito)', u: 'https://networkingdocs.hpe.com/documentation/en_US/day-one-books/junos-beginners-guide.pdf' },
  explore: { t: 'Day One: Exploring the Junos CLI (libro gratuito)', u: 'https://networkingdocs.hpe.com/documentation/en_US/day-one-books/ExploreJunosCLI_2ndEd.pdf' },
  cliguide: { t: 'CLI User Guide (PDF)', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/cli/cli.pdf' },
  getstarted: { t: 'CLI: getting started', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/cli/topics/topic-map/getting-started.html' },
  configmode: { t: 'CLI configuration mode overview', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/cli/topics/topic-map/cli-configuration.html' },
  help: { t: 'Getting online help from the CLI', u: 'https://networkingdocs.hpe.com/documentation/en_US/junos13.2/topics/concept/junos-cli-online-help-access-overview.html' },
  pipe: { t: 'Filtering operational command output', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/cli-evo/cli/topics/topic-map/filtering-operational-command.html' },
  commit: { t: 'Commit the configuration', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/cli/topics/topic-map/junos-configuration-commit.html' },
  configure: { t: 'The configure command (exclusive, private)', u: 'https://networkingdocs.hpe.com/documentation/us/en/software/junos/cli/topics/topic-map/configure-command.html' },
  rollback: { t: 'rollback (CLI reference)', u: 'https://www.juniper.net/documentation/us/en/software/junos/cli-reference/topics/ref/command/rollback.html' },
  rescue: { t: 'Rescue configuration', u: 'https://www.juniper.net/documentation/us/en/software/junos/cli/topics/topic-map/junos-rescue-configuration.html' },
  load: { t: 'load (CLI reference)', u: 'https://juniper.net/documentation/en_US/junos12.3/topics/reference/command-summary/load.html' },
  jweb: { t: 'J-Web overview (EX Series)', u: 'https://www.juniper.net/documentation/us/en/software/jweb-ex/jweb-ex-application-package/topics/concept/ex-series-j-web-interface-overview-app.html' }
};

STUDY.blocks = [
  { id: 1, name: 'Networking Fundamentals', es: 'Fundamentos de redes', topics: 'Dominios de colisión y broadcast, routers y switches, Ethernet, direcciones de capa 2 y 3, IPv4/IPv6, subnetting y supernetting, binario, longest match, CoS, protocolos orientados y no orientados a conexión.' },
  { id: 2, name: 'Junos OS Fundamentals', es: 'Fundamentos de Junos OS', topics: 'Arquitectura, control plane y forwarding plane, Routing Engine y Packet Forwarding Engine, transit traffic y exception traffic.' },
  { id: 3, name: 'User Interfaces', es: 'Interfaces de usuario (CLI y J-Web)', topics: 'Modos de la CLI, navegación, ayuda y filtros, configuración activa y candidata, commit, rollback, compare, load, rescue y J-Web básico.' },
  { id: 4, name: 'Configuration Basics', es: 'Configuración básica', topics: 'Factory default, configuración inicial, usuarios y login classes, autenticación, interfaces, configuration groups, NTP, SNMP, syslog, tracing y rescue.' },
  { id: 5, name: 'Operational Monitoring and Maintenance', es: 'Operación y mantenimiento', topics: 'Comandos show y monitor, errores de interfaz, ping, traceroute, SSH, instalación y actualización, apagado y recuperación de la contraseña root.' },
  { id: 6, name: 'Routing Fundamentals', es: 'Fundamentos de routing', topics: 'Forwarding, routing table y forwarding table, route preference, routing instances, rutas estáticas y protocolos dinámicos.' },
  { id: 7, name: 'Routing Policy and Firewall Filters', es: 'Routing policy y firewall filters', topics: 'Políticas por defecto, import y export, terms y actions, firewall filters y unicast RPF.' }
];
STUDY.content = STUDY.content || {};
