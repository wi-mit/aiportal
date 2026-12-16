"use client";

import { Badge } from "@/components/ui/badge";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { CheckCircleIcon } from "@/icons";
import { cn } from "@/utils";
import Image from "next/image";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

interface EnvironmentTypeCardProps {
  value: string;
  selected: boolean;
  disabled?: boolean;
  title: string;
  description: string;
  badge?: string;
  icon?: ReactNode;
  logoPath?: string;
  unavailableTooltip?: string;
}

export default function EnvironmentTypeCard({
  value,
  selected,
  disabled,
  title,
  description,
  badge,
  icon,
  logoPath,
  unavailableTooltip,
}: EnvironmentTypeCardProps) {
  const t = useTranslations("gpuInstances.wizard.environment");

  return (
    <label
      title={disabled && unavailableTooltip ? unavailableTooltip : undefined}
      className={cn(
        "relative flex items-center gap-2.5 rounded-md border py-2.5 ps-2.5 pe-3 transition-[border-color,background-color] duration-200 motion-reduce:transition-none",
        disabled
          ? "cursor-not-allowed bg-gray-50/50 opacity-70 dark:bg-white/2"
          : "cursor-pointer bg-white hover:border-brand-300 dark:bg-white/3 dark:hover:border-brand-500/50",
        selected && !disabled
          ? "border-brand-500 bg-brand-50/50 ring-2 ring-brand-500/20 dark:border-brand-400 dark:bg-brand-500/10"
          : "border-gray-200 dark:border-gray-700",
      )}
    >
      <RadioGroupItem
        value={value}
        disabled={disabled}
        aria-label={title}
        className="pointer-events-none absolute start-0 top-0 size-0 overflow-hidden border-0 p-0 opacity-0 shadow-none after:hidden [&_[data-slot=radio-group-indicator]]:hidden"
      />
      {selected && !disabled ? (
        <CheckCircleIcon
          className="absolute end-2 top-2 size-4 text-brand-emphasis"
          aria-hidden
        />
      ) : null}

      {logoPath ? (
        <Image
          src={logoPath}
          alt=""
          width={48}
          height={48}
          className={cn(
            "size-12 shrink-0 rounded-md object-contain",
            disabled && "grayscale",
          )}
        />
      ) : icon ? (
        <span
          className={cn(
            "flex size-12 shrink-0 items-center justify-center text-brand-emphasis [&>svg]:size-8",
            disabled && "opacity-60",
          )}
        >
          {icon}
        </span>
      ) : null}

      <div className="min-w-0 flex-1 pe-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="text-sm font-semibold text-gray-900 dark:text-white/90">{title}</p>
          {badge && !disabled ? (
            <Badge variant="light" color="primary" size="sm">
              {badge}
            </Badge>
          ) : null}
          {disabled ? (
            <Badge variant="light" color="gray" size="sm">
              {t("unavailableBadge")}
            </Badge>
          ) : null}
        </div>
        <p className="mt-0.5 text-xs leading-snug text-gray-600 dark:text-gray-300">
          {description}
        </p>
      </div>
    </label>
  );
}