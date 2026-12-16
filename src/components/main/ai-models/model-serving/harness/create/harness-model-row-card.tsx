"use client";

import PrincipalPickerField from "@/components/main/paas-journeys/components/principal-picker-field";
import type { HarnessId } from "@/components/main/paas-journeys/mock/harness-catalog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import type { HarnessSlaOption } from "@/components/main/paas-journeys/mock/harness-catalog";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import {
  HARNESS_CHAT_MODELS,
  defaultRoleFor,
  outputRateFor,
  type CodingRole,
  type HarnessModelRow,
} from "../lib/harness-models";

const ROLES: CodingRole[] = ["efficient", "capable"];

interface HarnessModelRowCardProps {
  harnessId: HarnessId;
  row: HarnessModelRow;
  rowIndex: number;
  charged: boolean;
  slaOptions: HarnessSlaOption[];
  modelUsageByRow: Map<string, number>;
  isCoding: boolean;
  canRemove: boolean;
  quotaOpen: boolean;
  onToggleQuota: () => void;
  onRemove: () => void;
  onPatch: (patch: Partial<HarnessModelRow>) => void;
  onSetJudge: (on: boolean) => void;
}

export default function HarnessModelRowCard({
  harnessId,
  row,
  rowIndex,
  charged,
  slaOptions,
  modelUsageByRow,
  isCoding,
  canRemove,
  quotaOpen,
  onToggleQuota,
  onRemove,
  onPatch,
  onSetJudge,
}: HarnessModelRowCardProps) {
  const t = useTranslations("aiModels.modelServing.harness.wizard");
  const slaIndex = Math.max(0, slaOptions.indexOf(row.sla));
  const rate = outputRateFor(row.modelId, harnessId, row.sla);
  const modelSelectItems = HARNESS_CHAT_MODELS.map((model) => ({
    value: model.id,
    label: model.name,
  }));

  const quotaSummary =
    row.quotaPrincipals.length > 0
      ? t("models.quotaSummary", {
          count: row.quotaPrincipals.length,
          tokens:
            row.quotaOutputTokens > 0
              ? t("models.quotaTokensLimited", { tokens: row.quotaOutputTokens })
              : t("models.quotaTokensUnlimited"),
        })
      : null;

  return (
    <div className="space-y-3 rounded-md border border-gray-200 p-3 dark:border-gray-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white/90">
          {t("models.rowTitle", { n: rowIndex + 1 })}
          {charged ? (
            <Badge variant="light" color="warning" size="sm">
              {t("models.charged")}
            </Badge>
          ) : (
            <Badge variant="light" color="gray" size="sm">
              {t("models.included")}
            </Badge>
          )}
        </span>
        {canRemove ? (
          <Button type="button" variant="ghost" size="xs" onClick={onRemove}>
            {t("models.remove")}
          </Button>
        ) : null}
      </div>

      <div className={cn("grid gap-3", isCoding ? "sm:grid-cols-2" : "sm:grid-cols-1")}>
        <Field className="min-w-0">
          <FieldLabel>{t("models.model")}</FieldLabel>
          <Select
            items={modelSelectItems}
            value={row.modelId}
            onValueChange={(v) => {
              if (!v) return;
              onPatch({
                modelId: v,
                ...(isCoding ? { role: defaultRoleFor(v) } : {}),
                ...(isCoding && defaultRoleFor(v) !== "efficient" ? { judge: false } : {}),
              });
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {HARNESS_CHAT_MODELS.map((model) => {
                const usedInRow = modelUsageByRow.get(model.id);
                const takenElsewhere = usedInRow != null && row.modelId !== model.id;
                return (
                  <SelectItem
                    key={model.id}
                    value={model.id}
                    disabled={takenElsewhere}
                    multiline={takenElsewhere}
                  >
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span>{model.name}</span>
                      {takenElsewhere ? (
                        <span className="text-xs font-normal text-muted-foreground-sm">
                          {t("models.usedInRow", { n: usedInRow })}
                        </span>
                      ) : null}
                    </span>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </Field>
        {isCoding ? (
          <Field className="min-w-0">
            <FieldLabel>{t("models.role")}</FieldLabel>
            <Select
              items={ROLES.map((r) => ({ value: r, label: t(`models.roles.${r}`) }))}
              value={row.role ?? defaultRoleFor(row.modelId)}
              onValueChange={(v) => {
                if (!v) return;
                onPatch({
                  role: v as CodingRole,
                  ...(v !== "efficient" ? { judge: false } : {}),
                });
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {t(`models.roles.${r}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        ) : null}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="font-medium text-gray-800 dark:text-white/90">{t("slaTitle")}</span>
          <span className="font-semibold text-brand-emphasis">{t(`sla.${row.sla}`)}</span>
        </div>
        <Slider
          aria-label={t("slaTitle")}
          min={0}
          max={slaOptions.length - 1}
          step={1}
          value={[slaIndex]}
          onValueChange={(value) => {
            const next = Array.isArray(value) ? value[0] : value;
            const option = slaOptions[Math.round(next ?? 0)];
            if (option) onPatch({ sla: option });
          }}
        />
        <div className="flex justify-between text-xs text-muted-foreground-xs">
          {slaOptions.map((option) => (
            <span key={option}>{t(`sla.${option}`)}</span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-gray-50 px-3 py-2 text-sm dark:bg-white/5">
        <span className="text-muted-foreground-sm">{t("models.outputRate")}</span>
        <span className="font-semibold text-gray-900 dark:text-white/90">
          {t("models.rateValue", { rate: rate.toFixed(2) })}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {isCoding ? (
          <label
            className={cn(
              "flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300",
              row.role !== "efficient" && "opacity-55",
            )}
          >
            <Checkbox
              checked={Boolean(row.judge)}
              disabled={row.role !== "efficient"}
              onCheckedChange={(v) => onSetJudge(Boolean(v))}
            />
            {t("models.judge")}
          </label>
        ) : (
          <span />
        )}
        <div className="flex flex-col items-end gap-0.5">
          <Button type="button" variant="link" size="xs" onClick={onToggleQuota}>
            {quotaOpen
              ? t("models.hideQuota")
              : t("models.setQuota", { count: row.quotaPrincipals.length })}
          </Button>
          {!quotaOpen && quotaSummary ? (
            <span className="text-muted-foreground-xs">{quotaSummary}</span>
          ) : null}
        </div>
      </div>

      {quotaOpen ? (
        <div className="space-y-3 rounded-md border border-dashed border-gray-200 p-3 dark:border-gray-700">
          <p className="text-muted-foreground-xs">{t("models.quotaHint")}</p>
          <PrincipalPickerField
            value={row.quotaPrincipals}
            onChange={(next) => onPatch({ quotaPrincipals: next })}
          />
          <Field className="min-w-0 sm:max-w-xs">
            <FieldLabel>{t("models.quotaTokens")}</FieldLabel>
            <Input
              type="number"
              min={0}
              value={row.quotaOutputTokens}
              onChange={(e) =>
                onPatch({
                  quotaOutputTokens: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                })
              }
            />
          </Field>
        </div>
      ) : null}
    </div>
  );
}