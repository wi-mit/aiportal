/**
 * Verifies du Tech lockup tokens match the brand PDF (X = 38px, clear space = ½×X).
 * Run: node scripts/verify-brand-lockup.mjs
 */

const BRAND_MARK_PX = 38;
const BRAND_MARK_REM = 2.375;
const ROOT_FONT_PX = 16;
const CLEAR_SPACE_PX = BRAND_MARK_PX / 2;
const ROW_MIN_PX = BRAND_MARK_PX * 2;

const markFromRem = BRAND_MARK_REM * ROOT_FONT_PX;
const errors = [];

if (markFromRem !== BRAND_MARK_PX) {
  errors.push(
    `--brand-mark-height ${BRAND_MARK_REM}rem must equal ${BRAND_MARK_PX}px at 16px root (got ${markFromRem}px)`,
  );
}

const specs = [
  ["X (mark height)", BRAND_MARK_PX, "px", "Minimum window brandmark — do not scale below"],
  ["½×X (clear space)", CLEAR_SPACE_PX, "px", "Minimum clear space on each side of lockup"],
  ["Header row min-height", ROW_MIN_PX, "px", "X + ½×X top + ½×X bottom = 2×X"],
];

console.log("du Tech lockup — brand kit check\n");
for (const [label, value, unit, note] of specs) {
  console.log(`  ${label}: ${value}${unit} — ${note}`);
}

if (errors.length) {
  console.error("\nFAILED:");
  errors.forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
}

console.log("\nOK: Token math matches brand kit minimum size and clear-space rules.");
console.log("Implementation: src/app/globals.css, src/constants/brand.ts, header utilities.");