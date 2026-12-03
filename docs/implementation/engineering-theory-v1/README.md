# Digital2Real · Engineering Theory V1

**3 de diciembre de 2026 · ARCHITECTURE + CONTENT · ENV-002**

El lector incorpora portada, objetivos, índice, navegación de capítulos y
bloques semánticos intercalados. Los otros ENV conservan su autoría y usan la
adaptación del mismo lector. El Notebook conserva su contenido y enlazado
canónicos. Los capítulos apuntan a tres artículos como lectura complementaria,
sin importar su texto ni introducir dependencia de lectura. El Player, la
evaluación, los simuladores y los paquetes canónicos de Experiences no cambiaron.
[Contrato editorial](../../05-design/D2R-DESIGN-002-environment-experience-learning-model-v2.md#engineering-theory-editorial-contract)

## Inventario y cobertura

Auditoría del HEAD base `c8f1120`, después de actualizar `origin/main`.

| ENV | Secciones iniciales → finales | Figuras registradas iniciales → finales |
|---|---:|---:|
| ENV-001 | 28 → 28 | 7 → 7 |
| ENV-002 | 4 → 10 | 0 → 22 |
| ENV-003 | 5 → 5 | 5 → 5 |
| ENV-004 | 5 → 5 | 0 → 0 |
| **Total** | **42 → 48** | **12 → 34** |

Recuento de palabras del cuerpo narrativo (`paragraph`, texto del caso y
explicación de fórmula). Excluye títulos, leyendas, referencias y celdas de
tabla. Los ejemplos y la metodología se cubren en los diez capítulos. La
edición mantiene capítulos más breves allí donde la información necesaria
cabe sin repetir otros temas.

| Capítulo | ES | EN | Figuras | Cobertura y evidencia |
|---|---:|---:|---:|---|
| 01 · Fundamentos | 659 | 598 | 2 | Sensor, transductor, transmisor, acondicionador, frontera de medida, señal/calidad. Diagrama de cadena y respuesta temporal. |
| 02 · Magnitudes | 636 | 561 | 2 | Unidades, referencias absolutas/manométricas, rango y span. Conversión y gráfico de referencia. |
| 03 · Inductivos y capacitivos | 650 | 574 | 3 | Bobina, corrientes parásitas, dieléctrico, montaje, PNP/NPN/contacto. Dos ilustraciones y corte técnico. |
| 04 · Fotoeléctricos y ultrasónicos | 586 | 527 | 2 | Barrera, reflector, difuso, luz/oscuro, eco, zona ciega y captura de pulsos. Dos diagramas funcionales. |
| 05 · Presión y temperatura | 559 | 482 | 3 | Diafragma, línea de impulso, RTD, termopar, unión de referencia y montaje térmico. Cadena y esquemas funcionales. |
| 06 · Nivel, caudal y distancia | 564 | 500 | 2 | Referencia geométrica, presión hidrostática, selección de caudalímetro y totalización. Cortes de depósito y tubería. |
| 07 · Señales analógicas | 599 | 512 | 2 | 0–10 V, 4–20 mA, cero vivo, carga, margen y retorno. Dos esquemas y tabla de comparación. |
| 08 · Escalado en PLC | 583 | 484 | 2 | Conversión bruta, muestras, calidad, filtro, ventana y retraso. Gráficas de transferencia y respuesta. |
| 09 · Calibración | 531 | 461 | 2 | Calibrar, ajustar, verificar, incertidumbre, resolución, sesgo, repetibilidad e histéresis. Dos gráficas y tabla diagnóstica. |
| 10 · Diagnóstico | 542 | 484 | 2 | Fronteras, referencia independiente, salida discreta, restricción y verificación dinámica. Árbol y gráfica de presión. |

Los cuatro bloques originales se redistribuyen en fundamentos (01), interfaces
e inducción (03, 07–08), geometría y calidad (04–06, 09) y decisión y verificación
(08, 10). Los diez capítulos reciben IDs de alcance propio. El usuario con
progreso local de la edición anterior puede volver a completar el nuevo
itinerario. Su registro de Experiences permanece vinculado a los IDs existentes.
Los enlaces existentes de Theory siguen resolviéndose por índice de capítulo
de la edición activa.

## Auditoría gráfica y revisión técnica

El registro de cada figura está en el manifiesto canónico de
[ENV-002](../../../content/environments/ENV-002-field-instrumentation/theory.yaml)
con ID, origen, propósito, texto alternativo y pie. Los 22 originales SVG
comparten binario entre ES y EN. La portada reutiliza una vez la imagen
editorial existente del mapa de ENV-002 como contexto. Se revisó
[`assets/library`](../../../assets/library/README.md), en particular
[AST-000002](../../../assets/library/records/AST-000002.yaml), cuya procedencia
y redistribución todavía están pendientes. La apariencia fotográfica de una
imagen existente carece de valor como evidencia de una instalación real.

Fotografía pendiente para el capítulo 05. Mostrar un manómetro real instalado,
con un encuadre que permita identificar esfera, conexión al proceso y soporte.
El pie deberá identificar al autor y la licencia, y explicar el alcance de la
indicación local. La imagen no debe usarse para inferir calibración ni estado
del transmisor. Se identificó un [candidato CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Pressure_Gauge.jpg)
y la descarga del binario devolvió HTTP 403. La verificación de píxeles y la
incorporación con atribución quedan pendientes. Los esquemas entregados son
figuras de principio acabadas.

La revisión de cálculos confirmó 250 kPa = 2,50 bar y 25 °C = 298,15 K.
Con 343 m/s, un eco de 5,83 ms corresponde a aproximadamente 1,00 m.
La diferencia entre 1,70 m y 0,68 m es 1,02 m. A 20 mA y 400 Ω, la carga cae
8 V y el ejemplo conserva 4 V de margen. En la escala de 4–20 mA a 0–10 bar,
12 mA corresponden a 5 bar.
Una media de 5,12 bar frente a la referencia de 5,00 bar es un error
observado de +0,12 bar, distinto de la incertidumbre. Se revisó el sentido del
lazo de corriente, la referencia COM y la separación de hilos en RTD.
Los diagramas carecen de asignaciones de bornes o tolerancias de fabricante.
[BIPM · Sistema Internacional](https://www.bipm.org/en/publications/si-brochure) · [JCGM · Vocabulario de metrología](https://www.bipm.org/documents/20126/2071204/JCGM_200_2012.pdf)

## QA y evidencias

- 640 pruebas locales superadas, incluidas paridad y validación de artefactos, verificación de fórmula alterada, ruta de capítulo, regresión de Engine y Notebook. El contrato rechaza figuras desconocidas y el empaquetador verifica que existan sus archivos y los destinos Notebook.
- Chromium real a 390 px en ES, 768 px en EN y 1440 px en ES con cambio a EN in situ. Se verificaron portada, índice, figuras intercaladas, tabla, fórmula, lectura de capítulos, historial, apertura del Notebook y Theory de los tres entornos anteriores. Sin errores de página ni respuestas HTTP locales fallidas en las rutas recorridas.
- Preview reproduce las 46 Experiences y los cuatro ENV de la base. Los cambios en los bytes de la compilación se limitan a las teorías y medios de ENV-002, más su entrada de catálogo. Publish conserva dos Experiences, ningún ENV y un árbol idéntico al de la base. No se modificó la política de publicación.

| Ancho | Antes | Después |
|---|---|---|
| 390 px | [Theory anterior](evidence/before-390.png) | [Portada](evidence/after-cover-390.png) · [Esquema y fórmula](evidence/after-circuit-390.png) |
| 768 px | [Theory anterior](evidence/before-768.png) | [Portada EN](evidence/after-cover-768.png) · [Tabla](evidence/after-table-768.png) |
| 1440 px | [Theory anterior](evidence/before-1440.png) | [Portada](evidence/after-cover-1440.png) · [Gráfica de escalado](evidence/after-scaling-1440.png) |

## Migración posterior

1. **ENV-001.** Agrupar sus 28 secciones en capítulos coherentes por cadena de
   automatización. Revisar las siete figuras y reutilizarlas donde coincidan
   proveniencia y propósito. Preservar el identificador de un capítulo solo
   cuando el alcance de aprendizaje sea equivalente.
2. **ENV-003.** Convertir sus cinco secciones y cinco diagramas en una secuencia
   desde enlace físico hasta diagnóstico de intercambio. Revisar topologías,
   textos internos de figuras y rutas de las referencias ES/EN.
3. **ENV-004.** Conservar el itinerario Notebook como lectura de ampliación y
   escribir fundamentos autocontenidos. Validar primero un capítulo con
   esquemas funcionales y ejemplos numéricos. Mantener separada la validación
   de conocimientos de los procedimientos de seguridad.

Cada migración requiere revisión técnica y de derechos, comparación del
manifiesto preview/publish y QA en tres anchos antes de elevar el PR.

**Veredicto.** Validación técnica y visual superada para el piloto editorial
en preview. Aceptación editorial final pendiente de revisión humana y fotografía
técnica con bytes verificables.
