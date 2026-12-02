# Remediación de aceptación visual · Workspace UI V1.0

## Base y alcance

Baseline y punto de rollback de esta candidata
`6862010ee082028504ca0fcce23cdeaf6b95b54f`, merge publicado del PR #24.
La suite de baseline reprodujo 640 pruebas aprobadas. La entrega se
prepara en `fix/d2r-workspace-visual-acceptance`. Las seis maquetas y
los criterios de madurez siguen vigentes. La rama mantiene M1 en
Inspection Cell y Cobot Palletizing. [PR #25](https://github.com/I0A1DB200/Web-Digital2Real/pull/25)

## Hallazgos

PASS se refiere al alcance de ingeniería web ensayado. La aceptación
visual final pertenece al propietario del producto.

| ID | Causa | Corrección y archivo | Verificación y alcance | Estado técnico |
|---|---|---|---|---|
| F01 | Dos familias CSS daban estilos competitivos a los mismos controles. Las tablas compartían límites de altura genéricos. | Sustitución de las reglas en engineering.css. Desbordamiento localizado y foco visible. | Navegación con un solo espacio visible, comprobación de ancho global y lectura de Watch. | PASS |
| F02 | La cabecera, los árboles y las acciones tenían el mismo tratamiento. | shell.js, workspace-ui.js y engineering.css comparten iconos lineales, navegación, estados, pestañas, referencias y filas de descarga. | Comparativa de las dos máquinas y de las cinco vistas. | PASS |
| F03 | Las pruebas previas comprobaban la existencia del DOM más que la composición visible. | browser_qa.py comprueba selección, panel activo, pestañas, referencias, encuadre y controles alcanzables. context_qa.py verifica navegación, fuentes y archivos reales. | Capturas de escritorio, tablet y móvil para cada espacio. Safari iOS real y auditoría con lector de pantalla pendientes. | PASS en Chromium |
| F04 | SW-R01 usaba un selector HTML agrupado. | software.js construye un árbol PLC real a partir de los bloques, con editor de solo lectura, inspector y pestañas Variables, Llamadas, Referencias cruzadas y Verificación. | Selección de FB, reflujo móvil, búsqueda, copia, descargas y ZIP histórico. La verificación TIA sigue pendiente. | PASS |
| F05 | La selección inicial podía ser una categoría sin datos y las pestañas no tenían contenido inicial. | shell.js y hardware.js seleccionan un registro de HW-R01 con ficha. Muestran asignación PLC y fuente, con E/S inicial y planos contextuales. | Ficha con datos reales y enlace de cada caso de diagnóstico a un plano. La geometría está disponible únicamente para los elementos modelados. | PASS |
| F06 | Las poses iniciales no tenían en cuenta el aspecto ni el volumen modelado. | camera.js proyecta las cajas de componentes, calcula distancia y margina usando FOV y aspecto. viewer.js aplica el ajuste al cambiar tamaño en Home. | Proyección de límites en los tres tamaños, más 320 px y rotación. Los suelos quedan fuera del ajuste. | PASS |
| F07 | Los enlaces del grafo ocupaban una celda por fila. | diagnostics.js separa Watch e inspector. Los tags y tipos de dato se mantienen en una línea. | Selección de señal, referencias fuera de filas y estado desconocido de DI_BoxSensor. | PASS |
| F08 | Las filas mezclaban navegación y descarga, y algunos Markdown eran extractos del expediente. | engineering-dossier.js simplifica la biblioteca, mide bytes, acompaña los capítulos de Inspection con sus fuentes históricas y añade sus originales al ZIP. | Diez capítulos por máquina, siete planos ENG-R01 por idioma y prueba de integridad ZIP. PDF individual pendiente. | PASS para biblioteca y formatos existentes |
| F09 | Mandos y eventos mezclaban ES y EN. | Adaptadores de presentación de Inspection y Cobot y shell.js localizan mandos, estados, fases, eventos y ayudas utilizando el selector común. | Cambio ES/EN conservando estado. Los tags, código PLC y códigos de la traza conservan su forma original. | PASS en el recorrido probado |

## Matriz por máquina y viewport

| Espacio | Inspection 1440/1024/390 | Cobot 1440/1024/390 |
|---|---|---|
| Simulación | Home, HMI, AUTO/PIEZA, FIN DE PIEZA, pausas, reinicios y 4 OK/3 NOK. | Home y replay de 204 scans y 42 órdenes. Paso, búsqueda por scan, PICK, PLACE_01, reinicio y seis cajas. |
| Hardware | Ficha real, marcado contextual y pestaña E/S. | Ficha real, marcado contextual y pestaña E/S. |
| Software | Árbol OB/FB/FC/DB/UDT disponibles, selección FB, inspector y pestañas. | La misma estructura con datos SW-R01 de Cobot y descarga de las 24 fuentes históricas intactas. |
| Diagnóstico | Watch e inspector, gráfico accesible bajo demanda. | Watch con DI_BoxSensor desconocida e inspector con trazabilidad. |
| Proyecto | Lista simple y ZIP, capítulos históricos adjuntos donde existen. | Lista simple y ZIP de referencia con fuentes, registros y planos. |

Los tamaños se expresan en CSS px. Los archivos de resultados describen
las dimensiones completas. La comparación contrasta maqueta, baseline
capturada localmente y candidata. Los modelos 3D y los datos ilustrativos
de las imágenes no se emplearon como referencia de ingeniería.
[Capturas y comparativas](evidence/)

## Auditoría documental

Los Markdown ENG-R01 de partida contienen título, revisión y procedencia,
objetivo, un resumen, alcance y referencias. Los resúmenes medidos van
de 384 a 563 bytes en Inspection y de 335 a 577 bytes en Cobot. Los
originales 00–07 de Inspection miden entre 6.736 y 27.750 bytes cada uno.

El ZIP canónico incluye diez capítulos por idioma, siete planos por idioma, BOM, asignación E/S,
red, rack, requisitos, protocolos, trazabilidad y fuentes de software.

Inspection conserva dieciséis Markdown históricos ES/EN para 00–07.
Las descargas individuales de esos capítulos incluyen el resumen ENG-R01
y el texto histórico identificado. El ZIP conserva los originales por
separado con las tres láminas conceptuales históricas y sus dos índices.
Los capítulos 08–09 están respaldados por el resumen canónico y sus
referencias. Cobot conserva los diez capítulos como resúmenes de
referencia, con evidencia complementaria en su ZIP. La carpeta no
acredita un expediente físico aprobado. Se preservan Markdown, SVG, CSV
y las fuentes PLC. El trabajo no genera PDF individual.

## Regresión, plantilla y seguridad

La plantilla M0 utiliza el mismo shell y permanece fuera del catálogo.
Los adaptadores y los registros canónicos conservan su lógica y su
nomenclatura. Las seis prácticas en revisión permanecen excluidas
de la proyección pública. La capa visual mantiene el puente same-origin y
el retorno al catálogo. Los workflows, backend y fuentes PLC permanecen
iguales a la baseline. Las pruebas ejercitan eventos WebGL sintéticos
en Chromium. Quedan fuera las pruebas físicas, Safari iOS real y una
auditoría exhaustiva de lector de pantalla.

## Reproducción

~~~sh
node scripts/package-notebook.mjs
node scripts/package-experience-engine.mjs --mode=preview
node scripts/validate-d2r-3d.mjs
node --test
python -m http.server 8785 --bind 127.0.0.1
~~~

Con el servidor iniciado y Chromium y Playwright disponibles.

~~~sh
python docs/implementation/d2r-workspace-ui-v1/browser_qa.py http://127.0.0.1:8785 /tmp/d2r-visual
python docs/implementation/d2r-workspace-ui-v1/context_qa.py http://127.0.0.1:8785 /tmp/d2r-visual
node scripts/package-experience-engine.mjs --mode=publish
node scripts/validate-d2r-3d.mjs --mode=publish
~~~

El paso Pages del PR prepara un artefacto con controles de publicación.
`main` y producción permanecen en la baseline hasta la aprobación.
[Estado de CI](https://github.com/I0A1DB200/Web-Digital2Real/pull/25/checks)
