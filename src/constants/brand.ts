/**
 * DeFiTech brand lockup.
 *
 * Minimum clear space: ½ × X on all sides, where X is the square mark height.
 * Default UI mark height: 38px (`--brand-mark-height` in `globals.css`).
 */
export const BRAND_MARK_DISPLAY_HEIGHT_PX = 38;
export const BRAND_CLEAR_SPACE_DIVISOR = 2 as const;
export const BRAND_CLEAR_SPACE_PX =
  BRAND_MARK_DISPLAY_HEIGHT_PX / BRAND_CLEAR_SPACE_DIVISOR;

/** Product mark served from `public/images/logo/`. */
export const BRAND_LOGO_PATH = "/images/logo/defitech-logo.png";

/** Square brandmark (favicon / PWA icon source). */
export const BRAND_FAVICON_PATH = "/images/logo/defitech-favicon.png";

/** Intrinsic pixels of the square brandmark asset. */
export const BRAND_MARK_WIDTH = 192;
export const BRAND_MARK_HEIGHT = 192;

export const BRAND_LOGO_ALT = "DeFiTech National HyperAI";

/** Intrinsic pixels of the horizontal DeFiTech logo. */
export const BRAND_LOGO_WIDTH = 259;
export const BRAND_LOGO_HEIGHT = 75;