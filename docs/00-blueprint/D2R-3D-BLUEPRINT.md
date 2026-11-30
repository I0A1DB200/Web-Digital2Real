# D2R 3D Blueprint V1.0

Consolidated from the owner-approved contract dated 30 November 2026.
This standard governs simulator infrastructure in the [Engineering OS](../01-architecture/D2R-ENGINEERING-OS-ARCHITECTURE.md).
Notebook owns reusable knowledge. Experience Engine owns diagnosis exercises,
scoring and progression. The simulator surfaces read-only engineering context
and the interactions supported by its model.

Every simulator offers the same five engineering spaces in the same order:
Simulation, Hardware Engineering, Software Engineering, Diagnostics and
Project Engineering. Explore, Operate and Diagnose are accessible without
unlocking. Hardware, code, project material and diagnosis align to the model
and the available evidence. Authoring PLC code, modifying hardware freely
and a separate Engineer level are outside V1.

The [architecture](../01-architecture/D2R-3D-ARCHITECTURE.md) specifies
runtime ownership. The [UX standard](../02-standards/D2R-3D-UX-STANDARD.md),
[content contract](../02-standards/D2R-3D-CONTENT-CONTRACT.md) and
[QA checklist](../02-standards/D2R-3D-QA-CHECKLIST.md) define acceptance.
Use the [template](../templates/d2r-3d/README.md) for new machines.

M0 Development, M1 Prototype, M2 Engineering Preview and M3 Release are
engineering maturity states, separate from Explore, Operate and Diagnose.
M3 requires evidence for all applicable release controls, bilingual content,
technical review and explicit publication approval. A simulation result
establishes only what was observed in the model under test.
