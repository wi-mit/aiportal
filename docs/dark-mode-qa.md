# Dark mode QA

Toggle **dark** via the header theme control (or set `theme-mode` to `dark` in localStorage). Confirm `<html class="dark">`.

## Contrast checks

- **Sidebar:** inactive items `gray-300`; open **Compute** has inset ring + tint; active child (**GPU Instances**) has **start accent bar** (`border-brand-200`), brighter text, and visible submenu tree line (`gray-600`).
- **Page hero:** title readable on dark band (`text-brand-emphasis`); **bottom band** shows `gray-700` rule (not navy-on-navy).
- **GPU Instances listing:** stat numbers, instance names in table, sort headers when active.
- **Header utilities:** icons visible on brand header bar (unchanged navy-on-brand pattern).

## Pages to spot-check

(Replace `{locale}` with `en` or `ar`.)

- `/{locale}/infrastructure/gpu-instances`
- `/{locale}/infrastructure/gpu-instances/create`
- `/{locale}/ai-models`
- `/{locale}/` (infrastructure overview)

## Tokens

Use `text-brand-emphasis`, `text-brand-emphasis-muted`, and `text-icon-emphasis` from [`globals.css`](../src/app/globals.css) — see [`theming.md`](theming.md).