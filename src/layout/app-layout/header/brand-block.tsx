"use client";

import HeaderBrandLockup from "@/layout/app-layout/header/header-brand-lockup";
import { Link } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";

interface HeaderBrandBlockProps {
  className?: string;
}

export default function HeaderBrandBlock({ className }: HeaderBrandBlockProps) {
  const t = useTranslations("header");

  return (
    <Link
      href="/"
      className={cn("flex min-w-0 items-center", className)}
      aria-label={t("productName")}
    >
      <HeaderBrandLockup priority />
    </Link>
  );
}