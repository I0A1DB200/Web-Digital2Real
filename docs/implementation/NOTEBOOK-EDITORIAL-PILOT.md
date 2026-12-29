# Notebook editorial pilot — user story

## User story
As a Digital2Real reader, I want to browse existing engineering notes in a clear editorial carousel so that I can find and open the real technical content easily.

## Acceptance criteria
- The Notebook starts with the existing carousel, with warm paper, graphite and restrained orange styling.
- Existing note content, category filters, keyboard controls, touch gestures and article opening remain available in Spanish and English.
- The latest-notes list uses dates and titles from the same canonical filtered articles, opens the selected article and adds no invented content.
- Desktop and mobile views must be inspected with real content and assets; keyboard focus, motion preferences, contrast and long titles must be checked.
- No Experience Engine, note content, production account or binary asset changes are included. The selected vector brand is used in the Notebook view; existing artwork is retained in other views.

## Status and validation

Draft for owner review. The branch includes palette ownership, scoped CSS, a localized latest-notes list, accessible DOM ordering, browser QA, cache versioning, this story and the required status/changelog entries. The selected vector logo is scoped to the Notebook view; existing artwork is retained elsewhere.

- At commit bcdaea9, 30 focused tests and 680 repository tests passed; the 3D contract workflow passed.
- Hosted Chromium at 390 and 1440 px exercised ES/EN switching, category filters, carousel navigation, opening articles through both paths, logo switching, reduced-motion CSS and horizontal overflow. Screenshots were inspected.
- Contrast calculations for principal text combinations exceed 4.5:1. The visual board is a direction, not a source of technical facts.
- Safari and physical touch devices were not tested. The favicon, private account area and the conceptual sidebar are not included.
- Browser QA uses a temporary pinned Playwright install on a read-only GitHub Actions runner because the local Chromium executable is unavailable. No publish job runs on pull requests.
- Owner review remains required before integration or production identity changes. Roll back by reverting the PR.
