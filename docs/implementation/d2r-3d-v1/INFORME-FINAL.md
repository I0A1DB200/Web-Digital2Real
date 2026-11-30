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
