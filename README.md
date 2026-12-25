# Net Study JN0-106

Guía y herramienta de repaso **no oficial** para el examen JN0-106. En español, con términos y preguntas en inglés.

No está afiliada ni respaldada por HPE o Juniper Networks. Todo el contenido es propio; no incluye preguntas reales del examen.

## Qué trae
- Guía de los 7 bloques del examen (con IPv6) y lecciones extra del curso (VLANs, OSPF, APIs), con enlaces a las fuentes.
- Ejercicios generados de binario, subredes IPv4, IPv6 y longest match.
- Tarjetas de repaso, preguntas con explicación y simulacro con reloj.
- Plan de estudio de 2, 4 u 8 semanas que sigue el orden de módulos del curso gratuito de HPE, desde donde vayas.
- Preguntas al final de cada lección y seguimiento de temas débiles.
- Terminal CLI simulada con 10 ejercicios guiados.
- Prueba diagnóstica por bloques.
- Sin cuentas: el avance se guarda en el navegador. Funciona sin conexión después de la primera visita.

## Usarla
Es un sitio estático, sin compilación. Publícalo con GitHub Pages (Settings → Pages → Deploy from a branch → `main` / root) o abre `index.html` en un navegador.

## Desarrollo
```
node --test tests/*.test.js
```
El contenido está en `js/content/`. Al agregar un bloque nuevo, inclúyelo en `index.html`, `sw.js` y los tests.
