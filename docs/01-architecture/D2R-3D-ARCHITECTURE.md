# D2R 3D Architecture V1.0

The browser has no build dependency. The existing simulator entry points
consume native ES modules in `Frontend/simulators/framework/`.

| Module | Responsibility |
| --- | --- |
| contract.js | Manifest validation, model adapter, signal provenance, symmetric reference index and bounded time series |
| shell.js | Space navigation, bilingual labels, capability inventory, common PLC Watch and explicit execution handoff |
| camera.js | Orbit, wheel zoom, Shift-drag and middle-button pan, poses, focus and handler disposal |
| viewer.js | Resizing, mesh selection, WebGL context feedback and viewer disposal |
| three.js | Pinned loader and initialization feedback |
| code-viewer.js | Read-only SCL-oriented source browser and canonical-source ZIP |
| learning.js | Existing Notebook and Experience Lab routes |

A machine retains ownership of geometry, timings, commands and source data.
The adapter reads the existing producers. Inspection exposes its simulated model
time and Cobot its recorded scan index. State and commands are independent of
UI navigation, the language and camera changes. The trace records observations
of the runtime and has a bounded buffer.

Manifests are semantic-versioned ES modules with Blueprint compatibility,
model type, status per space and level, languages and release claims.
Adapters expose a snapshot with typed signal definitions and null for absent
data. Entity IDs and reference edges are validated together. The document
reader and existing HMI controls retain their current machine-specific
behavior. Three.js r164.1 is common. Cobot's r149 color-space and legacy
light-intensity conventions were migrated to the corresponding r164 APIs.

Breaking adapter changes require an increment of the Blueprint compatibility
version, an audit of registered consumers and baseline QA before migration.
The same governance applies to version changes of the Three.js loader.

## Hardware reference design

A machine supplies its versioned hardware-design module. The common
`hardware-design.js` contract validates entities, slots, address ranges,
channel capacities, I/O directions, network stations, ports and links.
`hardware.js` renders and exports the same records. The project graph
merges design entities with adapter signal and scene IDs. Proposed I/O
never writes to the model or fills a gap in replay. `HW-R01` replaces
the earlier placeholder device and network inventories for both machines.

## PLC software reference projects

SW-R01 modules define sources and symbolic bindings. The software framework
parses the declarations, derives a dependency order and builds the call
architecture, source views and interface exports. HW-R01 is the only source
for proposed physical addresses. The machine adapter owns runtime values.
OB, DB and boundary bindings describe an uncommissioned PLC project. Neither
the JavaScript model nor the trace replay invokes the SCL.

## Engineering dossier

ENG-R01 derives drawings, terminal references, chapter links and deliverable
packages from the hardware and software records. The machine contributes
discipline geometry and technical context. The common viewer renders the
SVG and initializes the same relation-based navigation in Hardware and
Project Engineering. The package generator serializes this model without
copying a second set of authored channel or tag records.

## Engineering Workspace UI V1.0

The shared Workspace Shell owns the header, navigation, responsive regions and presentation lifecycle. Machine adapters and runtime modules own mechanics, commands and signals. A single scene moves between Simulation and Hardware. Leaving Simulation pauses operation where supported, and the user explicitly resumes.

[Visual specification](../design/d2r-engineering-workspace-ui-v1/SPECIFICATION.md) · [Acceptance gates](../design/d2r-engineering-workspace-ui-v1/ACCEPTANCE.md)

### Progressive disclosure and tool ownership

The shared shell owns persistent navigation and disclosures. Machine adapters supply capabilities, status and source records. Engineering tools belong to one primary space. Contextual links open the owning tool with the relevant selection. Keep the status summary outside its disclosure so operators can read essential values while details are folded.

The shell pauses an active runtime when entering Diagnostics. The operator may explicitly resume the same runtime from Watch, then pause it again. Leaving Watch pauses the runtime. Adapters keep their existing trace, event and quality contracts. Project resolves libraries with machine-relative URLs and validates ENG-R02 files against their declared lengths and digests before download. Archive generation requires every listed artifact.
