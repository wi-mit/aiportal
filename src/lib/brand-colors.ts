/** Chart and inline SVG hex — keep in sync with `@theme` in globals.css */

import {
  BRAND_KIT_CYAN,
  BRAND_KIT_DARK_GREY,
  BRAND_KIT_MAGENTA,
  BRAND_KIT_NAVY,
  BRAND_KIT_PURPLE,
} from "./brand-kit";

export {
  BRAND_KIT,
  BRAND_KIT_CYAN,
  BRAND_KIT_DARK_GREY,
  BRAND_KIT_MAGENTA,
  BRAND_KIT_NAVY,
  BRAND_KIT_PURPLE,
  BRAND_KIT_WHITE,
} from "./brand-kit";

/** DeFiTech blue at `brand-500` / primary UI. */
export const BRAND_PRIMARY = BRAND_KIT_NAVY;
export const BRAND_NAV_BAR = "#131B26";
/** `@theme` brand-400 */
export const BRAND_PRIMARY_LIGHT = "#38A2ED";
export const BRAND_PRIMARY_MUTED = "#A3D4F9";
export const BRAND_PRIMARY_300 = "#69B9F4";
/** `@theme` brand-950 */
export const BRAND_950 = "#0D131C";

export const BRAND_MAGENTA = BRAND_KIT_MAGENTA;
export const BRAND_CYAN = BRAND_KIT_CYAN;
export const BRAND_PURPLE = BRAND_KIT_PURPLE;

/** Product primary buttons use solid `brand-500` (`Button variant="brand"`). Gradients are for strips/tabs, not buttons. */

export const SEMANTIC_SUCCESS = BRAND_CYAN;
export const SEMANTIC_ERROR = BRAND_MAGENTA;
export const SEMANTIC_WARNING = BRAND_PURPLE;
export const SEMANTIC_INFO = BRAND_CYAN;

/** Default multi-series order (infrastructure / dashboards). */
export const CHART_SERIES = [
  BRAND_PRIMARY,
  BRAND_PRIMARY_MUTED,
  BRAND_CYAN,
  BRAND_PURPLE,
  BRAND_MAGENTA,
] as const;

/** Chart chrome — functional neutrals, not kit swatches. */
export const CHART_AXIS_MUTED_LIGHT = "#667085";
export const CHART_AXIS_DARK = "#98a2b3";
export const CHART_GRID_CANVAS_LIGHT = "#e4e7ec";
export const CHART_GRID_CANVAS_DARK = "#344054";
export const CHART_CROSSHAIR_LIGHT = "#d0d5dd";
export const CHART_CROSSHAIR_DARK = "#475467";

/** Dark stacked charts: slate → primary blue → ice blue. */
export const BRAND_CHART_STACK_DARK_BASE = BRAND_NAV_BAR;
export const BRAND_CHART_STACK_DARK_MID = "#1C8FE3";
export const BRAND_CHART_STACK_DARK_TOP = "#7CDAFF";

/**
 * Three-segment brand stack (bottom → top): primary → sky → deep blue.
 * GPU health, AI cost analytics, and other 100% stacked bars.
 */
export const CHART_BRAND_STACK_LIGHT = [
  BRAND_PRIMARY,
  BRAND_CYAN,
  BRAND_MAGENTA,
] as const;

export const CHART_BRAND_STACK_DARK = [
  BRAND_CHART_STACK_DARK_BASE,
  BRAND_CHART_STACK_DARK_MID,
  BRAND_CHART_STACK_DARK_TOP,
] as const;

export function chartBrandStackColors(
  isDark: boolean,
): readonly [string, string, string] {
  return isDark ? CHART_BRAND_STACK_DARK : CHART_BRAND_STACK_LIGHT;
}

/** @alias chartBrandStackColors */
export const aiCostStackColors = chartBrandStackColors;

export const COST_STACK_BASE = CHART_BRAND_STACK_LIGHT[0];
export const COST_STACK_MID = CHART_BRAND_STACK_LIGHT[1];
export const COST_STACK_TOP = CHART_BRAND_STACK_LIGHT[2];

export const AI_OVERVIEW_COMPUTE_BAR = BRAND_PRIMARY;

/** @alias CHART_BRAND_STACK_LIGHT — ApexCharts `colors` array */
export const GPU_HEALTH_STACK = CHART_BRAND_STACK_LIGHT;