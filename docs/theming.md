# Light and dark theme

TailAdmin Pro uses **class-based dark mode**: when the resolved theme is dark, `document.documentElement` gets the class `dark` and `data-color-scheme="dark"`. Tailwind’s `dark:` variant is wired in [`src/app/globals.css`](../src/app/globals.css) via `@custom-variant dark (&:is(.dark *));`.

## Runtime flow

| Layer | File | Responsibility |
|--------|------|----------------|
| First paint (no flash) | [`src/lib/theme-script.ts`](../src/lib/theme-script.ts) inline in [`src/app/[locale]/layout.tsx`](../src/app/[locale]/layout.tsx) `<head>` (server layout) | Reads `localStorage` before React hydrates |
| Shared resolution | [`src/lib/resolve-theme-mode.ts`](../src/lib/resolve-theme-mode.ts) | `readStoredThemeMode`, `resolveThemeFromMode`, `applyThemeToDocument` |
| React state | [`src/context/theme-context.tsx`](../src/context/theme-context.tsx) | `themeMode` (`light` \| `dark` \| `auto`), resolved `theme`, `toggleTheme`, `setThemeMode` |
| Toggle UI | [`src/components/common/theme-toggler.tsx`](../src/components/common/theme-toggler.tsx) | Admin header (utilities bar): `variant="header"` `tone="onBrand"`; auth signup: `variant="auth"` |

**Persistence**

- Preference: `localStorage` key `theme-mode` (`light`, `dark`, or `auto`).
- Legacy: `theme` (resolved value) still written for backward compatibility.
- **`auto`**: follows `prefers-color-scheme` until the user toggles; toggle sets an explicit `light` or `dark` mode.

**When to use `useTheme()`**

- Toggle buttons and any UI that must branch on resolved theme (e.g. swapping chart option objects).
- Prefer **`dark:` Tailwind classes** for layout and surfaces so components stay declarative.

## Design tokens

- Kit swatches live in [`src/lib/brand-kit.ts`](../src/lib/brand-kit.ts); chart hex in [`src/lib/brand-colors.ts`](../src/lib/brand-colors.ts).
- Palette and shadows live in `@theme` in [`globals.css`](../src/app/globals.css): `brand-*`, `gray-*`, `shadow-theme-*`, etc.
- **Do not put hex or raw pixel values in `className`.** Use token utilities only.
- **Exception:** ApexCharts (and similar) option objects may use hex copied from `@theme` (see existing chart components).

### Primary and secondary brand

| Role | Tailwind prefix | `500` hex |
|------|-----------------|-----------|
| Primary navy (kit) | `brand-*` | `#00205b` at `brand-500` |
| Nav bar | `bg-brand-nav` | `#00205b` (`brand-500`) |
| Copy neutral (kit) | `--color-subtext` | `#333334` |
| Magenta | `brand-magenta-*` | `#C724B1` |
| Cyan | `brand-cyan-*` | `#00A9CE` |
| Purple | `brand-purple-*` | `#753BBD` |

Each secondary palette includes `50…950` and a `*-tint` token (soft backgrounds). Examples: `bg-brand-cyan-50`, `text-brand-magenta-500`, `border-brand-purple-200`. Primary emphasis utilities (`text-brand-emphasis`) remain navy-only.

**Semantic mapping (UI):** success / info → cyan; error / destructive → magenta; warning → purple; **running / active workloads** → `Badge color="operational"` (magenta, via `InstanceStatusBadge` or `operational` directly). **Wizard hero / summary meta** (“New configuration”, “Step *n* of *m*”, hourly estimate chips) use the same via [`appWizardMetaBadgeProps`](../src/components/common/app-badge-classes.ts). Light badges have no text-shadow. Do not use Tailwind `green-*`, `red-*`, `sky-*`, `amber-*`, etc. in `className` (run `node scripts/brand-color-guard.mjs`).

**Charts:** import hex from [`src/lib/brand-colors.ts`](../src/lib/brand-colors.ts); use grays only for axes/grid.

### Brand gradients (strips + accents)

| Utility | Use |
|---------|-----|
| `bg-brand-gradient-spectrum` | Horizontal magenta → purple → navy → cyan (Power Plans style) |
| `bg-brand-gradient-spectrum-from-nav` | Spectrum with navy lead-in (aligns with `bg-brand-500` header) |
| `app-admin-main-shell` | Full-width unpadded CQ shell (`container-type: inline-size`) in admin scroll area |
| `brand-gradient-strip` | `h-2` spectrum strip; `100cqi` breakout flush to main inset; page `px-4` lives on inner `max-w` |
| `progress-track-spectrum` + `progress-indicator-spectrum` | KPI / `Progress` fills — same spectrum as the strip, gradient sized to full track width |
| `brand-gradient-strip-spectrum` | Same height; alias for full spectrum strip |
| `bg-brand-gradient-hero` | Alias of spectrum for optional full-bleed promos |
| `bg-brand-gradient-vertical` | Cyan → magenta (promo strips) |
| `bg-brand-gradient-primary` | Purple → magenta at 45° (0% purple, 67% magenta) — strips/tabs accents, not primary buttons |
| `text-brand-gradient-primary` | Gradient label utility — not used on `brandOutline` buttons |
| `bg-brand-gradient-tab-indicator` | Primary gradient accent (legacy); not used for line tabs |
| `bg-tab-line-indicator` | Solid navy; active `TabsList variant="line"` underline (`--color-tab-line-indicator`) |
| `dashboard-hero-on-gradient` | White typography when a block still uses a full gradient fill |
| `bg-dashboard-hero-surface` | Light navy tint gradient (`135deg`, `--color-dashboard-hero-surface-start` → `end`) for hero bands |
| `dashboard-hero-bleed-surface` | Hero + breadcrumb band: tinted gradient, navy breadcrumb link colors; then `brand-gradient-strip` below |

Page heroes use `dashboard-hero-bleed-surface` (tinted gradient via `--background-image-dashboard-hero-surface`) plus a bottom `brand-gradient-strip` above main content. The admin shell main column (`SidebarInset` in [`(admin)/layout.tsx`](../src/app/[locale]/(admin)/layout.tsx)) uses the same white canvas so heroes and page content are not on `body` gray. **`dashboard-hero-bleed-surface` and `brand-gradient-strip` share the same `100cqi` breakout** inside `app-admin-main-shell` (flush to the main column edges at any zoom); hero copy keeps `px-4 md:px-6` on the surface so text aligns with the page grid. [`AppSidebarToggle`](../src/components/common/app-sidebar-toggle.tsx): **xl+** on the first sidebar group row (MENU + toggle); **below xl** beside breadcrumbs. RTL mirrors gradient direction via `html[dir="rtl"]` in `globals.css`. Dark mode uses deeper `700` stops on spectrum tokens.

## Surface recipes

Reuse these patterns for new pages and widgets.

| Role | Light | Dark |
|------|--------|------|
| Page canvas (global) | `bg-gray-50` on `body` | `dark:bg-gray-900` on `body` |
| Admin main column | `bg-white` on `SidebarInset` | `dark:bg-gray-900` |
| Hero / breadcrumb band | `dashboard-hero-bleed-surface` (135° tint gradient) | `brand-900` → `brand-950` gradient |
| Elevated card | `bg-white border-gray-200` | `dark:bg-white/3 dark:border-gray-800` |
| Table shell | `app-surface-table` utility | included in utility |
| Card shell | `app-surface-card` utility | included in utility |
| Muted label | `text-muted-foreground-sm`, `text-muted-foreground-xs`, or `text-muted-foreground` | same utility (`dark:text-gray-300` inside) |
| Subtext / hero subtitle | `text-subtext` (`#1a1d23` via `--color-subtext`), `text-muted-foreground-sm`, `text-subtext-sm`, or `dashboard-hero-subtitle` | `dark:text-gray-300` (included in utilities) |
| Body text | `text-gray-700` | `dark:text-gray-300` |
| Strong heading | `text-gray-800` | `dark:text-white/90` |
| Brand emphasis (titles, KPIs, row links) | `text-brand-emphasis` | (`text-brand-500` + `dark:text-brand-200`) |
| Brand secondary emphasis | `text-brand-emphasis-muted` | (`text-brand-600` + `dark:text-brand-300`) |
| Brand icons in cards | `text-icon-emphasis` | same as emphasis |

**Do not** use raw `dark:text-brand-400` or `dark:text-brand-500` for text on `gray-900` / card surfaces — navy brand tokens disappear on dark backgrounds. Reserve dark navy brand text for **light** surfaces and the **on-brand header** bar only.

Reference implementations:

- Cards: [`src/components/common/component-card.tsx`](../src/components/common/component-card.tsx)
- Listings: [`src/components/common/listing/listing-classes.ts`](../src/components/common/listing/listing-classes.ts)

For repeated class strings in a feature, add a `*-classes.ts` module (same pattern as listings) instead of copying long strings.

## UI primitives

Build from [`src/components/ui/*`](../src/components/ui) first. Variants in `cva` definitions already include `dark:` (e.g. button, input, select). Add new variants there rather than overriding at call sites.

### Buttons ([`src/components/ui/button.tsx`](../src/components/ui/button.tsx))

| Variant | Use |
|---------|-----|
| `default` | Navy solid — forms, dense admin actions (same fill as `brand`) |
| `brand` | Primary product CTA — solid `brand-500`, white label |
| `brandOutline` | Secondary product CTA — white surface, `brand-500` border and label; wizards and hero pairs |
| `outline` | Neutral chrome — white fill (light), gray border; use `appOutlineButtonClass` for Refresh, dialogs, admin toolbars |
| `ghost` | Borderless neutral |
| `destructive` | Errors / irreversible actions (magenta solid) |

Prefer [`app-button-classes.ts`](../src/components/common/app-button-classes.ts) for links and repeated CTAs (`appPrimaryButtonClass` → `brand`; hero pair `appHeroBrandSecondaryActionClass` → `brandOutline`). Use navy `brand` / `brandOutline` only for product CTAs — not purple/magenta gradients on buttons.

### Tabs ([`src/components/ui/tabs.tsx`](../src/components/ui/tabs.tsx))

| `TabsList` variant | Use |
|--------------------|-----|
| `default` | Gray pill tray (dense filters, settings sections) |
| `line` | Section nav under toolbars — active navy + underline via `[data-slot="tabs-trigger"][data-active]` rules in `globals.css` (not Tailwind `group-data` on triggers) |

Use `variant="line"` on detail screens (GPU instance, Kubernetes settings). Do not add custom tab underlines at call sites.

## Shared utilities

Defined in `globals.css`:

- `app-surface-card` — bordered card panel
- `app-surface-table` — bordered, scrollable table wrapper
- `custom-scrollbar` — thin inset thumb in a `w-2.5` gutter, transparent track, no arrow buttons; admin main column and overflow regions
- `no-scrollbar` — hide native scrollbar (tabs, horizontal trays)

Prefer these for new cards and tables; migrate touch points when editing existing files.

## Third-party libraries

Base CSS is imported in the locale root layout (flatpickr, Swiper, simplebar). **Theme-specific overrides** belong in the “third-party libraries CSS” section at the bottom of [`globals.css`](../src/app/globals.css) using `@apply` and `.dark` selectors (ApexCharts, FullCalendar, flatpickr, etc.).

## Charts

- Use `dynamic(() => import("react-apexcharts"), { ssr: false })`.
- When options must differ by mode, read `theme` from `useTheme()` and memoize options.
- Tooltip/grid colors: follow existing charts or map from `@theme` hex values.

## Feedback colors (alerts and badges)

- **Errors:** `Alert variant="destructive"` or `Badge color="error"`.
- **Success:** `variant="success"` / `color="success"`.
- **Caution (needs attention):** `Alert variant="warning"` and `Badge color="warning"` use **brand** tints, not amber/yellow.
- **Informational copy** (capacity notes, catalog hints): `text-gray-500` / `text-gray-600` or `Alert variant="default"` — not `warning`.

## RTL + dark

Use **logical** utilities (`ps`/`pe`, `start`/`end`) together with `dark:`. Direction is set on `<html dir="...">`; theme class stays on `<html>` as well.

## Manual QA checklist

1. Set `theme-mode` to `dark` in DevTools → Application → Local Storage; hard refresh → no light flash; canvas is gray-900.
2. Toggle theme on admin header (when wired) and on auth signup layout.
3. Open a listing table and a dashboard chart in both modes; check borders and header text contrast.
4. Switch to `/ar/...` and repeat toggle + one listing (RTL + dark).

## Follow-up (incremental)

- Grep for `bg-white` or `border-gray-200` without a matching `dark:` when touching a file.
- Expose `themeMode: auto` in settings UI if product wants system default without using toggle only.