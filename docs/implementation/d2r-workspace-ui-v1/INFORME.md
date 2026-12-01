# D2R Engineering Workspace UI V1.0

## Candidata y baseline

Rama feat/d2r-engineering-workspace-ui-v1, PR #24 en borrador. Base y punto
de retorno 4e0b08085715717dbf5cea9baa02fef947f9c707, commit de main y del
último Pages verificado al empezar. Su árbol coincide con la candidata
de integración 344fb76. El PR #18 figura integrado, #20 y #22 siguen
abiertos en borrador y #23 figura integrado. Suite previa 640/640.
Este PR conserva el workflow de Pages sin cambios y ejecuta únicamente
construcción y validaciones en el contexto de PR.
[PR #24](https://github.com/I0A1DB200/Web-Digital2Real/pull/24) · [Pages de la baseline](https://github.com/I0A1DB200/Web-Digital2Real/actions/runs/46582630643)

## Antes y después

En la baseline, Inspection tenía HMI y navegación de Watch/documentos
flotantes y Cobot mostraba un árbol y Watch propios. Los dos añadían
el panel flotante Ingeniería y el iframe añadía su propia cabecera.
Las capturas de baseline reproducen el shell adicional sobre ambos
simuladores. [Antes y después](evidence/)

El shell común es dueño de cabecera, navegación, regiones, controles
agrupados, selección y composición responsive. Los adaptadores conservan
los comandos, señales y datos. Un único canvas WebGL por máquina se
traslada entre Simulation y Hardware. Al salir de Simulation se pausa
la marcha o la reproducción activa. La reanudación es explícita.
El shell conserva los espacios y la selección de instrumentos y fuentes.
El visor externo conserva validación same-origin y restaura foco al
catálogo. Se retiraron cabeceras internas duplicadas, la barra del visor
externo, panel flotante, pestañas Watch heredadas y lectores superpuestos.
El lector histórico de Inspection abre como documento contextual.

La identidad utiliza el logo editorial existente. Se escogieron 1000
y 720 CSS px para apoyar el reflujo de columnas y el selector compacto.
Las portadas proceden del catálogo. La lista Project usa Markdown,
SVG y CSV con tamaños calculados de los bytes servidos. El expediente
ZIP se construye con el generador canónico. Los planos conservan el
visor contextual en Hardware. Los comandos y eventos técnicos conservan
identificadores originales. El color de selección se complementa con
estado explícito y foco visible.

## Matriz de verificación

PASS indica evidencia en el alcance ensayado. La revisión visual del
propietario permanece pendiente. BLOCKED identifica la comprobación
que requiere un entorno externo.

| Puerta | Inspection | Cobot | Evidencia y límites |
|---|---|---|---|
| UI-01 Shell común | PASS | PASS | Un header, una navegación común, una escena; fixture M0. |
| UI-02 Cinco espacios | PASS | PASS | Capturas a 1440, 1024 y 390 CSS px. Los mandos varían por capacidad. |
| UI-03 Simulation | PASS | PASS | Estado, cámara, paso a paso/reproducción y mandos reales visibles. |
| UI-04 Hardware | PASS | PASS | Selección por categorías, contexto y visor de planos enlazado desde un caso de cada máquina. Contexto visual sólo donde existe geometría. |
| UI-05 Software | PASS | PASS | Fuentes canónicas de solo lectura y descargas existentes; compilación TIA sigue pendiente. |
| UI-06 Diagnostics | PASS | PASS | Watch por defecto, navegación por instrumentos, huecos y calidad preservados. |
| UI-07 Project | PASS | PASS | Diez capítulos, ZIP con siete planos por idioma, tamaños y formatos reales. |
| UI-08 Responsive | PASS | PASS | Chromium escritorio, tablet y móvil. Inspección adicional a 320, tablet vertical y paisaje. Safari iOS real BLOCKED. |
| UI-09 Estado y foco | PASS | PASS | Pausa al salir, reentrada sin recrear canvas, retorno del iframe, teclado y eventos WebGL sintéticos. Auditoría formal de lector de pantalla y recuperación de GPU física BLOCKED. |
| UI-10 Nominal | PASS | PASS | 7 fases y lote 4/3; replay 204 scans, 42 órdenes y seis cajas; la suite protege los registros históricos. |
| UI-11 Publicación | PASS | PASS | 40 entradas legadas y cero payloads DIAG en la proyección local. Diseño fuera de Frontend. Sin cambios de backend o configuración Pages. |
| UI-12 Norma y plantilla | PASS | PASS | Cinco documentos actualizados; seis referencias gobernadas; tercer proyecto M0 con los mismos imports. |

Ambas máquinas conservan M1 y HW-R01/SW-R01/ENG-R01/DIAG-R01. La
verificación web no acredita un PLC compilado, FAT/SAT, Safety o
comportamiento industrial. No se realizó una nueva prueba física.

## Prueba reproducible

Desde la raíz de la rama, con Node, Python, Chromium y Playwright.

~~~sh
node scripts/package-notebook.mjs
node scripts/package-experience-engine.mjs --mode=preview
node scripts/validate-d2r-3d.mjs
node --test
node scripts/package-experience-engine.mjs --mode=publish
node scripts/validate-d2r-3d.mjs --mode=publish
python -m http.server 8781 --bind 127.0.0.1
~~~

Con el servidor activo, abrir /Frontend/index.html#experience-lab desde
localhost:8781. La fixture está en /docs/templates/d2r-3d/workspace.html.

~~~sh
python docs/implementation/d2r-workspace-ui-v1/browser_qa.py http://127.0.0.1:8781 /tmp/d2r-ui
python docs/implementation/d2r-workspace-ui-v1/context_qa.py http://127.0.0.1:8781 /tmp/d2r-ui
~~~

La proyección local equivalente a Pages se genera con
`node scripts/package-experience-engine.mjs --mode=preview --release-site`
y se comprueba con `node scripts/validate-d2r-3d.mjs --mode=release-site`.
Regenerar preview para ejecutar los casos en revisión en un servidor
local autorizado. Cloud no tiene entrada de preview configurada para
esta sesión. [Comprobaciones del PR](https://github.com/I0A1DB200/Web-Digital2Real/pull/24/checks)

## Límites de la validación

El explorador PLC móvil alterna el árbol y la fuente en dos vistas
sucesivas. La matriz conserva las 30 capturas de los cinco espacios
y añade dos capturas del árbol móvil. Los datos de origen y los
identificadores industriales conservan su idioma y nomenclatura.

En las primeras pasadas, Chromium detectó referencias a nodos de HMI
retirados y dos destinos con el mismo identificador de plano. Se corrigió
el montaje y el plano queda en su visor contextual. Las pasadas de
aceptación verificaron los recorridos afectados. Quedan fuera del
alcance probado Safari iOS real, un lector de pantalla físico y las
pruebas prolongadas de memoria. El propietario conserva la aprobación
visual y de publicación. [Resultados](evidence/results.json) · [Contexto](evidence/context.json)
