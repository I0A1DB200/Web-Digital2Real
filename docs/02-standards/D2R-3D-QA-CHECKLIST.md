# D2R 3D QA Checklist V1.0

| Review | Required evidence |
| --- | --- |
| Architecture | Manifest compatibility, third adapter reuse, model capability checks and bidirectional reference integrity |
| Functional | Compare baseline and result for nominal operation or replay, entry points, navigation, controls and return context |
| Engineering | Source and scope of hardware, drawings, signals, times, safety and claims |
| Software | Unit/contract checks, reference source and generated ZIP parity, TIA evidence only where obtained |
| Documentation | ES/EN dossier, revision, readable drawings, commissioning procedure and evidence |
| Visual and UX | Chromium desktop/tablet/mobile, keyboard and focus, color-independent states, console, network, WebGL context loss and resource lifecycle |
| Security and publication | Review license and origin, runtime exposure, no credentials, previews and production eligibility |

Run `node scripts/validate-d2r-3d.mjs` and
`node --test scripts/tests/d2r3d.test.mjs`. Run the existing project tests
and package generators. The Pages build gates publication on the automated
3D contract checks. Technical acceptance and maturity advancement require
separate review. Store reproducible browser evidence for each machine.
Document incomplete areas at their actual maturity.

For hardware reference revisions, check official-source provenance,
capacity arithmetic, signal directions, unique addresses, network reachability,
bidirectional reference navigation and CSV contents. Distinguish these
checks from electrical integration, TIA compilation, Safety validation and
physical FAT/SAT.

## Engineering Workspace UI V1.0

Workspace UI acceptance requires the UI-01 through UI-12 gates and owner review. Include both machines at desktop, tablet and mobile sizes, runtime preservation, focus, state and downloads. Record render and browser limits, and verify that the publication artifact excludes the design references and unreleased DIAG-R01 payloads.

[Visual specification](../design/d2r-engineering-workspace-ui-v1/SPECIFICATION.md) · [Acceptance gates](../design/d2r-engineering-workspace-ui-v1/ACCEPTANCE.md)

### Visual remediation checks

For each screenshot assert that only the active engineering space is visible.
Check that a named SW-R01 block can be selected in the PLC tree and that a
technical tab changes the content. Verify that Watch cells contain compact
readouts and that selection places engineering links in the inspector.
Measure the projected bounds of the industrial geometry at Home View.
Preserve operator-selected views during resize. Confirm that each Project row
offers one download with its actual format and byte count.

### Progressive disclosure and tool ownership

Run the necessity audit before editing. Measure visible controls, panels, tables and primary task geometry before and after at a controlled viewport. Verify that disclosures open the same canonical tools, that hidden tools are absent from initial presentation, that a contextual link opens its destination, and that keyboard focus returns after a diagnostic inspector closes. Confirm unchanged publication rules and retain comparative captures.

Measure viewport and toolbar edges at desktop, tablet and mobile widths. Check shared branding, camera actions, canonical Hardware labels and trace links. Exercise Watch during real runtime or replay, including explicit pause and resume, type filters, unknown and unavailable values. Verify both languages, PDF integrity and archive contents. Simulate a missing required file and check that Project reports it without issuing an archive. Confirm that the release artifact permits only the explicitly scoped ENG-R02 PDFs and excludes the six unpublished cases.

### Accumulated baseline checks

Compare both reference machines and the scaffold before and after each
promotion. On both machines, download the Project ZIP, compare the original
drawings byte-for-byte with their registered sources and assess any missing
input. Check that the generated M0 inherits `acceptance.json`, supplies its
own stable ID, opens the shared shell from `workspace.html` and stays outside
the public artifact. Track unresolved requirements and record the tests that
apply to the machine's technology and maturity.

Compare technical content in all ten ES/EN chapter pairs and verify that
figures resolve in the archive. Check PDF hashes, extracted headings and
page bounds, then inspect the rendered pages for readability. Exercise
individual downloads and ZIP integrity. Check that the generated M0 can
export through the shared chapter engine and PDF renderer, with its own
maturity and absent evidence explicitly stated.
