# Contrato maestro · Simplificación del Workspace UI V1.0

## A. Resumen ejecutivo

Aplicación incremental del contrato maestro en el PR #25. La base
publicada del PR #24 es `6862010ee082028504ca0fcce23cdeaf6b95b54f`.
El inventario inicial de esta intervención se reprodujo además en
`ad2f91f`, la candidata anterior del PR #25. Se conservaron M1 y las
capacidades de ambas máquinas. El cambio organiza la divulgación de
información avanzada dentro de los espacios existentes.

## B. Auditoría F10

El inventario identifica competencia, frecuencia, dependencias, decisión,
comportamiento en móvil y evidencia. Se completó antes de tocar el código.
[F10 · Inventario y decisiones](F10.md)

## C. Hallazgos F01–F09

| ID | Cambio y reutilización | Verificación | Estado técnico |
|---|---|---|---|
| F01 | engineering.css conserva una base común y aplica overflow local al código, tablas y referencias. El layout de Watch reserva columna solo cuando hay inspector. | Un espacio visible y ancho de página acotado. | PASS |
| F02 | shell.js reutiliza la cabecera, los iconos y las pestañas. Estado, referencias y descargas usan disclosures nativos. | Capturas en dos máquinas y tres tamaños. | PASS |
| F03 | browser_qa.py comprueba estado inicial, apertura y cierre, selección y foco. measure.py registra densidad y superficie del instrumento. | Suite web y matriz visual reproducibles. | PASS en Chromium |
| F04 | software.js mantiene el árbol, código y barra de fuente. Mueve ZIP y detalles de bloque a sus controles contextuales. | Selección FB, pestañas, descarga SCL y ZIP de originales. | PASS |
| F05 | hardware.js mantiene función, fabricante, modelo y asignación PLC. shell.js separa propiedades, referencias y herramientas. | Ficha, apertura de E/S y destino profundo a plano. | PASS |
| F06 | La cámara mantiene el encuadre de geometría existente. shell.js mantiene una síntesis de estado y las ayudas bajo demanda. | Encuadre, cambio de espacio, mandos, pausa y ciclo nominal. | PASS |
| F07 | diagnostics.js abre el inspector tras seleccionar señal y restaura foco al cerrarlo. | Watch de ancho completo al entrar, señales desconocidas, navegación de instrumentos y referencias fuera de filas. | PASS |
| F08 | engineering-dossier.js conserva una biblioteca plana con tamaño y tipo reales. La identidad de la máquina permanece en la cabecera común. | Diez capítulos por máquina, descargas y ZIP íntegros. | PASS en formatos existentes |
| F09 | Se conserva un selector ES/EN y se localizan los nuevos controles y el tooltip de vista técnica. | Cambio de idioma y verificación de contexto de máquina. Nombres de tags y fuentes conservados. | PASS en recorrido probado |

Los antecedentes, causas originales y limitaciones de ingeniería permanecen
en el [informe de remediación F01–F09](INFORME.md).

## D. Simplificación y tareas representativas

Los recuentos se tomaron a 1440 × 900. Cuentan controles del espacio
actual en zonas desplegadas aunque requieran scroll. Los paneles son
regiones de contenido e inspectores y los rótulos repetidos son un
indicador de densidad. Las filas de descarga por documento quedan fuera
del indicador de rótulos repetidos porque corresponden a archivos
distintos. La profundidad cuenta el acceso principal y la presencia
de niveles de árbol. El área es la caja del instrumento, en CSS px.
[Mediciones](evidence-f10/)

Cada celda compara la candidata anterior del PR #25 con el resultado F10.
También se conserva la medición del PR #24 integrado.

| Máquina / espacio | Botones | Paneles | Tablas | Profundidad | Rótulos repetidos | Área útil px |
|---|---:|---:|---:|---:|---:|---:|
| Inspection / simulation | 15 → 12 | 1 → 1 | 0 → 0 | 2 → 1 | 0 → 0 | 1096×549 → 1142×549 |
| Inspection / hardware | 125 → 17 | 4 → 3 | 1 → 0 | 3 → 3 | 60 → 0 | 791×549 → 791×549 |
| Inspection / software | 23 → 10 | 4 → 4 | 0 → 0 | 3 → 3 | 1 → 0 | 764×224 → 764×224 |
| Inspection / diagnostics | 36 → 32 | 2 → 1 | 1 → 1 | 2 → 2 | 2 → 0 | 779×1285 → 1114×1285 |
| Inspection / project | 22 → 22 | 0 → 0 | 0 → 0 | 1 → 1 | 0 → 0 | 1120×1147 → 1120×1147 |
| Cobot / simulation | 10 → 7 | 2 → 1 | 0 → 0 | 2 → 1 | 0 → 0 | 1096×549 → 1142×549 |
| Cobot / hardware | 75 → 10 | 6 → 5 | 1 → 0 | 3 → 3 | 28 → 0 | 791×549 → 791×549 |
| Cobot / software | 28 → 14 | 4 → 4 | 0 → 0 | 3 → 3 | 1 → 0 | 764×540 → 764×540 |
| Cobot / diagnostics | 28 → 22 | 2 → 1 | 1 → 1 | 2 → 2 | 2 → 0 | 779×794 → 1114×794 |
| Cobot / project | 22 → 22 | 0 → 0 | 0 → 0 | 1 → 1 | 0 → 0 | 1120×1147 → 1120×1147 |

| Tarea | Ruta conservada o ajustada | Acciones desde Simulation |
|---|---|---:|
| Iniciar Inspection o reproducir Cobot | START o Play | 1 |
| Identificar un sensor | Hardware, categoría si está cerrada y nodo | 2–3 |
| Consultar ficha prioritaria | Hardware y selección de componente distinto al inicial | 1–3 |
| Localizar un FB | Software, grupo FB si está cerrado, bloque | 2–3 |
| Consultar una señal | Diagnostics y tag | 2 |
| Abrir traza | Diagnostics y Signal trace | 2 |
| Consultar una alarma | Diagnostics y Alarm manager | 2 |
| Descargar un documento | Project y Download | 2 |
| Abrir una Experience elegible en preview | Diagnostics, Experiences y caso | 3 |

Hardware añade un paso explícito para abrir herramientas que antes
aparecían al entrar. El acceso desde una referencia a un plano o canal
abre su herramienta directamente. La separación permite estudiar primero
el componente. Cobot conserva posiciones del robot y navegación por
scan. La biblioteca conserva el número de descargas por diseño.

## E. Comparativas visuales

Las seis comparativas muestran la maqueta aprobada, el PR #24 integrado
y la candidata. Cada una conserva datos y geometría reales de la
máquina. Los expedientes históricos están identificados en el paquete.
La matriz recoge los cinco espacios en 1440 × 900, 1024 × 768 y 390 × 844.
[Capturas y comparativas](evidence-f10/)

## F. Arquitectura compartida

El shell común controla composición, disclosures, referencias, idioma,
retorno y reflujo. Los adaptadores declaran estado y mandos disponibles.
Hardware consume HW-R01. El árbol y las fuentes proceden de SW-R01,
Watch utiliza Signal Registry y Project utiliza ENG-R01. Experience
Engine conserva progresión y evaluación. La fixture M0 consume el mismo
shell y permanece fuera del catálogo.

## G. Auditoría documental

Inspection conserva los originales 00–07 junto con el resumen
correspondiente. Los resúmenes canónicos de 08–09 y los diez de Cobot se
identifican como referencias. Los paquetes mantienen planos, CSV, fuentes
PLC y protocolos existentes. Los tamaños se calculan sobre bytes reales.
Se conservaron los formatos Markdown, SVG, CSV y SCL. No se generaron PDF
individuales. [Inventario documental anterior](evidence/dossier-inventory.txt)

## H. QA

~~~sh
node scripts/package-notebook.mjs
node scripts/package-experience-engine.mjs --mode=preview
node scripts/validate-d2r-3d.mjs
node --test
python -m http.server 8786 --bind 127.0.0.1
~~~

Con el servidor activo y Chromium y Playwright disponibles.

~~~sh
python docs/implementation/d2r-workspace-ui-v1/browser_qa.py http://127.0.0.1:8786 /tmp/d2r-ui
python docs/implementation/d2r-workspace-ui-v1/context_qa.py http://127.0.0.1:8786 /tmp/d2r-ui
python docs/implementation/d2r-workspace-visual-remediation/measure.py http://127.0.0.1:8786
~~~

La regresión nominal comprueba siete fases y 4 OK/3 NOK en Inspection
y la reproducción de 204 scans y seis cajas en Cobot. La suite conserva
la validación de 42 órdenes, el inventario de fuentes y la calidad de
señal. La prueba contextual verifica M0, retorno del iframe, planos,
integridad de ZIP, WebGL sintético, búsqueda, copia y descarga de código.

## I. Seguridad y publicación

Los workflows, la licencia del renderizador, el backend, los registros
canónicos y los casos permanecen iguales. La proyección publicada se
comprueba con el empaquetador y el validador. El filtro conserva 40
entradas y excluye las seis Experiences en revisión. Las capturas y el
informe están en documentación fuera de Frontend.

## J. Blueprint y plantilla

Se actualizaron el Blueprint 3D, arquitectura, UX Standard, Content
Contract, QA Checklist y la plantilla existente. Un nuevo control debe
justificar su objetivo, responsable, fuente, equivalente, decisión de
visibilidad y comportamiento en móvil. Las maquetas conservan su
autoridad visual dentro del criterio de simplificación.

## K. Git y rollback

Rama `fix/d2r-workspace-visual-acceptance`. Base y rollback
`6862010ee082028504ca0fcce23cdeaf6b95b54f`. La intervención amplía
el PR #25 con commits incrementales. Las comprobaciones de Pages en el
PR preparan y validan el artefacto. [PR](https://github.com/I0A1DB200/Web-Digital2Real/pull/25) · [CI](https://github.com/I0A1DB200/Web-Digital2Real/pull/25/checks)

## L. Riesgos y pendientes

Safari iOS real, lector de pantalla y pruebas físicas no se realizaron.
Las pruebas WebGL usan eventos sintéticos. Se debe revisar visualmente
el flujo completo con las maquetas y contrastar el contenido histórico
antes de una eventual promoción de madurez.

## M. Recomendación de aceptación

La candidata queda disponible para revisión humana. Se mantiene M1.
`main` y Pages permanecen en la baseline publicada.
