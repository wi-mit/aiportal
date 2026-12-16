"use client";

import { Badge } from "@/components/ui/badge";
import { appCompactOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { PencilIcon, TrashBinIcon, UserPlusIcon } from "@/icons";
import OperationsPageHero from "@/components/operations/operations-page-hero";
import OperationsPageShell from "@/components/operations/operations-page-shell";
import OperationsSection from "@/components/operations/operations-section";
import { configurationPageCrumbs } from "@/components/operations/operations-crumbs";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import {
  CONFIG_KINDS,
  cloneConfig,
  countOverrides,
  createEmptyConfig,
  getTemplateVersion,
  type ConfigKind,
  type TenantConfig,
} from "./data";
import EditConfigurationSheet from "./edit-configuration-sheet";

const KIND_META: Record<
  ConfigKind,
  { icon: typeof UserPlusIcon; badgeColor: "success" | "error" }
> = {
  add: { icon: UserPlusIcon, badgeColor: "success" },
  delete: { icon: TrashBinIcon, badgeColor: "error" },
};

export default function TenantLifecycleScreen() {
  const t = useTranslations("tenantLifecycle");
  const tCommon = useTranslations("operations.common");
  const [saved, setSaved] = useState<Record<ConfigKind, TenantConfig>>(() => ({
    add: createEmptyConfig(),
    delete: createEmptyConfig(),
  }));
  const [editKind, setEditKind] = useState<ConfigKind>("add");
  const [draft, setDraft] = useState<TenantConfig>(createEmptyConfig);
  const [sheetOpen, setSheetOpen] = useState(false);

  const openEditor = (kind: ConfigKind) => {
    setEditKind(kind);
    setDraft(cloneConfig(saved[kind]));
    setSheetOpen(true);
  };

  const save = () => {
    setSaved((current) => ({ ...current, [editKind]: cloneConfig(draft) }));
    setSheetOpen(false);
  };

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

      <div className="grid gap-6 lg:grid-cols-2">
        {CONFIG_KINDS.map((kind) => {
          const { icon: KindIcon, badgeColor } = KIND_META[kind];
          const config = saved[kind];
          const version = getTemplateVersion(config.template);
          const overrides = countOverrides(config);
          const configured = Boolean(config.template);

          return (
            <OperationsSection
              key={kind}
              title={t(`${kind}.heading`)}
              description={t(`${kind}.description`)}
              headerAside={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className={cn(appCompactOutlineButtonClass, "gap-1.5")}
                  onClick={() => openEditor(kind)}
                >
                  <PencilIcon className="size-4" />
                  {t("edit")}
                </Button>
              }
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-md",
                      kind === "add"
                        ? "bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-200"
                        : "bg-brand-magenta-50 text-brand-magenta-600 dark:bg-brand-magenta-500/15 dark:text-brand-magenta-400",
                    )}
                  >
                    <KindIcon className="size-5 shrink-0" />
                  </span>
                  <Badge
                    variant="light"
                    color={configured ? badgeColor : "gray"}
                    size="sm"
                  >
                    {configured
                      ? t("status.configured")
                      : t("status.notConfigured")}
                  </Badge>
                </div>

                <dl className="grid gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3 dark:border-gray-800">
                  <MetricItem
                    label={t("columns.name")}
                    value={
                      config.template ? (
                        config.template
                      ) : (
                        <span className="italic text-gray-400 dark:text-gray-500">
                          {t("empty.template")}
                        </span>
                      )
                    }
                  />
                  <MetricItem
                    label={t("columns.version")}
                    value={
                      version ? (
                        version
                      ) : (
                        <span className="italic text-gray-400 dark:text-gray-500">
                          {t("empty.version")}
                        </span>
                      )
                    }
                  />
                  <MetricItem
                    label={t("columns.overrides")}
                    value={
                      overrides > 0 ? (
                        t("overridesCount", { count: overrides })
                      ) : (
                        <span className="italic text-gray-400 dark:text-gray-500">
                          {t("empty.overrides")}
                        </span>
                      )
                    }
                  />
                </dl>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className={cn(appCompactOutlineButtonClass, "w-full border-dashed")}
                  onClick={() => openEditor(kind)}
                >
                  {configured ? t("editConfiguration") : t("configureTemplate")}
                </Button>
              </div>
            </OperationsSection>
          );
        })}
      </div>

      <EditConfigurationSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        subtitle={t(`${editKind}.cardTitle`)}
        draft={draft}
        onDraftChange={setDraft}
        onSave={save}
      />
    </OperationsPageShell>
  );
}

function MetricItem({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase dark:text-gray-400">
        {label}
      </dt>
      <dd className="mt-1 truncate text-sm font-medium text-gray-800 dark:text-gray-200">
        {value}
      </dd>
    </div>
  );
}
