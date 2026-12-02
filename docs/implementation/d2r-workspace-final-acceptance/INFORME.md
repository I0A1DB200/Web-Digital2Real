# Aceptación final del Workspace y expediente ENG-R02

La candidata aplica las correcciones de aceptación a Inspection Cell y Cobot Palletizing mediante el framework común. Ambas máquinas conservan M1. La base y el punto de rollback de main son `1bc7822e73dfb28d0f67ebbef2dc5ec1ba54005f`, posterior al PR #25 e incluye la navegación editorial posterior. La aceptación visual y técnica corresponde al propietario.

## Cambios de presentación

- **Simulation.** La barra ocupa la misma columna que el visor, con estado industrial en la columna lateral. Home y vista técnica reutilizan iconos, tamaños y etiquetas. Inspection conserva las vistas de sus estaciones y los controles industriales. Cobot conserva los controles de reproducción. Madurez y límites se consultan en catálogo y Project. Notebook se mantiene en Software y los casos elegibles en Experience Lab.
- **Cabecera.** Se usa el recurso corporativo vigente en la web principal, un selector común ES/EN y un retorno compacto. Chromium verificó la restauración del foco del catálogo al cerrar el iframe.
- **Hardware y Software.** Nombres y referencias visibles provienen de los registros canónicos. Los identificadores permanecen en el grafo y los enlaces. Los componentes con geometría pueden localizarse en 3D. Software mantiene sus fuentes y corrige el foco del buscador compartido.
- **Diagnostics.** Se retiró la navegación de instrumentos y la presentación de Trace, Sequence Monitor, Alarm Manager, Event Log, Device Diagnostics y Experiences. Watch muestra señales de los adaptadores, filtra por tipo, selecciona variables y ofrece detalle contextual. En móvil se ven variable y valor juntos antes de desplazar la tabla. El usuario puede reanudar explícitamente una ejecución en curso pausada al entrar y detenerla desde Watch. Los contratos internos de eventos, muestras, calidad y escenarios conservan sus consumidores. Experience Engine conserva la evaluación.
- **Project.** Una biblioteca muestra el tamaño real por archivo, permite descargar el PDF de cada idioma y ofrece un ZIP con Markdown, PDF, ENG-R01, planos y fuentes originales. Cada PDF se contrasta con su índice SHA-256. Si el navegador no puede recuperar o verificar un archivo obligatorio, avisa y cancela el ZIP. Se conserva ENG-R01 como revisión de entrada de los registros de ingeniería. ENG-R02 identifica la revisión documental derivada.

## Auditoría documental

Se cotejaron capítulos, requisitos, protocolos y dibujos con `eng-spec.js` y `dossier.js` de cada máquina. El BOM, los planos, las E/S, las bornas y la red propuesta proceden de `hardware-design.js`. Las fuentes por procedencia se documentan en `sw-project.js`, `sw-sources.js` y `sources.js` de Cobot. `diag-project.js` y Signal Registry delimitan la observación. El [informe Blueprint](../d2r-3d-v1/INFORME-FINAL.md) recoge la evidencia histórica. Las referencias de Notebook de arquitectura de Cobot se conservan en 05 y las de Inspection en 08. Los ocho pares históricos de Inspection se preservan en el ZIP junto con sus activos. Las 24 fuentes de Cobot siguen disponibles como conjunto original. Los resúmenes de ENG-R01 se retienen como registros de revisión, con los capítulos ENG-R02 como entrada principal de la biblioteca.

| Capítulo | Inspection Cell | Cobot Palletizing | Carencia registrada |
| --- | --- | --- | --- |
| 00 Encargo | Brief histórico y objetivo de inspección y clasificación | Encargo didáctico, UR10e de referencia y seis cajas | Aprobación de una instalación real no aplicable al encargo didáctico |
| 01 Especificación | Histórico 01, siete fases, AUTO/PIEZA, FIN DE PIEZA, requisitos | Solicitud, aceptación y consumo por ID, replay V1.9, 204 scans y 42 órdenes | Validación de aceptación industrial pendiente |
| 02 Diseño | Histórico 02, referencias mecánica, eléctrica, neumática y límites de planos | Layout, 3 × 2, vacío, planos y límites de carga y alcance | Dimensionado físico pendiente |
| 03 Hardware y E/S | Histórico 03 cotejado con HW-R01, BOM y canales propuestos | BOM, CPU 1515-2 PN, SM 521/522, 5 DI, 2 DQ y visibilidad del replay | Bornas lógicas y direcciones propuestas requieren comprobación |
| 04 Safety | Histórico 04, requisitos y verificación pendiente | Accesos, carga retenida, impacto, atrapamiento y rearme | Evaluación de riesgos y Safety pendientes |
| 05 Arquitectura PLC | Histórico 05 contrastado con SW-R01 y red de referencia | OB1, DB_CBCell, DB_CBProject, red de referencia y Notebook | Compilación TIA y verificación de comunicaciones pendientes |
| 06 Programación | Histórico 06, secuencia, HMI, visión y catálogo SW-R01 | Handshake, correlación, 24 fuentes históricas y 3 añadidas | Código de referencia sin compilación TIA comprobada |
| 07 Puesta en marcha | Histórico 07 y protocolos ENG-R01, separa observación web y ensayos físicos | Protocolos, correlación y pruebas de aceptación separadas de replay | FAT, SAT y puesta en marcha física pendientes |
| 08 Mantenimiento | Watch, referencias HW/SW, Notebook y verificaciones disponibles | Watch, vacío, FB_Gripper, FB_RobotControl y límites de la traza | DIAG-R01 bajo revisión editorial y técnica. Sin datos físicos nuevos |
| 09 Entrega | Inventario, evidencia registrada y pendientes de liberación | Inventario, procedencia de la traza y pendientes de integración | Aceptación humana pendiente. Cobot conserva una relación abierta de software |

Los originales describen revisiones didácticas anteriores. Las asignaciones actuales se leen desde HW-R01, el inventario de bloques desde SW-R01 y las evidencias desde ENG-R01. El replay de Cobot no mide la duración real de OB1 ni confirma señales no registradas. Ambos expedientes mantienen esos límites y separan la observación web de TIA, FAT, SAT y Safety.

## Evidencias y reproducción

- Suite de referencia y candidata mediante `node --test`. 639 pruebas aprobadas en cada pasada.
- [Capturas y resultados Chromium](evidence/) con WebGL mediante SwiftShader. Treinta capturas de los cinco espacios de ambas máquinas en 1440 × 900, 1024 × 768 y 390 × 844. Se verificaron alineación, cámara, nombres técnicos, Watch, filtros, escritorio y ancho móvil.
- `python -m http.server 8792` desde la raíz. Ejecutar `python docs/implementation/d2r-workspace-ui-v1/browser_qa.py http://127.0.0.1:8792 /tmp/d2r-browser`, `python docs/implementation/d2r-workspace-ui-v1/context_qa.py http://127.0.0.1:8792 /tmp/d2r-context` y `python docs/implementation/d2r-workspace-final-acceptance/watch_qa.py http://127.0.0.1:8792`. El escenario contextual requiere `node scripts/package-experience-engine.mjs --mode=preview` antes de abrir el navegador.
- En preview se comprobaron seis accesos elegibles desde Experience Lab y la apertura del primer caso. La vista pública conserva el catálogo sin esos accesos. Contexto comprobado en las dos máquinas, referencia a plano, navegación por teclado, eventos de pérdida y restauración simulados, copia y descarga de SCL, y ZIP. Se inyectó un HTTP 404 para un original de Inspection y el ZIP se canceló con el nombre del archivo. [Resultados de contexto](evidence/context.json).
- Regenerar fuentes con `node scripts/validate-d2r-3d.mjs --export-eng-r02`, los PDF con `python scripts/render-eng-r02.py` (ReportLab 4.4.9 y DejaVu Sans) y verificar con `node scripts/validate-d2r-3d.mjs`. Los 40 PDF se interpretaron con `pdfinfo` y `pdftotext`, y se cotejaron encabezado, título y legibilidad de caracteres con el Markdown de cada idioma. [Inventario verificado](evidence/pdfs.txt).
- La proyección Pages permite PDF únicamente en la ruta y los 40 nombres esperados. Se ejecutaron los modos publish y release-site con el validador. En release-site la comprobación excluye los seis casos y sus datos de diagnóstico. Se preservaron permisos, condiciones de publicación y controles de artefactos.

El Blueprint, arquitectura, estándar UX, contrato de contenido, lista QA, especificación de diseño y plantilla incorporan las decisiones de manera permanente. La evidencia de render se limita a Chromium con SwiftShader y tamaños emulados. La prueba web no acredita hardware real ni acceso físico. Main y la publicación quedan sujetos a aprobación posterior.
