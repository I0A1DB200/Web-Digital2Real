# D2R Industrial Editorial V1 — implementación y QA

**Fecha:** 2026-12-02

**Clasificación:** ARCHITECTURE, capa visual compartida.

**Rama:** `feat/industrial-editorial-v1`, creada desde `557e2f7` y validada de nuevo tras actualizarla sobre `6862010`.

**Estado al cierre del QA inicial:** implementación local terminada y validada antes del proceso de publicación.

## Estado inspeccionado

La navegación existente tenía tres destinos reales (`engineering-notes`, `experience-lab`, `about`), un menú móvil desplegable y el logotipo editorial a la derecha. El selector ES/EN y las rutas pertenecen al frontend. No existe ruta ni autenticación de Account. El token corporativo vigente es `--brand-primary: #b36002` en `Frontend/styles/brand.css`.

El ZIP recibido contenía cuatro SVG B3, `CODEX.md`, una preview HTML y la referencia PNG de Floating Navigation. La referencia PNG se utilizó solo para composición; no está en producción. La procedencia y los hashes de los SVG están en [assets.json](assets.json).

## Implementación

- Sustituí los tres iconos visibles por los SVG B3 aprobados. Su geometría es idéntica a la del paquete; solo cambié `#DD8A27` por `#b36002`. Los microdetalles naranjas permanecen visibles también fuera del estado activo.
- Integré una cápsula horizontal en el componente común del header, con fondo grafito, borde neutro, blur discreto y una cápsula interior que se desplaza en 230 ms. El estado activo conserva `aria-current="page"`; el foco de teclado tiene contorno visible. El estado hover y el activo son distintos.
- Conservé el header montado entre las tres vistas para que el indicador pueda animarse sin perder el selector de idioma. El logo sigue a la derecha y el selector ES/EN queda separado de la cápsula.
- En móvil coloqué la cápsula arriba, en una primera fila. El selector y el logo ocupan la segunda fila. La opción inferior interfería con los controles de Experience Lab y los simuladores. Se respeta `safe-area-inset-top`; las áreas táctiles de navegación y del selector ES/EN miden al menos 44 × 44 px.
- Al abrir una Experience desde su preview, el scroll conserva el contexto. Si el título queda detrás de la cabecera móvil, se corrige solo la distancia necesaria para mostrarlo bajo el header.
- Reservé el SVG Account en `assets/reserved/navigation/engineering-account.svg`; no hay control, ruta o autenticación ficticia. Conservé el SVG Notebook anterior como archivo histórico y mantuve los raster previos de Lab/About sin alterarlos.

**Archivos de producto modificados:** `Frontend/app.js`, `Frontend/components/navbar.js`, `Frontend/components/tests/navbar.test.js`, `Frontend/styles/brand.css`, `Frontend/styles/layout.css`, `Frontend/styles/navbar.css`, `Frontend/styles/responsive.css`, `Frontend/assets/navigation/README.md`, `Frontend/assets/navigation/engineering-notebook.svg`, `assets/reserved/navigation/README.md`.

**Archivos de producto creados:** `Frontend/assets/navigation/experience-lab.svg`, `Frontend/assets/navigation/about-d2r.svg`, `assets/reserved/navigation/engineering-account.svg`, `assets/reserved/navigation/engineering-notebook-previous.svg`. Se actualizó `docs/06_Changelog.md` y se añadieron los artefactos de QA de esta carpeta. No se modificaron el Experience Engine, el contenido Notebook, las Experiences, los simuladores ni el backend. No se modificaron binarios de producción; las capturas PNG de esta carpeta son solo evidencia de QA.

## Validación

| Comprobación | Resultado | Evidencia |
| --- | --- | --- |
| Empaquetado local Notebook | PASS | `node scripts/package-notebook.mjs` |
| Empaquetado local Experience Engine, modo preview | PASS; 46 Experiences y 4 Environments | `node scripts/package-experience-engine.mjs --mode=preview` |
| Suite completa existente tras actualizar la rama | 639 PASS, 0 FAIL | [node-tests.log](node-tests.log) |
| Pruebas focalizadas tras el ajuste de scroll | 49 PASS, 0 FAIL | [focused-tests.log](focused-tests.log) |
| SVG B3 | 4 XML válidos; geometría original conservada; sin recursos externos | [assets.json](assets.json) |
| Browser QA en Chromium local | 132 PASS, 0 FAIL; 320, 390, 768 y 1440 px; ES/EN | [browser-results.json](browser-results.json) |
| Validaciones de elegibilidad de release y contrato 3D | PASS en preview, publish y release-site | `node scripts/validate-d2r-3d.mjs` y modos correspondientes de `package-experience-engine.mjs` |
| Diff | `git diff --check` PASS | comprobación local |

El Browser QA comprobó carga de iconos, tamaños 24/28/32/40 px, ausencia de desbordamiento horizontal, dimensiones táctiles, nombres accesibles localizados, foco visible, hover, rutas activas, Back/Forward, inicio superior de Experience Lab, apertura y cierre de simulador 3D, entrada a Environment/preview/Experience, visibilidad del título bajo el header, apertura de un artículo Notebook, cambio de idioma sin remontar la cápsula y `prefers-reduced-motion`. El contraste calculado del trazo `#DEDEDE` sobre grafito `#0E1116` es 14,06:1; el naranja `#b36002` sobre ese grafito es 4,13:1.

Tras actualizar la rama sobre `6862010`, una comprobación focalizada confirmó que el footer nuevo permanece único, se oculta dentro de la Experience, reaparece en Acerca de y conserva su traducción ES.

El fallback sin `backdrop-filter` está implementado con `@supports not`, con fondo opaco de alto contraste. Chromium sí soporta blur; no se pudo ejecutar un navegador sin esa capacidad para verificar visualmente el fallback. Tampoco se ejecutó Safari iOS real ni una medición instrumentada de FPS. En Chromium, la inspección visual y funcional no mostró clipping ni interferencia con los controles.

## Capturas

| Vista | Antes | Después |
| --- | --- | --- |
| Escritorio, Notebook | [antes, 1440 px](screenshots/before-1440-notes.png) | [después, 1440 px](screenshots/after-1440-notes.png) |
| Móvil, Notebook | [antes, 390 px](screenshots/before-390-notes.png) | [después, 390 px](screenshots/after-390-notes.png) |

Evidencia adicional: [Experience Lab en escritorio](screenshots/after-1440-lab.png), [Experience Lab en móvil](screenshots/after-390-lab.png) e [iconos a 24/28/32/40 px](screenshots/icon-sizes-24-28-32-40.png). Las capturas «antes» se tomaron del estado base antes de editar; la animación de entrada del hero estaba todavía en curso, por lo que la comparación pertinente es la cabecera.

## Estado de entrega

Los archivos ajenos preexistentes sin seguimiento en `docs/implementation/EE-0031-assets-intake/` y `docs/standards/` se preservaron. No hubo fallos de la suite compartida ni deuda técnica nueva detectada en el alcance. Este informe registra la validación previa a la publicación; el estado final del release se confirma en el historial de Git y en GitHub Actions.
