# Consolidación documental y extracción del Blueprint

La consolidación parte de `8a6ca05` del PR #31, sobre el Workspace aprobado
`c8f1120`. La revisión bibliográfica y de formatos se aplica a ambas máquinas
M1. El alcance verificado es el expediente didáctico y su entrega web. La
aceptación editorial y la revisión de suficiencia técnica permanecen abiertas
en [Issue #30](https://github.com/I0A1DB200/Web-Digital2Real/issues/30).

## Inventario y procedencia

Se inspeccionaron los historiales de ambas rutas de simulación y los cambios
`89c9482`, `ca73c58`, `1afdab3`, `f806155`, `bfa3094`, `ebbc321`,
`70cf5d7` y `8a6ca05`. Se cotejaron los capítulos históricos con HW-R01,
SW-R01, ENG-R01/R02, DIAG-R01, enlaces de Notebook, usos de Watch, procedimientos,
formatos y alcance de validación. Los inventarios por archivo en el árbol se
reproducen con `git ls-tree -r --name-only 8a6ca05 Frontend/simulators`.
ENG-R01 y los archivos originales conservan sus propios ámbitos y revisiones.
Los extractos actuales se regeneran desde esos registros y las aplicaciones
técnicas bilingües de `documentation.js`.

| Familia | Inspection Cell inicial | Cobot Palletizing inicial | Clasificación y resolución |
| --- | --- | --- | --- |
| Históricos 00–07, Markdown ES/EN | 16 capítulos extensos, tres planos y sus índices | No se identificó un conjunto de capítulos históricos equivalente. La traza y las 24 fuentes PLC son su legado técnico | ARCHIVE y RECOVER. Se preservan capítulos completos y se recupera el índice general en el ZIP de Inspection. Las fuentes y planos existentes de Cobot se conservan |
| Derivados ENG-R01 y ENG-R02 | Diez capítulos por idioma, y diez PDF por idioma en R02 | Mismo inventario, con capítulos históricos de origen más breves | CONSOLIDATE y COMPLETE. Se editaron estos mismos capítulos, con procedimientos y criterios aplicables a cada máquina |
| Mecánica, electricidad, neumática, layout y recursos visuales | Tres SVG históricos, dos originales HW-R01, siete láminas derivadas por idioma | Layout conceptual, dos originales HW-R01 y siete láminas derivadas por idioma | KEEP y ADAPT. Los SVG quedan íntegros y cada 02 figura con un layout original, leyenda y ruta resuelta en el ZIP |
| BOM, canales, bornas, configuración y referencias oficiales | 18 elementos y 14 canales/14 bornas | 13 elementos y 7 canales/7 bornas | CONSOLIDATE. Capítulo 03 consume tablas canónicas. Conservación de fuentes de fabricante y límites HW-R01 |
| Fuentes PLC, programación, HMI y comunicaciones | 13 fuentes SW-R01 y un artefacto de referencia, visión y HMI | 27 fuentes SW-R01, 24 históricas, intercambio con robot y UDT histórico | KEEP y COMPLETE. Se mantiene la procedencia. Capítulos 05–06 añaden recorridos de revisión y comprobaciones pendientes |
| Operación, secuencia y señales | Diagrama y fases del modelo nominal, auto/pieza y contadores | V1.9, reproducción y pasos; señales de mando ausentes | COMPLETE y NOT APPLICABLE para operaciones propias de la otra máquina. Los resultados web conservan su modelo de evidencia |
| Seguridad, comisionado y protocolos | Plan histórico y registros conceptuales ENG-R01 | Registros y protocolos ENG-R01 con aceptación de replay | CONSOLIDATE y BLOCKED para validación industrial. Se incorporan métodos de registro y criterios sin completar resultados no observados |
| Mantenimiento, diagnóstico y Notebook | Watch, referencias a arquitectura y tres casos técnicos en revisión | Watch, nota PLC referenciada y tres casos técnicos en revisión | COMPLETE. Procedimientos de diagnóstico nominal específicos y conservación de enlaces. Los seis casos siguen sujetos a publicación editorial |
| ZIP de Project | PDF, fuentes, planos y corpus histórico con el índice principal fuera del archivo | PDF, fuentes, originales y derivados | RECOVER y KEEP. Índice principal dentro del ZIP, originales byte a byte y descarga bloqueada ante archivo ausente |

## Equivalencia por capítulo

| Capítulo | Inspection antes → consolidación | Cobot antes → consolidación | Cobertura y límite |
| --- | --- | --- | --- |
| 00 | Brief histórico → aceptación por pieza e inputs pendientes | Encargo de replay → unidad de aceptación e inputs de caja y palé | COMMON. No hay especificación industrial de cliente |
| 01 | Descripción nominal → secuencia de prueba con modos y reinicios | Descripción de traza → secuencia de prueba por fila e ID | CONDITIONAL según el modelo; comportamiento web verificable |
| 02 | Conceptos y planos → revisión de interfaces y figura original | Layout de paletizado → revisión de zonas y figura original | COMMON estructura, CONDITIONAL disciplina y diseño físico |
| 03 | Listas → tablas HW-R01 y método de cotejo en Watch | Listas → tablas HW-R01 y distinción entre salida y traza | COMMON. Direcciones propuestas, verificación física pendiente |
| 04 | Safety conceptual → peligros y evidencias exigibles | Riesgos del robot → accesos, caída y rearme | CONDITIONAL por riesgos y equipos. Validación Safety pendiente |
| 05 | Arquitectura conceptual → revisión de frontera de visión | Arquitectura de intercambio → revisión de solicitud, aceptación y consumo | CONDITIONAL. Banco de comunicaciones pendiente |
| 06 | Catálogo de bloques → recorrido de revisión OB1, HMI y visión | Catálogo y UDT histórico → recorrido OB1, robot, vacío y adaptador | COMMON método. TIA y PLCSIM pendientes |
| 07 | Plan histórico y protocolos → orden de comprobación y registro | Protocolos y replay → preparación diferenciada de banco e instalación | COMMON. FAT y SAT pendientes |
| 08 | Procedimiento general → diagnóstico de presencia, visión y expulsión | Procedimiento general → diagnóstico de ID, vacío y etapa | MACHINE-SPECIFIC en causas y procedimientos. Sin revelar casos editoriales |
| 09 | Inventario → entrega con originales, revisiones y puertas | Inventario → entrega con traza, fuentes y puertas | COMMON. Liberación industrial pendiente |

La estructura, disciplinas aplicables, métodos de revisión, trazabilidad,
paridad de formato y entrega son comparables. Los valores de puesta en marcha
real, designación final de equipos, parámetros medidos y validaciones quedan
bloqueados por ausencia de evidencia de instalación. Se mantiene pendiente la
aceptación final de suficiencia y no se cierra la Issue #30.

## Extracción del estándar y herencia

El Blueprint, contrato de contenido y lista de QA incorporan los requisitos
observados en ambos expedientes. La plantilla genera el plan y el módulo
documental, y el renderer común acepta un directorio con madurez M0.
El proyecto de prueba se generó fuera de `Frontend`, montó los cinco espacios
y exportó veinte PDF ES/EN con el mismo flujo. No se modificaron shell, estilos,
runtimes industriales ni fuentes PLC.

## Verificación y entrega

- `node --test` ejecuta la regresión del repositorio.
- `node scripts/validate-d2r-3d.mjs --export-eng-r02` y
  `python scripts/render-eng-r02.py` reproducen los PDF e índices.
- `python docs/implementation/d2r-documentation-consolidation/pdf_qa.py <dossier> <evidencias>`
  comprueba texto, límites, hash y produce un índice visual de todas las páginas.
- `python docs/implementation/d2r-workspace-ui-v1/context_qa.py <base> <evidencias>`
  prueba la descarga individual, ZIP, figuras, bytes originales y bloqueo por
  entrada ausente.

El rollback de esta candidata es `8a6ca05`; el commit publicado de Workspace
es `c8f1120`. La integración del PR #31 es una dependencia de aceptación.
El PR documental incluye un enlace a su diff aislado sobre ese commit.

La regresión completa pasó 640 pruebas. Los validadores preview, publish
y release-site pasaron. La evidencia de Chromium registra los dos expedientes
con archivos originales, descargas individuales y figuras resolubles. La
verificación PDF cubrió 40 documentos M1 y 20 sintéticos M0. Se inspeccionaron
los índices visuales y se ajustó la paginación para mantener encabezados y
figuras con el contenido que introducen.
[Resultados y páginas renderizadas](evidence/).
