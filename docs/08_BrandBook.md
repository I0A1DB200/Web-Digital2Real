# Digital2Real — Brand Book

**Version:** 3.0
**Status:** Active
**Focus:** Industrial editorial platform

## 1. Brand Essence

Digital2Real is an editorial and educational engineering platform focused on Industrial Automation.

It should feel like a technical publication and an industrial laboratory gallery, not a dashboard, commercial landing page, or generic portfolio.

## 2. Logo

The wordmark is:

Digital2Real

The number **2** is the identity accent. In the approved V3 raster artwork its orange is embedded in the supplied pixels. Interface accent colors continue to come from `Frontend/styles/brand.css`; the artwork does not change that token.

The active dark header uses transparent V3 variants: the supplied full logo above 1080 px and isotipo at 1080 px or below, with the charcoal letters changed to warm paper ivory `#E8DFCF`. The orange 2 retains its source pixels and all letterforms retain their geometry. The brand button still leads to Engineering Notes. The independent simulator header uses the same full dark-header variant.

## 3. Identity Color

The official identity color is copper.

Current token:

```css
--brand-primary: #b36002;
```

The token value in `Frontend/styles/brand.css` is authoritative. Other documents and modules must not define competing identity colors.

## 4. Color System

Color primitives are owned by `Frontend/styles/brand.css`:

- graphite and black backgrounds;
- off-white primary ink;
- restrained neutral text and lines;
- copper identity accents.

Copper must remain selective. It supports identity and technical emphasis without dominating the editorial composition.

## 5. Typography

Preferred typography is technical, neutral, editorial, and durable.

The authoritative font stacks are defined in `Frontend/styles/brand.css`.

Avoid decorative futuristic, gaming, or novelty industrial typefaces.

## 6. Editorial Design Rules

Do:

- use generous whitespace;
- prioritize clear typography;
- use large, meaningful photography;
- maintain thin lines and restrained interaction;
- give engineering work room to breathe;
- preserve accessible focus and readable contrast.

Do not:

- create dashboard-like chrome around editorial content;
- use glassmorphism, neon accents, or heavy decorative effects;
- add badges or controls without purpose;
- allow the interface to compete with the work;
- hardcode colors outside the brand SSOT.

## 7. Brand Assets

The active V3 browser resources live in `Frontend/assets/brand/`: `d2r-v3-header-dark.png`, `d2r-v3-mark-dark.png`, `favicon.ico`, PNG icons at 16/32/180/192/512 px. The supplied `d2r-v3-header.webp`, `d2r-v3-logo.png` and `d2r-v3-mark.png` remain unmodified. `scripts/derive-d2r-v3-dark-logo.py` derives the transparent header variants from the supplied PNGs. The 192/512 px files are available for a future manifest; the site currently has no web app manifest.

The original generated logo, launch poster, reference and package README are preserved unchanged in `assets/brand/identity-v3/`. Earlier logos and `favicon.svg` remain in repository history and the brand directory but are not linked by the active pages.

V3 is raster artwork supplied by the Product Owner. Its original files and favicon have a white background; the dark-header variants are transparent. No verified vector master exists. Keep its proportions; do not describe the old SVG favicon or a traced image as a V3 vector source. Check 16/32 px legibility in browser tabs on light and dark browser themes before release.

## 8. CSS Ownership

| Concern | Owner |
|---|---|
| Brand primitives | `Frontend/styles/brand.css` |
| Compatibility aliases | `Frontend/styles/variables.css` |
| Navbar presentation | `Frontend/styles/navbar.css` |
| Document metadata theme color | `Frontend/index.html` |

Literal color values currently present outside `brand.css` are known technical debt. They must be corrected through an approved, visually validated package.

## 9. Brand Principle

The interface must never compete with the engineering work.
