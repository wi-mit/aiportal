"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { ChevronDownIcon, MapIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";

const PRIMARY_REGION_ID = "aiportal-dso-dubai";

export default function HeaderRegionSelector() {
  const t = useTranslations("header");
  const regionLabel = t("regionDefault");
  const [selectedRegionId, setSelectedRegionId] = useState(PRIMARY_REGION_ID);
  const [open, setOpen] = useState(false);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        aria-label={regionLabel}
        className={cn(
          "flex size-9 shrink-0 items-center justify-center gap-2 rounded-md border border-white/35 text-sm font-normal text-white transition-colors hover:bg-white/5 sm:size-10 md:h-9 md:w-auto md:px-3.5",
          open && "bg-white/10",
        )}
      >
        <MapIcon className="size-4 shrink-0 md:hidden" />
        <span className="hidden whitespace-nowrap md:inline">{regionLabel}</span>
        <ChevronDownIcon
          className={cn(
            "hidden size-3.5 shrink-0 text-white/90 duration-200 md:block",
            open ? "rotate-180" : "rotate-0",
          )}
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuItem
          onClick={() => setSelectedRegionId(PRIMARY_REGION_ID)}
          className={cn(
            selectedRegionId === PRIMARY_REGION_ID &&
              "bg-brand-50 text-brand-600",
          )}
        >
          {regionLabel}
        </DropdownMenuItem>
        <DropdownMenuItem disabled className="text-xs text-muted-foreground">
          {t("regionMoreSoon")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}