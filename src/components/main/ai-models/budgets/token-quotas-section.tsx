"use client";

import { appCompactOutlineButtonClass } from "@/components/common/app-button-classes";
import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import SectionCard from "@/components/common/section-card";
import { readJsonStorage, writeJsonStorage } from "@/components/main/infrastructure/gpu-instances/lib/storage";
import { MOCK_PRINCIPALS } from "@/components/main/paas-journeys/components/principal-picker-field";
import type { PrincipalKind } from "@/components/main/paas-journeys/lib/principal-picker-types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

const STORAGE_KEY = "ai-models:token-quotas:v1";

/** Most specific principal wins when several rules match a user. */
const PRIORITY: PrincipalKind[] = ["user", "group", "role", "attribute"];

/** Demo directory: which groups / roles / attributes each user carries. */
const MEMBERSHIP: Record<string, string[]> = {
  "user-demo-1": ["grp-ai-ops", "role-compartment-admin", "attr-clearance-l3"],
};

interface TokenQuotaRule {
  id: string;
  kind: PrincipalKind;
  principalId: string;
  principalLabel: string;
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
}

const SEED_RULES: TokenQuotaRule[] = [
  {
    id: "quota-grp-ai-ops",
    kind: "group",
    principalId: "grp-ai-ops",
    principalLabel: "AI Operations",
    inputTokens: 50_000_000,
    cachedInputTokens: 100_000_000,
    outputTokens: 10_000_000,
  },
  {
    id: "quota-role-model-consumer",
    kind: "role",
    principalId: "role-model-consumer",
    principalLabel: "Model Consumer",
    inputTokens: 5_000_000,
    cachedInputTokens: 10_000_000,
    outputTokens: 1_000_000,
  },
];

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

function resolveQuota(rules: TokenQuotaRule[], userId: string): TokenQuotaRule | undefined {
  const memberOf = new Set([userId, ...(MEMBERSHIP[userId] ?? [])]);
  const matching = rules.filter((r) => memberOf.has(r.principalId));
  return matching.sort((a, b) => PRIORITY.indexOf(a.kind) - PRIORITY.indexOf(b.kind))[0];
}

export default function TokenQuotasSection() {
  const t = useTranslations("aiModels.budgets.quotas");
  const tKind = useTranslations("paasJourneys.principals.kind");
  const format = useFormatter();
  const [rules, setRules] = useState<TokenQuotaRule[]>(SEED_RULES);
  const [kind, setKind] = useState<PrincipalKind>("user");
  const [principalId, setPrincipalId] = useState("");
  const [inputTokens, setInputTokens] = useState(1_000_000);
  const [cachedInputTokens, setCachedInputTokens] = useState(2_000_000);
  const [outputTokens, setOutputTokens] = useState(250_000);
  const [previewUserId, setPreviewUserId] = useState("user-demo-1");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRules(readJsonStorage<TokenQuotaRule[]>(STORAGE_KEY, SEED_RULES));
  }, []);

  function persist(next: TokenQuotaRule[]) {
    setRules(next);
    writeJsonStorage(STORAGE_KEY, next);
  }

  function addRule() {
    const principal = MOCK_PRINCIPALS.find((p) => p.id === principalId);
    if (!principal) return;
    const rule: TokenQuotaRule = {
      id: `quota-${principal.id}`,
      kind: principal.kind,
      principalId: principal.id,
      principalLabel: principal.label,
      inputTokens,
      cachedInputTokens,
      outputTokens,
    };
    persist([...rules.filter((r) => r.principalId !== principal.id), rule]);
    setPrincipalId("");
  }

  const options = MOCK_PRINCIPALS.filter((p) => p.kind === kind);
  const users = MOCK_PRINCIPALS.filter((p) => p.kind === "user");
  const effective = resolveQuota(rules, previewUserId);
  const sorted = [...rules].sort((a, b) => PRIORITY.indexOf(a.kind) - PRIORITY.indexOf(b.kind));
  const n = (value: number) => format.number(value);

  return (
    <SectionCard title={t("title")} description={t("subtitle")}>
      <div className="space-y-4">
        <Alert variant="info">
          <AlertDescription>{t("hierarchy")}</AlertDescription>
        </Alert>

        <ListingTableShell>
          <Table className="min-w-3xl">
            <ListingTableHeaderRow>
              <TableCell isHeader className={headerCell}>
                {t("principal")}
              </TableCell>
              <TableCell isHeader className={headerCell}>
                {t("inputTokens")}
              </TableCell>
              <TableCell isHeader className={headerCell}>
                {t("cachedInputTokens")}
              </TableCell>
              <TableCell isHeader className={headerCell}>
                {t("outputTokens")}
              </TableCell>
              <TableCell isHeader className={headerCell}>
                <span className="sr-only">{t("actions")}</span>
              </TableCell>
            </ListingTableHeaderRow>
            <TableBody>
              {sorted.length === 0 ? (
                <TableRow>
                  <TableCell className={cell} colSpan={5}>
                    <span className="text-muted-foreground-xs">{t("empty")}</span>
                  </TableCell>
                </TableRow>
              ) : (
                sorted.map((rule) => (
                  <TableRow key={rule.id}>
                    <TableCell className={cell}>
                      <span className="flex items-center gap-2">
                        <Badge variant="light" color="gray" size="sm">
                          {tKind(rule.kind)}
                        </Badge>
                        {rule.principalLabel}
                      </span>
                    </TableCell>
                    <TableCell className={cell}>{n(rule.inputTokens)}</TableCell>
                    <TableCell className={cell}>{n(rule.cachedInputTokens)}</TableCell>
                    <TableCell className={cell}>{n(rule.outputTokens)}</TableCell>
                    <TableCell className={cell}>
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => persist(rules.filter((r) => r.id !== rule.id))}
                      >
                        {t("remove")}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ListingTableShell>

        <div className="grid gap-3 rounded-md border border-gray-200 p-3 sm:grid-cols-2 lg:grid-cols-6 dark:border-gray-800">
          <Field className="min-w-0">
            <FieldLabel>{t("principalKind")}</FieldLabel>
            <Select
              items={PRIORITY.map((k) => ({ value: k, label: tKind(k) }))}
              value={kind}
              onValueChange={(v) => {
                if (!v) return;
                setKind(v as PrincipalKind);
                setPrincipalId("");
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRIORITY.map((k) => (
                  <SelectItem key={k} value={k}>
                    {tKind(k)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field className="min-w-0">
            <FieldLabel>{t("principal")}</FieldLabel>
            <Select
              items={options.map((p) => ({ value: p.id, label: p.label }))}
              value={principalId || null}
              onValueChange={(v) => setPrincipalId(v ?? "")}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t("selectPrincipal")} />
              </SelectTrigger>
              <SelectContent>
                {options.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field className="min-w-0">
            <FieldLabel>{t("inputTokens")}</FieldLabel>
            <Input
              type="number"
              min={0}
              value={inputTokens}
              onChange={(e) => setInputTokens(Math.max(0, Number(e.target.value) || 0))}
            />
          </Field>
          <Field className="min-w-0">
            <FieldLabel>{t("cachedInputTokens")}</FieldLabel>
            <Input
              type="number"
              min={0}
              value={cachedInputTokens}
              onChange={(e) => setCachedInputTokens(Math.max(0, Number(e.target.value) || 0))}
            />
          </Field>
          <Field className="min-w-0">
            <FieldLabel>{t("outputTokens")}</FieldLabel>
            <Input
              type="number"
              min={0}
              value={outputTokens}
              onChange={(e) => setOutputTokens(Math.max(0, Number(e.target.value) || 0))}
            />
          </Field>
          <div className="flex items-end">
            <Button
              type="button"
              className={appCompactOutlineButtonClass}
              disabled={!principalId}
              onClick={addRule}
            >
              {t("addRule")}
            </Button>
          </div>
        </div>

        <div className="space-y-2 rounded-md border border-gray-200 p-3 dark:border-gray-800">
          <p className="text-sm font-medium text-gray-900 dark:text-white/90">{t("previewTitle")}</p>
          <Select
            items={users.map((u) => ({ value: u.id, label: u.label }))}
            value={previewUserId}
            onValueChange={(v) => {
              if (v) setPreviewUserId(v);
            }}
          >
            <SelectTrigger className="w-full sm:w-72">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {users.map((u) => (
                <SelectItem key={u.id} value={u.id}>
                  {u.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-muted-foreground-xs">
            {effective
              ? t("previewResult", {
                  source: `${tKind(effective.kind)}: ${effective.principalLabel}`,
                  input: n(effective.inputTokens),
                  cached: n(effective.cachedInputTokens),
                  output: n(effective.outputTokens),
                })
              : t("previewNone")}
          </p>
        </div>
      </div>
    </SectionCard>
  );
}
