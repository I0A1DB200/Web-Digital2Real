# D2R 3D UX Standard V1.0

Use a scene-led layout with dark D2R surfaces, orange selection accents,
consistent space order and legible context on desktop, tablet and mobile.
Engine controls expose only real capabilities. START/STOP, HMI reset, model
reset, replay, pause, step and Safety controls have distinct meanings.

Provide focus indicators, textual machine states, keyboard-accessible
controls, stable panel selection and context when returning from documents.
Show available, partial, pending, not applicable and unsupported states.
Localize the learning and engineering surface in Spanish and English.
Where a source is retained in its original language, identify its status.

Orbit, zoom, pan, Home, focus, presets, fullscreen, industrial/technical
views and object selection follow one interaction contract. Safety and
machine logic are independent of the view. On WebGL failure show a readable
recovery message and preserve supporting engineering access when possible.
Viewer disposal releases frame callbacks, resize observation, input handlers,
GPU resources and context-bound services when the page exits.

## Engineering Workspace UI V1.0

Engineering Workspace UI V1.0 defines one header, machine status and controls around the 3D scene, hardware and PLC explorers, a single PLC Watch in Diagnostics, and a flat Project library. Narrow screens use a persistent compact space selector and local scrolling for dense content.

[Visual specification](../design/d2r-engineering-workspace-ui-v1/SPECIFICATION.md) · [Acceptance gates](../design/d2r-engineering-workspace-ui-v1/ACCEPTANCE.md)

### Progressive disclosure and tool ownership

Apply progressive disclosure before adding panels. Keep the scene and essential commands in Simulation. Hardware starts with the selected component and a compact record. Software starts with the tree and source. Diagnostics contains only PLC Watch and shows references after selection. Project is the document library. Use the approved mockups for visual language within these limits.

Match the Simulation toolbar's column and width to the 3D viewport. Reuse shared camera icons and controls, and keep machine-specific views where they aid an industrial task. Use the existing corporate brand asset, a compact return control and the shared ES/EN selector. Resolve ordinary presentation names from canonical registries, keep graph keys for linking, and offer 3D location where geometry exists. Keep M1 and limitations in Project and the catalog. Watch supports search, datatype filtering, selection, explicit runtime controls and contextual details. Distinguish unavailable and unknown observations from measured Boolean and numeric values.
