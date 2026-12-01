# Informe consolidado · D2R 3D Blueprint V1.0

Fecha de ejecución: 30 de noviembre de 2026. Base verificada: `557e2f7`.
Repositorio: `I0A1DB200/Web-Digital2Real`.
Rama de implementación: `feat/d2r-3d-blueprint-v1`.

## A. Resumen ejecutivo

Las dos rutas 3D ejecutan una infraestructura compartida con cinco espacios,
tres niveles de aprendizaje, un contrato de adaptador y cámara, selección,
diagnóstico y navegación comunes. Inspection sigue calculando su secuencia
nominal. Cobot sigue leyendo una traza congelada. El alcance entregado queda
en M1 para ambas máquinas. El cierre íntegro del Blueprint queda pendiente.

## B. Auditoría del repositorio

La rama inicial `work` estaba limpia en `2c33b7c`. Se abrió una rama dedicada
y se adelantó a `557e2f7` mediante fast-forward después de comprobar que los
17 commits intermedios del remoto no cambiaban las dos rutas ni su workflow.
Se conservó una copia de referencia en otro worktree. Las referencias de
integración de los PR #18 y #20 contienen cambios concurrentes de seguridad
en estos HTML y en Pages. Sus diferencias se examinaron por Git, pues la
consulta GraphQL de `gh pr list` devolvió Forbidden.

| Inventario | Clasificación | Resolución |
| --- | --- | --- |
| Inspection, HTML monolítico, Three.js 0.164.1, geometría procedural, HMI y modelado nominal | ENGINE / CONTENT | Compartir infraestructura y conservar el productor de estados |
| Cobot V3.6, HTML monolítico, Three.js 0.149.0, geometría procedural, replay V1.9, Watch y 24 fuentes | ENGINE / CONTENT / TECHNICAL DEBT | Migrar renderer/cámara, conservar traza y extraer las fuentes |
| Lectores y planos didácticos de Inspection 00–07, controles de ambas máquinas y motores de contenido | INTENTIONAL REUSE | Consumir las interfaces existentes |
| Base64 del antiguo ZIP Cobot y controles de cámara duplicados | TECHNICAL DEBT / UNUSED tras migración | Retirar el duplicado tras cotejarlo con 24 fuentes y probar el ZIP |
| Capa evaluativa, assets de Experiences y módulos no relacionados | Fuera del alcance | Mantener la autoridad de sus productos existentes |

## C. Arquitectura

Los módulos nativos de `Frontend/simulators/framework/` separan shell,
selección, cámara, recurso WebGL, adaptador, registro de señales, enlaces,
fuentes y archivo ZIP. Los manifiestos identifican versión, modelo, idiomas,
madurez, capacidades y límites. La capa de referencias indexa aristas en
los dos sentidos y rechaza entidades duplicadas y relaciones rotas. El
programa de validación comprueba los manifiestos, referencias locales y
checksum de Three.js. Pages lo ejecuta antes de empaquetar.

Se eligió una migración incremental: mantener la geometría y el HMI
específicos y compartir la infraestructura transversal. La superficie común
usa traducciones ES/EN. El idioma del catálogo se propaga al iframe mediante
mensajes same-origin, sin navegación del iframe. Los eventos originales
pueden conservar texto ES, marcado como tal. La trazabilidad operativa
arranca en señales y objetos visuales y todavía requiere extender el grafo.

## D. Migración de cada simulador

- **Inspection Cell.** Mantiene los siete estados, el lote, inspección
  didáctica, mandos, paneles originales, sensores, cámara técnica y expediente.
  El adaptador consume tiempos del modelo y variables ya publicadas. El visor
  de software lee el fragmento SCL del documento 06. Se preservaron los
  planos conceptuales y la numeración. Los capítulos 08 y 09 señalan su estado.
- **Cobot.** Mantiene 204 scans, 42 órdenes, selección de destinos, seis
  cajas y mandos de replay. El adaptador expone índice de scan. Tres señales
  ausentes permanecen desconocidas y las coordenadas del visor son derivadas.
  Se agregó un índice de expediente ES/EN 00–09 y un ZIP que se construye con
  las 24 fuentes canónicas mostradas. Se corrigió la interpretación de color
  al migrar de r149 a r164.

## E. Matriz de cumplimiento

| Requisito | Antes | Resultado | Evidencia | Estado |
| --- | --- | --- | --- | --- |
| 4. Auditoría y baseline | Rutas separadas | Base Git y comparación de ambas máquinas | B, G, H | Implementado |
| 5. Gobernanza | Normas generales | Cinco documentos 3D | `docs/00-blueprint`, `01-architecture`, `02-standards` | Implementado |
| 6, 8. Tres niveles y cinco espacios | Navegación distinta | Orden y estados comunes sin desbloqueo | Shell y capturas | Implementado |
| 7, 9, 10. Framework, UX y adaptador | Código duplicado | Cámara/visor, contratos, selección y renderizador común | Módulos, contratos y pruebas | Parcial. Presets y superficies específicas aún difieren |
| 11–12. Hardware y software | Fichas en documentos y SCL embebido | Categorías, fuentes y referencias parciales | Documentos Inspection, fuentes Cobot | Parcial. Configuración, redes, bloques y datos de ingeniería incompletos |
| 13. Diagnóstico | Watch propios | Registro compartido, Watch, secuencia, evento y traza observada | Pruebas de señal y capturas | Parcial. Ciclo íntegro de alarmas y Device Diagnostics pendientes |
| 14. Expediente | Inspection 00–07, Cobot con resumen | Índice 00–09 en ambos y reutilización de lectores | Dossier y documentos canónicos | Parcial. Faltan expedientes completos, planos Cobot y verificación física |
| 15. Trazabilidad | Enlaces locales | Grafo bidireccional de señales/objetos | Tests de referencias | Parcial. Extender a requisitos, planos, PLC, pruebas y Experiences |
| 16. Productos | Entradas independientes | Enlaces Notebook y Experience Lab | `learning.js` | Parcial. Vinculación contextual de contenidos pendiente |
| 17–18. Regresión de modelos | Dos modelos funcionando | Equivalencia de lotes y replay | Evidencias antes/después | Validado en alcance observado |
| 19–20. Manifiestos y plantilla | Sin contrato común | Contrato automático y tercer adaptador fuera de publicación | Tests y script inicializador | Parcial. El tercero demuestra reutilización contractual |
| 21–23. QA y publicación | Workflow Pages | Comprobación impeditiva y revisión de exposición | Workflow, QA y sección I | Parcial. Integración y revisión de release pendientes |

## F. Contenido de ingeniería

El historial de aceptación de Inspection se referencia al commit
`689a1d0` de su repositorio de origen. Los documentos existentes de Inspection conservan las fuentes 00–07, el
mapa de E/S, arquitectura PLC, planos mecánico, eléctrico y neumático
conceptuales y protocolos de puesta en marcha. Cobot reutiliza sus fuentes
FB, FC y UDT, inventario de posiciones, Watch y traza original. Se compararon
las 24 entradas del ZIP anterior y del catálogo canónico con normalización
de fin de línea. El expediente Cobot describe observaciones del modelo y
declara los vacíos de configuración, planos, Safety y FAT/SAT.

## G. Regresión funcional

| Máquina | Referencia | Migración |
| --- | --- | --- |
| Inspection | Siete fases; lote 4 OK y 3 NOK; modo PIEZA 1 OK; RESET SIM a 0/7 | Mismas observaciones |
| Cobot | 204 scans, 42 órdenes y último scan con seis cajas; paso y retorno al inicio | Mismas observaciones, señal ausente mostrada como desconocida |
| Visual | Capturas de arranque de ambas rutas | Escenas y encuadres conservados en las capturas; las tres muestras de la plataforma de Cobot coinciden RGB tras corregir la migración |

## H. Evidencia de QA

Los comandos de reproducción, JSON y ocho capturas se guardan en
`evidence/`. La suite completa registró 612 de 612 pruebas superadas.
El validador y doce tests focalizados se volvieron a ejecutar tras las
correcciones de idioma. Chromium verificó mandos, lectura del expediente,
Watch, código y descarga ZIP, render móvil y recuperación de contexto
WebGL en ambos modelos. La prueba de catálogo verificó la apertura de
ambos iframes, idioma EN heredado y retorno de foco.
Para el lote largo, el script del navegador usa ticks de 40 ms de la
función de producción expuesta únicamente en memoria para el ensayo. Las
capturas se toman con las páginas normales y WebGL activo. Las pruebas
compartidas del repositorio cubren separadamente Notebook, artefactos de
Experience Engine y exposición de datos de publicación.

## I. Seguridad y publicación

Three.js 0.164.1 se sirve localmente desde los bytes que contiene el PR #18,
verificados contra la distribución npm/jsDelivr y su licencia MIT. SHA-256
`6c2bfdf07626404916f34aef8cf57992926d849526bc6eb4556da96a3ba4e78c`.
Los módulos públicos usan extensión `.js`, compatible con la lista de
extensiones del PR de hardening. El cambio de idioma acepta `postMessage`
solo del padre del mismo origen. El ZIP valida rutas antes de generar.
Las fuentes Cobot ya se distribuían y se mantienen como recurso didáctico
público. El framework no contiene lógica de evaluación. El workflow añade
validación y conserva los modos y reglas de empaquetado del baseline.
La conciliación con #18/#20 y la aceptación de seguridad siguen pendientes
de revisión en el momento de integrar.

## J. Plantilla

`node scripts/init-d2r-3d.mjs <directorio-nuevo>` genera el esqueleto y
el manifiesto de planificación, con áreas mecánica, eléctrica, neumática,
PLC, redes, documentación, commissioning y pruebas. El adaptador mínimo
de `docs/templates/d2r-3d/` usa el mismo contrato que ambas máquinas y el
test verifica que funciona sin tocar los módulos comunes. Queda fuera de
`Frontend` y carece de registro en catálogo.

## K. Riesgos y bloqueos

- Ruta a M2/M3: completar el grafo y el expediente con fuentes aprobadas,
  verificación de configuración y redes, datos oficiales de fabricante y
  revisión técnica. Para las herramientas pendientes, agregar
  evidencias antes de ampliar las capacidades declaradas.
- TIA Portal, proyectos TIA verificables, banco físico, FAT/SAT y validación
  Safety carecen de evidencia en este entorno. El código presentado tiene
  alcance didáctico y de referencia.
- El resultado del navegador con SwiftShader no establece rendimiento o
  consumo en hardware objetivo. Revisar perfiles GPU, interacción táctil
  avanzada, accesibilidad con asistencia técnica y recuperación sostenida.
- Conciliar los PR #18 y #20 antes de la integración. Este trabajo conserva
  cambios independientes de Backend y contenido.
- El entorno remoto no montó la carpeta de salidas del chat. El informe y
  las evidencias quedan versionados en esta carpeta del repositorio.

## L. Git y CI

Commits locales de infraestructura (`92928a2`), migración
(`7a09d4b`), reparación del expediente (`fa79724`, `ca73c58`),
sincronización de idioma (`fb8c882`) y evidencias en la rama dedicada. La validación CI se ejecutó localmente.
No se creó PR, se aplicó push, se integró en main ni se desplegó.

## M. Veredicto

| Máquina | Implementación | Validación | Integración | Despliegue | Madurez |
| --- | --- | --- | --- | --- | --- |
| Inspection Cell | Migrada al núcleo común, cumplimiento parcial | Regresión nominal y QA local de alcance documentado | Pendiente | Pendiente | M1 Prototipo |
| Cobot | Migrado al núcleo común, cumplimiento parcial | Regresión de traza y QA local de alcance documentado | Pendiente | Pendiente | M1 Prototipo |

El Blueprint completo sigue abierto. El código queda listo para revisión
local con un baseline reproducible y los requisitos pendientes explícitos.

## Fase II · Compleción de ingeniería

**Base:** `3324f0f`. **Implementación:** `670e4af`. Se verificó el árbol
limpio y se reprodujeron los 612 resultados de la base antes de editar.
Se conservaron el runtime nominal de Inspection Cell y la traza original
de Cobot. El estándar maestro V1.0 sigue siendo la referencia.

### Matriz de requisitos

| Área | Inspection Cell | Cobot Palletizing | Cobertura y límite |
| --- | --- | --- | --- |
| Núcleo, navegación y espacios | COMPLETE | COMPLETE | Cinco espacios y marcos de selección y diagnóstico comunes |
| Hardware Explorer | PARTIAL | PARTIAL | Fichas contextualizadas. Referencias comerciales exactas, bastidor, módulos y canalización física pendientes |
| Device Configuration y Devices & Networks | PARTIAL | PARTIAL | Inventario lógico del adaptador. Sin topología, direcciones ni configuración física verificada |
| PLC Explorer | PARTIAL | PARTIAL | Inspection añade un FC SCL de referencia y conserva el fragmento conceptual. Cobot conserva 24 fuentes. Sin proyecto TIA compilado ni fuentes de las categorías no documentadas |
| Diagnóstico nominal | PARTIAL | PARTIAL | Watch, monitor de secuencia, traza, eventos y calidad desde el adaptador. Sin alarmas físicas, histórico industrial ni pruebas de comunicación |
| Dossier 00–09 | PARTIAL | PARTIAL | Inspection amplía mantenimiento y entrega. Cobot incorpora un layout conceptual y conserva el expediente ES/EN. Planos de instalación y validación física pendientes |
| Trazabilidad tipada | PARTIAL | PARTIAL | Navegación bidireccional entre fichas, señales, objetos, fuentes, planos, documentos, requisitos y pruebas seleccionados. No existe cobertura de cableado ni de todos los componentes |
| Notebook | COMPLETE | COMPLETE | Enlaces a notas existentes sobre velocidad de cinta y diseño con UDT, respectivamente |
| Engineering Experiences | COMPLETE en el alcance pertinente | COMPLETE en el alcance pertinente | Práctica de detección fotoeléctrica intermitente en ENV-001. La práctica es independiente de ambas máquinas y se abre en el motor existente |
| Plantilla y validador | COMPLETE | COMPLETE | Proyecto mínimo con grafo generado fuera de Frontend. Validador de orígenes, relaciones, capítulos, fuentes y destinos generados |
| Compilación TIA y hardware, FAT/SAT, Safety física | BLOCKED | BLOCKED | Sin proyecto verificable, banco físico ni evidencia de aceptación |
| Averías en Operate y motor de evaluación paralelo | NOT APPLICABLE | NOT APPLICABLE | Fuera del contrato nominal |

### Decisiones y procedencia

- Inspection conserva los dueños de datos existentes. El FC de referencia
  expresa la decisión de salida para un resultado válido. Se distribuye como
  ejemplo didáctico, separado del runtime JavaScript.
- Cobot conserva los nombres y valores V1.9. La asociación entre
  `DI_BoxSensor` y `FB_CellControl` documenta la interfaz de referencia.
  La ausencia del valor histórico se conserva como desconocida.
- Los catálogos oficiales confirman las familias de producto. La selección
  de referencia comercial y configuración de la máquina queda pendiente.
  [S7-1200](https://sieportal.siemens.com/en-ww/products-services/10252036?tree=CatalogTree)
  [S7-1500](https://support.industry.siemens.com/cs/attachments/59191792/s71500_et200mp_system_manual_en-US_en-US.pdf)
  [UR10e](https://www.universal-robots.com/manuals/EN/HTML/SW10_6/Content/prod-usr-man/preface/preface_UR10e_en.htm)

### Pruebas, madurez y publicación

La suite ampliada ejecutó 615 pruebas con 615 superadas. Se regeneraron
Notebook y el catálogo preview y se ejecutó el validador. Se inicializó
un tercer proyecto fuera del catálogo y se validó su contrato sin modificar
el núcleo. Los resultados de navegador y las capturas están en
`evidence/phase2/`.

Ambas máquinas quedan en **M1**. Falta suficiencia de ingeniería para
M2, especialmente configuración de dispositivos, documentación técnica
de Cobot y trazabilidad de los elementos principales aún sin evidencia.
Para M3 se añaden a estos pendientes la revisión de publicación y las
verificaciones aplicables de seguridad y aceptación del Blueprint.

| Estado | Inspection Cell | Cobot |
| --- | --- | --- |
| Implementado | Ampliación Fase II | Ampliación Fase II |
| Validado | Regresión nominal y herramientas de alcance documentado | Regresión de traza y herramientas de alcance documentado |
| Integrado | Pendiente | Pendiente |
| Desplegado | Pendiente | Pendiente |

### Entrega Git de la Fase II

Se subió la rama `feat/d2r-3d-blueprint-v1` a `origin` y se abrió el
[PR borrador #22](https://github.com/I0A1DB200/Web-Digital2Real/pull/22)
contra `main`. Las comprobaciones locales y la regresión de navegador se
completaron. El workflow `D2R 3D contract QA` vuelve a verificar los catálogos
y contratos en el PR con permiso de lectura. Su ejecución remota se consulta
en la pestaña Checks del PR. Integración y despliegue siguen pendientes.

## Fase III · Diseño de hardware HW-R01

### A. Resumen ejecutivo

Se implementó una referencia didáctica versionada para cada máquina con
un contrato compartido, inventario, configuración PLC, mapa de canales,
red privada y fichas ES/EN. Se diseñaron las asignaciones sin cambiar el
modelo nominal ni la traza. La directiva sobre hechos de fabricante y
decisiones D2R queda incorporada al Blueprint y al contrato de contenido.

### B. Inspection Cell

CPU 1214C DC/DC/DC con E/S integrada, HMI KTP700 Basic PN y red de
célula en estrella para PLC, panel y candidato Cognex In-Sight 2800.
Las fotocélulas PNP son candidatas para presencia y posicionamiento.
C02, alimentador, electroválvulas, preparación de aire y accionamiento
se justifican a nivel de concepto o familia. El variador se manda por
una interfaz discreta propuesta. La HMI web y la visión por estados
simulados conservan su comportamiento.

### C. Cobot Palletizing

CPU 1515-2 PN con SM 521 y SM 522 centrales, SMC candidata y
UR10e/e-Series como referencia. El PLC controla E/S estándar de cinta,
presencia y vacío. El enlace PROFINET propuesto lleva el intercambio lógico
de movimiento, sin offsets ni firmware/GSDML fijados. La traza V1.9
permanece en su función de replay. La fotocélula, el vacuostato, el drive,
la herramienta y el palé quedan vinculados a los registros que aplican.

### D. BOM y E. Configuraciones PLC

| Máquina | Inventario | Referencias principales | Configuración |
| --- | ---: | --- | --- |
| Inspection | 18 partidas | CPU 6ES7214-1AG40-0XB0, HMI 6AV2123-2GB03-0AX0, XB005 6GK5005-0BA00-1AB2 | CPU en posición didáctica 1. 14 DI, 10 DQ, 2 AI libres y sin expansión inicial |
| Cobot | 13 partidas | CPU 6ES7515-2AM02-0AB0, SM 521 6ES7521-1BH10-0AA0, SM 522 6ES7522-1BH10-0AA0, UR10e | Posiciones 1/2/3 para CPU, DI y DQ respectivamente. 16 DI y 16 DQ centrales |

Las fichas distinguen Conceptual, Proposed, Specified y Validated.
Los modelos con código seleccionado tienen ficha oficial asociada.
Se exportan CSV desde los módulos canónicos; las descargas verificadas
constan en las evidencias.

### F. E/S y G. Redes

| Máquina | DI asignadas / libres | DQ asignadas / libres | Subred didáctica | Puertos del switch |
| --- | --- | --- | --- | --- |
| Inspection | 11 / 3 | 3 / 7 | 192.168.31.0/24 | 3 / 5 |
| Cobot | 5 / 11 | 2 / 14 | 192.168.32.0/24 | 2 / 5 |

Las DI y DQ comienzan en el byte cero de sus espacios separados. Las bobinas y accionamientos se mandan mediante interfaces interpuestas
pendientes de verificación eléctrica. La red de Inspection distingue el intercambio de
visión y la comunicación HMI. La de Cobot distingue PROFINET funcional
y la interfaz lógica del replay. Las IP son propuestas sin gateway ni
datos de planta. Los tags ausentes del replay conservan calidad desconocida.
Las nuevas realimentaciones del diseño carecen de valores runtime.

### H. Justificación e I. Fuentes oficiales

El criterio de selección es cubrir E/S discreta con reserva, separar
cargas de potencia de la alimentación de control y usar protocolos de
referencia documentados. HW-R01 registra fecha y versión de catálogo
por componente. Algunas variantes mecánicas, ópticas y eléctricas quedan
en selección de familia o concepto por falta de entradas de cálculo.

- **Inspection:** catálogo S7-1200 y referencia de panel con PROFINET.
  [CPU 1214C](https://mall.industry.siemens.com/tstcloud/Api/Catalog/ExportInformation?catalogItemId=S7_1200&lang=en)
  · [KTP700 Basic](https://sieportal.siemens.com/en-bg/products-services/detail/6AV2123-2GB03-0AX0?tree=CatalogTree)
  · [Cognex In-Sight 2800](https://support.cognex.com/en/products/in-sight-2800)
- **Cobot:** manual de CPU, fichas de E/S, especificación UR10e y guía
  PROFINET e-Series. [CPU 1515-2 PN](https://support.industry.siemens.com/cs/attachments/109767406/s71500_cpu1515_2_pn_manual_en-US_en-US.pdf)
  · [SM 521](https://sieportal.siemens.com/en-gb/products-services/detail/6ES75211BH100AA0)
  · [SM 522](https://sieportal.siemens.com/en-gb/products-services/detail/6ES75221BH100AA0)
  · [UR10e](https://www.universal-robots.com/manuals/EN/HTML/SW10_8/Content/prod-usr-man/complianceUR10e/H_g5_sections/appendix_g5/tech_spec_sheet.htm)
  · [Guía PROFINET](https://www.universal-robots.com/articles/ur/interface-communication/profinet-how-to-guide-e-series/)
- **Componentes comunes:** [XB005](https://sieportal.siemens.com/en-us/products-services/detail/6GK5005-0BA00-1AB2)
  · [SITOP PSU100L](https://sieportal.siemens.com/en-in/products-services/detail/6EP1333-1LB00)
  · [Fotocélula SICK](https://www.sick.com/media/pdf/0/50/950/dataSheet_WTB4S-3P2234VS10_1058488_en.pdf)

### J. Dimensionamiento

La reserva de E/S y puertos se verificó por recuento. Para estudio, el
SITOP de 5 A se analiza con un presupuesto de corriente continua del
80 % (4 A), que exige comprobar simultaneidad, picos, caída de tensión
y grupos de salida. Las láminas tratan la distribución eléctrica y el
circuito de campo a nivel funcional. El expediente contiene métodos de
fuerza de cilindro y vacío. Faltan masa, carrera, caudal, par, inercia,
placas de carga, tolerancias, ambiente y datos de instalación. Estas
asignaciones no constituyen dimensionamiento definitivo.

### K. Trazabilidad y L. Framework

El grafo conecta hardware con posición de rack, banco, estación, canal,
tags del adaptador, objeto 3D, bloque de referencia cuando aplica,
lámina, expediente, requisito y ensayo documental. Hay navegación en
ambos sentidos entre los destinos aplicables. El hardware ausente de
la escena no recibe geometría ficticia. La plantilla genera un tercer
diseño sintético que pasa el mismo validador y ejercicio de exportación.

### M. Pruebas y N. Evidencias

Se reprodujo primero la base de 615 pruebas. La suite ampliada superó
618 de 618. El validador cubre inventario,
capacidades, canales, referencias, puertos, subred y alcance de señales.
Chromium verificó BOM e I/O exportados, las fichas, el foco de referencias,
la selección real en la escena y ES/EN con viewport móvil. El ensayo
nominal preservó las siete fases, los recuentos 4 OK/3 NOK y los mandos de
Inspection, y el replay de 204 scans, 42 órdenes y seis cajas de Cobot.
Los resultados, capturas y CSV comprobados se guardan en `evidence/phase3/`.

### O. Matriz inicial y final

| Área | Inicio de Fase III | Resultado en ambas máquinas |
| --- | --- | --- |
| Selección y BOM | Fichas parciales | Implementadas y verificadas como referencia; variantes físicas abiertas |
| Dispositivo y E/S | Inventario lógico | Configuración HW-R01 y canales de diseño con capacidad verificada |
| Red | Sin plan concreto | Subred, estaciones, asignación de puertos y roles propuestos y verificados documentalmente |
| Trazabilidad | Señal y objetos parciales | Posiciones, canales, red, fichas, planos y expedientes relacionados |
| Expediente | Arquitecturas preliminares | Revisión ES/EN y cuatro láminas conceptuales |
| Safety y aceptación | Abiertas | Riesgos y enfoque documentados; validación física pendiente |

### P. Riesgos y Q. Madurez

Ambos simuladores continúan en **M1**. HW-R01 está diseñado, documentado,
implementado en la interfaz y verificado en su alcance documental y web.
La integración física, TIA, Safety, FAT/SAT y la liberación para construcción
quedan pendientes. La madurez de selección de un componente es independiente
de la madurez global del simulador.

### R. Git, PR y CI

Rama `feat/d2r-3d-blueprint-v1`, [PR borrador #22](https://github.com/I0A1DB200/Web-Digital2Real/pull/22).
Cambios de diseño `1afdab3`, requisitos y pruebas `8a4226d`, intercambio
lógico `9dfb44b` y dossier de evidencias en la misma rama. La comprobación
read-only del contrato se ejecuta en los Checks del PR. La revisión de
compatibilidad con #18 y #20 detectó tres conflictos heredados en la
simulación de integración (workflow Pages y ambos HTML). Fase III no
modifica workflows, proveedor Three.js ni archivos de Backend. No se
integraron ramas ni se desplegó.

## Fase IV · Software PLC SW-R01

### A. Resumen y B. Arquitectura

Ambas máquinas ofrecen un proyecto PLC de referencia en el explorador
compartido. Las declaraciones canónicas generan la arquitectura de
dependencias, las interfaces, el orden de importación y las descargas.
HW-R01 aporta direcciones propuestas; el adaptador conserva la autoridad
sobre los valores del simulador. El árbol del proyecto incluye OB, FB, FC,
DB y UDT con código de solo lectura, navegación, búsqueda, copia y fuente
individual. El proyecto conduce también a la CPU, la estación de red y
los tags; los Watch existentes conservan las lecturas nominales.

### C. Inspection Cell y D. Cobot Palletizing

Inspection utiliza OB1 → DB de instancia → FB_ICCell; un DB global
separa campo, parámetros, mandos, visión y salidas. El FB concentra la
secuencia por su tamaño; dos FC encapsulan validación de parámetros y
clasificación. Sus siete casos mantienen las fases de estudio y añaden
confirmaciones físicas como decisiones SW-R01. Los modos AUTO/PIEZA,
FIN DE PIEZA, RESET HMI, contadores y alarmas de proceso están documentados.
La secuencia del navegador usa sus tiempos y su lote JavaScript.

Cobot conserva los 24 archivos históricos y añade OB1, DB_CBCell y
DB_CBProject. El OB genera las conexiones a partir de la interfaz de
FB_CellControl. El DB declara mandos HMI, campo, entradas del adaptador,
parámetros, tabla de posiciones, resultados y alarmas. CommissioningEnable
inhibe el permiso de proceso y la habilitación al arrancar. La adaptación
UR y la asignación de campo permanecen fuera del wrapper. FB_RobotAdapterSim
se conserva como fuente histórica de banco y no se llama desde OB1.
El replay conserva la traza V1.9 y sigue siendo independiente.

### E. Inventario de fuentes

| Máquina | OB | FB | FC | DB | UDT | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Inspection | 1 | 1 | 2 | 2 | 7 | 13 |
| Cobot | 1 | 8 | 3 | 2 | 13 | 27 |

Se conservó el FC de clasificación de Inspection. Para Cobot se verificó
la huella SHA-256 de las 24 fuentes originales y la igualdad byte a byte
de sus entradas en los ZIP histórico y SW-R01.

### F. PLC–visión y PLC–robot

- **Visión:** el contrato lógico espera Ready activo, con Busy y Done despejados antes
  del disparo. Clasifica con Done, Valid y OK, retiene Ack hasta que Done
  baja y separa fallo del equipo, resultado inválido y timeout. Busy,
  Fault y Ack son ampliaciones didácticas. El pulso es una abstracción de
  PLC; Cognex, GSDML, correlación temporal y mapa físico siguen abiertos.
- **Robot:** la traza registra por ID submit, accepted, done y clear_result.
  Un mismo scan puede contener el cierre de una orden y el alta de la
  siguiente. Se verificó ese orden para las 42 órdenes. Los documentos
  distinguen aceptación, ejecución, término y liberación por ID, así como
  alarmas y ack de la interfaz histórica. No se reconstruyeron bits
  ausentes, ni se asignaron offsets PROFINET o telegramas de UR.

### G. HW-R01 y H. Trazabilidad

Los 14 canales de Inspection y 7 de Cobot tienen vínculo simbólico de tipo
BOOL con su DB. Se exportan dirección propuesta, interfaz, bloque, canal,
hardware y procedencia. Los tags internos y los datos no mapeados quedan
sin dirección. El grafo común vincula OB, instancias, UDT, tags, canales,
señales, geometrías y expedientes; incorpora el requisito SW-R01 y la
prueba estática. La fixture de una tercera máquina usa el mismo contrato.

### I. Descargas

Los ZIP por máquina incluyen fuentes, dos README de importación, orden
por dependencias, arquitectura, interfaces y CSV ES/EN. El paquete Cobot
histórico de 24 entradas sigue separado. TIA Portal V18 es el objetivo
didáctico inicial pendiente de compatibilidad con CPU y firmware.
Las declaraciones UDT/DB requieren el formato de fuente externa que
admita la versión elegida. Los ZIP son paquetes de fuentes.

### J. Pruebas y K. Evidencias

La baseline reprodujo 618/618 y la suite ampliada pasó 622/622. El
validador comprueba declaraciones, terminadores, dependencias, llamadas
locales, interfaz OB1, tipos de la frontera y cobertura de HW-R01 dentro
del subconjunto declarado. Chromium comprobó ambos exploradores,
navegación OB/FB/FC/DB/UDT, copia real, descarga individual, CRC y
contenido ZIP, CSV y navegación tag↔canal. Las capturas y resultados
están en `evidence/phase4/`. Las pruebas de modelo nominal se ejecutan
independientemente de la validación estática SCL. La regresión final
confirmó siete fases, 4 OK y 3 NOK, modo de pieza y ambos reinicios en
Inspection. En Cobot confirmó 204 scans, seis cajas, reset y lectura
desconocida; la prueba de eventos confirmó las 42 órdenes.

### L. Matriz

| Área | Inspection | Cobot |
| --- | --- | --- |
| Proyecto, llamadas e interfaces | Implementado y verificado estáticamente | Implementado y verificado estáticamente |
| Tags, referencias, descargas y ES/EN | Implementado y validado en Chromium | Implementado y validado en Chromium |
| Frontera de dispositivo | Contrato lógico didáctico; adaptación pendiente | Contrato histórico y propuesta lógica; adaptación pendiente |
| TIA, simulación PLC y hardware | Pendientes | Pendientes |
| Integración en main y despliegue | Pendientes | Pendientes |

### M. Alcance y N. Riesgos

La comprobación de estructura no ejecuta ni compila SCL. No hay un
proyecto TIA comisionado ni pruebas en PLCSIM, hardware, Safety, FAT o SAT.
Antes de conexión quedan por comprobar firmware, direccionamiento real,
timeouts, retención y reconciliación de órdenes y las condiciones de
energía segura. La supervisión y los permisos de proceso no constituyen
una función de seguridad certificada.

### O. Madurez y P. Git

Ambas máquinas mantienen **M1**. SW-R01 está diseñado, implementado en
el explorador y verificado en el alcance documentado. Rama
`feat/d2r-3d-blueprint-v1`, [PR borrador #22](https://github.com/I0A1DB200/Web-Digital2Real/pull/22),
base `79c9a4d` e implementación `f806155`. El workflow read-only está
disponible en Checks. Los conflictos heredados con #18 y #20 permanecen
en ambos HTML y Pages. La Fase IV conserva los controles de seguridad,
mantiene el borrador y no integra ni despliega.

## Fases V–VI · Expediente de ingeniería ENG-R01

### A. Resumen ejecutivo

ENG-R01 consolida las revisiones canónicas HW-R01 y SW-R01 en un expediente
ES/EN por máquina. El visor común genera láminas vectoriales, bornas
funcionales, requisitos, protocolos y paquetes de entrega. El proceso
industrial del navegador, la traza V1.9 y las fuentes PLC conservan su
autoridad y sus versiones.

### B. Inventario de planos

Cada máquina dispone de siete láminas ENG-R01. Los prefijos IC y CB
identifican Inspection Cell y Cobot Palletizing respectivamente.
Cada lámina incluye título bilingüe, disciplina, número de hoja,
revisión, estado de diseño, leyenda, limitaciones y referencias.

| Lámina | Disciplina | Inspection Cell | Cobot Palletizing |
| --- | --- | --- | --- |
| E01 | Eléctrica | Acometida, ramales de potencia y control, interfaces | Acometida, controlador UR, variador y rama 24 V |
| E02 | Eléctrica | 11 DI integradas | 5 DI SM 521 |
| E03 | Eléctrica | 3 DQ integradas | 2 DQ SM 522 |
| S01 | Safety conceptual | Cinta, expulsor, presión y rearme | Envolvente, acceso y carga suspendida |
| P01 | Fluido | Preparación, alimentador y C02 | Vacío, ventosas, confirmación y liberación |
| M01 | Mecánica | Alimentación, visión, derivación y salidas A/B | Cinta, PICK, transferencia y seis depósitos |
| N01 | Redes | 192.168.31.0/24, PLC, HMI, Cognex candidato y switch | 192.168.32.0/24, PLC, UR10e candidato y switch |

### C. Diseño eléctrico

E01 separa alimentación de potencia y control, seccionamiento, PE,
protecciones conceptuales y acondicionamiento de interfaces. Los mapas
E02/E03 derivan dirección, banco, tag, borna funcional y asignación desde
HW-R01 y SW-R01. Las etiquetas X-I y X-Q son convenciones D2R, con enlace
al canal y al tag. Se preservan las capacidades. No se asignan pinouts,
secciones de cable, protecciones calibradas ni bornes de fabricante
cuando el equipo final o su documentación específica quedan pendientes.

### D. Neumática y vacío

Inspection representa preparación, supervisión, reparto funcional a dos
válvulas 5/2, escapes y cilindros de doble efecto. Los 6 bar siguen siendo
una hipótesis de estudio. Quedan pendientes carrera, fuerza disponible,
caudal, retención y descarga de energías. Cobot representa mando, ventosas,
vacuostato y condiciones de liberación. La presencia de confirmación de
vacío en la traza no aporta medidas de presión, carga, fugas o fuerza.

### E. Mecánica y F. Topologías

El layout de Inspection distingue las rutas A/B, los captadores y la zona
de mantenimiento. El de Cobot identifica PICK, transferencia y el
patrón didáctico 3 × 2. La escala, las tolerancias y las envolventes serán objeto de
verificación en el diseño físico. Las topologías derivan IP, interfaces,
puertos, enlaces e intercambios lógicos. Ambas redes siguen propuestas.
Los diagramas mantienen separados el estado web, vision/robot lógico
y comunicaciones verificadas físicamente.

### G. Expedientes

Los dos expedientes reúnen capítulos 00–09 en ES/EN. Inspection conserva
el lector y los enlaces a su dossier anterior. Cobot amplía los capítulos
con una descripción específica de replay, interfaces, riesgos, puesta en
marcha, diagnóstico y entrega. Cada capítulo incluye procedencia,
revisión, objetivo, alcance y referencias. Se añade un registro de
revisiones, decisiones y riesgos, con dependencias HW → SW → ENG →
verificación. Las notas pertinentes de Notebook se enlazan desde las
secciones de arquitectura o mantenimiento.

### H. Requisitos y I. Cobertura

Cada máquina incorpora cinco requisitos didácticos ENG-R01. El registro
exporta justificación, prioridad, criterio de aceptación, elementos de
diseño y software, verificación y estado. Se distinguen enlaces directos a
ENG-R01, enlaces de revisiones anteriores y elementos sin enlace definido.

| Tipo | Inspection directo / total | Cobot directo / total |
| --- | ---: | ---: |
| Requisitos | 6 / 8 | 6 / 8 |
| Componentes | 18 / 18 | 12 / 13 |
| Canales | 14 / 14 | 7 / 7 |
| Tags | 14 / 36 | 7 / 52 |
| Bloques | 3 / 14 | 4 / 28 |
| Planos | 7 / 10 | 8 / 10 |
| Objetos 3D | 5 / 7 | 3 / 4 |
| Pruebas | 7 / 10 | 7 / 10 |

Los denominadores incluyen los objetos históricos de HW-R01 y SW-R01.
La cobertura parcial corresponde a relaciones indirectas entre el
expediente y las revisiones previas. El tipo histórico UDT_RobotPriorityControl de Cobot queda
sin arco; sigue disponible en el explorador y no se añadió una relación
ficticia. Las relaciones exportadas conservan tipo y procedencia.

### J. Aceptación y K. Descargas

Cada máquina tiene siete protocolos. Las pruebas documental, estática y
web registran el alcance observado. Simulación PLC, FAT física, SAT y
Safety siguen pendientes con procedimiento, precondiciones y criterio
esperado definidos. Los ZIP ENG-R01 contienen láminas SVG ES/EN,
capítulos, matrices, protocolos, registro de proyecto, BOM, I/O, red,
rack y el paquete de fuentes SW-R01 sin duplicar sus archivos históricos.

### L. Framework

Un solo visor ofrece disciplina, búsqueda, zoom, desplazamiento,
descarga SVG e impresión aislada. Se integra en Hardware y Project
Engineering. Desde las referencias de plano se puede saltar a hardware,
bornas, canales, tags, señales, bloques, documentos y objetos 3D que
existen. La navegación inversa preserva y revela el destino. La plantilla
genera un tercer dossier con el mismo modelo, validador y exportación.

### M. Pruebas y evidencias

El ensayo de referencia reprodujo 622 pruebas. La suite ENG-R01
superó 624/624 pruebas, con cobertura de paridad, grafo, terminales,
láminas, contenido ZIP y estados de protocolos. Chromium prueba ambos espacios, navegación a
borna y canal en ambos sentidos, zoom, desplazamiento, SVG, XML y CRC,
contenido vectorial del iframe de impresión, ES móvil y foco de teclado.
El ensayo headless inspecciona la vista de impresión sin dialogar con
una impresora. La regresión nominal confirmó siete fases y 4 OK/3 NOK
en Inspection, mandos y reinicio, y 204 scans y seis cajas en Cobot.
Las pruebas estáticas preservaron las 42 órdenes y los inventarios PLC.
`evidence/phase56/` reúne capturas, paquetes y resultados.

### N. Cumplimiento

| Área | Inicio | Resultado didáctico |
| --- | --- | --- |
| Planos | Láminas conceptuales sueltas | Siete láminas versionadas por máquina y visor compartido |
| Documentación | Expedientes parcial o históricamente separados | Diez capítulos localizados por máquina con registros y paquete |
| Referencias | Grafo de HW y SW | Trazabilidad ampliada con bornas, planos, requisitos y protocolos |
| Validación industrial | Pendiente | Procedimientos definidos, validación física pendiente |

### O. Madurez y P. Riesgos

Ambas máquinas continúan en **M1**. El expediente está diseñado,
documentado e implementado dentro del alcance didáctico. La evaluación
M2 completa sigue pendiente de Diagnose contextual, cierre de cobertura
aplicable y revisión integral de publicación. No se acredita
dimensionamiento definitivo, TIA, Safety ni aceptación física.

### Q. Conciliación de #18, #20 y #22

La comparación sin integración identificó tres conflictos en ambos
cruces. Son el workflow Pages y los HTML de Inspection y Cobot. En la
fase final, preservar primero las comprobaciones de credenciales,
permisos mínimos, acciones fijadas, reglas de filtrado de artefacto y
condiciones explícitas de publicación de #18/#20. Conciliar en una rama
de integración con el cargador local Three.js y las entradas de
simulador de #22. Ensayar una publicación local filtrada, cotejar
la huella de Three.js y la licencia MIT y ejecutar suites y pruebas de navegador con los controles
combinados. La gestión del backend de #20 queda fuera de ENG-R01.

### R. Contrato final y S. Git

Pendientes: Experiences de diagnóstico específicas, cierre de cobertura
que resulte aplicable, conciliación y criterios de publicación. Rama
`feat/d2r-3d-blueprint-v1`, base `071349e`, implementación `bfa3094`,
[PR borrador #22](https://github.com/I0A1DB200/Web-Digital2Real/pull/22)
y workflow read-only en Checks. Integración y despliegue pendientes.

## Fases VII–VIII · Candidata DIAG-R01

### A. Resumen ejecutivo

Inspection Cell y Cobot Palletizing disponen de diagnóstico compartido y
tres prácticas bilingües por máquina. Se reprodujo la baseline de 624
pruebas y se verificaron los seis recorridos en Chromium. La candidata
está abierta a revisión en el PR de integración. El Blueprint conserva
requisitos parciales y el criterio M3 permanece abierto. [Baseline y evidencia](evidence/phase78/)

### B. Arquitectura final

El Machine Adapter entrega observaciones tipadas y el shell comparte la
navegación por cinco espacios y tres niveles. El grafo resuelve referencias
de componentes, canales, software, señales y expediente. Notebook mantiene
la documentación reutilizable. Experience Engine V2 evalúa la práctica,
revela evidencias y registra la progresión. El contexto 3D de solo lectura
se abre en otra pestaña para conservar el estado de investigación. [Framework](../../../Frontend/simulators/framework/)

### C. Comparativa antes y después

| Aspecto | Baseline ENG-R01 | Candidata DIAG-R01 |
|---|---|---|
| Diagnóstico | Watch y referencias de ingeniería | Watch común con filtros, selección, calidad, procedencia, dirección y unidades. Traza digital/analógica con comparación y huecos. |
| Secuencia | Estado nominal de cada vista | Lectura nominal con descripciones y referencias SW-R01 de las siete fases de Inspection y los estados registrados de Cobot. |
| Práctica | Referencias a catálogo existente | Seis prácticas específicas ES/EN y contexto 3D. |
| Publicación | Candidatas independientes | PR de integración con protección de artefacto y validaciones de elegibilidad. |

### D. HW-R01

Inventario, BOM, asignación de E/S, red y dispositivos de diseño conservados.
El diagnóstico contextual remite a estos registros. Estados PROFINET,
diagnóstico de módulo y confirmación de instalación quedan sin datos. [Fase III](#fase-iii--diseño-de-hardware-hw-r01)

### E. SW-R01

Inspection mantiene 13 fuentes de referencia y Cobot, 27. Las 24 fuentes
históricas del Cobot se conservan. Se verifican inventario, fuentes,
descarga y referencias en web. Compilación TIA y ejecución PLCSIM pendientes.
Las condiciones temporizadas del runtime web y los permisos del software
PLC se describen por separado. [Resultado nominal](evidence/phase78/nominal.json)

### F. ENG-R01

Permanecen siete planos y diez capítulos ES/EN por máquina. Los planos
son conceptuales y están verificados como documentos web. Las verificaciones
de fabricación, FAT, SAT y Safety siguen pendientes. [Expedientes y evidencias](evidence/phase56/)

### G. DIAG-R01

Watch distingue calidad, procedencia y valor desconocido. Inspection
traza tiempo de simulación. Cobot permite navegar los 204 scans históricos
por índice. TCP es geometría derivada. Las curvas conservan huecos y las
discretas muestran cambios por escalón. Los marcadores muestran unidades
nativas cuando existen. El registro recoge eventos del adaptador. Las tarjetas
de alarma separan estado activo, reconocimiento, causa y rearme, que
permanecen sin telemetría nominal verificable. Los dispositivos remiten a
la asignación de diseño. El escenario muestra una instantánea inicial
identificada y usa evidencias por etapas en Experience Engine. Quedan fuera
de la evidencia de este pase la cronología de alarma completa y el
diagnóstico físico. [Instrumentos](../../../Frontend/simulators/framework/diagnostics.js)

### H. Experiences

| ID | Investigación y verificación |
|---|---|
| IC-DIAG-01 | Comparar fotocélula, canal y Watch. Comprobar continuidad en la evidencia del caso y correlacionar el cambio de entrada con INSPECT. |
| IC-DIAG-02 | Interpretar el handshake y la validez del resultado de visión. Verificar el resultado asociado al nuevo disparo. |
| IC-DIAG-03 | Relacionar orden neumática, posición del expulsor y confirmación. Verificar ambos finales y una sola salida contabilizada. |
| CB-DIAG-01 | Contrastar condición de agarre, sello y confirmación. Verificar permiso y liberación tras depósito. |
| CB-DIAG-02 | Correlacionar ID solicitado y aceptado. Verificar que se rechaza el acuse antiguo en el banco lógico. |
| CB-DIAG-03 | Revisar fin, ID consumido y liberación. Verificar consumo único sin repetir el movimiento completado. |

Cada práctica ofrece síntoma, opciones de comprobación, feedback de reintento,
intervención didáctica, evidencia de recuperación y debrief. La publicación
de las seis queda sujeta a revisión técnica y editorial. [Casos y traducciones](../../../content/experiences/simulator-diagnostics/)

### I. Trazabilidad

| Máquina | Nodos / relaciones del grafo | Directos ENG-R01 | Relacionados | Abiertos | Censo |
|---|---:|---:|---:|---:|---:|
| Inspection | 187 / 394 | 88 | 46 | 0 | 134 |
| Cobot | 186 / 363 | 61 | 80 | 1 | 142 |

Directo indica un enlace a un ancla ENG-R01. Relacionado indica un enlace a otra
entidad del grafo y sirve para investigar cobertura indirecta. El censo del
exportador tiene las categorías históricas y añade tres nodos de prueba
DIAG por máquina. Las excepciones técnicas incluyen tiempos OB1 físicos
en V1.9 (no aplicable) y validación de dispositivos o pruebas PLC (bloqueada
por dependencia externa). La presencia de un enlace acredita la relación
documental, con el nivel de verificación de su fuente. [Métricas por entidad](evidence/phase78/validator.txt)

### J. Plantilla definitiva

El generador incorpora el módulo diagnostics y la plantilla define cómo
proyectar un caso y suministrar referencias al grafo. Una prueba independiente
incorpora la tercera máquina estructural fuera del catálogo con los
contratos compartidos. [Plantilla](../../templates/d2r-3d/README.md)

### K. Blueprint Validator

El validador comprueba manifiestos, revisiones, inventario de señales y
fuentes, referencias, planos, contexto y las entradas ES/EN de DIAG. CI
ejecuta comprobaciones de preview y elegibilidad en publish. El flujo Pages
de integración valida además la proyección final antes de empaquetar el
artefacto. [Validador](../../../scripts/validate-d2r-3d.mjs)

### L. Matriz de los 27 requisitos

La matriz registra estados por máquina y los criterios pendientes de
aceptación. [Matriz final](MATRIZ-BLUEPRINT-V1.md)

### M. Pruebas y evidencias

Reproducción desde la raíz con Node 24, Python, Chromium y Playwright.

~~~sh
node scripts/package-notebook.mjs
node scripts/package-experience-engine.mjs --mode=preview
node scripts/validate-d2r-3d.mjs
node --test
node scripts/package-experience-engine.mjs --mode=publish
node scripts/validate-d2r-3d.mjs --mode=publish
python -m http.server 8765
~~~

Con el servidor activo, ejecutar desde una segunda terminal.

~~~sh
python docs/implementation/d2r-3d-v1/browser_qa.py /tmp/d2r-nominal http://127.0.0.1:8765
python docs/implementation/d2r-3d-v1/phase78_qa.py /tmp/d2r-diag http://127.0.0.1:8765
~~~

La regresión valida las siete fases, AUTO/PIEZA, FIN DE PIEZA, RESET y el
lote 4 OK/3 NOK. En Cobot verifica 204 scans, seis cajas, reinicio y
recuperación del contexto WebGL. Chromium recorrió reintento, evidencia,
resolución, reinicio y contexto sin pérdida de progreso en los seis
casos. La rama de trabajo supera 638 pruebas y la integración supera 640 localmente. El motor recorre ambos idiomas por caso.
[Capturas y resultados](evidence/phase78/)

### N. Seguridad y propiedad intelectual

Three.js 0.164.1 se carga del mismo origen con licencia MIT y SHA-256
verificado. El chequeo de firmas de credenciales de Pages pasó. La
inspección se limita a ese conjunto de firmas y al artefacto preparado.
Las prácticas gratuitas usan reglas visibles al inspeccionar sus
artefactos de preview. La proyección Pages excluye sus payloads mientras
estén en revisión y mantiene los síntomas del registro 3D. Las fuentes
PLC distribuidas por visor y ZIP son descargables. La validación de
cabeceras en destino y las aprobaciones de propiedad intelectual siguen
pendientes. [Auditoría del artefacto](evidence/phase78/pages-audit.txt)

### O. Conciliación de Pull Requests

El PR #23 combina la rama #22 y los cambios compatibles de #18. Se
resolvieron el workflow y las dos entradas HTML. Se conservó Three.js local
y se adaptó la prueba de integridad para seguir el cargador compartido.
La parte de #20 común con #18 está incluida por ascendencia. La API local,
identidad, almacén y evaluación de #20 permanecen en su rama. Se corrigió
la descripción del tráfico de Three.js en la documentación de privacidad
de integración. [PR #22](https://github.com/I0A1DB200/Web-Digital2Real/pull/22) · [PR #23](https://github.com/I0A1DB200/Web-Digital2Real/pull/23)

### P. Estado de CI

El PR #22 ejecuta QA de contratos y el PR #23 añade construcción Pages
con restricciones de despliegue. Los resultados remotos por commit se
conservan en las comprobaciones de cada PR.
[Comprobaciones #22](https://github.com/I0A1DB200/Web-Digital2Real/pull/22/checks) · [Comprobaciones #23](https://github.com/I0A1DB200/Web-Digital2Real/pull/23/checks)

### Q. Madurez por máquina

| Máquina | Evidencia para Engineering Preview | Estado |
|---|---|---|
| Inspection | Runtime y paquete de referencia verificados en web. Tres experiencias operativas en preview. Faltan revisión técnica del contenido, cierre de cobertura y evidencia industrial aplicable. | M1 vigente. M2 pendiente de aceptación técnica. M3 pendiente. |
| Cobot | Replay y trazas verificados, señales desconocidas preservadas. Tres casos separados. Falta cerrar un nodo abierto del expediente y revisar el contenido y las dependencias externas. | M1 vigente. M2 pendiente de aceptación técnica. M3 pendiente. |

### R. Riesgos y bloqueos

Quedan revisión técnica de contenido y diagnóstico observacional, cobertura
indirecta de ingeniería, perfil prolongado de recursos y auditoría amplia
de accesibilidad. TIA, PLCSIM, FAT, SAT, Safety y verificación de
cabeceras reales siguen pendientes. La operación comercial depende de
controles del titular y queda fuera de esta candidata.

### S. Preparación para publicación

Preview incluye 46 prácticas, seis del blueprint. Publish estricto
incluye dos prácticas del conjunto general y cero casos DIAG. La
proyección compatible de Pages mantiene el catálogo previo de 40 y
excluye los seis archivos de casos DIAG. Se verificó localmente el árbol de
publicación y sus restricciones. En los PRs se construye el artefacto
sin subida ni despliegue público. [Proyección Pages](evidence/phase78/phase78-release-site.log)

### T. Recomendación de aceptación

Aceptar el PR #23 para revisión técnica de la candidata, con requisitos
abiertos identificados en la matriz. Posponer la aceptación M3 a la
verificación y aprobación de los requisitos aplicables.

### U. Decisiones pendientes del propietario

Aprobar la revisión técnica y editorial de las seis prácticas, designar
los responsables de verificaciones externas y decidir el alcance y la
autorización de una eventual publicación. El diseño de referencia está
implementado y verificado en web. La candidata está integrada en rama
dedicada. Compilación TIA, verificación física y despliegue quedan pendientes.
