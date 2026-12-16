"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import { Input } from "@/components/ui/input";
import { EyeCloseIcon, SearchIcon } from "@/icons";
import OperationsFormFooter from "@/components/operations/operations-form-footer";
import OperationsPageHero from "@/components/operations/operations-page-hero";
import OperationsPageShell from "@/components/operations/operations-page-shell";
import { configurationPageCrumbs } from "@/components/operations/operations-crumbs";
import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  ALL_ROLE_KEYS,
  ROLE_GROUPS,
  createSelection,
  type RoleGroupId,
  type RoleSelection,
} from "./data";
import RoleGroupCard from "./role-group-card";
import VisibilitySummary from "./visibility-summary";

export default function RoleManagementScreen() {
  const t = useTranslations("roleManagement");
  const tCommon = useTranslations("operations.common");
  const [savedSelection, setSavedSelection] = useState<RoleSelection>(() =>
    createSelection(true),
  );
  const [selection, setSelection] = useState<RoleSelection>(() => createSelection(true));
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Partial<Record<RoleGroupId, boolean>>>({});

  const dirty = JSON.stringify(selection) !== JSON.stringify(savedSelection);
  const anyVisible = ALL_ROLE_KEYS.some((key) => selection[key]);

  const term = query.trim().toLowerCase();
  const filteredGroups = ROLE_GROUPS.map((group) => ({
    ...group,
    roles: group.roles.filter(
      (key) => !term || t(`roles.${key}.name`).toLowerCase().includes(term),
    ),
  })).filter((group) => group.roles.length > 0);

  const setRole = (key: string, visible: boolean) =>
    setSelection((current) => ({ ...current, [key]: visible }));

  return (
    <OperationsPageShell>
      <OperationsPageHero
        title={t("title")}
        subtitle={t("subtitle")}
        crumbs={configurationPageCrumbs(
          tCommon("crumbs.home"),
          tCommon("crumbs.configuration"),
          t("title"),
        )}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
          <Input
            value={query}
            placeholder={t("search")}
            onChange={(event) => setQuery(event.target.value)}
            className="ps-9"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => setSelection(createSelection(!anyVisible))}
          className={cn(appOutlineButtonClass, "gap-2")}
        >
          <EyeCloseIcon className="size-4" />
          {anyVisible ? t("deselectAll") : t("selectAll")}
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-4">
          {filteredGroups.length === 0 ? (
            <p className="rounded-md border border-dashed border-gray-300 px-6 py-10 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
              {t("noMatches")}
            </p>
          ) : null}
          {filteredGroups.map((group) => {
            const full = ROLE_GROUPS.find((item) => item.id === group.id);
            const total = full?.roles.length ?? group.roles.length;
            const active = (full?.roles ?? []).filter((key) => selection[key]).length;
            return (
              <RoleGroupCard
                key={group.id}
                groupId={group.id}
                roleKeys={group.roles}
                activeCount={active}
                totalCount={total}
                open={!collapsed[group.id]}
                onToggle={() =>
                  setCollapsed((current) => ({ ...current, [group.id]: !current[group.id] }))
                }
                selection={selection}
                onRoleChange={setRole}
              />
            );
          })}
        </div>

        <VisibilitySummary selection={selection} onRoleChange={setRole} />
      </div>

      <OperationsFormFooter
        dirty={dirty}
        onDiscard={() => setSelection(savedSelection)}
        onSave={() => setSavedSelection(selection)}
      />
    </OperationsPageShell>
  );
}
