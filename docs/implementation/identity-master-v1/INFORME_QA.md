# Identidad Digital2Real V1 y Favicon B — implementación y QA

**Estado posterior:** tras la primera publicación, el usuario rechazó la apariencia del favicon B y eligió el isotipo D2R del ZIP. Se integró como icono de pestaña y se versionaron los recursos de entrada para evitar caché obsoleta. Véase [el seguimiento](../identity-cache-followup/INFORME_QA.md). El QA de este documento corresponde al primer corte de publicación.

## Alcance y fuentes

Implementación local en `feat/identity-master-favicon-b`, basada en `origin/main` `1bc7822`. Fuente: ZIP maestro aportado por el usuario, SHA256 `3093cf1b890755cf09507d35a3d94f6e606392248637ca54cecf28657b27aba2`. Los archivos activos se tomaron de las referencias PNG fieles y de las salidas Favicon B aprobadas. No se modificaron el Engine, las Experiences, el Notebook, las rutas ni los iconos de navegación.

## Cambios

| Área | Archivos activos | Resultado |
| --- | --- | --- |
| Header | `Frontend/components/navbar.js`, `Frontend/styles/navbar.css`, `Frontend/styles/responsive.css`, `Frontend/assets/brand/d2r-logo-approved-dark.png`, `Frontend/assets/brand/d2r-isotipo-approved-dark.png` | Logo completo aprobado a más de 1080px; isotipo aprobado a 1080px o menos; misma posición de marca, botón y ruta. Foco de teclado visible. |
| Iconos de navegador | `Frontend/index.html`, `Frontend/assets/brand/favicon.svg`, `favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Favicon B con enlaces versionados `?v=d2r-2`; título `Digital2Real` conservado. Los PNG 192/512 están disponibles, pero el sitio no tiene manifest ni los referencia. |
| Fuente y archivo anterior | `assets/brand/identity-v1/`, `assets/brand/identity-previous/` | Referencias aprobadas y copias exactas de los iconos anteriores, sin referencias de runtime. |

El ICO del ZIP solo contenía un frame de 16px. El ICO activo se reconstruyó con los PNG 16, 32, 48 y 64 del mismo ZIP; sus cuatro frames son idénticos píxel a píxel a esas salidas aprobadas. Los SVG editables del paquete difieren de la referencia raster y no se usan como logo activo. El naranja del favicon aprobado es `#FF7900`, diferente del token existente `#b36002`; se preservó el arte aprobado sin recolorear la interfaz.

## Evidencias

| Anchura | Antes | Después |
| --- | --- | --- |
| 1440px | [Captura](screenshots/before/1440-home.png) | [Captura](screenshots/after/1440-home.png) |
| 768px | [Captura](screenshots/before/768-home.png) | [Captura](screenshots/after/768-home.png) |
| 390px | [Captura](screenshots/before/390-home.png) | [Captura](screenshots/after/390-home.png) |
| 320px | [Captura](screenshots/before/320-home.png) | [Captura](screenshots/after/320-home.png) |

La referencia de logo runtime coincide byte por byte con `marca/referencia-fiel-full-dark-transparente.png`; el isotipo, con `marca/referencia-fiel-isotipo-dark-transparente.png`. Ambos tienen margen alfa interno y no aparecen cortes en las capturas. No se usa la variante sobre fondo claro en la cabecera oscura.

## Resultado de QA

- [Validación de assets](assets-qa.json): ocho recursos activos idénticos a la fuente, SVG parseable sin enlaces externos, PNG válidos, ICO de cuatro tamaños exactos.
- [QA de Chromium](browser-results.json): 31/31 comprobaciones correctas, con 1440/768/390/320px, ausencia de desbordamiento y errores JS, tres rutas directas con recarga, selector ES/EN, nombres accesibles, título e iconos HTTP 200.
- Tests del componente de navegación: 4/4. Suite compartida: 639/639 después de generar los artefactos de Notebook y Experience Engine como en CI. Antes de esa generación, 12 pruebas del simulador fallaron por JSON generados ausentes (`ENOENT`); se resolvió ejecutando los dos empaquetadores de CI, sin cambio de código de simulador.
- Copia estática según el flujo Pages: logo e iconos presentes. Recarga de `#experience-lab` bajo `/Digital2Real/` correcta y cuatro iconos resueltos con HTTP 200.

**Límite de QA:** no había navegador Chromium con interfaz de pestañas disponible en este entorno. El intento con el proveedor interno `chrome://favicon2` devolvió el globo predeterminado del navegador sin capturar el favicon del sitio, así que no se presenta como evidencia visual de pestaña a 16/32px. Sí se validaron los píxeles de ambas salidas, el ICO, sus enlaces y las respuestas HTTP. La comprobación visual en una pestaña real queda pendiente y se declara como limitación del release.

Los dos HTML independientes de simuladores conservan su propio enlace de favicon con `?v=d2r-1`; su contenido no se alteró por el límite explícito del contrato sobre otras páginas. El archivo de icono al que apuntan contiene ya Favicon B, pero un navegador con caché previa podría conservar temporalmente el anterior en esas páginas.

El corte de QA inicial se realizó sin commit, push, merge ni deploy. La publicación posterior, autorizada por el usuario, se verifica en la PR y en GitHub Actions.
