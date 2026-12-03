# D2R 3D Content Contract V1.0

Use the machine manifest to expose capabilities, maturity, scope and evidence.
The physical scope remains conceptual until manufacturer and engineering
evidence supports a stronger claim. Every component has a stable ID and,
where applicable, manufacturer, model, order number, function, interfaces,
supply, network, configuration, official documentation and relationships.
Configuration and Devices & Networks represent only verified project data.
Use Conceptual, Proposed, Specified and Validated with evidence.

Software includes configuration, networks, OB, FB, FC, DB, UDT, tags and
Watch Tables where applicable. Block entries identify function, interface,
variables, dependencies, source and evidence. Use Source Available, Static
Verified, Compiled, Simulation Tested and Hardware Tested only within their
documented scope. LAD/FBD drawings may be schematic when labeled. Any archive
must be derived from the same source that the reader displays.

Signals declare stable ID, type, unit, provenance, quality, time base,
address when verified and associations. Missing recorded data is null.
Distinguish physical, simulated, derived and recorded values. Alarms preserve
the differences among onset, acknowledgment, cause clearing and reset.
Associate fault scenarios with the Experience Engine and their evidence.

Use an ES/EN dossier indexed from 00 Client Brief, 01 Functional
Specification, 02 Engineering Design, 03 Hardware & I/O, 04 Safety Engineering,
05 PLC Architecture, 06 Programming, 07 Project & Commissioning,
08 Maintenance & Troubleshooting to 09 Project Handover. Record revision,
requirements, procedures, acceptance, expected and observed results and
evidence. Tag conceptual drawings and distinguish simulated tests from
physical FAT/SAT. Give each document, requirement, component, PLC block,
signal, scene object, test and Experience a stable ID when linked. Register
relations in the shared graph, with validation for missing targets and duplicates.

## Hardware reference revisions

Keep BOM, rack/module configuration, channel assignment and network topology
in one versioned project design. An IP or channel assignment is a D2R decision
until verified against a commissioned project. Use private training addressing.
Keep the adapter as the source of runtime values. A new I/O design row cannot
publish a new value, and an absent trace value stays unknown. A network design
does not publish connection status. Export the BOM and I/O from the canonical
design and carry hardware, scene, signal, PLC and document IDs into both exports.

## PLC project provenance

Keep original PLC sources immutable within a reference revision and distinguish
new reference blocks. Derive interface exports and dependencies from the
canonical declarations. Keep proposed channel maps separate from runtime
signals, and leave internal and unknown addresses empty. A parser is evidence
for its declared structural checks only. Record compilation, PLC simulation,
field communication and hardware verification separately.

## Drawings and acceptance protocols

Use a stable ID, project, discipline, bilingual title, sheet number, revision,
legend, limitations and canonical source for each vector drawing. Mark study
terminals separately from manufacturer pinouts. Each test record carries the
requirement, procedure, tool, scope and status. Keep simulation PLC, physical
FAT/SAT and safety pending until matching evidence exists.

## Engineering Workspace UI V1.0

Project distributes the canonical ENG-R02 PDF chapters with actual formats and byte lengths. The six UI illustrations are layout references stored in documentation. Machine identity, dimensions, addresses, readiness and source validation come from the canonical records. Diagnose keeps scenario results and unpublished assessment payloads within Experience Engine eligibility rules.

[Visual specification](../design/d2r-engineering-workspace-ui-v1/SPECIFICATION.md) · [Acceptance gates](../design/d2r-engineering-workspace-ui-v1/ACCEPTANCE.md)

### Progressive disclosure and tool ownership

Hardware properties, PLC dependencies and diagnostic references are contextual projections of their canonical records. Download rows display actual format and byte count. Identify the ENG-R02 chapters, ENG-R01 records and historical originals explicitly. Preserve each original format in the package.

ENG-R02 uses ten chapters in both languages: client brief, functional specification, engineering design, hardware and I/O, Safety engineering, PLC architecture, programming, commissioning, maintenance and handover. Review each chapter for purpose, evidence, technical sufficiency, revision, scope and limitations. Maintain canonical Markdown, derived PDF and an integrity index. Retain SVG, CSV, SCL, original engineering documents and the complete ZIP. Document TIA, FAT, SAT and Safety checks as pending until evidence exists. Keep unreleased Experience content subject to the existing publication rules.

The technical application section makes the expected engineering review,
procedure or acceptance decision explicit for each chapter. Maintain paired
ES/EN source text. For chapter 03 derive component and I/O tables from HW-R01.
For chapter 02 link an applicable diagram already registered for delivery.
Use the archive-relative asset link in Markdown and preserve the original.
The shared PDF renderer resolves the source path and includes the conceptual
caption. Physical and installation evidence is outside the
scope of the web result unless independently verified.
