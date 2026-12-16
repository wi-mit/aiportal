"use client";

import { useAppShellFooterHeight } from "@/hooks/use-app-shell-footer-height";
import { useTranslations } from "next-intl";
import { useRef } from "react";

export default function AppShellFooter() {
  const t = useTranslations("shell.footer");
  const footerRef = useRef<HTMLElement>(null);
  useAppShellFooterHeight(footerRef);

  return (
    <footer
      ref={footerRef}
      data-shell-footer
      className="shrink-0 border-t border-gray-200 bg-white px-4 py-3 md:px-6 dark:border-gray-800 dark:bg-gray-900"
    >
      <div className="mx-auto flex w-full max-w-(--breakpoint-2xl) flex-col gap-2 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between dark:text-gray-400">
        <p className="font-inter font-medium text-brand-emphasis">
          {t("brandLine")}
        </p>
        <p className="text-start sm:text-end">
          {t("copyright", { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}