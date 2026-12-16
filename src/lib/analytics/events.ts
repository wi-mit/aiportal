export type AnalyticsPrimitive = string | number | boolean;
export type AnalyticsEventParams = Record<
  string,
  AnalyticsPrimitive | undefined
>;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

const SENSITIVE_KEY_PATTERN =
  /token|secret|password|passwd|pin|api[-_]?key|auth|cookie|session|email|phone|credential|bearer|ssn/i;

export function sanitizePagePath(
  pathname: string,
  searchParams?: URLSearchParams | string | null,
): string {
  if (!searchParams) {
    return pathname;
  }

  const raw =
    typeof searchParams === "string"
      ? new URLSearchParams(searchParams)
      : searchParams;

  const filtered = new URLSearchParams();
  raw.forEach((value, key) => {
    if (!SENSITIVE_KEY_PATTERN.test(key)) {
      filtered.append(key, value);
    }
  });

  const query = filtered.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function sanitizeEventParams(
  params?: AnalyticsEventParams,
): Record<string, AnalyticsPrimitive> {
  if (!params) {
    return {};
  }

  const sanitized: Record<string, AnalyticsPrimitive> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || SENSITIVE_KEY_PATTERN.test(key)) {
      continue;
    }
    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

export function trackPageView({
  mode,
  pagePath,
  locale,
  pageTitle,
}: {
  mode: "gtm" | "ga4";
  pagePath: string;
  locale: string;
  pageTitle?: string;
}): void {
  if (typeof window === "undefined") {
    return;
  }

  const payload = sanitizeEventParams({
    page_path: pagePath,
    page_title: pageTitle,
    language: locale,
  });

  if (mode === "ga4" && typeof window.gtag === "function") {
    window.gtag("event", "page_view", payload);
    return;
  }

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: "page_view",
    ...payload,
  });
}

export function trackEvent(
  eventName: string,
  params?: AnalyticsEventParams,
): void {
  if (typeof window === "undefined" || !eventName) {
    return;
  }

  const payload = sanitizeEventParams(params);

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, payload);
    return;
  }

  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({
      event: eventName,
      ...payload,
    });
  }
}
