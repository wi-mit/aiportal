"use client";

import { Link } from "@/i18n/navigation";
import { PlusIcon, ServerStackIcon } from "@/icons";
import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";

export default function GpuInstancesEmptyState() {
  const t = useTranslations("gpuInstances.listing.empty");

  return (
    <section className="flex flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-white/3">
      <span className="text-icon-emphasis mb-4">
        <ServerStackIcon className="size-12" />
      </span>
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white/90">
        {t("title")}
      </h2>
      <p className="mt-2 max-w-md text-muted-foreground-sm">
        {t("body")}
      </p>
      <Link
        href="/infrastructure/gpu-instances/create"
        className={cn(appHeroPrimaryActionClass, "mt-6")}
      >
        <PlusIcon className="size-4" />
        {t("create")}
      </Link>
    </section>
  );
}
