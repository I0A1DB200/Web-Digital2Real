# Corrección de caché visual y favicon — 2026-12-02

## Hallazgo

La captura del usuario muestra `#about`: el periódico del hero solo corresponde a `#engineering-notes`, por lo que su ausencia en esa ruta es esperada. La misma captura muestra el logo editorial antiguo en la cabecera y el favicon B nuevo en la pestaña. El `main` desplegado (`8cf03e6`) contiene el logo V1 nuevo y el WebP del periódico, y el estado de despliegue de GitHub Pages es `success`. Una pestaña abierta con módulos anteriores o recursos HTTP en caché puede conservar la cabecera antigua. No se pudo leer el sitio público directamente desde este entorno porque la salida hacia `github.io` devolvió HTTP 403 del proxy.

## Corrección

- Restaurar los siete iconos de navegador desde `assets/brand/identity-previous/` como copias exactas. El favicon B queda preservado en el historial Git y sus fuentes SVG permanecen en `assets/brand/identity-v1/`.
- Cambiar la versión de sus enlaces a `?v=d2r-3`.
- Versionar `app.js`, su import del módulo `navbar.js` y las importaciones CSS de `navbar.css`, `layout.css` y `responsive.css` con `d2r-identity-3`. Una recarga obtiene URL nuevas para los recursos que controlan logo y periódico.
- Mantener el logo V1 aprobado y el periódico en el hero del Notebook. No añadir el periódico a Acerca de D2R.

## QA

- Los siete iconos activos coinciden byte a byte con los archivos anteriores archivados. [Comparación visual 32 px ampliada](screenshots/favicon-comparison.png).
- Chromium local a 1900 y 390 px: logo correcto, iconos `d2r-3` HTTP 200, hero con WebP, sin errores JavaScript. [Cabecera en Acerca de](screenshots/about-header-1900.png).
- Copia estática bajo `/Digital2Real/`, ruta `#about` y recarga: logo aprobado, app y CSS versionados, navegación activa correcta.
- `node --check Frontend/app.js`, 8/8 tests focalizados, suite compartida 639/639 y `git diff --check`: PASS.

La recarga de una pestaña abierta es necesaria para sustituir el DOM y los módulos que ya estaban en memoria. La verificación directa por HTTP del sitio público y la captura de la pestaña real permanecen fuera del alcance de este entorno de red y navegador; el resultado de publicación se comprobará con GitHub Actions y el estado de Deployment.
