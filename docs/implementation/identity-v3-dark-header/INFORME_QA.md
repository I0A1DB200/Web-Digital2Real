# D2R Identity V3 — variante para cabecera oscura

**Clasificación:** corrección visual de identidad. **Base:** `main` `1520ad1`. **Fuente:** los PNG V3 aprobados que ya están en `Frontend/assets/brand/`.

## Cambio

El usuario señaló que el fondo blanco del logo parecía un recuadro pegado a la cabecera negra. Se creó una variante transparente del logo completo y otra del isotipo móvil. La D, la R y el nombre Digital2Real usan marfil cálido `#E8DFCF`, inspirado en el periódico de portada. La forma y posición de todos los trazos siguen los originales; los píxeles centrales del 2 naranja se conservan exactamente. Las variantes se obtuvieron con `scripts/derive-d2r-v3-dark-logo.py`, que separa el fondo casi blanco y recolorea solo el gris del logo. Se descartó una primera prueba generativa por artefactos; **ninguna imagen generada por IA se integró**.

Los originales `d2r-v3-logo.png`, `d2r-v3-mark.png`, `d2r-v3-header.webp` y el favicon permanecen intactos. Se actualizaron solo las referencias del header principal y de los dos simuladores, más las versiones de caché del módulo principal y de los imports del simulador. No se cambiaron estilos de disposición, navegación, catálogo, Notebook, Experience Engine ni contenidos.

## QA

| Comprobación | Resultado |
|---|---|
| Integridad | PNG derivados con las mismas dimensiones que sus fuentes: 995×610 y 615×340; esquinas con alfa 0. Píxeles centrales naranja conservados sin cambios: 78 325 en logo completo y 38 236 en isotipo. |
| Sintaxis y diff | `node --check` de los tres módulos editados y `git diff --check`: correcto. |
| Test enfocado | `Frontend/components/tests/navbar.test.js`: 4/4. |
| Suite completa | 649/649 pruebas correctas, sin fallos ni omisiones. |
| Navegador | Chromium ES/EN a 320, 390, 768 y 1440 px: logo adecuado, sin errores JS ni desbordamiento; cápsula centrada en 320/390 px. Navegación Notebook → Experience Lab → Acerca de → Notebook correcta en las ocho combinaciones. |
| Simuladores | Cobot e Inspection Cell cargan la variante completa transparente. |
| Publicación | Build preview y proyección publish de Experience Engine, validadores 3D y ensamblado corporativo: correctos. Los PNG derivados aparecen byte a byte en `_site`. |
| Alcance | Ningún archivo de `experience-engine/`, `content/experiences/` ni `Frontend/data/labs.js` cambia. |

[Cabecera móvil](evidence/header-mobile.png) · [Cabecera escritorio](evidence/header-desktop.png) · [Resultados de navegador](evidence/browser-results.json)

## Reversión

Revertir el commit de esta variante devuelve al uso del logo V3 original con fondo blanco; los originales no se borraron ni se modificaron. El favicon V3 no forma parte de este cambio.

Los archivos no rastreados preexistentes en `docs/implementation/EE-0031-assets-intake/` y `docs/standards/` se dejaron intactos.
