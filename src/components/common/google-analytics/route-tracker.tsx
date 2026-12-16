"use client";

import { usePathname } from "@/i18n/navigation";
import { ACCESS_PIN_PAGE_SEGMENT } from "@/lib/access-pin/config";
import { sanitizePagePath, trackPageView } from "@/lib/analytics/events";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

interface RouteTrackerProps {
  mode: "gtm" | "ga4";
}

export default function RouteTracker({ mode }: RouteTrackerProps) {
  const pathname = usePathname();
  const locale = useLocale();
  const searchParams = useSearchParams();
  const isInitialMountRef = useRef(true);
  const lastPathRef = useRef<string | null>(null);

  const search = searchParams.toString();

  useEffect(() => {
    if (pathname === `/${ACCESS_PIN_PAGE_SEGMENT}`) {
      return;
    }

    const localizedPath =
      pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
    const pagePath = sanitizePagePath(localizedPath, search);

    if (lastPathRef.current === pagePath) {
      return;
    }
    lastPathRef.current = pagePath;

    if (mode === "gtm" && isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }
    isInitialMountRef.current = false;

    trackPageView({
      mode,
      pagePath,
      locale,
      pageTitle: typeof document !== "undefined" ? document.title : undefined,
    });
  }, [locale, mode, pathname, search]);

  return null;
}
