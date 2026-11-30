# Digital2Real --- Reusable Asset Library

**Role:** Canonical index and governance entry point for the reusable
industrial media library

> **D2R Engineering OS**
>
> This document is governed by `docs/03-governance/ENGINEERING-DIRECTOR-PLAYBOOK.md`,
> `AGENTS.md`, and `docs/01-architecture/D2R-ENGINEERING-OS-ARCHITECTURE.md`. Canonical repository paths are authoritative.

## 1. Purpose

The reusable asset library indexes industrial media candidates and their
review state. Only assets that pass the technical, semantic and rights
review may support approved reuse across Notebook entries or Experiences.

The catalog is metadata only. Existing production binaries remain in their established Frontend, Notebook, ENV and Experience-owned locations until an explicitly approved asset migration establishes provenance and ownership. Candidate registration does not migrate ownership, approve production use or establish missing rights.

Current index: [catalog.yaml](catalog.yaml). Complete candidate records:
[records/](records/README.md). Category coverage and outstanding acquisition
needs: [category-inventory.yaml](category-inventory.yaml).

## 2. Preferred logical domains

``` text
assets/library/
├── plc/
├── drives/
├── sensors/
├── io-link/
├── industrial-networks/
├── hmi-scada/
├── safety/
├── electrical/
└── mechanical/
```

Codex must adapt this to the repository's existing asset architecture
during integration.

## 3. Search-before-create rule

``` text
media need
→ search library
→ inspect candidate pixels/metadata
→ semantic validation
→ reuse if valid
→ otherwise create NEW ASSET SPEC
```

## 4. Metadata

Each reusable asset should have traceable metadata for:

-   ID;
-   domain;
-   equipment/model where relevant;
-   source/provenance;
-   technical description;
-   semantic limitations;
-   allowed roles;
-   licensing/copyright notes;
-   known Experience uses.

Machine-readable records use `catalog.yaml` and `records/AST-xxxxxx.yaml`.
Each record names the repository-relative existing binary, its SHA-256,
provenance evidence, inspection findings, restrictions and known uses.
`source_ids: []` is valid when no Source Library relationship is established.
A source relationship establishes traceability only; it does not transfer
rights, approve production use, or turn an external image into learner evidence.

## 5. Naming

Use repository naming conventions.

Names should be stable, descriptive, and independent of temporary UI
wording.

## 6. Relationship to Experience assets

The reusable library is a source/reuse system.

Experience-local published packages retain their required asset
structure.

Do not make an Experience depend on an unstable external working path.

## 7. Validation

An asset enters approved reuse only after technical and semantic review.
Its provenance and rights must also support the proposed use. The initial
six records are inspected candidate references; none is approved for reuse.
One Notebook source has unresolved creation provenance. The software and
instrument images are illustrative teaching resources, not verified real
captures or approved instrument masters.

`scripts/validate-source-library.mjs` checks `source_ids` against the Source
Library. It does not validate asset-record hashes, source rights, equipment
geometry, semantic compatibility or approval. Those checks remain separate.

## 8. Indexing

Maintain a searchable index or metadata mechanism so Codex can find
assets by engineering meaning, not only filename.

Useful search dimensions include:

-   device type;
-   manufacturer/model;
-   protocol;
-   signal type;
-   symptom;
-   diagnostic state;
-   semantic role.

## 9. Governing rule

> Search by engineering need, validate by pixels and context, then
> reuse.
