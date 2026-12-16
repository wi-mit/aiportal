import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";

import { routing, type Locale } from "./i18n/routing";
import {
  ACCESS_COOKIE_NAME,
  ACCESS_PIN_API_PATH,
  ACCESS_PIN_ENABLED,
  ACCESS_PIN_PAGE_SEGMENT,
} from "./lib/access-pin/config";
import { verifyAccessToken } from "./lib/access-pin/crypto";

const handleI18nRouting = createMiddleware(routing);

const NO_STORE = { "Cache-Control": "no-store" };

function resolveLocale(pathname: string): Locale {
  const segment = pathname.split("/")[1];
  return routing.locales.includes(segment as Locale)
    ? (segment as Locale)
    : routing.defaultLocale;
}

function isLockPage(pathname: string): boolean {
  const segments = pathname.split("/").filter(Boolean);
  return segments.length === 2 && segments[1] === ACCESS_PIN_PAGE_SEGMENT;
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!ACCESS_PIN_ENABLED) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.next();
    }
    return handleI18nRouting(request);
  }

  const unlocked = await verifyAccessToken(
    request.cookies.get(ACCESS_COOKIE_NAME)?.value,
  );

  // API routes: only the PIN endpoint is reachable without a valid session.
  if (pathname.startsWith("/api/")) {
    if (unlocked || pathname === ACCESS_PIN_API_PATH) {
      return NextResponse.next();
    }
    return NextResponse.json(
      { error: "pin_required" },
      { status: 401, headers: NO_STORE },
    );
  }

  const i18nResponse = handleI18nRouting(request);
  const locale = resolveLocale(pathname);

  if (unlocked) {
    // Already unlocked: the lock page has nothing to show.
    if (isLockPage(pathname)) {
      return NextResponse.redirect(new URL(`/${locale}`, request.url));
    }
    return i18nResponse;
  }

  // Locale redirects (e.g. "/" -> "/en") render nothing, so they are safe to follow first.
  if (i18nResponse.headers.has("location") || isLockPage(pathname)) {
    return i18nResponse;
  }

  // Locked: serve the PIN modal at the requested URL. The real page is never rendered.
  const lockUrl = request.nextUrl.clone();
  lockUrl.pathname = `/${locale}/${ACCESS_PIN_PAGE_SEGMENT}`;
  lockUrl.search = "";

  const lockResponse = NextResponse.rewrite(lockUrl, {
    request: { headers: requestHeadersWithIntl(request, i18nResponse) },
    headers: NO_STORE,
  });
  i18nResponse.cookies
    .getAll()
    .forEach((cookie) => lockResponse.cookies.set(cookie));
  return lockResponse;
}

function requestHeadersWithIntl(
  request: NextRequest,
  i18nResponse: NextResponse,
): Headers {
  const headers = new Headers(request.headers);
  i18nResponse.headers.forEach((value, key) => {
    if (key.startsWith("x-middleware-request-")) {
      headers.set(key.slice("x-middleware-request-".length), value);
    }
  });
  return headers;
}

export const config = {
  // API routes are included on purpose (gated above); static assets and Next internals are not.
  matcher: ["/((?!_next|_vercel|.*\\..*).*)"],
};
