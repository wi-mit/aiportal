import {
  ACCESS_COOKIE_NAME,
  LOCKOUT_SECONDS,
  MAX_FAILED_ATTEMPTS,
  PIN_PATTERN,
} from "@/lib/access-pin/config";
import {
  createAccessToken,
  isAccessConfigured,
  isPinValid,
} from "@/lib/access-pin/crypto";
import { NextResponse, type NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * One throttle for the whole app. Keying it on a client IP would let anyone bypass it by sending
 * a different `X-Forwarded-For` header on each try. The state is per server process.
 */
const throttle = { failures: 0, lockedUntil: 0 };

function lockedResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    { ok: false, error: "locked", retryAfterSeconds },
    {
      status: 429,
      headers: { ...NO_STORE, "Retry-After": String(retryAfterSeconds) },
    },
  );
}

export async function POST(request: NextRequest) {
  if (!isAccessConfigured()) {
    return NextResponse.json(
      { ok: false, error: "not_configured" },
      { status: 503, headers: NO_STORE },
    );
  }

  const now = Date.now();
  if (throttle.lockedUntil > now) {
    return lockedResponse(Math.ceil((throttle.lockedUntil - now) / 1000));
  }

  let pin = "";
  try {
    const body = (await request.json()) as { pin?: unknown };
    pin = typeof body.pin === "string" ? body.pin : "";
  } catch {
    // treated as an invalid body below
  }

  if (!PIN_PATTERN.test(pin)) {
    return NextResponse.json(
      { ok: false, error: "invalid_format" },
      { status: 400, headers: NO_STORE },
    );
  }

  if (await isPinValid(pin)) {
    throttle.failures = 0;
    throttle.lockedUntil = 0;

    const forwardedProto = request.headers.get("x-forwarded-proto");
    const secure =
      request.nextUrl.protocol === "https:" || forwardedProto === "https";

    const response = NextResponse.json({ ok: true }, { headers: NO_STORE });
    // No maxAge: a browser-session cookie, so the PIN is asked again on the next visit.
    response.cookies.set({
      name: ACCESS_COOKIE_NAME,
      value: await createAccessToken(),
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
    });
    return response;
  }

  throttle.failures += 1;
  if (throttle.failures >= MAX_FAILED_ATTEMPTS) {
    throttle.failures = 0;
    throttle.lockedUntil = now + LOCKOUT_SECONDS * 1000;
    return lockedResponse(LOCKOUT_SECONDS);
  }

  return NextResponse.json(
    {
      ok: false,
      error: "invalid_pin",
      attemptsLeft: MAX_FAILED_ATTEMPTS - throttle.failures,
    },
    { status: 401, headers: NO_STORE },
  );
}
