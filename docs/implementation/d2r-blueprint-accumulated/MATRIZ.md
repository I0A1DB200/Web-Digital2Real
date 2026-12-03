# Auditoría cruzada del Blueprint acumulado

Base comparada `c8f1120`, Workspace V1.0 integrado. Se contrastaron los
manifiestos, adaptadores y entradas de ambos simuladores con sus registros
HW-R01, SW-R01, ENG-R01/R02 y DIAG-R01, sus originales y los generadores
del Blueprint. Los conteos de grafo incluyen revisiones históricas y muestran
la cobertura estructural del validador.

| Elemento | Clasificación | Inspection antes → después | Cobot antes → después | Blueprint antes → después | Plantilla antes → después |
| --- | --- | --- | --- | --- | --- |
| Cinco espacios, cabecera, ES/EN, vista y Watch | COMMON | Shell común, conservado | Shell común, conservado | UI V1.0 → criterio heredado | Módulo de montaje → proyecto generado con lanzador |
| Simulación nominal y procedimiento | CONDITIONAL | Siete fases, piezas OK/NOK, AUTO y PIEZA, conservados | Reproducción congelada de 204 scans y 42 órdenes, conservada | Modelos diferenciados → exigir evidencia propia | Adaptador sintético → capacidad pendiente hasta aportar modelo |
| Visión, inspección y expulsión | MACHINE-SPECIFIC | Sensores, secuencia y procedimientos correspondientes | No pertenece a su proceso | Identificar tecnología → no exigir estos procedimientos a Cobot | Alcance de proceso pendiente |
| Robot, vacío, aceptación por ID y palé | MACHINE-SPECIFIC | No pertenece a su proceso | Procedimientos de agarre, transferencia y consumo, conservados | Identificar tecnología → no exigir estos procedimientos a Inspection | Alcance de proceso pendiente |
| Tiempo medido de OB1 en replay | NOT APPLICABLE | Modelo temporal didáctico, sin medición PLC | El índice de scan describe filas de la traza, no duración de OB1 | Procedencia del dato → conservar justificación explícita | Evidencia temporal pendiente según modelo |
| BOM, E/S, bornas y red propuesta | COMMON | 18 elementos y 14 canales/14 bornas | 13 elementos y 7 canales/7 bornas | Registro canónico → criterio heredado | Fixture HW → criterio pendiente explícito |
| Fuentes y procedencia PLC | CONDITIONAL | 13 fuentes SW-R01 y referencia histórica | 27 fuentes SW-R01, 24 históricas | Mantener separación de procedencias → criterio heredado | Fixture SW → criterio pendiente explícito |
| Estructura ENG-R02 | COMMON | Diez capítulos ES/EN, PDF y Markdown | Diez capítulos ES/EN, PDF y Markdown | Estructura y verificación → criterio heredado | Dossier sintético → control ENG-R02 desde M0 |
| Originales de HW-R01 en ZIP | GAP | Dos SVG en Hardware, ausentes del ZIP → incluidos byte a byte | Dos SVG en Hardware, ausentes del ZIP → incluidos byte a byte | Originales en general → inventario automático desde HW-R01 y ZIP bloqueado ante ausencia | Entrega genérica → incorporar criterio y procedimiento de verificación |
| Layout conceptual original de Cobot | GAP | Los tres planos históricos de Inspection ya estaban en ZIP | Layout accesible desde referencia, ausente de ZIP → incluido byte a byte | Originales en general → permitir declaración adicional con referencia canónica | Procedimiento para originales adicionales |
| Documentación histórica | CONDITIONAL | Ocho capítulos por idioma, tres SVG e índices ya archivados | Sin corpus Markdown histórico equivalente en el repositorio. Sus originales aplicables son las fuentes históricas y láminas registradas | Mantener originales → exigir los que existen y justificar alcance | Criterio de originales pendiente |
| Calidad, disponibilidad del Watch y trazabilidad | COMMON | Datos simulados, 187 nodos y 394 relaciones | Datos registrados, derivados o desconocidos, 186 nodos y 363 relaciones → 364 con la referencia documentada | Grafo tipado y Watch → criterios heredados | Fixture de grafo → criterios de observación y trazabilidad |
| Referencia de software sin cobertura de dossier | GAP | 14 nodos software, ninguno abierto | 28 nodos software, uno abierto → `UDT_RobotPriorityControl` referenciado en 06 como declaración histórica. Uso efectivo pendiente de evidencia | Cobertura registrada → capítulo con referencia declarativa, independiente de cualquier conexión de runtime | Criterio de trazabilidad pendiente |
| Procedimientos de puesta en marcha y aceptación física | GAP | Protocolos disponibles, validación TIA/FAT/SAT/Safety pendiente | Protocolos disponibles, validación TIA/FAT/SAT/Safety pendiente | Distinguir resultados web y físicos → criterio retenido con bloqueo de banco, instalación y evidencias | Fixture de protocolos → criterio industrial pendiente |
| Experiences | CONDITIONAL | Tres casos en revisión | Tres casos en revisión | Elegibilidad editorial y técnica → criterio heredado | Fixture de diagnóstico → casos y publicación pendientes |
| Lanzador y criterios heredados en proyectos nuevos | GAP | Referencia operativa para el shell | Referencia operativa para el shell | Tercer proyecto estructural → generar y verificar un M0 real de la plantilla | Carpetas y módulos → lanzador, ID propio e inventario heredado, excluido de Pages |

La auditoría compara entregables y capacidades. La revisión de profundidad de
cada capítulo ENG-R02 continúa en [#30](https://github.com/I0A1DB200/Web-Digital2Real/issues/30).
Las dos referencias mantienen M1. Los registros técnicos y las fuentes de
control siguen en sus revisiones de partida.

## Evidencia reproducible

- `node --test scripts/tests/d2r3d.test.mjs` prueba una generación M0, carga su
  adaptador y el módulo de montaje, valida los criterios heredados y verifica
  el rechazo de un destino bajo `Frontend`.
- `node scripts/validate-d2r-3d.mjs` comprueba archivos fuente de los originales,
  inventarios, revisiones y grafo.
- `python docs/implementation/d2r-workspace-ui-v1/context_qa.py <base> <evidencia>`
  compara los originales contra los bytes descargados del ZIP de cada máquina.

- Para repetir la comprobación M0, ejecutar `node scripts/init-d2r-3d.mjs <directorio-m0>`.
  Servir tanto el checkout como el proyecto desde una raíz HTTP común y ejecutar
  `python docs/implementation/d2r-blueprint-accumulated/m0_qa.py <url-m0> <url-checkout>`.
  Chromium verifica los cinco espacios, la ausencia de lecturas sintéticas y
  la exclusión del catálogo.

[Resultados de Chromium en ambos simuladores](chromium-context.json) ·
[Resultado del proyecto generado M0](chromium-m0.txt)

La suite completa pasó 640 pruebas y la suite de contratos 33. Se validaron
preview, publish y release-site. Chromium comparó los bytes de los SVG
originales y confirmó que el ZIP se bloquea ante una entrada obligatoria
ausente. El validador comprobó los 40 PDF y la referencia documental nueva de
Cobot. La prueba M0 usó un directorio generado fuera de `Frontend`.
