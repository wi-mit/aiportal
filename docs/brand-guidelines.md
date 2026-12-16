# du Tech logo — clear space & size

Official lockup: single horizontal asset (square mark + **Tech** wordmark).

## Minimum clear space

Let **X** = height of the square brand icon.

Reserve **½ X** on every side of the logo unit (mark + “Tech”). No other graphics or text may enter that zone.

In the app:

- `--brand-mark-height` (38px / 2.375rem at 1×)
- `--brand-lockup-clear-space` = `calc(var(--brand-mark-height) / 2)` (19px at 1×)
- Utilities: `brand-aiportal-logo`, `brand-lockup-exclusion`, `brand-lockup-cluster`

Constants: [`src/constants/brand.ts`](../src/constants/brand.ts).

## Header usage

- **du Tech** on navy: `du-tech-horizontal-white.source.png` at **X = 38px** via `AiportalHorizontalLockup` (`tone="onBrand"`) and `brand-aiportal-logo`.
- Wrapped in `brand-lockup-exclusion` (**½×X** `margin-block` + **½×X** `margin-inline-end` on the lockup — not doubled with an extra gap before the platform name).
- Primary header row: `min-h-[calc(var(--brand-mark-height)*2)]` (~76px at 1×) = X + ½×X top + ½×X bottom inside the bar.
- **½×X** between sidebar toggle / services launcher and the lockup (`brand-lockup-cluster` on the header row).
- Platform name (rule + AiPortal) sits outside the exclusion zone, after the lockup’s inline-end clear space; **½×X** between rule and wordmark inside that block.
- Light surfaces: same asset via `AiportalHorizontalLockup` `tone="onLight"` (inverted where needed).

## Assets

- Header / horizontal lockup: `public/images/logo/du-tech-horizontal-white.source.png`
- Favicon: `public/images/logo/du-brandmark-gradient.png` (square mark only)

## Minimum size (brand PDF)

| Rule | Value |
|------|--------|
| **X** = square mark height | **38px** (`2.375rem` at 16px root) |
| Do not scale below | **38px** width/height of mark (`min-height` on `brand-aiportal-logo`) |

## Clear space (brand PDF)

| Rule | CSS token | At 16px root |
|------|-----------|----------------|
| **½×X** on each side of lockup | `--brand-lockup-clear-space` | **19px** |
| Vertical padding around mark in bar | `brand-lockup-exclusion` `margin-block` | 19px top + bottom |
| Space before platform name / chrome | `brand-lockup-cluster` `column-gap` + `margin-inline-end` on exclusion | 19px |
| Header primary row height | `min-h-[calc(var(--brand-mark-height)*2)]` | **76px** (= X + ½X + ½X) |

**Do not** override `--brand-mark-height` below `2.375rem` (e.g. no `2rem` / 32px shrink).

### Verify locally

```bash
node scripts/verify-brand-lockup.mjs
```