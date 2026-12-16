# AGENTS.md — TailAdmin Pro

Next.js 16 (App Router) · React 19 · strict TypeScript · Tailwind CSS v4 · next-intl v4 · Base UI · react-hook-form + zod · TanStack Table · ApexCharts · FullCalendar · Swiper · flatpickr

- Scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint` (`eslint .`). Format with Prettier (`prettier-plugin-tailwindcss` sorts classes). Node >= 20.9.
- Path alias `@/*` → `src/*`. Use it for cross-folder imports; relative imports within a feature folder.
- Don't install new packages without asking the user. Check `package.json` first. Most needs are already covered.

## Repo map

Route groups `(name)/` don't affect URLs. Component folders mirror the route groups. Explore below this level directly.

```
src/
├── app/[locale]/                 # every page lives under [locale]
│   ├── (admin-layout)/           # sidebar + header shell
│   │   ├── (main)/               # dashboards, ai-assistant, e-commerce, forms, tables, task, calendar, pages, empty-state, profile
│   │   ├── (others)/             # charts, maps, ui-elements demos
│   │   └── (support)/            # chat, email, support tickets
│   ├── (full-width-pages)/       # no shell: (auth), (error-pages), coming-soon, success
│   ├── (layouts)/                # alternative shells: layout-one … layout-six
│   ├── [...rest]/                # catch-all → notFound()
│   ├── not-found.tsx
│   └── layout.tsx                # root: NextIntlClientProvider → ThemeProvider → DirectionProvider → TooltipProvider
├── components/
│   ├── ui/                       # primitives (Base UI + cva): button, dialog, sheet, field, input, select, combobox, table, tabs, sidebar…
│   ├── common/                   # component-card, page-breadcrumb, grid-shape, vector-map
│   ├── main/<area>/              # e.g. main/dashboard/analytics/active-user-graph/
│   ├── others/                   # charts, maps, ui-elements
│   ├── support/                  # chat, email, support
│   └── full-width-pages/         # auth, pages
├── layout/
│   ├── app-layout/{header,sidebar}/  # main shell; nav menu is sidebar/data.tsx
│   ├── header/                   # notification-dropdown, theme-toggler, user-dropdown
│   └── layout-one … layout-six/  # {header,sidebar} for the alternative shells
├── context/theme-context.tsx     # ThemeProvider / useTheme (light | dark | auto)
├── hooks/use-mobile.ts           # useIsMobile (< xl)
├── icons/                        # icon components + index.tsx barrel
├── i18n/                         # routing.ts, request.ts, navigation.ts, languages.ts
├── messages/                     # en.json, ar.json, es.json, de.json
├── utils/                        # cn, getInitials (barrel: "@/utils")
└── proxy.ts                      # next-intl middleware
```

- New admin page: add the route under the right group, then add its menu entry in `src/layout/app-layout/sidebar/data.tsx`. Renamed routes get a permanent redirect in `next.config.ts` `redirects()`.

## Components

- **Files and folders are kebab-case** (`card-header.tsx`, `use-mobile.ts`). Components use `export default function`.
- **One widget, one folder**: `index.tsx` composes the parts; split sections into sibling files (`card-header.tsx`, `transaction-row.tsx`) and keep static data/types/helpers in `data.ts`, `types.ts`, `utils.ts`. No monolithic files.
- Define a typed props interface per sub-component. Keep state in the container (`index.tsx`) and keep the parts presentational.
- Build from `@/components/ui/*` primitives before raw HTML or new libraries. They wrap `@base-ui/react` and use `cva` variants. Add a variant there instead of overriding styles at call sites. Merge classes with `cn` from `@/utils`.
- Pages: `PageBreadcrumb` (`@/components/common/page-breadcrumb`) at the top, sections wrapped in `ComponentCard` (`@/components/common/component-card`). Static `export const metadata` per page.
- Modals/drawers: `@/components/ui/dialog` / `sheet`. Tooltips: `@/components/ui/tooltip` (provider is already in the root layout).
- Add `"use client"` for hooks, event handlers, or browser APIs. Server layouts/pages inside `[locale]` call `setRequestLocale(locale)` (all `(layouts)/*` and the ai-assistant/support pages do).
- Global state: `useTheme` (`@/context/theme-context`) and `useSidebar` (`@/components/ui/sidebar`). Don't add new providers without need.
- **Forms**: `react-hook-form` + `zodResolver` with a zod schema, rendered with `ui/field` + `ui/input` (see `full-width-pages/auth/sign-in/form.tsx`).
- **Tables**: `@tanstack/react-table` rendered through `@/components/ui/table` (see `main/tables/data-tables/`).
- **Charts**: always `const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false })`, never a static import.
- **FullCalendar / Swiper / flatpickr**: imported inside a `"use client"` component (see `main/calendar/`, `others/ui-elements/carousels/`, `main/forms/form-elements/default-inputs/date-picker-input.tsx`). Follow that pattern.
- **Icons**: each icon is `src/icons/<kebab-name>.tsx` exporting `function NameIcon(props: IconProps)`, re-exported from `src/icons/index.tsx`. Import from `@/icons`. Never inline SVG in components. (Multi-color assets like the flags are `.svg` files re-exported via SVGR.)

## i18n (next-intl)

- `Link`, `useRouter`, `usePathname`, `redirect` come from `@/i18n/navigation`, never `next/link` / `next/navigation`. (`notFound` and `useParams` from `next/navigation` are fine.)
- Locales `en`, `ar` are configured in `src/i18n/routing.ts` (`localePrefix: "always"`, `localeDetection: true`). URLs look like `/en/infrastructure/gpu-instances` and `/ar/infrastructure/gpu-instances`.
- Client: `useTranslations("ns")`. Server: `getTranslations("ns")` from `next-intl/server`. Nest keys by feature (`ecommerce.metrics.customers`).
- Translated today: dashboards (`main/dashboard/*`), headers, sidebar, dropdowns, not-found. Top-level namespaces: `common`, `sidebar`, `header`, `userDropdown`, `notFound`, plus one per dashboard. Other demo pages are still hardcoded English.
- New user-facing text uses translations. Never leave a hardcoded string in an already-translated area. Add every key to **all four** `src/messages/*.json` files.
- `ar` is RTL (`isRtl(locale)` in `src/i18n/languages.ts`). See the styling rules below.

## Styling (Tailwind v4)

- The theme lives in `src/app/globals.css` under `@theme`. There is no `tailwind.config`, so don't create one. Plugins: `@tailwindcss/forms`, `tw-animate-css`.
- Use tokens only, with no hex or pixel values in `className`:
  - Colors: kit in `src/lib/brand-kit.ts`; primary `brand-50…950` (navy `#00205B` at `brand-500` and `bg-brand-nav`); secondary `brand-magenta-*`, `brand-cyan-*`, `brand-purple-*` (`brand-*-500`: `#C724B1`, `#00A9CE`, `#753BBD`); copy neutral `--color-subtext` `#333334`; chart hex via `src/lib/brand-colors.ts`; `gray-*`, `white`, `black`, `current`, `transparent`, plus Tailwind defaults.
  - Type: `font-inter` (body/UI), `font-duco` (headings: `h1–h6`, `text-heading-one…six`), `text-title-sm` / `text-title-lg` use Inter via body, plus standard sizes. Secondary descriptions & KPI labels: `text-muted-foreground-sm` / `-xs` / `text-muted-foreground` (`#1a1d23` via `--color-subtext`), or `dashboard-hero-subtitle` — not `text-gray-500` for copy.
  - Shadows: `shadow-theme-xs…xl`, `shadow-focus-ring`, `shadow-tooltip`, `shadow-datepicker`, `shadow-slider-navigation`, `drop-shadow-4xl`.
  - Breakpoints: `2xsm` (375), `xsm` (425), `3xl` (2000) plus defaults. Z-index: `z-1`, `z-9`, `z-99` … `z-999999`.
  - Exception: chart option objects (`ApexOptions.colors`) use hex from `@/lib/brand-colors` (aligned with `@theme`). Semantic UI: success/info → `brand-cyan-*`, error → `brand-magenta-*`, warning → `brand-purple-*`. No `green-/red-/sky-/amber-*` in `className` (see `scripts/brand-color-guard.mjs`).
  - Page hero / breadcrumb bands: `dashboard-hero-bleed-surface` (light navy tint gradient + hero breadcrumb colors), `brand-gradient-strip` under hero/breadcrumb; `AppSidebarToggle` on first sidebar MENU row (xl+) or breadcrumb row (mobile) — no ad-hoc hero gradients in components.
  - Marketing CTAs: `Button variant="brand"` (navy solid) / `brandOutline` (navy outline) or `appPrimaryButtonClass` / `appBrandOutlineButtonClass` — primary brand navy only, no gradient button fills.
  - Section tabs: `@/components/ui/tabs` with `TabsList variant="line"` — active navy label (`text-brand-emphasis`) + solid underline (`bg-tab-line-indicator`); no custom underlines at call sites.
- **Dark mode is class-based** (`.dark`). Every styled element needs its `dark:` variant. See [`docs/theming.md`](docs/theming.md) for surface recipes, bootstrap script, charts, and third-party CSS.
- **Logical properties only** (RTL). Use `ms/me`, `ps/pe`, `start/end`, `border-s/e`, `rounded-s/e/ss/se/es/ee`, `text-start/end`, never `ml/mr`, `pl/pr`, `left/right`, `border-l/r`, `rounded-l/r`, `text-left/right`.
  - Flip directional glyphs (arrows, chevrons, prev/next) with `rtl:rotate-180` or `rtl:-scale-x-100`.
  - Mirror sliding elements: `-translate-x-full rtl:translate-x-full`. Use `ltr:` / `rtl:` for any other directional override.
- Reuse existing `@utility` classes in `globals.css` (`menu-item-*`, `menu-dropdown-*`, `nav-icon-item-*`, `docs-menu-item-*`, `docs-border-item-*`, `app-surface-card`, `app-surface-table`, `custom-scrollbar`, `no-scrollbar`) before adding new ones.
- Third-party overrides (ApexCharts, flatpickr, Swiper, simplebar, Prism, FullCalendar) go in the "third-party libraries CSS" section at the bottom of `globals.css`, in the existing `@apply` style. Their base CSS is imported in the root `layout.tsx`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
