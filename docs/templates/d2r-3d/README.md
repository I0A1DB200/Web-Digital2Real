# D2R 3D Simulator Template

Run `node scripts/init-d2r-3d.mjs <new-directory>` from the repository. Use
`manifest.yaml` to plan scope, then create a runtime ES module manifest from
confirmed capabilities. The runtime manifest is canonical after adoption.
The scaffold shares the production contract without requiring changes to it.
The repository's example fixture remains outside the browser publication root.

| Directory | Source to populate |
| --- | --- |
| requirements | Stable requirement IDs and acceptance cases |
| scene, simulation | Selectable objects, camera poses and read-only adapter |
| hardware, electrical, pneumatic, mechanical, networks | Verified components and drawings with stated maturity |
| plc, hmi | Canonical sources, conceptual names and evidence scope |
| references | Typed graph linking hardware, runtime signals, sources and evidence |
| diagnostics | Signal provenance, sequence and observed events |
| documentation, commissioning | Dossier 00–09 and test procedures |
| locales, tests | ES/EN content and deterministic regressions |

Pick the model from the evidence available. Record capabilities, provenance
and limitations before mounting the shell. Use the existing Notebook and
Experience Lab for knowledge and assessment. Run the validator and standard
QA before proposing catalog registration. See the repository's
`docs/00-blueprint/D2R-3D-BLUEPRINT.md` and
`docs/02-standards/D2R-3D-QA-CHECKLIST.md`.

Validate the generated project graph with `validateProject(adapter)`. The
shared shell accepts the exported `project` alongside content and trace.
Keep runtime signal IDs and object IDs owned by the adapter.

The initializer copies the synthetic `hardware/design.mjs` fixture.
Replace its declared design entries with the project's selections and
official references. Attach the design to the engineering graph and use
the shared Hardware Explorer, Configuration, Devices & Networks and I/O
views. Keep fixture values and addresses out of production machines.

The initializer generates a synthetic software project in
`software/project.mjs`. Validate the source declarations, instance DB,
OB1 call, dependencies and tag bindings before adding the common software
view. Keep historical and newly authored source packages separately
downloadable when the project has a historical PLC baseline.

The initializer creates the ENG-R01 dossier fixture in
`documentation/engineering-project.mjs`. Replace the study drawings,
requirements and seven protocol categories with the project's real scope.
The viewer and ZIP consume the same records. Keep proposals and observed
results separately labeled and check the typed graph before publication.

## Diagnóstico contextual

`diagnostics/project.mjs` configura monitor de secuencia, alarmas de diseño y
dispositivos. Registra las instantáneas de cada caso con identificador,
máquina, revisión, Experience, síntoma ES/EN, una lectura inicial y
referencias verificadas por el grafo. Modela una lectura desconocida con
`null`. Conserva las decisiones, comprobaciones y condiciones de recuperación
en el contenido del Experience Engine. Ejecuta el empaquetador preview y
el validador para verificar el contenido. Mantén los casos de desarrollo
fuera del catálogo publicado hasta completar revisión técnica y editorial.
