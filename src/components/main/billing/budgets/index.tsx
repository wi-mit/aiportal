"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import ListingStatCard from "@/components/common/listing/listing-stat-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useBillingStore } from "../hooks/use-billing-store";
import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import BudgetsTable from "./budgets-table";
import {
  computeBudgetSpend,
  budgetUtilizationPct,
  deriveBudgetStatus,
} from "../lib/analytics";
import { usdToMinor } from "../lib/money";
import type { BillingBudget, BillingServiceType } from "../mock/types";
import { ALL_SERVICES, SERVICE_LABELS } from "../lib/service-labels";
import { MOCK_ORGANIZATION } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import BillingCurrencyIcon from "@/components/common/billing-currency-icon";

export default function BillingBudgetsPage() {
  const t = useTranslations("billing.budgets");
  const tCommon = useTranslations("billing.common");
  const { state, usageRecords, upsertBudget, deleteBudget, hydrated } = useBillingStore();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<BillingBudget | null>(null);
  const [name, setName] = useState("");
  const [scope, setScope] = useState<BillingBudget["scope"]>("organization");
  const [scopeService, setScopeService] = useState<BillingServiceType>("gpu-instances");
  const [amountUsd, setAmountUsd] = useState("0");
  const [thresholds, setThresholds] = useState("50,80,100");

  const rows = useMemo(() => {
    return state.budgets.map((b) => {
      const spend = computeBudgetSpend(b, usageRecords);
      const pct = budgetUtilizationPct(spend, b.limitAmountMinor);
      const status = deriveBudgetStatus(pct, b.thresholds);
      return { budget: b, spend, pct, status };
    });
  }, [state.budgets, usageRecords]);

  const stats = useMemo(() => {
    return {
      total: rows.length,
      within: rows.filter((r) => r.status === "within").length,
      approaching: rows.filter((r) => r.status === "approaching").length,
      exceeded: rows.filter((r) => r.status === "exceeded").length,
    };
  }, [rows]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setScope("organization");
    setAmountUsd("0");
    setThresholds("50,80,100");
    setOpen(true);
  };

  const openEdit = (b: BillingBudget) => {
    setEditing(b);
    setName(b.name);
    setScope(b.scope);
    setScopeService(b.scopeService ?? "gpu-instances");
    setAmountUsd(String(b.limitAmountMinor / 100));
    setThresholds(b.thresholds.join(","));
    setOpen(true);
  };

  const save = () => {
    const limit = usdToMinor(Number(amountUsd));
    if (!name.trim() || !Number.isFinite(limit) || limit < 0) {
      return;
    }
    const thresh = thresholds
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0 && n <= 100);
    if (thresh.length === 0) {
      return;
    }
    const id = editing?.id ?? `bud-${Date.now().toString(36)}`;
    const budget: BillingBudget = {
      id,
      organizationId: MOCK_ORGANIZATION.id,
      name: name.trim(),
      scope,
      scopeService: scope === "service" ? scopeService : undefined,
      limitAmountMinor: limit,
      currency: state.account.currency,
      period: "monthly",
      thresholds: [...new Set(thresh)].sort((a, b) => a - b),
      notificationRecipients: [state.profile.billingEmail],
      status: "within",
      createdAt: editing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    upsertBudget(budget);
    setOpen(false);
  };

  if (!hydrated) {
    return <p className="p-8 text-sm">{tCommon("loading")}</p>;
  }

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        title={t("title")}
        subtitle={t("subtitle")}
        crumbs={[
          { label: tCommon("home"), href: "/" },
          { label: tCommon("billing"), href: "/billing" },
          { label: t("crumb") },
        ]}
        action={
          <Button type="button" variant="brand" className={appHeroPrimaryActionClass} onClick={openCreate}>
            {t("create")}
          </Button>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 2xl:grid-cols-4">
        <ListingStatCard
          title={t("stats.total")}
          value={stats.total}
          icon={<BillingCurrencyIcon currency={state.account.currency} />}
        />
        <ListingStatCard
          title={t("stats.within")}
          value={stats.within}
          icon={<BillingCurrencyIcon currency={state.account.currency} />}
        />
        <ListingStatCard
          title={t("stats.approaching")}
          value={stats.approaching}
          icon={<BillingCurrencyIcon currency={state.account.currency} />}
        />
        <ListingStatCard
          title={t("stats.exceeded")}
          value={stats.exceeded}
          icon={<BillingCurrencyIcon currency={state.account.currency} />}
        />
      </div>

      {rows.length === 0 ? (
        <p className="text-muted-foreground-sm py-6 text-sm">{t("empty")}</p>
      ) : (
        <BudgetsTable
          rows={rows}
          displayCurrency={state.account.currency}
          onEdit={openEdit}
          onDelete={deleteBudget}
        />
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? t("editTitle") : t("createTitle")}</DialogTitle>
          </DialogHeader>
          <Field>
            <FieldLabel>{t("field.name")}</FieldLabel>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field>
            <FieldLabel>{t("field.scope")}</FieldLabel>
            <Select value={scope} onValueChange={(v) => v && setScope(v as BillingBudget["scope"])}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="organization">{t("scopeOrg")}</SelectItem>
                <SelectItem value="service">{t("scopeService")}</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          {scope === "service" ? (
            <Field>
              <FieldLabel>{t("field.service")}</FieldLabel>
              <Select
                value={scopeService}
                onValueChange={(v) => v && setScopeService(v as BillingServiceType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALL_SERVICES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {SERVICE_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          ) : null}
          <Field>
            <FieldLabel>{t("field.amount")}</FieldLabel>
            <Input type="number" value={amountUsd} onChange={(e) => setAmountUsd(e.target.value)} />
          </Field>
          <Field>
            <FieldLabel>{t("field.thresholds")}</FieldLabel>
            <Input value={thresholds} onChange={(e) => setThresholds(e.target.value)} />
          </Field>
          <DialogFooter>
            <Button variant="brand" onClick={save}>
              {t("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}