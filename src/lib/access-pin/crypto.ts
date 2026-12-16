import {
  ACCESS_SESSION_SECONDS,
  MIN_SECRET_LENGTH,
  PIN_HASH_PREFIX,
  PIN_PATTERN,
} from "./config";

// Web Crypto only (no Node imports) so this works in the proxy and in route handlers.
const encoder = new TextEncoder();

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

function toBase64Url(buffer: ArrayBuffer): string {
  let binary = "";
  new Uint8Array(buffer).forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Length-independent comparison to avoid leaking where two strings differ. */
export function constantTimeEqual(a: string, b: string): boolean {
  const left = encoder.encode(a);
  const right = encoder.encode(b);
  let diff = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let i = 0; i < length; i += 1) {
    diff |= (left[i] ?? 0) ^ (right[i] ?? 0);
  }
  return diff === 0;
}

export async function hashPin(pin: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`${PIN_HASH_PREFIX}${pin}`),
  );
  return toHex(digest);
}

/** Valid PINs from `APP_ACCESS_PIN` (comma-separated). Invalid entries are ignored. */
export function getConfiguredPins(): string[] {
  return (process.env.APP_ACCESS_PIN ?? "")
    .split(",")
    .map((pin) => pin.trim())
    .filter((pin) => PIN_PATTERN.test(pin));
}

/** Signing secret from `APP_ACCESS_SECRET`, or null when missing or too short. */
export function getSigningSecret(): string | null {
  const secret = process.env.APP_ACCESS_SECRET?.trim() ?? "";
  return secret.length >= MIN_SECRET_LENGTH ? secret : null;
}

/** False means the gate is locked for everyone until both env values are set. */
export function isAccessConfigured(): boolean {
  return getConfiguredPins().length > 0 && getSigningSecret() !== null;
}

export async function isPinValid(pin: string): Promise<boolean> {
  const pins = getConfiguredPins();
  if (!PIN_PATTERN.test(pin) || pins.length === 0) {
    return false;
  }
  const candidate = await hashPin(pin);
  const hashes = await Promise.all(pins.map((configured) => hashPin(configured)));
  let matched = false;
  for (const hash of hashes) {
    // No early return, so the time taken doesn't reveal which configured PIN matched.
    matched = constantTimeEqual(candidate, hash) || matched;
  }
  return matched;
}

async function getSigningKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
}

async function sign(payload: string, secret: string): Promise<string> {
  const signature = await crypto.subtle.sign(
    "HMAC",
    await getSigningKey(secret),
    encoder.encode(payload),
  );
  return toBase64Url(signature);
}

/** Signed token: `<expiresAtMs>.<signature>`. Throws if the signing secret isn't configured. */
export async function createAccessToken(now = Date.now()): Promise<string> {
  const secret = getSigningSecret();
  if (!secret) {
    throw new Error("APP_ACCESS_SECRET is not configured");
  }
  const expiresAt = String(now + ACCESS_SESSION_SECONDS * 1000);
  return `${expiresAt}.${await sign(`v1.${expiresAt}`, secret)}`;
}

export async function verifyAccessToken(
  token: string | undefined,
  now = Date.now(),
): Promise<boolean> {
  const secret = getSigningSecret();
  if (!token || !secret) {
    return false;
  }
  const separator = token.indexOf(".");
  if (separator < 1) {
    return false;
  }
  const expiresAt = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!/^\d+$/.test(expiresAt) || Number(expiresAt) <= now) {
    return false;
  }
  return constantTimeEqual(signature, await sign(`v1.${expiresAt}`, secret));
}
