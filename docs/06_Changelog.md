# Changelog

- Se muestra el encabezado editorial de Notas de ingeniería, con punto naranja y subtítulo adaptado a ES/EN.

- Se simplifica la navegación principal: el logotipo vuelve al inicio y se mantienen Acerca de y el selector de idioma.

- Se unifican las cabeceras públicas en marfil con navegación grafito y logotipo adaptado para fondo claro, conservando el acento naranja de D2R.

- Se aplica la identidad editorial en los entornos, teoría, áreas de experiencia, simuladores y cabecera, manteniendo las señales y el funcionamiento de los equipos.

- Se alinean las páginas legales y las fichas públicas con la paleta editorial y el logotipo aprobado; se retiran sus identificadores visibles sin alterar rutas ni textos legales.

## 2026-12-29 — Identidad visual unificada (revisión)

- Unifica el logotipo y acentos de navegación en las vistas principales y simuladores, y elimina identificadores editoriales visibles de las tarjetas. Los identificadores internos y contadores de funcionamiento permanecen intactos.
- Retira la portada de ENV-004 rechazada y vuelve temporalmente a la imagen ya existente del entorno. Sustitución definitiva pendiente de propuesta y revisión.


## 2026-12-29 — Experience Lab cover preview (draft)

- Center the mobile Notebook category filter and keep its menu within the viewport.
- Prepare four illustrative editorial cover candidates for ENV-001 through ENV-004 on the landing-page cards only. Original environment maps and in-experience imagery remain unchanged. Candidate visuals and publishing are pending owner review.


## 2026-12-29 — Home editorial discovery (in review)

- User story: discover existing engineering notes, Experience Lab environments and 3D simulators in a second carousel from one editorial landing page, without changing their images or authored content.
- The landing page omits the latest-notes list; article filters and the Notebook carousel remain available.
- Acceptance: carousel uses the published environment catalogue and opens each environment; simulator cards open the existing viewers; ES/EN and mobile layouts remain usable. Browser and deployment review pending.


## 2026-12-28 — Notebook editorial pilot (draft)

- Propose a warm-paper Notebook carousel with existing articles, filters and controls; keep other product surfaces unchanged.
- Added a localized latest-notes list from the filtered source and the selected vector brand on the Notebook view; retained the existing brand in other views.
- At commit bcdaea9, 680 repository tests and Chromium checks at 390/1440 px passed. Draft remains subject to visual review; Safari and physical touch devices remain untested.


## 2026-12-19 · ENV-002 illustrated theory

- Integrated 11 bilingual field instrumentation lessons, four module groups and responsive WebP assets. Existing practice IDs and results are unchanged; new theory uses independent completion IDs.

## 2026-12-04 — Transparent V3 header variant

- Removed the white rectangle around the V3 header logo and responsive isotipo using transparent variants derived from the supplied PNGs. Changed charcoal lettering to warm paper ivory while preserving the original orange pixels and geometry.
- Updated the main header and both simulator headers; kept navigation, dimensions, original V3 files and active favicon unchanged. Recorded visual QA under `docs/implementation/identity-v3-dark-header/`.

## 2026-12-04 — Identity V3 (PR candidate)

- Integrated the supplied V3 raster logo, isotipo and favicon files without redrawing them. The full header and simulator logo use the new artwork; the responsive header uses the new isotipo.
- Updated the active favicon links and cache versions in the main page and both simulator pages. The former SVG favicon remains archived but is no longer linked.
- Preserved the existing color token, navigation, catalog, Notebook and Experience Engine. Source artwork and QA evidence are recorded under `assets/brand/identity-v3/` and `docs/implementation/identity-v3/`.

## 2026-12-03 · Corporate Production Launch V1 (candidata)

- GitHub Pages ensambla desde la proyección `publish` de práctica gratuita, sin copiar el catálogo o los casos de revisión.
- Un despacho explícito sobre `main` habilita el despliegue; merge y PR solo ejecutan validaciones.
- Se documentan DNS/TLS, alcance editorial, validación y rollback en [Corporate Production Launch V1](implementation/d2r-corporate-production-launch-v1/README.md).

## 2026-12-02 — Header cache refresh and isotipo favicon

- Replaced Favicon B with the approved dark D2R isotipo from the ZIP after visual feedback, composed over a dark square for browser contrast, and bumped icon URLs to `d2r-3`.
- Versioned the SPA entrypoint, navbar module and changed CSS imports so a refreshed page loads the current logo and newspaper hero rather than cached modules.
- Recorded the follow-up verification in `docs/implementation/identity-cache-followup/`.

## 2026-12-02 — Industrial newspaper home hero

- Added the supplied newspaper WebP as a decorative, darkened background to the Engineering Notebook home hero, following the supplied composition mockup.
- Kept the localized HTML headline, navigation and scroll control. Archived the source PNG and mockup under `assets/editorial/home-hero/` and recorded browser QA under `docs/implementation/editorial-home-hero/`.

## 2026-12-02 — Approved identity V1 and Favicon B

- Replaced the right header image with the approved dark full mark, and its responsive image with the approved dark isotipo, without changing navigation or routing.
- Replaced active browser icons with approved Favicon B assets and versioned the icon links. Archived the previous icon files and retained the approved source art.
- Recorded source, visual and browser QA in `docs/implementation/identity-master-v1/`.

## 2026-12-02 — Industrial Editorial V1 header navigation

- Replaced the three active navigation artworks with the approved B3 SVGs. Preserved their geometry and changed only the provisional orange to the existing `#b36002` brand value.
- Added the shared floating capsule and sliding active indicator, while keeping the existing routes, ES/EN labels, right-aligned logo, focus behavior and history. The header stays mounted between primary views so the active indicator can animate.
- Kept the mobile capsule at the top after checking its clearance from Experience Lab and simulator controls. Reserved the Account SVG without adding a route or control. Archived the previous Notebook SVG and retained earlier raster assets.
- Recorded source provenance and browser QA in `docs/implementation/industrial-editorial-v1/`.

## 2026-11-26 — Delegated engineering delivery

- Govern end-to-end engineering on approved objectives by risk and require evidence before integration.
- Build and test Pages pull requests. Only main can configure Pages, upload its artifact and deploy.

## 2026-11-26 — Security and production readiness preparation

- Gate the Pages preview artifact on contract tests, exclude frontend test fixtures and scope write permissions to deployment.
- Restrict demo API CORS to configured origins and verify the Cobot script integrity without changing its Three.js version.
- Add a bilingual corporate footer and record production architecture, legal and operations proposals in the [security audit](implementation/D2R-SECURITY-PRODUCTION-AUDIT.md).
/^>>>>>>> origin/main$/d

## 2026-11-26 — Browser tab identity

- Set the website tab title to Digital2Real across views and locales while preserving the SEO description.
- Added the D2R favicon master and browser icon exports under `Frontend/assets/brand`. Versioned the icon URLs to refresh cached assets.

## 2026-11-17 — Cobot palletizing as a standalone simulator

- Reclassified the supplied Cobot HTML as a simulator, not an EE-0041 Experience. Removed the one-off Engine package, localization and `public.catalog_card` path; genuine Experiences and ENV behavior remain in the Engine.
- Added a bilingual Cobot simulator card beside D2R Inspection Cell. Both cards open their local HTML inside the website in an accessible dialog; neither opens a new tab or offers a repository button.
- Kept the original Cobot HTML runtime and changed only its browser title and visible header to identify it as a simulator. Its card describes the nominal cycle and unavailable `DI_BoxSensor` value, and states that it is not a physical robot or compiled TIA project. HTML SHA256 after the text-only change: `935cc3cdae18b44d01d399cd539f59864840e9f8cdca3b9813cc63ef3f715235`.

## 2026-11-17 — D2R 3D simulator embedded in Experience Lab

- Replaced the large external preview feature with a same-size bilingual simulator card, separate from Experience Engine records; removed the repository button.
- Clicking the card opens the self-hosted simulator HTML in an in-page dialog. Mirrored the 3D simulator and its 24 project-document files from D2R commit `85b20536425000f0053a8c2bc95fde2d0552757a`; source HTML SHA256 `4fd8dd104f4bae4bf9ffe6f8f50a15bbcf0feb21b38e97374c779ff6f5aa9462`.
- Preserved the approved 1280×720 cover from the D2R repository unchanged; the site copy remains byte-identical.

## 2026-11-17 — Focus the selected Experience

- Hide the simulator catalog while a Workspace Experience is open and restore it when returning to the catalog, so simulator cards do not compete with an active Experience.
- Retain the generic Workspace lifecycle callback and regression coverage; Experience identity, data, player logic, catalog order and simulation remain unchanged.

## 2026-11-17 — Supplied Cobot HTML prototype

- Kept the supplied prototype at `Frontend/simulators/cobot/index.html`, including its built-in controls and original Three.js CDN dependency. Changed the title and visible header from “Cobot Engineering Experience” to “Simulador de paletizado con cobot”; the 3D scene, controls and simulation data remain untouched.
- The earlier EE-0041 Experience card route was retired by the standalone simulator correction above. The HTML remains an illustrative teaching prototype, not a compiled TIA project or validated physical robot.

## 2026-11-17 — EE-0041 Cobot evidence-review draft (retired)

- The intermediate bilingual evidence-review package and its Experience Engine card were removed after the user clarified that this material belongs to the standalone Cobot simulator, not another Experience.
- Its key evidence limit remains on the simulator card: no confirmed `DI_BoxSensor` value in the supplied trace does not establish a physical OFF state.

## 2026-11-11 — EE-0030 OPC UA monitoring technical correction

- Concreted EE-0030's root cause: the monitored item is in `MonitoringMode=Sampling` instead of `Reporting` while the session and subscription remain active.
- Aligned ES/EN evidence, decisions, feedback and debrief with `SetMonitoringMode`, `DataChangeNotification`, `Publish`, server-revised sampling/publication parameters, DataValue quality and distinct source/server timestamps. Stage, decision and evidence identifiers remain unchanged.
- Added the seven supplied OPC UA evidence images, linked `ART-001` through `ART-007` to the existing evidence IDs, and preserved the seven-evidence, 19-option and five-stage invariants. EVID-05 is documented as limited to visible `StatusCode=Good` and configuration because its image does not show the value beside the status.
- Added regression assertions for the concrete mode transition, asset references, exact source/runtime copies and bilingual projection.

## 2026-11-10 — ENV-003 / EE-0030 OPC UA data not updating

- Added bilingual EE-0030 in technical review: a five-stage, 19-option advanced diagnostic flow that separates OPC UA session connectivity from subscription, monitored-item, sampling/publication, quality and timestamp behaviour.
- Added seven evidence requirements covering session status, subscription status, monitored-item configuration, sampling/publication settings, data quality, source timestamps and server-side source value. Visual assets remain planned until approved media are supplied.
- Registered EE-0030 at a neutral ENV-003 hotspot and extended focused, option-balance, localization and global packaging expectations to 30 Experiences. The PRONETA/TIA topology-assignment pill remains reserved for the ENV-003 closeout.

## 2026-11-08 — ENV-003 / EE-0029 BACnet device not discovered

- Added bilingual EE-0029 in technical review: a five-stage, 19-option diagnostic flow that separates controller availability and IP addressing from BACnet broadcast discovery across routed subnets.
- Added six evidence assets covering the BMS incident, addressing, subnet/routing boundary, Who-Is/I-Am traffic, BBMD or Foreign Device configuration and functional recovery. The supplied PNGs are preserved as exact source/runtime copies and mapped 1:1 to `ART-001` through `ART-006`.
- Registered EE-0029 at a neutral ENV-003 hotspot and extended focused, option-balance, localization and global packaging expectations to 29 Experiences. The PRONETA/TIA topology-assignment pill remains reserved for the ENV-003 closeout.

## 2026-11-05 — ENV-003 / EE-0028 CANopen node communication lost

- Added the bilingual EE-0028 diagnostic flow: five stages, 19 decision options and six evidence items for separating missing heartbeat supervision from complete CAN-bus communication loss.
- Added six supplied illustrative CANopen assets, mapped one to each evidence item, and completed the ENV-003 CANopen hotspot at a neutral network position. The source README records the simulation caveats.

## 2026-11-03 — ENV-003 / EE-0027 EtherCAT slave not operational

- Added the bilingual EE-0027 diagnostic flow: five stages, 19 decision options and six evidence items for separating EtherCAT link state, AL diagnostics and PDO mapping compatibility before restoring OP.
- Integrated six approved illustrative assets, mapped one to each evidence item and registered `ART-001` as the catalog cover; added the ENV-003 hotspot over the EtherCAT device.
- User validation recorded for the complete EE-0027 Experience and ENV-003 hotspot.

## 2026-11-03 — ENV-003 / EE-0026 Modbus TCP wrong register data

- Added the bilingual EE-0026 diagnostic flow: five stages, 19 decision options and six evidence items for separating valid Modbus TCP transport from incorrect REAL32 word-order interpretation.
- Integrated the five user-approved original PNG assets for context, wrong value, valid FC03 response, raw registers and recovery, and registered the EE-0026 hotspot on the SCALANCE context in ENV-003; EE-0026 remains in technical review.

## 2026-11-03 — ENV-003 / EE-0025 Modbus RTU communication timeout

- Added bilingual EE-0025 for a Modbus RTU client that times out because the client expects Even parity while the server uses Odd, separating serial parameters from wiring, address and device hypotheses before correction.
- Added five mixed-position decisions, six evidence items and six supplied original PNG assets: S7-1500 installation, TIA Portal diagnostics, RS-485 schematic, client/server settings and a Modbus RTU trace. The originals replace the previous draft visuals and their visible values are documented as technical-review evidence.
- Registered EE-0025 at the ENV-003 Modbus gateway hotspot and extended preview packaging, localization, asset and regression checks to 25 Experiences.

## 2026-10-30 — ENV-003 / EE-0024 PROFIBUS bus termination fault

- Added bilingual EE-0024 for a PROFIBUS DP segment with an endpoint termination disabled, separating bus-layer evidence from station, cable and address hypotheses before restoring the authorized termination.
- Added the diagnostic-buffer evidence used in the field case: DP station failure/return events `16#39CB / 16#38CB` and decentralized I/O access event `16#35A1`, rendered in a TIA-style table and detail panel.
- Added five mixed-position decisions, six evidence items and seven coherent human-free assets: cabinet and termination-connector references plus original simulated diagnostic, topology, termination-comparison, correction and recovery panels.
- Registered EE-0024 at the ENV-003 hotspot and extended preview packaging, localization, asset and focused regression checks to 24 Experiences. The PRONETA/TIA topology-assignment pill remains reserved for the ENV-003 closeout.

## 2026-10-30 — ENV-003 / EE-0023 PROFIBUS station failure

- Added bilingual EE-0023 for a PROFIBUS DP station that leaves cyclic exchange while the master and neighboring stations remain available; the diagnostic path separates station, segment and parameter hypotheses before confirming a station-address mismatch.
- Added five mixed-position decisions, six evidence items and seven coherent human-free assets: field-style cabinet and ET 200S references plus original simulated diagnostic, topology, address-comparison, address-assignment and recovery panels.
- Registered EE-0023 at the ENV-003 hotspot and extended preview packaging, localization, asset and focused regression checks to 23 Experiences. The PRONETA/TIA topology-assignment pill remains reserved for the ENV-003 closeout.

## 2026-10-29 — ENV-003 / EE-0022 PROFINET device name mismatch

- Added bilingual EE-0022 for a remote PROFINET station with power and physical link but a discovered device name different from the TIA Portal project identity.
- Added a five-stage diagnostic path that separates scope, identity, topology, authorized name/IP assignment and full recovery verification; correct options use mixed positions and do not rely on answer length.
- Added seven coherent human-free 1672×941 assets using S7-1500, SCALANCE and ET 200SP visual references plus original simulated TIA/PRONETA-style panels.
- Registered EE-0022 at the ENV-003 hotspot and extended preview packaging, localization, asset and regression checks to 22 Experiences. The final PRONETA/TIA topology-assignment pill remains reserved for the ENV-003 closeout.

## 2026-10-28 — ENV-003 / EE-0021 PROFINET device not reachable

- Added the first ENV-003 unit as a bilingual V2 Experience with a layered diagnosis from controller scope to physical connector and verified recovery.
- Replaced the initial flat graphics with six coherent human-free visuals: a real field-style cabinet, ET 200SP LED state, SCALANCE port state, connector damage, and two clearly marked simulated online-diagnostic views.
- Made the failure evidence visually distinct from the recovery evidence: the failure now uses a light TIA/PRONETA-style topology with a red branch, while recovery keeps the dark status-and-trend panel.
- Registered one hotspot at the approved ENV-003 cover position and updated preview packaging and focused regression checks. Remaining hotspots stay paired with their Experiences.

## 2026-10-28 — ENV-003 Phase 02: communications Theory

- Added exactly five bilingual Theory blocks covering communication fundamentals, control networks, device data exchange, building and infrastructure communications, and network troubleshooting with OT security.
- Added five coherent 1672×941 principal technical illustrations and wired their ES/EN media metadata through the existing Environment Theory contract.
- Refined the illustrations to use English section titles only; explanatory descriptions remain in the bilingual Theory text.
- Upgraded ENV-003 to contract V2 while preserving the existing Theory renderer, navigation and empty hotspot state; no Experiences or Engine changes were introduced.

## 2026-10-28 — ENV-003 Phase 01: communications environment foundation

- Reintroduced ENV-003 as `Industrial Communications & Networks` / `Comunicaciones y Redes Industriales` with a concise bilingual engineering description and capacity for ten Experiences.
- Added the approved front-facing industrial communications cabinet cover at its original 1670×942 dimensions.
- Preserved the existing Environment catalog, Engine and ENV-001/ENV-002 content; Theory, hotspots and Experiences remain pending their separate contract phases.

## 2026-10-28 — ENV-003 / EE-0021 retired for redesign

- Removed the ENV-003 environment, its catalog background image and the EE-0021 Experience package and assets so the environment can be redesigned from the next approved prompt and reference pack.
- Updated preview packaging and regression expectations to publish the remaining ENV-001 and ENV-002 content only. Earlier implementation history remains recorded in this changelog.

## 2026-10-28 — Experience navigation and mobile workspace polish

- Returned the viewport to the top when opening an Environment and after successful Theory or Experience advances, while preserving the current position on incorrect retries and preventing result-heading focus from overriding the scroll position.
- Covered the document and application roots with the dark surface color and dynamic viewport height so mobile overscroll does not expose a white strip at the end of the page.
- Reduced the stacked top spacing for Experience Lab, Theory and the mobile workspace without changing Notebook presentation, Experience content, progress state or diagnostic logic.

## 2026-10-28 — ENV-002 Theory fundamentals expansion

- Reworked the four bilingual ENV-002 Theory blocks around reusable fundamentals: measurement chain and evidence, source/load/interface behavior, installation and measurement quality, and decision/actuation/verification.
- Added broad coverage for loop compliance, 0–10 V references, scaling versus calibration, thermocouple polarity, signal dynamics, actuator feedback and first-discrepancy diagnosis while reducing case-specific terminology and numeric examples.
- Preserved the four canonical section IDs, empty Theory media contract, existing Experiences and shared Engine behavior; updated the focused regression assertions for the new editorial structure.

## 2026-10-27 — ENV-002 / EE-0020 4–20 mA loop margin under load

- Added bilingual EE-0020 for a two-wire 4–20 mA loop whose current drops when its connected burden reduces the available voltage margin; the process, transmitter and scaling remain correct.
- Added six staged decisions with mixed correct-option positions, source/path/load boundary measurements, authorized loop restoration, external diagnostic context and seven human-free 1672×941 PNG assets with two multimeters and controlled graphs.
- Registered EE-0020 at the ENV-002 hotspot and extended packaging, localization, asset, retry and option-length tests without changing shared Engine behavior or existing Experience content.

## 2026-10-27 — ENV-002 / EE-0019 impulse-line response diagnosis

- Added bilingual EE-0019 for a differential-pressure measurement whose process reference changes before the transmitter/control value because a partial restriction slows the impulse path.
- Added six staged decisions with mixed correct-option positions, dynamic boundary testing, safe isolation/conditioning, reciprocal evidence and seven coherent 1672×941 PNG assets using one vessel, transmitter, manifold and impulse-line installation.
- Added didactic lag, boundary and multipoint recovery graphics, focused packaging/learner-flow tests and asset specifications. No shared Engine behavior or existing Experience content was changed.

## 2026-10-27 — ENV-002 / EE-0018 0–10 V level reference diagnosis

- Added bilingual EE-0018 for a stable tank level whose PLC/HMI representation oscillates when a nearby load disturbs an installation-specific 0–10 V reference or screen path.
- Added six staged decisions with mixed correct-option positions, voltage/reference boundary measurements, architecture-specific correction, reciprocal evidence and seven governed 1672×941 PNG assets. The case does not prescribe a universal grounding or shielding rule.
- Registered EE-0018 at the ENV-002 hotspot and extended packaging, localization, asset, retry and option-length tests without changing shared Engine behavior or the existing ENV-002 Experiences.

## 2026-10-27 — ENV-002 / EE-0017 intermittent flow loop diagnosis

- Added bilingual EE-0017 for a stable flow process whose PLC/HMI signal drops intermittently because of a field-terminal integrity fault in a generic 4–20 mA loop.
- Added six staged decisions with mixed correct-option positions, boundary measurements, safe retermination, reciprocal evidence and seven governed 1672×941 PNG assets. The case is deliberately separate from EE-0012: EE-0012 covers stable current with wrong scaling; EE-0017 covers physical loop continuity.
- Registered EE-0017 at the ENV-002 hotspot and extended packaging, localization, asset, retry and option-length tests without changing shared Engine behavior or the existing six ENV-002 Experiences.

## 2026-10-27 — ENV-003 / EE-0021 sequence state after restart

- Added bilingual EE-0021 in technical review for a guarded automated cell whose sequence context is lost or disagrees with the physical process after a controlled restart.
- Added six staged diagnostic decisions with mixed correct-option positions, reciprocal evidence acquisition, seven governed 1672×941 PNG assets and a controlled dry-cycle/restart verification.
- Registered EE-0021 at the ENV-003 hotspot and extended packaging, localization, asset, retry and presentation tests. The case remains vendor-neutral and does not assert a private PLC implementation detail as public fact.

## 2026-10-25 — ENV-002 / EE-0016 thermocouple polarity diagnosis

- Added bilingual EE-0016 in technical review for a Type K thermocouple whose extension polarity is crossed, causing the HMI trend to oppose an independently observed thermal rise.
- Added six staged diagnostic decisions with mixed correct-option positions, seven governed 1672×941 PNG assets, reciprocal evidence acquisition and a controlled-ramp completion check across reference, module, PLC and HMI.
- Registered EE-0016 at the new ENV-002 hotspot and extended packaging, localization, asset, retry and presentation tests. No shared Engine behavior or existing Experience content was changed.

## 2026-10-24 — EE-0004 cover identifier cleanup

- Removed the embedded `EXPERIENCE / EE-0004` title from the EE-0004 incident cover. The cleaned ART-001 preserves the original dimensions and equipment scene, while the Experience title remains available in the interface and the authored diagnostic evidence is unchanged.

## 2026-10-24 — Compact Experience reading rhythm

- Reduced typography scale, line height and panel spacing only within interactive Experience views so diagnostic context and choices are easier to scan. Notebook, Environment catalog and other editorial presentation remain unchanged.

## 2026-10-24 — Experience responsive diagnostic layout

- Reorganized Experience introduction and stage views into a responsive reading layout: diagnostic copy and decisions stay together while media occupies a compact companion column on larger screens and stacks on smaller screens. Removed nested media framing and changed image enlargement to a lightweight accessible control; Player state, evidence order and authored content remain unchanged.

## 2026-10-24 — Equal Environment catalog card rows

- Equalized Environment catalog card heights within each responsive grid row so longer localized descriptions do not make one card appear taller than its neighbors. Text remains complete and the progress footer stays aligned.

## 2026-10-24 — Complete Environment catalog localization

- Added Spanish titles for ENV-001 and ENV-003 and localized the Spanish Experience count so the catalog no longer mixes English and Spanish presentation text.

## 2026-10-24 — Compact Experience media flow

- Reduced learner-facing Experience media to a responsive compact height so stage context and engineering decisions enter the viewport sooner. Added localized `Ampliar imagen` / `View larger` controls for technical inspection without changing authored evidence timing or Player behavior.

## 2026-10-24 — Environment catalog card framing

- Standardized Environment catalog media presentation to a shared 16:9 card frame, cropped the inset ENV-002 catalog artwork only at card level, and removed the redundant ENV identifier label from card corners. Interactive environment imagery and hotspot coordinates remain unchanged.

## 2026-10-24 — Visible global language control

- Reworked the global ES/EN selector as a clearly visible segmented control in the fixed navigation, with an explicit selected state and accessible language labels. Language behavior and persistence remain unchanged.

## 2026-10-23 — ENV-002 Theory four-block presentation

- Reduced ENV-002 Theory from thirteen visible sections to four canonical sections with integrated fundamentals, inductive sensing, distance measurement and signals/diagnosis content. The existing Theory renderer now presents four blocks without Engine or Player changes; media remains empty until approved binaries are available.
- Updated ENV-002 packaging and focused regression assertions for the four IDs. Engineering Experiences, progress APIs and image binaries remain unchanged.

## 2026-10-23 — ENV-002 Theory didactic refactor

- Reordered and rewrote ENV-002's 13 bilingual Theory sections into four editorial blocks: instrumentation fundamentals, inductive proximity, distance and magnitudes, and signals/diagnosis. Canonical IDs, ENV V2 ownership, media registrations, Experiences and Engine behavior remain unchanged.
- Generalized detection-distance definitions, distance-to-height geometry, signal semantics and validation guidance; removed product/model-specific content from Theory. Updated the focused ENV-002 order and content assertions. No image binaries were modified.

## 2026-10-13 - Shared baseline, title presentation and language entry point

- Repaired catalog-load recovery and stale EE-0010 sequence / duplicate-media packaging fixtures without changing production Experience content.
- Removed the rendered EE identifier from hotspot popovers; localized titles remain learner-facing identity. Embedded legacy numbers and EE-0001 binary authority remain separate debt.
- Added a persisted ES/EN Workspace control using generated locale packages, existing progress keys and session-preserving localized Player replay. Centralized Experience/ENV UI resources; preserved ENV/Theory navigation and deterministic fallback.
- Updated Experience, Notebook and asset authoring governance with explicit Italian activation requirements, without incomplete translations.
- Browser QA is infrastructure-blocked: no connected browser and Playwright MCP's configured Firefox executable is missing. See the [validation record](VALIDATION_SHARED_BASELINE_LANGUAGE.md).


## 2026-10-09 — ENV-002 / EE-0013 pneumatic no-extension diagnosis

- Added bilingual EE-0013 in technical review with seven realistic PNGs based on repository visual references. The learner traces PLC command, valve control, available air and a disconnected local line, then restores the connection and independently verifies extension and feedback. Added focused flow tests and ENV-002 discovery. Engine behavior is unchanged; Browser QA remains infrastructure-blocked.

## 2026-10-08 — Final learner-facing visual policy

- Established finished raster delivery for learner-facing Experience media while preserving vector/code tools as internal production methods. Replaced EE-0012's raw scaling SVG with a designed PNG, added a separate intervention PNG, removed redundant player-like framing and repaired learner-visible typography without changing technical logic or Engine behavior.

## 2026-10-08 — Realistic Asset First / EE-0012 remediation

- Established realistic industrial imagery as the default Experience visual language when physical reality contributes to learner judgement, with diagrams retained for mathematical and architectural learning moments. Remediated EE-0012 with four reviewed photorealistic D2R-generated assets while preserving its scaling diagram, technical truth, evidence timing and Engine behavior.

## 2026-10-07 — ENV-002 / EE-0012 pressure-transmitter pilot

- Added EE-0012 as the second ENV-002 Experience: a bilingual 4–20 mA pressure-scaling diagnosis that separates signal measurement, PLC engineering scaling, correction and independent multi-point verification. Added five governed D2R SVG diagrams and focused packaging tests; no shared Engine behavior or external binaries changed.

## 2026-10-07 — Source Library autonomous population campaign

- Expanded the metadata-first Source Library from 23 to 65 discovered records across electrical/control cabinets, drives/motion, pneumatics, process instrumentation, safety, robotics, vision, mechanics, utilities, diagnostics, and neutral protocol authorities. Added only official-source metadata and controlled vocabulary needed by verified records; no binaries, production content, runtime, Frontend, or Notebook behavior changed.

## 2026-10-06 — Source Library foundation

- Added the metadata-first Source Library index, per-source schema, controlled taxonomies, neutral protocol authority registry, deterministic validator and tests.
- Added technical-reference and reusable-asset catalog boundaries plus Codex source contracts.
- Registered one repository-evidence-only Turck pilot as `discovered`; production content, runtime, Frontend and binaries are unchanged.
- Added eleven Architect-directed discovery records for the initial Siemens, Schneider Electric, Rockwell Automation and Beckhoff source set. No URLs, rights, technical claims or approval states were inferred.
- Added Batch 02 source records for ifm, SICK, Balluff, the neutral IO-Link authority and IODDfinder, and Festo. Candidate URLs are recorded without downloads or inferred applicability; KEYENCE, Cognex and Pepperl+Fuchs remain external-verification candidates.

## 2026-10-06 — D2R Engineering OS repository governance

Integrated the approved Engineering OS into repository-native authorities: root agent instructions, Engineering Director governance, architecture and content boundaries, Experience/Evidence/Media/Asset/QA standards, reusable Codex contracts, reusable asset catalog governance, and technical reference governance. Updated root and documentation navigation so every authority is discoverable from canonical paths. The numbered `md/` package remains intact as staging provenance. Runtime behavior, production Experience semantics, Notebook content, generated artifacts, and image binaries are unchanged.

## 2026-10-01 — EE-0011 independent recovery verification

Content-only remap: evidence-media Results after acquisition; D7 correction remains distinct from D8 verification and completion. ART-003 hidden due to incompatible master/channel imagery; ART-007 reserved for verified recovery. ES/EN, package documentation and focused tests updated. Engine and image binaries unchanged; browser QA pending globally.


## 2026-10-01 — EE-0010 — causal inspection and recovery media remap

Eight diagnostic/action moments replace the former seven: D7 safely inspects B3 before D8 removes the confirmed residue and verifies recovery. Existing recovery stage/decision IDs are retained (STAGE-07-PHYSICAL-RECOVERY / DEC-07-SAFE-REMOVE-VERIFY); D7 inspection has a separate authority. The original final reward is split 4 + 6, preserving total correct-path score; scoring policy is unchanged.

Cover ART-001. Ordered stage media: [ART-002], [ART-003], [], [ART-004], [ART-005], [], [ART-007], [ART-008]. EVID-01 is initial/context with []; EVID-02 through EVID-09 are acquired: [ART-003], [], [ART-004], [ART-005], [], [ART-007], [ART-008], [ART-009]. Completion [ART-009]. Six Results: D1, D3, D4, D6, D7, D8; D2/D5 direct. No multi-evidence Results. Recovery and completion occur only after D8 verification, before presentation-only Continue.

Actual pixels: ART-001 editorial cover; ART-002 incident HMI symptoms; ART-003 network topology does not independently prove PLC RUN, SafetyReady or communication health (authored diagnostic observations do); ART-004 shows both conveyor and pusher commands, so it follows D3, not D2. ART-005 shows S40/T40; ART-006 remains registered but hidden: its TransferClear address conflicts with ART-007 and its tag comment anticipates the logical relationship before D6. No address is promoted into canonical engineering facts. ART-007 illustrates the traced LAD relationship; ART-008 shows the observed residue; ART-009 shows S41 active, while repeated recovery is established by the authored functional test.

Initial common-system health and physical-cause hints are removed. Safety prerequisites are visible before physical inspection and removal; SafetyReady is not authorization to intervene. No new procedure or measurement is invented. No Engine or image changes. Browser QA pending globally.


## 2026-10-01 — EE-0009 HMI learning/media remap

Preserve six decisions and nineteen options (B/C/A/D/B/A). D1/D2/D5 are direct; Results D3/D4/D6. EVID-01 is initial context; EVID-02 through EVID-07 are interactive. D6 exclusively acquires EVID-07 after combined correction and verification, earning completion before Continue.

Stage media: [ART-002], [], [], [ART-004], [ART-005], []. Evidence media EVID-01..07: [], [], [], [ART-004], [ART-005], [], [ART-006]. Cover ART-001; completion ART-006. ART-003 remains registered but hidden: pixels show ConveyorTags [DB1], conflicting with canonical DB_HMI [DB10]. ART-002 illustrates the initial contradiction, not verified sensor/PLC health. ART-004 illustrates connection; updating values require observation. ART-005 is inspected mapping, reused in S5. ART-006 is final verification/debrief context, not proof of repeated operation. Existing movement-control prerequisites are visible before physical observation and final verification. Engine and PNG unchanged; Browser QA pending.


## 2026-10-01 — EE-0008 content/media semantics remap

- Preserve six decisions and twenty options; three Results at D3/D5/D6, direct D1/D2/D4.
- Add explicit EVID-07-RECOVERY exclusively after combined restoration/verification D6; keep initial evidence outside interactive projection.
- Hide registered ART-002/003, align ES/EN acquisition, safety prerequisites and static-media limits; preserve Engine and image binaries.
- Validate focused tests and canonical preview ES/EN; classify unrelated shared fixture debt separately. Browser QA remains pending.


## 2026-10-01 — EE-0007 content/media semantics remap

- Preserve seven decisions and 23 options; four Results at D3/D4/D5/D7, direct D1/D2/D6.
- Move verification evidence authority exclusively to D7; keep ART-003 registered but hidden because its S50 contradicts canonical S41.
- Align ES/EN neutral initial context, existing safety prerequisites and static-media limitations; preserve Engine and frozen binaries.
- Extend focused authority, Retry, Continue and media-map coverage; canonical preview validation in both locales accompanies this package. Browser QA remains pending.



## 2026-10-01 — EE-0006 content/media semantics remap

- Preserve six decisions and twenty options; five Results at D1/D2/D3/D4/D6 and direct intervention D5.
- Make installation, local indications and topology acquisition explicit; move EVID-08 recovery authority to D6 verification.
- Keep ART-005 registered without presentation; align ES/EN neutral introductions, safety prerequisites and static-image claims.
- Validate focused tests and regenerated canonical preview in ES/EN. Engine and frozen images unchanged; browser QA remains pending due to infrastructure.


## 2026-09-30 — EE-0005 content/media semantics remap

- Preserve six decisions and 21 options; four Results at D2/D3/D4/D6, direct transitions at D1/D5.
- Move recovery authority to D6 verification; keep D5 intervention pending verification and ART-002 registered without presentation.
- Align ES/EN neutral introductions, existing safety prerequisites and static-image limitations; preserve frozen PNG and Engine.
- Validate focused tests and regenerated canonical preview in both locales. Browser QA remains pending due to infrastructure.


## 2026-09-30 — EE-0004 content and learning-moment remap

- Preserve six decisions and twenty options; add five evidence Results after D1, D2, D3, D4 and D6. D5 remains direct.
- Move recovery authority from adjustment D5 to verification D6; preserve initial/context evidence outside interactive projection.
- Align ES/EN acquisition, safety wording and static-image claims; document intentional media reuse.
- Update focused automated coverage. No Engine, image binary or other Experience changes; preview not regenerated and browser QA pending.

## 2026-09-30 — EE-0003 content and learning-moment remap

- Preserve six decisions, eighteen options and seven evidence items; add Results after D1/D2/D3/D5/D6. D4 retains textual architecture evidence and a direct transition. D6 still combines authorized restoration and functional verification, earning completion before Continue to Debrief.
- Keep ART-001 as cover only and ART-007 as intentional final Result/Debrief reuse. ART-005 remains registered but unpresented because it mixes design reference with apparent active AUTO authority before correction; all PNG bytes remain unchanged.
- Align ES/EN titles, summaries, objectives, prompts and evidence with acquired knowledge. Make indicated-frequency observation and existing safety requirements explicit; distinguish CPU RUN, application command and recovery feedback from broader health or movement claims.
- Extend focused traversal, Retry, media and Continue checks. No Engine changes, other Experience changes, preview generation or browser QA.

## 2026-09-29 — EE-0002 content and learning-moment remap

- Preserve seven decisions, twenty-one options and nine evidence items; present Results only after D2, D5 and D7. D2 combines EVID-03/ART-002 with textual EVID-04. D5 uses ART-005 and D7 uses ART-007, intentionally reused in Debrief.
- Keep EVID-08-REPAIR under D6 and EVID-09-VALIDATION under D7. Remove recovery media from the pre-verification stage; final Continue changes presentation only.
- Neutralize ES/EN introduction spoilers, make observation and authorized stop/isolation explicit, limit geometry conclusions and remove unsupported ten-cycle visual claims.
- Retain all seven image binaries and registrations. Withhold ART-003/004/006 from learner presentation and document unresolved semantics, acquisition and visual limitations. Engine and other Experience sources are unchanged; browser QA remains pending.

## 2026-09-29 — EE-0001 learning-moment and media remap pilot

- Use the existing Phase 2 evidence media contract for six action-earned Results, preserving seven diagnostic decisions and the acquired media as context for the next task.
- Keep ART-001 as Incident Brief cover and ART-002 as first-stage media. Repair unlocks no recovery evidence; final chain verification alone unlocks EVID-08/ART-008 before Continue to Debrief, which intentionally reuses ART-008.
- Align ES/EN summaries, objectives, instructional purpose and stage titles with available knowledge. Make online PLC observation and authorized isolation/absence of voltage explicit; retain voltage, continuity and physical localization as separate diagnostic steps.
- Strengthen EE-0001 traversal, Retry, final recovery timing and Continue invariants; adapt the correct-option audit to Result presentations. No Engine or other Experience changes, generated artifacts or image-binary synchronization; the existing assets/media equality debt remains separate.

## 2026-09-29 — Experience Engine evidence result presentation, Phase 2

- Add optional ordered `public.evidence[].media_ids` to V2, with authoring/runtime/web and defensive Player validation. Preserve references through normalization and projection; `visual.assets` remains the only media registry.
- Present newly unlocked evidence and its media in `interaction: "result"`, followed by explicit Continue. Derive the presentation from decision history and unlock authority; no extra stage, attempt, progress unit, evaluation or persisted session state.
- Register diagnostic completion before the final result's Continue, once per run. Preserve earned completion when closing before Debrief; Continue does not register it again.
- Reuse existing ES/EN evidence and asset text, workspace components and styling. Provide keyboard focus on result/next content and visible localized media-load failures without blocking Continue.
- Preserve V1, V2 without evidence media, Phase 1 cover/completion semantics and the current reload policy. Production EE-0001–EE-0011 mappings and the EE-0001 assets/media discrepancy remain untouched.
- Cover the capability using synthetic fixtures and temporary packaging copies; no production content migration or new asset-copy mechanism.

## 2026-09-28 — Experience Engine semantic media contract, Phase 1

- Render the semantic `public.visual.cover_asset_id` inside the existing Incident Brief using the same asset URL projection and media component as stage media. Missing optional references leave the introduction usable; no new Player state or diagnostic side effects.
- Resolve Debrief media exclusively from `completion.media_ids`, independently of the last stage. The shared resolver now follows requested ID order and skips unresolved references, including empty completion media.
- Preserve authored stage media, including expected ENV-001 cover reuse. No Experience definitions, schemas, scoring, evidence, Retry or progress persistence rules changed.

## 2026-09-25 — EE-0011 inductive sensor not detecting

- Added EE-0011 to ENV-002 in technical review with six diagnostic decisions followed by safe physical correction and full-chain verification; ES/EN content preserves the distinction between Sn and secured operating distance.
- Integrated seven byte-identical frozen assets from `EE-0011_validated_assets.zip`. Cover 01 remains editorial only because it depicts switching ON; incident evidence starts at 02. Verification asset 07 retains its original ≤ 6 mm label, with localized text explaining that this alone does not establish the ≤ 4.86 mm secured condition.
- Reused ENV-002 Theory sections TH-01 and TH-06 and added reusable sections TH-07 through TH-09 for inductive sensing conditions, rated versus secured distance, and power/switching/process-data diagnosis. No Experience-specific Theory or Engine changes.
- Retained the existing V2 evaluation policy and private correctness authority; no XP, lives or score penalties. Manufacturer reference: https://www.turck.us/en/product/1644874 ; secured-distance reference supplied in validated asset 05.

## 2026-09-25 — ENV-002 Field Instrumentation

- Prepared ENV-002 with ES/EN titles and descriptions and a diagnostic scope spanning physical process, instrument, signal, I/O, PLC and control logic. Optional localized titles reuse environment presentation metadata and fall back to the canonical title for existing environments.
- Preserved the integrated cover and six existing Theory sections by approval; future Theory additions must derive from validated Experiences, without an advance curriculum or Experience-specific articles. No Experience was created.
- Aligned the ENV-002 authoring directory, cover filename and test references with Field Instrumentation, preserving its stable identifier and existing content.
- Regenerated the preview catalog from the canonical environment definition so the selector displays the updated title and description.

## 2026-09-25 — EE-0010 system-level causal diagnosis

- Added EE-0010 as the tenth and final planned ENV-001 Experience, with seven decisions tracing multiple machine symptoms to one physical process condition through commands, sequence state and PLC logic.
- Integrated nine approved evidence assets, registered the tenth ENV-001 hotspot and extended cumulative ES/EN Theory with reusable system-level causal troubleshooting concepts.
- Preserved the generic Experience Engine, Player, evaluator, projection, progress and navigation architecture; ENV-001 remains in Preview.

## 2026-09-23 — Experience Lab ENV card visual refinement

- Refined the existing Environment Selector cards into a compact, balanced composition with landscape 16:9 previews, overlaid ENV identity and menu controls, and restrained editorial depth.
- Widened only the selector catalog to 1240px and removed grid stretching and flexible-row height absorption so three desktop cards retain their natural, near-square proportions.
- Consolidated the ten progress segments and numeric result into one row while preserving canonical progress, accessibility, navigation, responsive three/two/one-column behavior and all existing ENV interactions.

## 2026-09-22 — Experience Lab Environment Selector

- Expanded the canonical Experience Lab entry selector with reusable ENV cards, representative imagery, localized technical descriptions, Knowledge & Skills, and an achievement preview.
- Added ten-segment progress derived from existing Experience completion state, explicit card-to-map and map-to-selector navigation, accessible overflow behavior, and a responsive three/two/one-column layout while preserving the existing ENV map, hotspots and Experience interactions.

## 2026-09-22 — EE-0009 HMI incorrect machine state

- Added a six-decision Contract 2.0.0 HMI Experience, six frozen assets, the ninth ENV-001 preview hotspot, and reusable PLC-HMI information architecture Theory.
- Reassigned the existing archived photoelectric regression Experience's editorial identity from `EE-0009` to `EE-0909` to reserve `EE-0009` for the new HMI Experience; its technical ID, content, assets and archived publication state remain unchanged.

## 2026-09-21 — EE-0008 IO-Link device offline

- Added EE-0008 as a six-decision Experience Engine V2 scenario distinguishing PLC, PROFINET, IO-Link master, individual port/device communication, process data and machine function.
- Integrated six approved frozen assets, registered the eighth ENV-001 hotspot and added reusable IO-Link master/port/device and physical-connection Theory without duplicating the EE-0006 PROFINET fault boundary.

## 2026-09-21 — EE-0007 sequence stuck waiting for condition

- Added EE-0007 as a seven-decision Experience Engine V2 scenario for tracing a blocked Siemens GRAPH transition from the physical process through `%I0.5` and `PartAtStop_Sensor` to T40.
- Integrated seven approved frozen assets, registered the seventh ENV-001 hotspot and extended cumulative Theory with reusable step, transition, logical-reference and non-forcing diagnostic concepts.

## 2026-09-11 — EE-0006 PROFINET line-topology link failure

- Added EE-0006 as a six-decision Experience Engine V2 scenario for topology-led diagnosis of a damaged A2–A3 PROFINET segment.
- Integrated seven approved frozen assets, registered the sixth ENV-001 hotspot and extended cumulative Theory with reusable network-topology and fault-boundary concepts.
- Extended the option-position regression without prescribing a fixed sequence or percentage.

## 2026-09-10 — EE-0001–EE-0005 option-position audit

- Reordered learner-facing alternatives so presentation position no longer encodes the correct engineering action.
- Preserved action identities, private correctness, diagnostic paths, evidence unlocks, localization and runtime behavior.
- Added a transversal regression for correct-action identity, ES/EN ordering, retry/advance behavior and projection security.

## 2026-09-10 — EE-0005 safety gate channel discrepancy

- Added EE-0005 as an Experience Engine V2 technical-review scenario with six evidence-led Safety decisions and seven approved frozen assets.
- Registered EE-0005 as the fifth ENV-001 Preview Experience and extended cumulative Theory with machine-Safety, dual-channel, F-I/O, STO, reset and functional-verification concepts.
- Preserved the existing Engine, Player, evaluator, projection, progress and Notebook architecture.

## 2026-09-09 — EE-0004 pneumatic cylinder extension timeout

- Added EE-0004 as an Experience Engine V2 technical-review scenario with six evidence-led decisions.
- Integrated seven approved pneumatic evidence assets without image modification.
- Registered EE-0004 in ENV-001 and extended cumulative Theory with pneumatic energy, valves, actuators, flow control and diagnostic-chain concepts.
- Preserved the existing Engine, Player, evaluator, projection and progress architecture.

## 2026-09-08 — ENV-001 Theory v0.3

- Expanded the cumulative ENV-001 engineering Theory after EE-0001, EE-0002 and EE-0003 into 15 aligned Spanish and English sections.
- Added six reusable technical diagrams covering digital signal flow, PNP/NPN interfaces, electrical diagnostics, photoelectric principles, operating margin, and the automation control/feedback chain.
- Preserved ENV ownership and the existing non-interactive Theory contract; ENV-001 Theory remains incremental through EE-0004–EE-0010.

## 2026-09-08 — ENV-001 Theory v0.3

- Expanded the cumulative ENV-001 engineering Theory after EE-0001, EE-0002 and EE-0003 into 15 aligned Spanish and English sections.
- Added six reusable technical diagrams covering digital signal flow, PNP/NPN interfaces, electrical diagnostics, photoelectric principles, operating margin, and the automation control/feedback chain.
- Preserved ENV ownership and the existing non-interactive Theory contract; ENV-001 Theory remains incremental through EE-0004–EE-0010.

## 2026-09-07 — EE-0003 ENV-001 hotspot correction

- Moved only the EE-0003 ENV-001 hotspot from the conveyor product box to the visible VFD inside the right-hand electrical cabinet.
- Preserved the existing percentage-based responsive positioning and all EE-0001/EE-0002 coordinates and interactions.

## 2026-09-07 — EE-0003 final technical validation

- Corrected ART-006 to preserve the pre-recovery HAND/BOP authority state while the PLC produces `RunCmd` and execution feedback remains false.
- Corrected ART-007 to show the recovered AUTO/PLC-PROFINET state with coherent running and at-speed feedback.
- Standardized both assets on the same symbolic `FB_CONVEYOR` interface without invented absolute addresses or PLC-output representation of drive feedback.
- Promoted EE-0003 technical validation to pass after full V2, localization, security, Player, evaluator, ENV, packaging and project regression; its editorial status remains technical review.

## 2026-09-07 — EE-0003 motor/VFD command-authority Preview

- Added EE-0003 as an Authoring V2 practice Experience for diagnosis of the S7-1500 → PROFINET → SINAMICS G120 command chain.
- Modelled a HAND/BOP versus AUTO/PLC-PROFINET authority mismatch through six explicit diagnostic decisions and seven progressively disclosed evidence assets.
- Added complete Spanish and English learner content and extended ENV-001 Theory with reusable motor/VFD, READY/RUNNING/FAULT, command/feedback and command-authority concepts.
- Kept EE-0003 in technical review for explicit editorial publication authorization; ENV-001 remains Preview.

## 2026-08-31 — EE-0002 intermittent detection Preview

- Added EE-0002 as a canonical Authoring V2 practice Experience for evidence-led diagnosis of intermittent photoelectric detection.
- Integrated EE-0002 generically into the existing ENV-001 Preview hotspot list without changing Experience Lab discovery or the Environment publication contract.
- Extended ENV-001 Theory in ES/EN with intermittent-fault characterization, correlation, sensor/PLC diagnostic boundaries and repeated verification.
- Integrated and visually reviewed seven canonical diagnostic assets with progressive disclosure, including a bounded ten-cycle validation result.
- Promoted EE-0002 to published after Authoring, Runtime, Player, evaluator, localization, packaging and security validation; ENV-001 remains Preview and continues to govern discovery through its canonical hotspot list.

## 2026-08-30 — Experience Engine V2 final regression

- Promoted EE-0001 from technical review to the first published canonical Experience V2 after final validation; Experience Engine V2 is production ready and its architecture is frozen.
- Audited explicit V1/V2 contracts, Runtime boundaries, Player, evaluator, projection security, ENV Theory, ENV Progress, EE-0001, EE-0009 and deterministic packaging before production freeze.
- Removed known ES/EN learner-facing UI mixtures by localizing existing Workspace, Theory, progress, action and Debrief copy without introducing a new localization layer.
- Made the approved Theory content/action separation structural with a local 32px flex gap and regression coverage for the rendered wrapper.
- Updated D2R-DESIGN-002 from draft planning language to the implemented, validated V2 pilot state while preserving D2R-003 and EXP-MODEL-001 authority.

## 2026-08-30 — EE-0001 V2 pilot migration

- Migrated the single canonical EE-0001 source from Authoring V1 to V2 with seven explicit industrial diagnostic decision points across Incident, Investigation and Solution, followed by terminal Debrief.
- Preserved the open/cut BK conductor root cause and all eight approved assets while adding sequential evidence unlocks, learner-safe ES/EN retry feedback and explicit transitions.
- Validated PASS, PASS_WITH_GUIDANCE and RETRY_RECOMMENDED through the existing evaluator, including ENV Progress V2 completion and monotonic mastery promotion.
- Added V2 retry-feedback localization without changing V1 localization, Player, evaluator, projection, Theory or progress semantics.

## 2026-08-30 — ENV Progress V2

- Added a versioned local ENV progress payload alongside unchanged V1 storage, persisting only completed Theory section IDs and monotonic Experience completed/mastered flags.
- Added explicit Theory continuation and separate derived Theory, Experience completion and Experience mastery counters without combined scoring, run history or evaluator duplication.

## 2026-08-30 — ENV V2 Theory

- Added explicit ENV contract V2 with ENV-owned ordered Theory, ES/EN localization and validated local media while preserving ENV V1 lifecycle and ten-Experience publication rules.
- Extended transactional packaging and Environment navigation with on-demand localized Theory artifacts; Notebook, progress V2, mastery and Experience contracts remain independent and unchanged.

## 2026-08-30 — Engineering Note image clarity

- Removed the uniform charcoal veil from full-image Engineering Note cards while retaining localized directional shading behind typography and lower metadata.
- Preserved the existing active, adjacent and outer brightness and saturation hierarchy without changing card layout or carousel geometry.

## 2026-08-29 — Full-image Engineering Note card composition

- Corrected the compact Engineering Note card to use one continuous full-card photograph with layered charcoal treatment and overlaid D2R branding, title, category and open affordance.
- Removed excerpt and read-time presentation from the carousel card while preserving source data, responsive proportions and carousel geometry.

## 2026-08-29 — Compact Engineering Note cards

- Reframed the canonical Engineering Note card as a compact image-first editorial landscape component with shared metadata and open affordance.
- Added consistent charcoal image harmonization, controlled title and excerpt density, and responsive desktop, tablet and mobile proportions without changing Note data or carousel behavior.

## 2026-08-29 — Landing hero character reveal

- Added a one-run overlapping character reveal to the existing landing heading and supporting paragraph without changing their copy, typography or layout.
- Preserved semantic heading and paragraph elements, screen-reader text and an immediate reduced-motion presentation.

## 2026-08-27 — Notebook Motor Hero V1

- Added a Notebook-owned motor hero controller with a deterministic, one-run activation timeline.
- Integrated the existing Engineering Notes carousel as the deployment target without changing its interaction logic or content source.
- Added responsive and reduced-motion presentation for the decorative motor assembly.
- Added focused controller tests for asset markup, state timing, reduced motion and lifecycle cleanup.
- Corrected the feature boundary so the motor mounts and activates only inside Engineering Notes when that section first enters the viewport.
- Corrected the mechanical motion so only the rotor turns around its vertical axis while the body and stator remain fixed.
- Migrated the Notebook motor from the retired multilayer experiment to the canonical static-assembly and rotor assets.
- Replaced geometric image rotation with a masked metallic sweep, luminance modulation and sub-pixel rotor micro-motion.
- Extended the one-shot Notes deployment timeline to provide a distinct motor-active phase before the carousel becomes primary.
- Refined the final Notebook motion pass with a 2.07-second rotor operation window, fully hidden pre-trigger cards and centered ghosted deployment.
- Removed rotor vibration and added separate specular, shaft-keyway and laminated-core operating cues.
- Rebuilt the Notebook sequence as an explicit empty, motor-entering, motor-active, cards-assembling and settled progression.
- Added deterministic center-out card assembly using the carousel's existing visible-card positions without changing carousel logic.

## 2026-08-27 — Experience Player V2

- Added explicit Player dispatch for Web Artifact V1 and V2, with retry-safe attempts, explicit V2 transitions, evidence unlocks, deterministic decision history, restart and completion evaluation through the existing pure evaluator.
- Published only the provisional learner-safe evaluation ranges, outcomes and mastery mapping required by Player V2; Workspace presents transient feedback and results without persisting mastery.

## 2026-08-27 — V2 projection and client-side security boundary

- Added an allowlisted V2 interaction projection that separates visible decisions from retry or advance authority, publishes only learner-safe retry messages and required evidence, and keeps evaluation policy and raw Runtime relations private.
- This boundary provides casual concealment for a client-side application, not authoritative or cryptographic secrecy; authoritative evaluation remains deferred to a trusted server boundary if one is introduced in the future.

## 2026-08-27 — Runtime V2 normalization and evaluation boundary

- Strengthened Runtime V2 validation for explicit decision authority, retry feedback, transitions, evidence unlocks and non-empty evaluable decision points while keeping correctness private.
- Added a pure, session-independent evaluator that derives exact first-attempt ratios, additional attempts, provisional outcomes and policy-owned mastery without changing Player or Web Artifact payloads.

## 2026-08-27 — Versioned Experience V2 contract boundaries

- Added explicit Authoring, Normalized Runtime and Web Artifact V2 contract boundaries with version dispatch while preserving V1 behavior.
- Added contractual validation for ordered V2 phase semantics, exactly one explicitly correct option per decision point, learner-safe retry feedback, and complete provisional evaluation thresholds.
- Kept V2 correctness, feedback and evaluation policy private during normalization; the Phase 1 Web Artifact V2 allowlist publishes phase semantics only and implements no Player behavior.

## 2026-08-26 — Environment & Experience Learning Model V2 draft

- Added D2R-DESIGN-002 as a DRAFT product and learning design for ENV-owned Theory, ten Experiences, the four-phase Experience model, correct-decision progression, retry feedback, attempt tracking, provisional evaluation outcomes, and completion/mastery separation.
- Kept D2R-003 and EXP-MODEL-001 as existing design and contract authorities, Notebook independent from ENV Theory, and all V2 implementation explicitly out of scope.

## 2026-08-26 — Compact Experience Lab selector

- Scoped selector-only spacing to the existing Environment catalog, removing stacked workspace padding and viewport-based minimum height without changing internal ENV or Player layouts.
- Set desktop navigation-to-introduction spacing to 48–64px, reduced the heading maximum from 5.8rem to 4.25rem with balanced wrapping across the existing shell width, and tightened subtitle-to-card spacing to 36–48px.
- Preserved card dimensions, image proportions, responsive stacking, content and all navigation behavior; no fixed heights, negative margins or content-clipping workarounds were added.

## 2026-08-26 — Compact Environment progress

- Integrated a responsive progress card beside the Environment title, using existing graphite and corporate copper tokens with a subtle endpoint glow.
- Replaced capacity-based segments with an accessible continuous bar counting unique active catalog Experiences assigned through Environment hotspots; empty Environments show 0 / 0.
- Reused browser-local completion storage and added change subscriptions without storing derived totals or percentages.
- Added coverage for empty, partial and complete progress, singular/plural labels, subscriptions and archived EE-0009 exclusion. Player, images, hotspot coordinates and generated content remain unchanged.

## 2026-08-15 — Experience Environment vertical slice

- Added three canonical Environment definitions and deterministic Environment publication through the existing Experience Engine packaging pipeline.
- Changed Experience Lab entry from a flat Experience list to an Environment selector with percentage-based hotspots and generic empty states.
- Anchored Experience details to their hotspot with collision-aware placement, accessible single-popover behavior, and versioned browser-local completion progress.
- Retired EE-0009 from generated catalogs through the governed `archived` lifecycle while preserving its canonical package and regression coverage.

## 2026-08-14 — Responsive navigation and editorial rhythm

- Added an accessible small-screen navigation menu while preserving the existing desktop navigation and data source.
- Simplified Engineering Note headers to retain the note identifier and title without a duplicated kicker.
- Consolidated editorial body copy around the governed body line-height token.

## 2026-08-14 — Experience Environment Data Contract

- Registered `content/environments/` as the canonical owner of Environment content.
- Added governed Experience editorial identity and access classification across Authoring, Runtime, Web Artifact, and generated catalogue contracts.
- Added the Environment Definition v1 schema and deterministic validation boundary for draft and published Environments.

## Platform Foundation RC1

### Confirmed

- Finalized the deterministic catalog boundary: preview accepts technically reviewable, approved and published Experiences, while production accepts only published Experiences with passing technical validation.
- Completed the Platform Foundation validation baseline for Experience content production.

## Experience Package v1 pilot

### Added

- Established D2R-STD-001 with ES/EN locale documents, documented media provenance and controlled fallback.
- Added deterministic localization resolution and localized Generated Web Artifact variants without duplicating Experience logic.

### Changed

- Experience packaging now validates standardized packages, publishes only declared web derivatives and keeps legacy Experiences compatible until explicitly migrated.
- Experience Lab selects localized artifacts from the document language while preserving the generic Player behavior.

## Repository architecture baseline and hygiene

### Added

- Established D2R-000 through D2R-008 as the governed blueprint, Industrial Capability Framework, standards and architecture-governance baseline.
- Added canonical capability, Experience Brief, assessment and ADR templates.
- Added provisional indexes for ICF-01 through ICF-11 without creating speculative capability content.

### Changed

- Reconciled live Project Status with the approved Notebook and Experience Lab product model.
- Marked the legacy roadmap as historical and linked current planning to `PROJECT_STATUS.md`.

### Removed

- Removed 789 tracked local Edge profile files from three browser-validation directories.
- Removed three tracked temporary validation screenshots from the repository root.

### Confirmed

- Runtime source, Experience content, schemas, imports, UI behavior and Backend behavior remain unchanged.
- Browser-validation profiles and `validation-*.png` remain covered by `.gitignore`.

## Experience Engine — Workspace foundation

### Added

- Added a dependency-free YAML Adapter that converts canonical experience documents into immutable normalized models.
- Added deterministic `preview` and `publish` packaging modes for the static frontend.
- Added atomic validation, obsolete-artifact cleanup, generated catalogs and browser-consumable Player packaging.
- Added tests for YAML parsing, Player compatibility, deterministic copying, cleanup, publication filtering and failure preservation.

### Changed

- Extended the Headless Player public state with generic scenario context, canonical progress and presentation-neutral interaction phases.

### Confirmed

- `experience-engine/` remains the only editable source of truth.
- `Frontend/` remains the static deployment root, and generated Experience Engine artifacts are disposable and ignored by Git.

## Experience Engine — Experience Player v1

### Added

- Added a dependency-free headless Player for validated, normalized Experience Engine 2.0 models.
- Added deterministic session progression, progressive evidence, decision history, score, safety, elapsed time, terminal states and reset.
- Added learner-safe immutable snapshots that withhold private diagnosis and debrief content until termination.
- Added native tests for lifecycle, privacy boundaries, references, progression, terminal outcomes, reset, immutability and deterministic replay.

### Confirmed

- The Player does not parse YAML, publish experiences, render UI, persist sessions, access browser APIs or modify static experience data.
- Existing schemas, Briefs, prompts, workflows, integration contracts, experiences, Frontend and Backend remain unchanged.

## Academy Implementation Package 7 — Academy UI MVP

### Added

- Added the editorial Lab 001 view with an accessible conveyor stage, learner commands, process state and validation objectives.
- Added a scoped responsive Academy stylesheet consuming the existing brand token SSOT.
- Added dependency-free UI projection and integration tests against the real Lab 001 Session.

### Changed

- Connected the existing Academy route directly to the interactive Lab 001 experience.
- Added explicit Academy view teardown during route changes and registered the Academy stylesheet in the existing CSS entry point.

### Confirmed

- Package 6 remains the sole process-state authority; no Core Engine public API or business logic changed.
- No framework, dependency, browser timing authority, persistence, backend service, generic Lab Loader or website redesign was introduced.
- Engineering Notes, About and navbar behavior remain operational.

## Academy Implementation Package 6 — Lab 001 Headless Vertical Slice

### Added

- Added the immutable Lab 001 Start/Stop Conveyor definition, Signals, PLC memory/mappings/Program, Machine configuration and Validation rules.
- Added a narrowly scoped Lab 001 Session composing the Signal Registry, Clock, Controller, PLC, Machine and Validation public APIs.
- Added deterministic learner commands, canonical tick orchestration, ordered learning evidence, aggregate snapshots, diagnostics and coordinated reset.
- Added dependency-free end-to-end tests for ownership, mappings, Start/Stop seal-in, priorities, Emergency, Reset, Validation completion and replay.

### Confirmed

- Packages 1 through 5 public behavior remains unchanged and all regression tests continue to pass.
- No generic Lab Loader, UI, routing, persistence, additional Lab, browser dependency or backend behavior was added.

## Academy Implementation Package 5 — Validation Engine

### Added

- Added immutable Validation Rule definitions with separate per-session runtime state.
- Added deterministic Signal equality, inequality, true/false and All/Any composite rule evaluation.
- Added Validation Session lifecycle, immutable Results, synchronous events, diagnostics and reset behavior.
- Added dependency-free tests for rules, composites, sessions, Registry observation, events, immutability, reset and replay.

### Confirmed

- Packages 1 through 4 public behavior remains unchanged and all regression tests continue to pass.
- Validation remains observer-only and adds no scoring, UI, persistence, runtime ownership or scripting capability.

## Academy Implementation Package 4 — PLC Runtime

### Added

- Added canonical PLC lifecycle, Boolean Input/Internal/Output memory areas and deterministic scan execution.
- Added a bounded ordered Program/Network/Instruction model with Boolean reads, contacts, AND, OR, NOT and memory/output writes.
- Added validated Signal-to-Input and Output-to-Signal mappings using the approved Signal Registry API.
- Added immutable PLC events, faults, scan results, diagnostics and deterministic reset behavior.
- Added dependency-free tests for lifecycle, process images, Boolean logic, priority representation, mappings, faults, events, reset and replay.

### Confirmed

- Packages 1 through 3 public behavior remains unchanged and all regression tests continue to pass.
- No Machine dependency, vendor language, parser, timer, counter, UI, persistence or backend behavior was added.

## Academy Implementation Package 3 — Machine Runtime

### Added

- Added a generic immutable Machine Component contract with deterministic update and reset behavior.
- Added focused Motor and Sensor models plus the MVP Conveyor Machine Runtime composition.
- Added Machine lifecycle, recoverable faults, Emergency priority, state-derived Sensors, synchronous events and diagnostics.
- Added dependency-free tests for components, transitions, commands, faults, reset equivalence, events, snapshots and replay determinism.

### Confirmed

- Package 1 and Package 2 public behavior remains unchanged and all regression tests continue to pass.
- No PLC, Validation, Signal Registry ownership, scheduler, UI, rendering, persistence or backend behavior was added.

## Academy Implementation Package 2 — Simulation Clock and Controller

### Added

- Added a caller-driven fixed-step Simulation Clock with validated lifecycle transitions and deterministic diagnostics.
- Added a Simulation Controller with synchronous canonical phase hooks, lifecycle events, immutable snapshots and reset behavior.
- Added dependency-free tests for Clock and Controller lifecycle, phase ordering, determinism, faults, resets and immutability.

### Confirmed

- Package 1 public behavior remains unchanged and its tests continue to pass.
- No application UI, routing, CSS, assets, backend code or future runtime logic changed.

## Academy Implementation Package 1 — Core Contracts and Signal Registry

### Added

- Added immutable Academy signal constants and definition validation.
- Added a deterministic, ownership-aware Signal Registry with safe events, reset behavior and diagnostics.
- Added dependency-free Node tests for registration, validation, updates, events, resets, isolation and determinism.

### Confirmed

- No existing application source, UI, CSS, routing, assets or backend behavior changed.
- Lab Loader and all PLC, Machine, Simulation and Validation runtimes remain outside this package.

## SPRINT-001 — Repository Foundation

### Added

- Added repository hygiene rules for generated Python, browser-validation, and local files.
- Added `RFC-002_RepositoryRefactor.md` as the implementation and migration ledger.
- Added a dependency-free validation baseline for syntax, imports, assets, routes, interactions, visual comparison, and scope review.

### Changed

- Reconciled project vision, product blueprint, frontend architecture, file architecture, and brand documentation with the active Notes-first application.
- Clarified that Labs is preserved but disconnected, Academy is currently informational, Assistant is not implemented, and Backend is an isolated prototype.
- Confirmed copper from `Frontend/styles/brand.css` as the visual identity SSOT.

### Removed

- Removed tracked generated Python bytecode from `Backend/__pycache__/`.

### Confirmed

- No runtime source, UI, import, asset, dependency, or repository structure changed.
- RFC-002 structural migration has not started.

---

## v2.0.2 — V2 Repository Consolidation

### Changed

- Replaced the legacy `Frontend/index.html` with the minimal SPA shell.
- Replaced the legacy `Frontend/app.js` with the modular Labs, Notebook and About application controller.
- Replaced the legacy monolithic `Frontend/styles.css` with the official modular CSS import entry point.
- Added favicon, metadata and theme colour references to the HTML document.
- Added hash-based view persistence for `Labs`, `Notebook` and `About`.
- Improved Lab Viewer cleanup and keyboard handling.
- Improved reveal animation lifecycle.

### Removed

- Removed the legacy `Frontend/avatar/avatar.js`.
- Removed the legacy `Frontend/scada/scada.js`.
- Removed the legacy `Frontend/videos/videos.js`.
- Removed the obsolete `docs/arquitectura.md.txt`.
- Removed the unused `Frontend/styles/cards.css`.
- Removed the unused `Frontend/styles/labs.css`.

### Confirmed

- `Frontend/styles/exhibition.css` is the official Home/Labs presentation layer.
- `Frontend/styles/brand.css` remains the visual identity SSOT.
- `Frontend/data/labs.js` remains the laboratory content SSOT.
- `Frontend/data/notebook.js` remains the Notebook content SSOT.
- `Frontend/data/site.js` remains the global site information SSOT.

---

## v2.0.1 — File Architecture Documentation

### Added

- Added `07_FileArchitecture.md`.
- Documented the official project structure.
- Documented folder and file responsibilities.
- Added modification rules for future development.
- Added common task guidance for Labs, Notebook, Brand and CSS changes.

### Confirmed

- `Frontend/data/` is the source of truth for Labs and Notebook entries.
- `Frontend/styles/brand.css` is the source of truth for brand identity.
- The navbar logo remains HTML + CSS, not SVG.
- `Frontend/assets/brand/` contains brand assets such as favicon and logo resources.
- The Home/Labs view is treated as an editorial exhibition, not a dashboard.

### Notes

This changelog entry established the official file architecture workflow for Digital2Real V2.

---

## Unreleased — Engineering Notes industrial energy scene

### Changed

- Reframed the existing two-asset Notebook motor presentation as an industrial energy field with four SVG infrastructure routes and three copper energy pulses.
- Added a six-state, one-shot reveal sequence: infrastructure, energy, motor entrance, card assembly, and settled composition.
- Added restrained layered scroll parallax for routes, energy, and motor, with a static reduced-motion presentation.
- Preserved the existing Notebook carousel structure, content, interactions, assets, and Engineering Notes hero.

---


## 2026-11-12 — ENV-004 text-first content integration

- Added the preview Environment Industrial Electrical Systems with the byte-preserved approved cover and ten approved hotspot coordinates.
- Added 25 complete ES/EN Notebook entries in five existing category reading paths, plus ten Experience V2 text packages (50 authored moments / 150 options).
- Evidence manifests specify six to seven pending images per case without registering missing files. Technical, translation and provisional ICF-06 competency review remain pending.
- No Engine, renderer, stylesheet, existing Experience, workflow or deployment changes.


## 2026-11-12 — ENV-004 cover shade

- Applied the existing ENV-003 dark gradient to the ENV-004 catalog cover and interactive environment image.
- Preserved the original cover bytes, approved hotspot positions and pointer/keyboard interactions; the shade stays below hotspots and ignores pointer events.


## 2026-11-13 — EE-0031 visual intake held for technical review

- Received six visually approved PNGs with verified original SHA-256 hashes and recorded proposed ES/EN descriptions and decision/evidence timing.
- Kept all six staged without runtime registration because the new current readings, measurement location, schematic and proposed recovery do not establish the existing diagnosis. New visual publication is blocked pending engineering signoff.
- Preserved the text-only EE-0031, all decisions/locales, ENV-004 hotspots, shared Engine and existing media.

### 2026-11-13 — EE-0031: originales del ZIP

Por petición explícita del usuario se vinculan los seis PNG originales sin modificar y se eliminan los seis reemplazos generados. Discrepancias técnicas documentadas; revisión humana pendiente. Sin cambios de Engine ni otras Experiences.

### 2026-11-13 — EE-0031: valores de pinza y notas

Por petición del usuario, solo se editan los dígitos de ART-005 a 1,20 A y 6,70 A; píxeles idénticos fuera de las dos regiones numéricas. Se retiran las advertencias de ART-005/006, conservando solo los valores como pie requerido por el contrato de localización y se sincroniza el alt ES/EN. Sin cambios de preguntas, decisiones ni otras imágenes.

### 2026-11-16 — EE-0032: cinco assets originales

Cinco PNG de EE0032_Codex.zip registrados, sin alterar sus bytes ni decisiones. Cuatro activos en preview; continuidad tras DEC-04-A. ART-005 queda oculta por etiquetas A1/A2 incorrectas; publicación técnica bloqueada. No existe Asset 06; sin cambios de Engine ni Notebook.

### 2026-11-16 — EE-0032: corrección autorizada de etiquetas S1

Solo A1/A2 bajo S1 cambian a 13/14 en ART-005; píxeles idénticos fuera de cuatro regiones de etiquetas. Imagen vinculada a EVID-05-RECORD y completion tras DEC-05-B. Sin cambios de lecturas, etiquetas KM1, preguntas ni Engine; revisión técnica humana pendiente.

### 2026-11-18 — EE-0033: seis imágenes y revisión de datos del caso

Seis PNG originales integrados en preview, sin alterar imágenes ni Engine. Ficha del ZIP actualiza M1/F2 a 3,8 A, L1 de sobrecarga a 5,6 A y posreparación a 3,5 A; no se inventan valores L2/L3. Continuidad 95–96 solo tras declaración visible de aislamiento, ausencia de tensión y eliminación de caminos paralelos. Publicación bloqueada por QA humano.

### 2026-11-18 — Logotipo editorial en cabecera

El header usa el WebP aprobado a la derecha, conserva el original PNG y la navegación, idioma y menú móvil. Rutas relativas al módulo compatibles con subruta. La marca textual de la página PLC permanece intacta.

### 2026-11-18 — Iconos de navegación

Experience Lab y Acerca de usan los PNG aprobados mediante derivados WebP fieles. Etiquetas accesibles ES/EN conservadas al cambiar idioma. Notebook mantiene texto hasta recibir/verificar su SVG aprobado. Usuario se reserva fuera de Frontend, sin control ni ruta.

### 2026-11-18 — Icono Notebook definitivo

engineering-notebook.svg aportado directamente por el usuario, integrado sin modificar. Tres iconos de navegación con etiquetas ES/EN, foco y destino conservados. Usuario continúa reservado, sin inventar destino de cuenta.

### 2026-11-26 — EE-0034, EE-0035 y EE-0036: integración local de recursos

20 PNG originales registrados; recursos contradictorios o sin aprobación visual permanecen ocultos. Evidencia visual vinculada por adquisición ES/EN, sin cambios de Engine, respuestas ni rutas. Prerrequisitos visibles antes de ensayos aislados en EE-0035/36. Publicación bloqueada por QA técnico humano; inventarios en cada media-source/visual-intake.json.

### 2026-11-26 — Corrección técnica local de EE-0034/35/36

Esquemas de EE-0035 y EE-0036 corregidos mediante SVG determinista y conexiones auditables. Derivados fotográficos locales corrigen puntas, modos y potencia 2,6 W de la bobina VACF-A-A1-1. Confirmación de causa raíz situada en D4; bobina Y2 antes del cable dañado. Originales conservados, sin cambios de Engine, opciones ni evaluación. EE-0034 ART-004/005 y EE-0036 ART-007 permanecen ocultos; publicación y validación humana pendientes.

### 2026-11-26 — EE-0036: aprobación visual de ART-007

Aprobación visual explícita del usuario registrada por hash de la imagen corregida. Vinculada a EVID-05 tras verificar reparación y actuación funcional en D5, con textos ES/EN. Siete recursos presentados en preview; technical_review/pending y publicación bloqueada se conservan. Sin cambios binarios, Engine ni despliegue.

### 2026-11-26 — Publicación autorizada del preview EE-0034/35/36

El usuario autoriza commit, push, merge y despliegue del preview actual con18recursos visibles. Se preservan las dos imágenes ocultas de EE-0034, el estado de revisión técnica pendiente y el workflow de Pages existente. La autorización de publicar no equivale a aprobación técnica.

### 2026-11-26 — EE-0034: revisión de los dos recursos pendientes

ART-004 corregida a400/200/200V para un modelo calculado explícito de motor parado, estrella equilibrada y medida de alta impedancia; no son medidas reales. ART-005 incorpora cierre mecánico de prueba mediante Control Kit documentado para3RT20 S00 y conservaΩ/0,2/0,2/OL. Recursos habilitados solo en preview local trasD2 yD4; evaluación y causa raíz conservadas. Aprobación de condiciones y derivados, revisión técnica y nueva publicación pendientes.

### 2026-11-26 — EE-0034: validación de las dos revisiones

El usuario valida ART-004/005 y las condiciones explícitas del modelo calculado y estado de ensayo. Aprobación limitada a esa simulación y vinculada a hashes de los dos PNG y del cálculo; no cambia la revisión técnica global ni publica nuevos cambios.

### 2026-11-26 — Publicación autorizada de las dos revisiones de EE-0034

El usuario solicita nuevo commit, push, merge y despliegue tras validar ART-004/005 y las condiciones del modelo. Preview con20/20recursos en EE-0034/35/36; revisión técnica global y límites del modelo conservados. Sin cambios de Engine, otras Experiences o configuración de despliegue.

### 2026-11-26 — EE-0037: producción visual autónoma local

Siete recursos nuevos (cuatro fotografías sintéticas y tres gráficos SVG/PNG deterministas) vinculados a portada, plano y cinco evidencias, ES/EN. Prerrequisito de aislamiento visible antes de D3. Decisiones, evaluación, feedback, rutas, Engine y otras Experiences preservados. Memoria operativa añadida a la guía Factory existente, sin cambiar contratos. Revisión técnica humana y publicación pendientes.

### 2026-11-26 — Sustitución del logotipo editorial de cabecera

Nuevo arte aprobado del usuario `d2r-logo-editorial-dark.png` incorporado sin alterar bytes a `Frontend/assets/brand/` y usado por la cabecera. Medidas intrínsecas adaptadas al PNG; se conservan disposición, accesibilidad, idiomas, navegación y estilos existentes. Los recursos de marca anteriores permanecen como histórico.

### 2026-11-26 — Frontend UX, history navigation and Notebook cleanup

Hero retains its headline, removes introductory paragraphs ES/EN and adds an accessible curved orange Notebook scroll arrow. Article headings start with the technical title, without masthead/Note identity. Canonical Notebook source/ES overlay withdraw exactly article-009–article-033; article-001–article-008 are unchanged. Generated publication rebuilt through official scripts.

Lab navigation uses validated hash routes for catalog/ENV/preview/Experience/Theory, browser Back/Forward, parent actions and geometry-based scrolling below the navbar. Player sessions stay in memory across route transitions; reload restores routes, not command history. Focus/scroll, reduced motion and locale/session continuity are handled in presentation. No EE/ENV YAML, Headless Player, logo, icon, shared image or simulator source changes. Historical textual references to withdrawn Notes are recorded for editorial review. Implementation remains on a review branch, with no merge/deploy.

### 2026-11-26 — Focus outline and Lab entry-scroll correction

Remove the initial automatic headline focus and native outlines on programmatically focused headings/main, preserving keyboard focus indicators on controls. Primary Lab navigation starts at page top, including repeated navbar activation. Preview-to-Experience preserves viewport position; simulator promotion visibility is consistent across internal ENV routes to avoid upstream reflow. Cancel outgoing smooth scrolling and restore positions at the rendering-frame boundary, retaining Back/Forward session continuity. No Player, Notebook, ENV, Experience content, logo or icon changes.
### 2026-11-30 — EE-0038 a EE-0040: integración visual local y QA

EE-0038 incorpora siete recursos progresivos: contexto D2R reutilizado, extractos deterministas y bornas sintéticas con permuta local corregida. EE-0039 y EE-0040 conservan los paquetes originales, registran doce recursos cada una y muestran solo los seis y ocho recursos compatibles con el caso; los demás permanecen ocultos por QA. Se añade inventario de candidatos reutilizables y herramientas deterministas de media. Las tres Experiences siguen en `technical_review`/`pending`, sin publicación autorizada. Informe: `docs/implementation/ENV-004/EE-0038-0040_Informe_Implementacion_QA.txt`.

### 2026-11-30 — ENV-004: pase de aceptación de ingeniería

EE-0031 sustituye dos imágenes técnicamente equívocas por registros deterministas con originales archivados; EE-0038 sustituye su portada y registro de dirección dependientes de Notebook por ilustración sintética original. Se precisan afirmaciones de S0 en EE-0032 y del retorno abierto en EE-0036 sin cambiar decisiones ni sus criterios. El empaquetado publish queda aislado de preview en `.build/`, con regresión de concurrencia. El expediente `docs/implementation/ENV-004/final-acceptance/` audita los 75 medios, 10 casos y la QA. Estado de publicación: bloqueado; sin commit, push, merge ni deploy en este pase.

## 2026-11-30 — D2R 3D Blueprint V1.0 implementation

- Added a common engineering shell, model adapter, signal registry and camera/viewer services to both 3D routes.
- Preserved Inspection Cell state-machine operation and Cobot trace replay.
- Pinned both views to Three.js 0.164.1 and made the Cobot SCL ZIP derive from the source browser's canonical inputs.
- Added Blueprint governance, a simulator scaffold and an automated Pages validation gate.

## 2026-11-30 — D2R 3D Phase II

- Added typed cross-references and keyboard navigation between the 3D engineering spaces, including signal provenance and hardware associations.
- Added the shared PLC explorer, canonical source downloads, logical device inventory and contextual links to Notebook and Experience Engine.
- Extended both project dossiers and the template. Updated the Pages validation gate to check generated learning destinations, graph integrity and source inventories.

## 2026-11-30 — D2R 3D Phase III

- Added two bilingual HW-R01 reference designs with BOM, CPU and rack selections, design-channel allocation, private network plans and conceptual drawings.
- Shared configuration, topology, I/O and BOM tooling now uses the project design records. CSV exports and typed references preserve the boundary between design and runtime.
- Made the distinction between manufacturer facts and documented D2R design decisions part of the Blueprint.

## 2026-11-30 — D2R 3D Phase IV

- Added both SW-R01 PLC reference projects, symbolic HW-R01 bindings, typed
  reference navigation, dependency-derived architecture and bilingual package
  exports.
- Kept the seven-phase JavaScript model, Cobot V1.9 replay and its 24 historical
  sources as independent baselines.

## 2026-11-30 — D2R 3D Phases V–VI

- Added the common ENG-R01 drawing explorer, functional terminals, bilingual
  project dossiers, requirements, acceptance protocols and trace coverage.
- Generated SVG and dossier packages from HW-R01, SW-R01 and the project record
  without changing the industrial model or frozen trace.
