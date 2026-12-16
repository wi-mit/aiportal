"use client";

import HeaderBrandLockup from "@/layout/app-layout/header/header-brand-lockup";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

export default function AuthTopBar() {
  const t = useTranslations("header");

  return (
    <header className="flex w-full items-center justify-center bg-brand-nav px-4 py-3 sm:py-3.5">
      <Link
        href="/"
        className="flex shrink-0 items-center"
        aria-label={t("productName")}
      >
        <HeaderBrandLockup priority />
      </Link>
    </header>
  );
}