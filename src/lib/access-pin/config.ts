/**
 * App-wide access PIN gate.
 *
 * Nothing secret lives in the repo. Both values come from the environment at runtime:
 *   - `APP_ACCESS_PIN`:    one or more 6-digit PINs, comma-separated (any of them unlocks the app)
 *   - `APP_ACCESS_SECRET`: a random string of at least 32 characters, used to sign session cookies
 *
 * If either is missing or invalid, the gate fails closed: every page shows the lock screen and
 * every API route returns an error.
 *
 * Without a valid PIN cookie, `src/proxy.ts` serves only the lock page (pages) or a 401 (API routes).
 */
/**
 * Temporary toggle to disable the app-wide PIN gate without removing the feature.
 * Set to `true` when ready to require `APP_ACCESS_PIN` / `APP_ACCESS_SECRET` again.
 */
export const ACCESS_PIN_ENABLED = true;

export const ACCESS_PIN_LENGTH = 6;

export const ACCESS_COOKIE_NAME = "ap_access";

/** Hard cap for one unlocked session (the cookie itself is a browser-session cookie). */
export const ACCESS_SESSION_SECONDS = 60 * 60 * 12;

export const ACCESS_PIN_API_PATH = "/api/access-pin";

/** Route segment (under `[locale]`) that renders the PIN modal. */
export const ACCESS_PIN_PAGE_SEGMENT = "access-pin";

/** Wrong attempts across the whole app before a lockout. Deliberately not per client IP. */
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_SECONDS = 5 * 60;

export const MIN_SECRET_LENGTH = 32;

export const PIN_HASH_PREFIX = "ap-access-pin:v1:";

export const PIN_PATTERN = new RegExp(`^\\d{${ACCESS_PIN_LENGTH}}$`);
