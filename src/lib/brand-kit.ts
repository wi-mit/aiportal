/**
 * Official six-color brand kit (Pantone specs). Single source for kit swatch hex.
 * Theme ramps live in `globals.css` @theme; charts import via `brand-colors.ts`.
 */
export const BRAND_KIT_NAVY = "#00205B";
export const BRAND_KIT_CYAN = "#00A9CE";
export const BRAND_KIT_PURPLE = "#753BBD";
export const BRAND_KIT_MAGENTA = "#C724B1";
export const BRAND_KIT_DARK_GREY = "#333334";
export const BRAND_KIT_WHITE = "#FFFFFF";

export const BRAND_KIT = {
  navy: BRAND_KIT_NAVY,
  cyan: BRAND_KIT_CYAN,
  purple: BRAND_KIT_PURPLE,
  magenta: BRAND_KIT_MAGENTA,
  darkGrey: BRAND_KIT_DARK_GREY,
  white: BRAND_KIT_WHITE,
} as const;