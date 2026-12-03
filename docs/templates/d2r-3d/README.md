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

## Engineering Workspace UI V1.0

Usa `workspace.mjs` para montar el shell compartido. Entrega al shell el título
ES/EN, una región de escena, lecturas de estado y controles disponibles en la
máquina. Omite las capacidades inexistentes. Conserva los nodos de cámara y los
controles durante la navegación. Define la pausa segura y el enfoque desde
referencias. Las vistas de ingeniería deben consumir los registros canónicos.

La fixture `workspace.html` se ejecuta desde la raíz de un servidor HTTP local
en `/docs/templates/d2r-3d/workspace.html`. Es un tercer proyecto estructural
M0 que comparte el shell y queda fuera del catálogo. La especificación aprobada
gobierna la composición de los cinco espacios. [UI V1.0](../../design/d2r-engineering-workspace-ui-v1/SPECIFICATION.md)

For Home View, provide framing volumes around the installed geometry and
exclude grounds, grids and decorative assets. Feed the canonical hardware
and software records to the shared explorers. Keep Watch references in the
inspector and project rows limited to downloads.

### Progressive disclosure and tool ownership

New tools require a teaching objective, an owner space, a source, a check for equivalents, a visibility decision and a mobile layout. Declare the core status nodes as statusSummary. Supply full technical content through the existing disclosures and contextual navigation. Demonstrate the default view and the route to advanced data in browser QA.

### Final Workspace acceptance

Use the common shell for the viewport-aligned toolbar, header, camera controls and read-only PLC Watch. Supply adapter operations for a supported explicit resume from Watch. Keep learning cases in Experience Lab. Resolve visible Hardware names from canonical records and retain traceability keys internally. Provide the ten ENG-R02 chapters in Markdown and PDF for ES and EN, with technical sufficiency reviewed against their evidence. Generate the integrity index with the PDF renderer and preserve original files in Project. An incomplete archive must report the missing artifact.

### Accumulated baseline

Generate the project outside `Frontend` with a lowercase, hyphenated directory
name. The initializer assigns that name as the machine ID, starts the
capabilities at M0 and copies `acceptance.json` with the accumulated baseline.
An HTTP server rooted at a directory containing both the checkout and the
generated project can open its `workspace.html` and resolve the shared shell.
Keep the acceptance criteria. Record applicability, states, evidence and
blockers as engineering inputs become available.

Register original drawings in HW design. For original drawings outside that
registry, pass an explicit `originalDrawings` list to the shared Project library.
Check their exact bytes in the ZIP alongside the generated drawings and
applicable historical artifacts. The synthetic fixtures are structural examples
with no physical evidence. Pending criteria apply until supported by evidence.

### Documentary consolidation

Generated projects inherit `documentation/plan.json` and
`documentation/chapter-source.mjs`. Build the dossier from the scaffold's
hardware and software records, write the ten Markdown chapters to
`es/00.md`–`09.md` and `en/00.md`–`09.md` using `draftChapter`, and render
with `python scripts/render-eng-r02.py --folder <dossier> --maturity M0`.
Use ReportLab, Inkscape and DejaVu Sans. Set the project scope and technical
review sections from evidence before proposing promotion. The example
records remain synthetic and the generated project remains excluded from
publication.
