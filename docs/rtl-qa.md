# RTL QA (listings + app shell)

Locale is in the URL: **`/en/...`** (LTR) and **`/ar/...`** (RTL). Switch via **header → user menu → Language → Arabic (RTL)**; the address bar should change from `/en/...` to `/ar/...` on the same page. Confirm `<html lang="ar" dir="rtl">` in DevTools.

## App shell

- Sidebar on the **inline-start** side; expand/collapse and mobile sheet slide from start.
- Header: menu icon, search icon insets, region/user cluster on inline-end.
- Page hero: title block start, primary action on inline-end.

## Listing toolbar

- Search magnifier at inline-start; clear (X) at inline-end when typing.
- Filter labels `text-start`; controls share `h-11` baseline including Refresh.
- Result count and filter chips read in RTL order.

## Listing table

- Headers `text-start`; horizontal scroll works.
- Row actions menu aligns to inline-end of the cell.

## Pagination

- Previous/next chevrons point along reading direction (mirrored in RTL).

## Pages to spot-check

(Replace `{locale}` with `en` or `ar`.)

- `/{locale}/infrastructure/gpu-instances`
- `/{locale}/ai-models/deployments`
- `/{locale}/ai-models/notebooks`
- `/{locale}/ai-models` (catalog, list view)
- `/{locale}/infrastructure/data-centers`
- `/{locale}/elastic-compute/manage-instances`

Unprefixed bookmarks (e.g. `/infrastructure/gpu-instances`) should redirect to `/en/...` via middleware.