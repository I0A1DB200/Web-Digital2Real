# QA y aceptación visual — UI V1.0

La aceptación exige evidencias reales y revisión humana; pasar CI no equivale a aprobación visual.

## Puertas de aceptación

| ID | Criterio | Evidencia requerida |
|---|---|---|
| UI-01 | Un shell y componentes compartidos para ambas máquinas | Inventario de módulos y rutas, revisión de imports y plantilla tercera máquina |
| UI-02 | Cabecera y cinco espacios idénticos en estructura | Comparativa lado a lado, capturas de ambos simuladores |
| UI-03 | Simulation con 3D dominante y controles reales no tapados | Capturas y pruebas de mandos/cámara, móvil y desktop |
| UI-04 | Hardware seleccionable y trazabilidad preservada | Ida/vuelta objeto, ficha, canal, tag y plano |
| UI-05 | Software de solo lectura, fuentes reales | Copia, búsqueda, descarga, ZIP histórico, tipos y referencias |
| UI-06 | Diagnostics sin saturación, procedencia y capacidades correctas | Watch compartido, control explícito de ejecución, filtros y estado desconocido |
| UI-07 | Project como lista de descargas | Archivos reales 00–09, tamaños/formatos, ZIP, enlaces profundos |
| UI-08 | Responsive sin solapamientos ni pérdida de funciones | Capturas y bounding boxes de controles, viewport/rotación/scroll |
| UI-09 | Estado y foco preservados | Cambio de espacio/idioma, retorno, teclado, cierre, WebGL |
| UI-10 | Operación nominal preservada | Inspection 7 fases y 4/3, mandos; Cobot 204 scans, 42 órdenes, 6 cajas |
| UI-11 | No exposición nueva de contenido ni evaluaciones | Auditoría preview/publish, seguridad, workflows |
| UI-12 | Blueprint y plantilla actualizados | Diff normativo y tercera fixture fuera de catálogo |

## Matriz de capturas mínima propuesta

Para cada máquina, cada uno de los cinco espacios: escritorio (1440×900), tablet (1024×768), móvil (390×844). Total 30 capturas de referencia como objetivo de evidencia. Añadir Simulation en móvil estrecho (320 px), tablet vertical, landscape, panel abierto/cerrado, código largo, plano y error/estado desconocido. Comprobar ES/EN; capturas adicionales donde se detecten diferencias. No exigir captura si navegador no disponible: registrar bloqueo y no declarar validación. WebKit de escritorio o emulación no sustituye prueba Safari/iPhone real; documentar ambos por separado. El propietario realizará la prueba real antes de aceptar.

## Pruebas funcionales y visuales

- Reproducir baseline de repositorio real antes de editar. Ejecutar suite completa, validador, browser QA y CI al finalizar. Registrar resultados y comandos, sin inventar cifras.
- Detectar duplicación de navegación, overlays que interceptan mandos, overflow horizontal de página, botones inaccesibles bajo barras fijas, títulos truncados sin alternativa y foco perdido. Las pruebas deben comprobar el estado abierto y cerrado, no solo carga inicial.
- Probar ciclos nominales, estado de máquina al navegar, selección desde referencias, cámara y recuperación de contexto, descargas con contenido e integridad, regreso al catálogo, idioma, teclado y gestos táctiles disponibles.
- Preservar las seis prácticas y sus restricciones, contexto de solo lectura y progreso; no hacer pública la evaluación en revisión por facilitar pruebas.
- Comparar visualmente contra referencias aprobadas, no mediante pixel-diff contra renders generados. Verificar igualdad del shell entre máquinas mediante estructura, tokens, dimensiones y componentes compartidos; documentar diferencias de capacidades.
- Probar compilación de artefactos preview/publish, filtrado, dependencias, licencia, permisos y seguridad de workflows. No publicar automáticamente.

## Informe de entrega

Por máquina y espacio, registrar PASS / FAIL / BLOCKED / NOT APPLICABLE, evidencia y limitación. Incluir capturas antes/después, lista de UI heredada retirada, arquitectura común, cambios normativos, prueba de plantilla, resultados automáticos, revisión de seguridad, hash, rama, PR, estado CI y forma reproducible de ejecutar la candidata. Indicar diferencias justificadas respecto a las maquetas. No cambiar madurez global por este trabajo. Mantener pendiente la aceptación visual del propietario y toda verificación física no realizada.
