# ENV-004 — informe de aceptación de ingeniería y cierre de QA

**Fecha:** 30 de noviembre de 2026. **Environment:** Industrial Electrical Systems, EE-0031…EE-0040. **Rama:** `work-ee0038-real-asset-first`. **Base:** `36f3db5b9aa26622c93bbaf6a679abc590296e8f`. **Commits de este pase:** ninguno. **Push/merge/deploy:** ninguno. **Recomendación:** **NO-GO para aceptación técnica y publicación**; preview local funcional y auditable.

## Estado real

Los diez casos están integrados en ENV-004, con cinco etapas, quince opciones y seis registros de evidencia por caso; son diez hotspots y 50 decisiones correctas/100 alternativas incorrectas en conjunto. Los 75 PNG registrados tienen hash, dimensiones, ruta y alt/caption ES/EN comprobados: 65 visibles y 10 ocultos por razones técnicas. Los diez YAML conservan `metadata.status=technical_review` y `private.technical_validation.status=pending`; el inventario de publicación permanece `false`. El paquete `publish` contiene únicamente EE-0001/0002 y **cero** Experiences/entornos de ENV-004.

No hay actas de medida de máquina real ni diez planos/netlists aprobados. La revisión documental anterior identifica las hipótesis que aún se deben cerrar; los nuevos esquemas y registros son material didáctico, no certificados de equipos. La matriz [ENV004_ACCEPTANCE_MATRIX.json](ENV004_ACCEPTANCE_MATRIX.json) asigna `PASS` solo a QA funcional; coherencia eléctrica, seguridad integral, didáctica editorial, derechos y calidad visual de publicación quedan en `HUMAN REVIEW REQUIRED` donde faltan datos.

| Caso | Medios visibles / ocultos | Situación para aceptación |
|---|---:|---|
| EE-0031 | 6 / 0 | Dos sustituciones resueltas; capacidad dinámica PS1, topología e identificación TIA pendientes. |
| EE-0032 | 5 / 0 | Inferencia sobre S0 precisada; plano, retorno y contacto F2 por validar. |
| EE-0033 | 6 / 0 | Corrientes coherentes con sobrecarga; relé/curva, carga y criterio de cierre pendientes. |
| EE-0034 | 6 / 0 | Modelo calculado 400/200/200 explícito; hardware/ensayo del polo requieren validación. |
| EE-0035 | 7 / 0 | Corto del cable Y2 ilustrado; conmutación y alcance de protección selectiva pendientes. |
| EE-0036 | 7 / 0 | Retorno abierto coherente, texto físico precisado; ficha de medida/retorno pendientes. |
| EE-0037 | 7 / 0 | NO/NC coherente para el componente supuesto; ficha de contactos y tabla funcional pendientes. |
| EE-0038 | 7 / 0 | Contexto Notebook sustituido; referencia mecánica y geometría de bornas pendientes. |
| EE-0039 | 6 / 6 | Valores canónicos preservados; puntos de medida y originales físicos ocultos pendientes. |
| EE-0040 | 8 / 4 | HMI/lectura de aislamiento no sustentados ocultos; acta del equipo y localización pendientes. |

## Correcciones ejecutadas

1. **EE-0031:** ART-004 activo pasa a un extracto determinista con la tensión medida en los propios bornes +24/0 de PS1. ART-006 deja de sugerir una sustitución de fuente por 10 A; expresa la recuperación del caso sin inventar referencia de equipo. Los originales se guardan bajo `media-source/final-acceptance/`, con hashes y fuentes SVG. ART-005 activo ya contiene 1,20/6,70 A; se corrigió la descripción de la incidencia histórica, sin declarar probada la dinámica de PS1.
2. **EE-0032:** «continuidad funcional» se redujo a ausencia de caída de tensión observada en S0 en ese estado. Se indica que esto no certifica el contacto bajo carga. ES/EN, fuente editorial, traza e inventario de hashes se actualizaron sin cambiar la opción correcta.
3. **EE-0036:** se sustituyó «acoplamiento a través de la bobina» por conducción a través de la bobina con instrumento de alta impedancia. El modelo de retorno y los valores 24/24/0 no cambiaron. Se actualizaron ES/EN, fuentes y manifiesto.
4. **EE-0038:** ART-001/002 activos ya no copian el transportador de Notebook con derechos desconocidos. Se produjo una ilustración sintética original sin imagen de referencia y una derivación local de dirección relativa; se archivaron el original nuevo y las versiones anteriores. No hay potencia, placa, estrella/triángulo ni sentido absoluto inventados.
5. **Tooling:** el build `publish` se escribe de forma separada en `.build/experience-engine-publish` y no reemplaza `Frontend/generated/experience-engine`, que usa `preview`. Se añadió prueba de regresión concurrente. El Experience Engine, el frontend y el workflow de despliegue no se modificaron.

Las decisiones particulares y relación entre original/derivado se detallan en [ENV004_CHANGELOG.md](ENV004_CHANGELOG.md), `media-source` de cada caso y [ENV004_MEDIA_AUDIT.json](ENV004_MEDIA_AUDIT.json). Los seis candidatos de biblioteca se catalogaron sin declararlos aprobados. Los originales ocultos de EE-0039/0040 siguen disponibles para un futuro expediente; ninguna imagen se reactivó por mera aprobación visual.

## Auditoría técnica transversal

- **Medidas y causalidad:** EE-0031 demanda declarada 1,2+5,5=6,7 A frente a 5 A nominales; esto no basta para demostrar limitación de corriente sin curva/duración. EE-0033 4,5/4,4/4,6 A se interpretan respecto a 3,2 A de placa en el estado descrito, sin asignar curva de disparo. EE-0034 400/200/200 solo es válido bajo las hipótesis calculadas escritas. EE-0036 A1=A2≈24 V respecto a barra implica A1−A2≈0 V. EE-0039 24,1−16,9=7,2 V de caída total; 6,8 V en X4:12 con 1,4 A equivale a ≈4,9 Ω y ≈9,52 W en ese estado. Los 0,4 V restantes y el significado de «sin carga» siguen requiriendo ficha.
- **Seguridad:** las opciones correctas no instruyen al alumno a puentear protecciones, usar PE como retorno ni medir aislamiento energizado. Las ilustraciones no autorizan una intervención real. Las decisiones invasivas están contextualizadas como inspección/ensayo aislado; los riesgos y criterios completos de cada instalación necesitan su procedimiento aprobado. En EE-0040 se preserva la separación L/N por RCD1 y PE independiente; 500 V/0,18 MΩ de un original aportado no se usan como resultado validado.
- **Secuencia didáctica:** Playwright verificó que ninguna evidencia oculta se solicita prematuramente, que D5 precede al cierre, que 10 elecciones incorrectas por flujo permiten reintentar y que el reset revoca lo adquirido. Algunas situaciones textuales guían la deducción antes de la decisión; esto está señalado para revisión editorial y no se confundió con QA funcional.
- **Notebook:** solo `article-001`…`article-008` están activos. Se conservaron 55 referencias históricas a `article-009`…`article-033`; no se crearon enlaces falsos ni se reactivaron notas. Véase [ENV004_OPEN_ISSUES.md](ENV004_OPEN_ISSUES.md).

## QA ejecutado y evidencia

| Control | Resultado observado |
|---|---|
| Suite completa `node --test` | **606/606 PASS**, 0 fallos; log `logs/full-tests-pass.log`. |
| Regresión de build concurrente | **11/11 PASS** en suite focal; preview y publish conservaron catálogos independientes y completos. |
| Validación Source Library | **PASS**, 65 registros de fuente y 7 organizaciones de autoridad. |
| Playwright/Chromium | **40/40 recorridos completos**: 10 EE × ES/EN × 1440/390 px; **400** reintentos de opciones incorrectas. |
| Browser: navegación y medios | Diez hotspots, progreso D1–D5, reset, cambio de idioma, zoom y carga de **75** recursos registrados comprobados. Ninguna carga anticipada de los 10 ocultos; **0 errores HTTP y 0 de consola**. |
| Build preview | 40 Experiences y 4 entornos, incluidos EE-0031…0040 y ENV-004. |
| Build publish | 2 Experiences, 0 entornos; **0** EE-0031…0040. |
| Hashes/localización | 75/75 ficheros activos/archivados de registro verificados contra inventario, dimensiones y alt/caption ES/EN. |
| `git diff --check` | PASS (registrado en resultados de QA). |

El primer pase completo falló 4/606 por aserciones que exigían los bytes/estado anteriores de EE-0031. Tras actualizar las pruebas para exigir **hash del ZIP + hash del derivado + original archivado**, el siguiente pase fue 606/606. Un pase posterior falló 4/606 porque las pruebas de preservación mantenían hashes editoriales previos de EE-0032 y texto previo de EE-0036; se actualizó el inventario de revisión sin relajar los invariantes de IDs, lógica y secuencia. El pase final es el indicado en la tabla. Los logs de fallos iniciales se conservan junto al log final para que el historial de QA sea auditable.

Los resultados detallados de las 40 ejecuciones están en [ENV004_BROWSER_QA.json](ENV004_BROWSER_QA.json); las capturas representativas de las diez Experiences están en `screenshots/`. Las pruebas comprueban la presentación renderizada, no avalan la instalación física ni el derecho a publicar los originales.

## Derechos, arquitectura y limitaciones

El inventario [ENV004_MEDIA_AUDIT.json](ENV004_MEDIA_AUDIT.json) distingue autor conocido/desconocido, fuente original y hash cuando existe, tipo de modificación, derechos documentados y autorización de publicación (`false` para cada recurso). Los PNG aportados por el usuario y varios derivados carecen de cesión o licencia comercial independiente en el repositorio. La ilustración nueva de EE-0038 elimina la dependencia del Notebook, pero no reemplaza el examen de términos y QA visual humano. Las fotografías candidatas en Commons no se descargaron: el entorno devolvió 403 y su control de red no quedó habilitado; no se eludió esa restricción.

La corrección concurrente pertenece a herramientas de empaquetado. No modifica rutas, respuestas, evaluación, autenticación ni infraestructura comercial. El workflow de Pages llama a `--mode=preview`; su ruta sigue siendo la existente. La biblioteca visual registra candidatos con estados restringidos, no una colección de assets certificados.

## Intervención humana necesaria y dictamen

[ENV004_OPEN_ISSUES.md](ENV004_OPEN_ISSUES.md) aporta por cada caso y bloque transversal: asset, observación concreta, razón del bloqueo, alternativas, recomendación y decisión exacta del Architect. Prioridad: diez fichas de plano/medida y cierre, expedientes de derechos por asset, decisión editorial de Notebook y validación de geometría física/medios ocultos. Ninguna de esas aprobaciones puede deducirse de un PASS de navegador.

**NO-GO** para aceptación definitiva o publicación. **GO limitado** para revisar el preview local y el ZIP consolidado de fuentes/medios/QA. No se hizo commit, push, merge ni deploy. El ZIP y `SHA256SUMS.txt` están en `/workspace/deliverables/`; sus rutas de origen quedan en el manifiesto del paquete. Los archivos previos no relacionados del working tree se preservaron.
