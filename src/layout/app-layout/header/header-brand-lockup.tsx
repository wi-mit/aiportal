"use client";

import AiportalHorizontalLockup from "@/components/common/aiportal-horizontal-lockup";
import { useTranslations } from "next-intl";

interface HeaderBrandLockupProps {
  priority?: boolean;
}

/**
 * Official horizontal DeFiTech lockup (mark + “Tech” in asset) plus platform wordmark.
 * Spacing uses `--brand-lockup-clear-space` (½×X) only — see docs/brand-guidelines.md.
 */
export default function HeaderBrandLockup({ priority = false }: HeaderBrandLockupProps) {
  const t = useTranslations("header");

  return (
    <span className="inline-flex flex-nowrap items-center">
      <span className="brand-lockup-exclusion inline-flex shrink-0 items-center">
        <AiportalHorizontalLockup priority={priority} tone="onBrand" alt="" />
      </span>
      <span className="inline-flex items-center gap-[var(--brand-lockup-clear-space)]">
        <span
          className="h-[var(--brand-mark-height)] w-px shrink-0 self-center bg-white/20"
          aria-hidden
        />
        <span className="whitespace-nowrap font-duco text-sm font-normal leading-none tracking-tight text-white sm:text-[0.9375rem] md:text-[1.0625rem]">
          <span className="max-[374px]:hidden">{t("brandWordmark")}</span>
          <span className="hidden max-[374px]:inline">{t("brandWordmarkShort")}</span>
        </span>
      </span>
    </span>
  );
}