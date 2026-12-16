"use client";

import { cn } from "@/utils";
import { AlertIcon, CheckCircleIcon } from "@/icons";
import ProvisioningLoaderRing from "./provisioning-loader-ring";
import type { ReactNode } from "react";

export type ProvisioningHeroMode = "provisioning" | "success" | "failed";

interface ProvisioningStatusHeroCardProps {
  mode: ProvisioningHeroMode;
  heading: string;
  body: string;
  resourceName: string;
  resourceMeta?: string;
  badge?: ReactNode;
  stepLine?: string;
  className?: string;
}

export default function ProvisioningStatusHeroCard({
  mode,
  heading,
  body,
  resourceName,
  resourceMeta,
  badge,
  stepLine,
  className,
}: ProvisioningStatusHeroCardProps) {
  const icon =
    mode === "success" ? (
      <CheckCircleIcon
        className="size-8 shrink-0 text-brand-cyan-600 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-300 dark:text-brand-cyan-400 motion-reduce:animate-none"
        aria-hidden
      />
    ) : mode === "failed" ? (
      <AlertIcon
        className="size-8 shrink-0 text-brand-magenta-600 dark:text-brand-magenta-400"
        aria-hidden
      />
    ) : (
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-brand-200 bg-brand-50 dark:border-brand-500/30 dark:bg-brand-500/10">
        <ProvisioningLoaderRing tone="onLight" className="size-5" />
      </span>
    );

  return (
    <div
      className={cn(
        "app-surface-card flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between",
        mode === "failed" && "border-brand-magenta-200 dark:border-brand-magenta-500/30",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
        {icon}
        <div className="min-w-0 space-y-1" aria-live="polite">
          <h2 className="text-base font-semibold break-words text-brand-emphasis sm:text-lg">
            {heading}
          </h2>
          <p className="text-sm break-words text-muted-foreground-sm transition-opacity duration-200 motion-reduce:transition-none">
            {body}
          </p>
          <p className="text-sm font-medium break-words text-gray-800 dark:text-gray-200">
            {resourceName}
          </p>
          {resourceMeta ? (
            <p className="text-sm break-words text-muted-foreground-sm">{resourceMeta}</p>
          ) : null}
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-3 lg:flex-col lg:items-end">
        {badge}
        {mode === "provisioning" && stepLine ? (
          <p className="text-sm text-muted-foreground-sm">{stepLine}</p>
        ) : null}
      </div>
    </div>
  );
}