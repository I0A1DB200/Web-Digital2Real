# D2R Engineering Workspace UI V1.0 — especificación visual

**Estado:** seis referencias aprobadas por el propietario; implementación y aceptación real pendientes. Las imágenes representan composición, no especificaciones industriales.

## Identidad y sistema de diseño

Minimalismo industrial, fondo negro corporativo, naranja limitado a selección y acción principal, jerarquía tipográfica y espaciado consistente. Reutilizar logo, tipografía e iconos corporativos reales; no introducir iconos de usuario, ayuda o ajustes sin función. Paleta de referencia (contrastar con tokens existentes antes de fijar): fondo #0B0D10, panel #14171C, separador #252A31, acento #F29440, texto #E9EDF2, secundario #929BA7. Verde y rojo reservados a semántica de estado, no decoración. Radio 6–8 px orientativo, separadores discretos, sombras mínimas. Texto y controles legibles, no colores como único indicador de estado. Sin grandes bloques naranja ni marcos innecesarios. Un componente visual común por función.

## Shell común

Cabecera única con identidad D2R, retorno al catálogo, máquina activa, cinco espacios (Simulación, Hardware, Software, Diagnóstico, Proyecto) y selector ES/EN común. Evitar repetir cabecera del iframe y de la máquina; conservar integración con web y accesibilidad. El título de máquina puede estar en la región de contenido si facilita jerarquía, sin duplicarlo. Navegación siempre identificable, activa en naranja. Los tres niveles Explore/Operate/Diagnose se presentan con contexto, sin otra barra primaria permanente. Cada vista tiene una tarea central, herramientas contextuales y paneles opcionales. No ventanas flotantes permanentes, tarjetas dentro de tarjetas o menús heredados duplicados.

## Referencias aprobadas y límites

| Archivo | Composición normativa | Adaptación obligatoria |
|---|---|---|
| 01_Simulation.png | 3D dominante, estado lateral compacto, barra inferior agrupada; desktop y móvil | No robot en Inspection; AUTO/PIEZA real, no MAN. Cobot replay, no control físico. Separar reset HMI y SIM. No controles ni cuentas ficticias. |
| 02_Hardware.png | Árbol de componentes, 3D seleccionado, ficha lateral, pestañas inferiores | HW-R01 real; no copiar sensor, asignación, dimensiones, pinout o PDF ilustrados. |
| 03_Software.png | Árbol PLC, visor fuente, información lateral, pestañas de variables/llamadas/referencias | SW-R01 real; solo lectura, verificación estática no compilación; no inventar OB, LAD/FBD, direcciones ni líneas. |
| 04_Diagnostics.png | Menú compacto, Watch principal, traza plegable, resumen lateral | No copiar telemetría/alarma ilustrativa. Secuencia, dispositivos y Experiences accesibles. Mostrar instrumentos bajo demanda. |
| 05_Project.png | Biblioteca de descargas con título e imagen, lista única | Mantener capítulos 00–09 ENG-R01 reales, formatos y tamaños reales, ZIP. Sin visor permanente ni gestión de aprobación. |
| 06_Responsive.png | Tablet horizontal y móvil vertical, mismo lenguaje visual | Aplicar a todos los espacios; no copiar nombres/archivos ficticios. Navegación y controles accesibles sin ocultar funcionalidad. |

## Distribución por espacio

Simulation: en escritorio, objetivo aproximado 80/20 del área útil para 3D/estado, no ratio rígido. Panel de estado plegable. Barra inferior única y grupos diferenciados Máquina / Simulación / Vista, según capacidades. Contadores en estado. Eventos y ayuda bajo demanda. En móvil, escena visible y acciones en flujo fuera del canvas. No menú lateral en Simulation.

Hardware: árbol a izquierda, escena o configuración seleccionada al centro, ficha compacta a derecha; zona inferior contextual por pestañas, no todos los paneles simultáneos. Selección bidireccional con grafo. Visor de planos accesible contextual. Si no existe geometría, abrir ficha sin fingir selección.

Software: árbol, código, detalle, pestañas de información. En pantallas estrechas, árbol y código son vistas sucesivas con retorno, sin perder selección. Fuente monoespaciada, scroll local, números de línea. Descargas reales. El estado de validación visible debe corresponder al artefacto.

Diagnostics: PLC Watch por defecto, un instrumento principal. Trazas, secuencia, alarmas/eventos, dispositivos y Experiences seleccionables. Resúmenes opcionales y plegables. Mantener procedencia/calidad visibles o accesibles en la fila. Sin datos/acciones ficticios. Los casos en revisión siguen sujetos a las reglas de publicación.

Project: lista plana, sin paneles laterales, estados de aprobación o visor permanente. Cada fila: título real, formato, tamaño si conocido, descarga; paquete completo destacado sin duplicar archivos. Mantener vínculos profundos mediante ancla/descarga o vista contextual de planos existente, no perder grafo. PDF si generado y comprobado; formatos reales en otro caso. No inventar metadatos.

## Responsive

Los umbrales de 768 px de la maqueta son orientativos, con decisión final basada en espacio disponible. Propuesta de ensayo: 320, 375, 390, 430, 768, 1024, 1280, 1440 y 1920 CSS px; tablet en ambas orientaciones. No se exige mostrar tres columnas si no caben. Usar regiones grid/flex compartidas, min-width:0, viewport dinámico y safe areas. Móvil: menú compacto persistente con espacio activo, acciones táctiles de aproximadamente 44 CSS px o más cuando sea viable, navegación por niveles, detalle de código/planos en vista amplia. No arrastrar una interfaz de escritorio comprimida. Las tablas extensas tienen scroll local o vista adaptada y conservan la información. No ocultar acciones detrás de barras del navegador. Evitar scroll anidado innecesario. Probar rotación y gesto de zoom/orbita cuando soportado; ayudas para ratón y táctil diferenciadas.

## Alcance del diseño

Las maquetas son ilustraciones generadas, no prototipos interactivos ni mediciones de píxeles obligatorias. La equivalencia exigida es estructural, de componentes y semántica visual, no copia literal del render ni de datos. No usar capturas como interfaz. Las decisiones de implementación menores (breakpoints, tamaños de columnas y tokens finales) se justifican y documentan. Una sola plantilla de presentación; las máquinas conservan sus capacidades y datos.
