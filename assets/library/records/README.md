# Reusable asset records

`AST-xxxxxx.yaml` records describe existing D2R media candidates indexed in
place. The discovery entries live in [../catalog.yaml](../catalog.yaml).
No binary is copied into the library to create a record. Candidate status
is separate from technical, semantic, rights and production approval.

Paths inside each record resolve from the repository root unless explicitly
documented otherwise. Every referenced local binary or provenance document
has a SHA-256 snapshot so a changed source requires a fresh review.

Records may reference external technical or visual evidence with:

```yaml
source_ids: []
```

A source relationship does not transfer copyright, license, transformation permission, production approval, or evidentiary authority. External imagery is `ASSET_REFERENCE` by default. Experience-local assets remain owned by their Experience packages.

The current records retain `approved_for_reuse: false` and pending human
review. `internal_visual_reference` is their only presently allowed role;
`potential_roles_after_review` describes possible future uses, not approval.
`rights.license: null` records that no reusable licence has been established;
user-authorized project work must not be relabelled as manufacturer permission
or a certified copyright transfer. Unknown prior creation provenance stays
explicitly unknown.

Each record includes what the pixels show, what they do and do not prove,
earliest disclosure, target compatibility limits, existing use and any
recorded derivative lineage. Future variants must link to an unchanged
parent and retain their own modification and QA record. No variants were
created by this indexing pass.

Missing categories belong in [../category-inventory.yaml](../category-inventory.yaml),
not in fabricated asset records. A category without a qualified candidate
does not imply that the entire repository contains no potentially useful
resource. Remote Commons candidates have not been acquired and are not
indexed as local originals here.
