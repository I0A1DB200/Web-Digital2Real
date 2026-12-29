# Project Status

## 2026-12-29 — Notebook editorial pilot

| State | Evidence and delivery |
|---|---|
| Draft for owner review | Warm editorial Notebook, existing notes and images, filtered latest-notes list and selected vector mark on the Notebook view. |
| Validation | 30 focused tests; 680 repository tests; 3D contract checks; hosted Chromium at 390 and 1440 px, ES/EN, filtering, opening, reduced motion, logo switching and overflow. Browser run: 52484292877 (commit bcdaea9). |
| Remaining | Product/visual review; Safari and physical touch devices not tested. No merge or publication performed. |

## Project Version

| Status | Value |
|---|---|
| Completed | v2.0.2 implementation baseline |
| Completed | D2R architecture baseline v1 |

## Current Phase

| Status | Value |
|---|---|
| In Progress | Repository physical migration |

## 2026-12-04 — Transparent V3 header variant

| State | Evidence and delivery |
|---|---|
| Implemented for review | Transparent warm-ivory variants replace the white-backed V3 artwork in the main and simulator headers. Supplied masters and favicon remain intact; [QA evidence](implementation/identity-v3-dark-header/INFORME_QA.md). |
| Release gate | Validate the scoped PR before integration and deployment. |

## 2026-12-04 — Identity V3

| State | Evidence and delivery |
|---|---|
| PR candidate | Supplied raster identity V3 integrated in the header, simulator header and favicons. Source preserved under `assets/brand/identity-v3/`; [implementation and QA](implementation/identity-v3/INFORME_QA.md). |
| Release gate | Branch review and PR checks; no merge or deployment authorized for this package. |

## 2026-12-02 — Visual identity and editorial home hero

| State | Evidence and delivery |
|---|---|
| Implemented and validated | Approved Digital2Real logo V1 and supplied newspaper illustration on the Engineering Notebook home hero. The approved D2R isotipo replaced Favicon B after visual feedback. [Identity QA](implementation/identity-master-v1/INFORME_QA.md), [hero QA](implementation/editorial-home-hero/INFORME_QA.md) and [follow-up](implementation/identity-cache-followup/INFORME_QA.md). |
| Release gate | Shared suite: 639/639. Preview, publish and release-site validators passed. The owner authorized commit, push, merge and deploy; the Pages workflow verifies and publishes the merged `main` commit. |
| Residual evidence | Headless Chromium verified icon bytes and URLs; a screenshot of the browser tab itself was unavailable. The editorial ZIP does not carry a separate license statement; the user provided the asset and authorized publication. |

## Production readiness workstream

| State | Work, evidence and next gate |
|---|---|
| Implemented on work branch | [Security hardening and audit](implementation/D2R-SECURITY-PRODUCTION-AUDIT.md), reconciled with current main, and delegated delivery in the [Development Workflow](DEVELOPMENT_WORKFLOW.md). |
| Draft PR under review | [PR #18](https://github.com/I0A1DB200/Web-Digital2Real/pull/18) builds and tests without deploying. Local packaging, all 598 tests, and Chromium routing/footer checks passed. |
| Next approved work | Check the draft PR build and repair scoped failures. Once review evidence is complete, request maintainer review for the changes to publication policy. |
| Blocked on settings and evidence | Verify live Pages source and headers, protected-branch checks, and DNS and email in the applicable administration context. Future hardening candidates include verified SHA pinning and dependency inventory. |
| Blocked on owner decisions | Approve hosting and region, identity and API boundaries, protected content, checkout and accounting, legal publication and launch. See [architecture](01-architecture/D2R-PRODUCTION-READINESS-PROPOSAL.md). |

## Current Sprint

- [x] **Completed:** Repository architecture audit
- [x] **Completed:** Remove tracked browser-validation profiles
- [x] **Completed:** Remove tracked temporary validation screenshots
- [ ] **In Progress:** Reconcile live documentation with D2R-000
- [ ] **Planned:** Establish physical Notebook and Experience Lab boundaries

## Architecture Status

| Status | Item |
|---|---|
| Completed | D2R-000 Digital2Real Blueprint |
| Completed | D2R-001 Industrial Capability Framework |
| Completed | D2R-002 through D2R-008 Standards and Governance |
| Completed | Experience Engine 2.0 authoring, adapter, Player and packaging boundaries |
| Planned | Physical repository alignment with the approved two-product model |

## Repository Status

| Status | Item |
|---|---|
| Completed | Architecture, dependency, asset and documentation audit |
| Completed | Browser-validation artifacts removed from the working tree |
| In Progress | Documentation reconciliation |
| Planned | Product-boundary migration |
| Blocked | None |

## Frontend Status

| Status | Item |
|---|---|
| Completed | Static vanilla JavaScript ES Modules application |
| Completed | Notebook, Experience Lab and About views |
| Completed | Experience Workspace consumes generated Player artifacts |
| Planned | Rename the physical Experience Lab presentation boundary |
| Planned | Consolidate Notebook-owned files |

## Backend Status

| Status | Item |
|---|---|
| Completed | Disconnected FastAPI prototype identified |
| Blocked | Retention and production role require a repository decision |

## Academy Status

| Status | Item |
|---|---|
| Completed | Historical runtime packages and Lab 001 preserved |
| Planned | Evaluate migration, archival or deprecation |
| Blocked | Academy is not an active Digital2Real product under D2R-000 |

## Engineering Notes Status

| Status | Item |
|---|---|
| Completed | Notebook content and article viewer operational |
| Planned | Consolidate under the Notebook product boundary |

## Labs Status

| Status | Item |
|---|---|
| Completed | Disconnected gallery data, components and styles identified |
| Planned | Isolate as legacy without activating it |
| Blocked | Missing media and final disposition require a repository decision |

## Assistant Status

| Status | Item |
|---|---|
| Blocked | Assistant is not an approved Digital2Real product |

## Completed RFCs

- [x] **Completed:** RFC-001 Repository Architecture

## Pending RFCs

- [ ] **In Progress:** RFC-002 Repository Refactor
- [ ] **Blocked:** Backend disposition decision
- [ ] **Blocked:** Legacy Academy runtime disposition decision

## Completed User Stories

- [x] **Completed:** Generic Experience Workspace vertical slice

## Current User Stories

- [ ] **In Progress:** No formally numbered User Story active

## Technical Debt

- [ ] **Planned:** Consolidate Notebook ownership
- [ ] **Planned:** Rename Experience Lab presentation boundary
- [ ] **Planned:** Isolate disconnected Labs code and CSS
- [ ] **Planned:** Decide ownership of the legacy Academy runtimes
- [ ] **Planned:** Implement executable full-schema validation before packaging
- [ ] **Planned:** Declare Backend dependencies if retained
- [ ] **Planned:** Establish CI and architecture enforcement

## Known Issues

- [ ] **Blocked:** Three legacy Labs video references are missing
- [ ] **Planned:** Inactive Labs CSS remains globally imported
- [ ] **Planned:** Unused and duplicated assets require ownership decisions
- [ ] **Planned:** One legacy Experience remains outside the canonical 2.0 schema

## Pending Product Decisions

- [ ] **Blocked:** Legacy Academy runtime migration, archival or deprecation
- [ ] **Blocked:** Legacy Labs gallery disposition
- [ ] **Blocked:** Backend prototype disposition
- [ ] **Blocked:** Unreferenced and duplicated asset disposition
- [ ] **Blocked:** Experience schema 1.0 migration

## Next Milestone

| Status | Milestone |
|---|---|
| Planned | Establish the physical Notebook and Experience Lab product boundaries |

## Recent Changes

- [x] **Completed:** D2R-000 through D2R-008 documentation baseline
- [x] **Completed:** Experience Engine YAML Adapter, Headless Player and deterministic packaging
- [x] **Completed:** Experience Workspace vertical slice
- [x] **Completed:** Full physical repository audit
- [x] **Completed:** Removal of tracked local browser profiles and validation screenshots

## Project Metrics
