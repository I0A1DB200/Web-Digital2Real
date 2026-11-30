# Matriz final del Blueprint V1.0

Evaluación por máquina de los 27 apartados originales. Las decisiones se
refieren al alcance acreditado. **BLOCKED** identifica una dependencia
externa. **NOT APPLICABLE** excluye una comprobación con justificación técnica.

| ID | Requisito original | Implementación y evidencia | Inspection | Cobot | Límite, bloqueo y decisión |
|---|---|---|---|---|---|
| 01 | Misión | Framework, cinco espacios, HW/SW/ENG/DIAG y seis prácticas. [Informe](INFORME-FINAL.md) | PARTIAL | PARTIAL | Aceptar revisión de integración. El cierre depende de 21–25. |
| 02 | Autonomía de ejecución | Commits en feature e integración. PR #22 y #23. | COMPLETE | COMPLETE | Aceptar el alcance ejecutado. El titular decide publicación. |
| 03 | Invariantes D2R | Experience Engine y Notebook conservan su autoridad. [Regresión](evidence/phase78/nominal.json) | COMPLETE | COMPLETE | Aceptar el runtime verificado. |
| 04 | Auditoría y baseline | SHA 3d394cd. [624 pruebas iniciales](evidence/phase78/baseline.txt) | COMPLETE | COMPLETE | Base de comparación reproducida. |
| 05 | Documentación maestra | Blueprint, arquitectura, UX, contenido y QA versionados. [Blueprint](../../00-blueprint/D2R-3D-BLUEPRINT.md) | COMPLETE | COMPLETE | Aplicar las definiciones originales de madurez. |
| 06 | Modelo de aprendizaje | Explore, Operate y Diagnose accesibles. [Recorridos](evidence/phase78/scenarios.json) | PARTIAL | PARTIAL | Aceptar preview contextual. Casos pendientes de revisión técnica y editorial. |
| 07 | Framework compartido | Motor 3D local, contrato, shell, grafo y herramientas compartidos. [Código](../../../Frontend/simulators/framework/) | COMPLETE | COMPLETE | Aceptar reutilización con especificaciones independientes. |
| 08 | Cinco espacios de ingeniería | Simulation, Hardware, Software, Diagnostics y Project visibles en ambos shells. [Regresión](evidence/phase78/nominal.json) | COMPLETE | COMPLETE | Aceptar presencia y navegación. Cobertura de diagnóstico en 13. |
| 09 | Simulation & UX Standard | WebGL, paneles comunes y responsive verificados en casos seleccionados. [QA nominal](browser_qa.py) | PARTIAL | PARTIAL | Quedan auditoría completa de accesibilidad y comprobación cuantitativa de recursos bajo uso prolongado. |
| 10 | Machine Adapter Contract | Adaptador con señales tipadas, lectura y comandos soportados. [Contrato](../../../Frontend/simulators/framework/contract.js) | COMPLETE | COMPLETE | Cobot conserva señales desconocidas. Duración física OB1 de la traza: NOT APPLICABLE. |
| 11 | Hardware Engineering Standard | HW-R01 con BOM, direcciones y referencias. [Informe](INFORME-FINAL.md) | PARTIAL | PARTIAL | Aceptar ingeniería de referencia. Expediente instalado y verificación física BLOCKED sin banco verificable. |
| 12 | Software Engineering Standard | 13 y 27 fuentes SW-R01, grupos y ZIP. [Informe](INFORME-FINAL.md) | PARTIAL | PARTIAL | Aceptar inspección estática. TIA y PLCSIM BLOCKED sin herramienta y banco. |
| 13 | Diagnostics Engineering Standard | Watch, traza, secuencia, eventos, contratos de alarma, dispositivos y seis escenarios. [QA](phase78_qa.py) | PARTIAL | PARTIAL | Aceptar evidencia web. Historial de reconocimiento/rearme y diagnósticos físicos pendientes o sin observabilidad. |
| 14 | Project Engineering Standard | Siete planos y diez capítulos ES/EN por máquina. [Evidencia ENG](evidence/phase56/) | PARTIAL | PARTIAL | Aceptar expediente conceptual. Protocolos FAT, SAT y Safety pendientes de ejecución externa. |
| 15 | Trazabilidad | Grafo tipado con canal, PLC, planos, escenarios, Experiences y pruebas. [Métricas](evidence/phase78/validator.txt) | PARTIAL | PARTIAL | Aceptar enlaces auditados. Revisar nodos abiertos y relaciones indirectas conservando el censo ENG-R01. |
| 16 | Integración con Notebook | Enlaces bilingües verificados contra catálogo generado. [Validador](../../../scripts/validate-d2r-3d.mjs) | COMPLETE | COMPLETE | Aceptar navegación y fuente documental única. |
| 17 | Migración Inspection Cell | Siete fases, 4 OK/3 NOK, AUTO/PIEZA, FIN DE PIEZA, RESET HMI y SIM. [Regresión](evidence/phase78/nominal.json) | COMPLETE | NOT APPLICABLE | Aceptar migración de Inspection. |
| 18 | Migración Cobot | 204 scans, 42 órdenes, seis cajas, 24 fuentes históricas y señales desconocidas. [Pruebas](../../../scripts/tests/d2r3d.test.mjs) | NOT APPLICABLE | COMPLETE | Aceptar reproducción nominal y conservación de fuentes. |
| 19 | Manifest y contratos de datos | Espacios, niveles, revisiones y grafo comprobados. [Validador](../../../scripts/validate-d2r-3d.mjs) | COMPLETE | COMPLETE | Aceptar contratos de referencia con M1 vigente. |
| 20 | Template futuros simuladores | Generador y tercer proyecto estructural con caso fuera del catálogo. [Plantilla](../../templates/d2r-3d/README.md) | COMPLETE | COMPLETE | Aceptar reutilización contractual. El tercero carece de máquina operativa por diseño. |
| 21 | QA & Publication Standard | Tests automáticos, auditoría publish y protección Pages en PR #23. [Evidencia](evidence/phase78/) | PARTIAL | PARTIAL | Aceptar candidata para revisión. Publicación pendiente de aprobación y controles del entorno real. |
| 22 | Pruebas obligatorias | Node, Chromium, regresión y recorrido de prácticas. [Resultados](evidence/phase78/) | PARTIAL | PARTIAL | Quedan pruebas industriales, accesibilidad exhaustiva y perfil de memoria. |
| 23 | Seguridad y propiedad intelectual | Three.js local, MIT e integridad comprobados. Proyección pública controlada. [Informe](INFORME-FINAL.md) | PARTIAL | PARTIAL | Revisar contenidos y licencias con el titular. Cabeceras de producción BLOCKED sin despliegue. Práctica libre inspectable al distribuirse. |
| 24 | Orden de ejecución | Fases documentadas y regresiones por baseline antes de la integración. [Informe](INFORME-FINAL.md) | COMPLETE | COMPLETE | Aceptar el orden de las fases y la separación de PRs. |
| 25 | Definition of Done | Candidata versionada con limitaciones. [PR #23](https://github.com/I0A1DB200/Web-Digital2Real/pull/23) | PARTIAL | PARTIAL | Mantener abierto hasta cerrar requisitos obligatorios aplicables. |
| 26 | Informe final obligatorio | Informe A–U con resultados y estados diferenciados. [Informe](INFORME-FINAL.md) | COMPLETE | COMPLETE | Entregado para revisión independiente. |
| 27 | Instrucción final | Entrega por PR y evidencia, con decisión de publicación pendiente. [PR #22](https://github.com/I0A1DB200/Web-Digital2Real/pull/22) | PARTIAL | PARTIAL | Aceptar revisión de la candidata. Cierre definitivo pendiente. |
