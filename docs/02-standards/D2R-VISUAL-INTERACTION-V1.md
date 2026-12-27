# Digital2Real — dirección visual e interacción V1 (candidato)

Clasificación: ARCHITECTURE / presentación y NOTEBOOK / interacción. Deuda de
consistencia visual y respuesta táctil; no cambia el modelo de contenido, los
contratos de evaluación, las señales ni las reglas de las máquinas.

## Criterio rector
Mood board V1 aprobado el 27/12/2026: precisión industrial + editorial
contemporánea + software premium. Logo V4 intacto; negro #050505, grafito
#0E1116, blanco roto #F2F0EC, cobre #B36002, cian técnico #2BC4DF.
IBM Plex Sans; monoespaciada para datos. Cobre luminoso #EFA660 para etiquetas
legibles sobre grafito; cian reservado a señales, no decoración. Fotografías
aprobadas sin sustituirlas. Planos, teoría y simuladores no comparten contenido.

## Interacción
Referencia: [Apple Design, Emil Kowalski](https://github.com/emilkowalski/skills/tree/main/skills/apple-design)
(criterios adaptados, no identidad Apple ni dependencia nueva).
- Confirmación visual al pulsar; la acción sigue ocurriendo en el evento click.
- Carrusel: seguimiento directo de arrastre horizontal, proyección limitada de
  velocidad reciente y cancelación ante scroll vertical. Flechas, teclado y
  enlaces siguen siendo alternativas; no bloquear la interacción durante
  transiciones.
- Profundidad limitada a superficies, estados y navegación; no animar la
  representación de mediciones ni ocultar estado.
- Respetar prefers-reduced-motion; contraste, foco visible, objetivos táctiles.
- Una familia de superficies y controles, sin librerías nuevas ni nuevos
  recursos gráficos pesados.
- Validar Safari iPhone real antes de publicación, además de Chromium.
- Mi D2R (privado) se revisa por separado: no exportar funciones, datos ni
  incidencias protegidas a los artefactos públicos.

## Puerta de release
Ensayo en rama aislada. Revisar la interfaz y la respuesta a gestos, probar
el build publish y preservar la separación de accesos. Sin merge ni despliegue
hasta autorización expresa y la compuerta de publicación habitual.
