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

## Factual evidence and D2R engineering decisions

Manufacturer ratings, order numbers, electrical capabilities, compatibility,
certifications, measurements and test results require traceable evidence.
Record the official source, document edition or catalog revision, and access date.

D2R may design reference hardware selections, PLC and network configurations,
IP plans, I/O allocations, cabinet layouts, conceptual electrical and pneumatic
circuits, parameters, test protocols and educational requirements. Record the
rationale, assumptions, affected requirements, revision and selection maturity
for each decision. Mark drawings intended for study as conceptual and require
additional engineering and verification before installation or construction.

Use Conceptual, Proposed, Specified and Validated for individual selections.
Specified identifies a selected reference supported by documentation.
Validated additionally requires named evidence and a defined scope.
These statuses are independent of simulator maturity and physical commissioning.

## Engineering Workspace UI V1.0

Engineering Workspace UI V1.0 is the versioned visual authority for all simulators. Its written rules take precedence over the illustrations. Canonical engineering data and observed runtime behavior determine the controls and readings. The UI revision preserves the existing maturity criteria.

[Visual specification](../design/d2r-engineering-workspace-ui-v1/SPECIFICATION.md) · [Acceptance gates](../design/d2r-engineering-workspace-ui-v1/ACCEPTANCE.md)

### Progressive disclosure and tool ownership

Every workspace uses the shared shell and five engineering spaces. Before adding or promoting a persistent control, inventory it as KEEP, ON DEMAND, RELOCATE or REMOVE. Record its engineering purpose, source, equivalent controls and narrow-screen behavior. Preserve engineering records and relationships when changing presentation.

### Final Workspace acceptance

The shared toolbar aligns with the 3D viewport. The common header uses the current site brand, shared language controls and return navigation. Machine maturity and scope belong in Project, the catalog and machine metadata. Diagnostics contains only the read-only PLC Watch. Experience Lab provides eligible exercises under Experience Engine policy. Project contains the bilingual ENG-R02 library and retains the original engineering artifacts.

### Accumulated engineering standard

Review each new machine against the engineering inventory of the existing
reference machines. Compare documents, source artifacts, structures,
procedures and capabilities. Classify each difference as COMMON,
CONDITIONAL, MACHINE-SPECIFIC, GAP or NOT APPLICABLE. Record the evidence
and applicability rationale. A missing required input remains a GAP with
a blocker, even when the current maturity permits a pending state.

Promote reusable improvements into the existing shared implementation,
this Blueprint, the scaffold and acceptance checks. The initializer provides
the current acceptance inventory and launches the shared shell at M0.
Development projects stay outside the publication root until explicit catalog
adoption. Check a freshly generated M0 with the same framework.

Project ZIPs include all original drawings registered in the hardware design
and any separately referenced machine drawing explicitly declared for
handover. Store these originals byte-for-byte, alongside generated ENG
drawings and the applicable historical corpus. Missing declared files block
the complete ZIP. Legacy documents and technology-specific procedures
apply only where their underlying assets, system or evidence exist.

### Documentary sufficiency

Use ten equivalent engineering chapters in ES and EN. Each chapter defines
its purpose, scope, revision, review method, technical application and evidence
limits. Derive BOM, representations of I/O and network details from canonical
records. Document the expected result, decision and evidence required for
operation, troubleshooting and acceptance procedures. Include technology-specific
interfaces and original figures where applicable. Preserve complete historical
inputs with provenance and distinguish them from current design decisions.
Review both implementations before promoting a new documentary requirement.
