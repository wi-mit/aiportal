"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { SearchIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { filterNotebookEnvironments } from "../mock/catalog";
import type { NotebookEnvironmentTemplate } from "../mock/types";
import EnvironmentCard from "./environment-card";

interface EnvironmentCatalogSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  environments: NotebookEnvironmentTemplate[];
  selectedId: string;
  onSelect: (environmentId: string) => void;
}

export default function EnvironmentCatalogSheet({
  open,
  onOpenChange,
  environments,
  selectedId,
  onSelect,
}: EnvironmentCatalogSheetProps) {
  const t = useTranslations("aiModels.notebooks.wizard.environment");
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () => filterNotebookEnvironments(environments, query),
    [environments, query],
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{t("drawerTitle")}</SheetTitle>
          <SheetDescription>{t("drawerDescription")}</SheetDescription>
        </SheetHeader>
        <div className="relative mt-4">
          <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="h-11 ps-9"
            aria-label={t("searchPlaceholder")}
          />
        </div>
        <p className="text-muted-foreground-xs mt-2 text-xs">
          {t("drawerCount", { count: filtered.length })}
        </p>
        <div className="custom-scrollbar mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pe-1">
          {filtered.length === 0 ? (
            <p className="text-muted-foreground-sm py-8 text-center text-sm">{t("noResults")}</p>
          ) : (
            filtered.map((env) => (
              <EnvironmentCard
                key={env.id}
                environment={env}
                selected={selectedId === env.id}
                onSelect={() => {
                  onSelect(env.id);
                  onOpenChange(false);
                }}
                layout="list"
              />
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}