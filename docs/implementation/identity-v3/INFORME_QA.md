# D2R Identity V3 — implementación y QA

**Clasificación:** arquitectura de identidad visual. **Base:** `origin/main` `63c8f9e`. **Rama:** `feat/d2r-identity-v3`. **Fuente:** `D2R_Identity_V3.zip`, SHA-256 `391e113bd4d84a0cf2e711ee0b5afa84ddf075bea94c1a3abf25ce1f71ec86e5`. Contrato: `IMPLEMENTACION_CODEX.md` del ZIP.

## Implementación

- Se copiaron sin cambios de bytes los cuatro originales y el README de `assets/brand/identity-v3/`, además de los nueve archivos runtime suministrados en `Frontend/assets/brand/`. Los logos anteriores permanecen en el repositorio.
- La cabecera usa `d2r-v3-header.webp` en escritorio y `d2r-v3-mark.png` hasta 1080 px. El encabezado de los dos simuladores usa el mismo logo completo. Se conservan el botón, la ruta, las etiquetas accesibles, la posición y las dimensiones CSS.
- Los iconos ICO, PNG 16/32 y Apple Touch ahora enlazan con `?v=d2r-4`. Se retiró de las páginas activas el enlace al SVG anterior; el SVG histórico se conserva sin presentarlo como vector V3. Los simuladores apuntan al ICO V3. El sitio no declara un web app manifest, de modo que los PNG 192/512 quedan disponibles como recursos, sin introducir uno nuevo.
- Se incrementó la versión de carga del HTML principal, el módulo de navegación y los imports CSS relevantes. `--brand-primary: #b36002` permanece sin cambios. El arte V3 incluye su propio naranja y fondo blanco raster, tanto en el logo como en el favicon.
- Se actualizó el Brand Book, el Changelog y Project Status. No se modificaron el catálogo, Notebook, Experience Engine, contenidos ni rutas.

## Verificación

| Comprobación | Resultado |
|---|---|
| Integridad del ZIP | Los 13 archivos de origen copiados coinciden byte a byte; los formatos raster se abren y verifican con Pillow. ICO: 16, 32, 48 y 64 px. |
| Sintaxis e higiene | `node --check` en los tres JS modificados; `git diff --check`: correcto. |
| Build | Notebook y Experience Engine preview generados; publish y release-site empaquetados y validados. Paquete estático contiene HTML, catálogo, logo y favicon nuevos. |
| Suite | 648 pruebas correctas; 0 fallos, 0 omitidas. |
| Navegador | Chromium: ES y EN a 320, 390, 768 y 1440 px. Imagen cargada, sin desbordamiento horizontal ni errores JS. Navegación Notebook → Experience Lab → Acerca de → Notebook correcta en las ocho combinaciones. La cápsula móvil queda centrada a 320 y 390 px. |
| Simuladores | Cobot e Inspection Cell: logo V3 cargado y favicon ICO V3 servido con HTTP 200. |
| Contraste e iconos | Logo visible con preferencias de navegador clara y oscura. PNG 16/32 revisados sobre fondos claro y oscuro; ICO, PNG y Apple Touch responden HTTP 200. |
| Regresión de alcance | `git diff` no contiene cambios en `experience-engine/`, `content/experiences/` ni `Frontend/data/labs.js`. |

[Cabecera móvil](evidence/header-mobile.png) · [Cabecera escritorio](evidence/header-desktop.png) · [Favicon 16/32 sobre fondos claro y oscuro](evidence/favicon-light-dark.png) · [Resultados de navegador](evidence/browser-results.json)

**Límite visual:** la verificación de favicon cubre los archivos, enlaces, respuestas y sus píxeles ampliados; no captura el icono dentro de la pestaña del navegador. La imagen V3 conserva su fondo blanco aprobado y es raster; no existe un master vectorial verificado. El sitio no dispone de un tema claro de página: la comprobación clara/oscura se hizo con la preferencia del navegador y con fondos de contraste para el favicon.

## Entrega y reversión

La rama se entrega mediante PR para revisión. El contrato prohíbe merge y deploy antes de aprobación. Para revertir, revertir el commit de esta rama: las referencias anteriores y los archivos previos siguen en el historial y los assets originales del ZIP se conservan aparte.

Los archivos no rastreados preexistentes en `docs/implementation/EE-0031-assets-intake/` y `docs/standards/` se dejaron intactos y no forman parte de esta PR.
