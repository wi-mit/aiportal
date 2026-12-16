"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { formatTableMoney } from "../lib/demo-display";
import InvoicesListingTable from "./invoices-listing-table";
import PaymentsListingTable from "./payments-listing-table";

const INVOICE_STATUS_FILTERS = ["all", "issued", "paid", "overdue"] as const;
type InvoiceStatusFilter = (typeof INVOICE_STATUS_FILTERS)[number];

export default function InvoicesPage() {
  const t = useTranslations("billing.invoices");
  const tCommon = useTranslations("billing.common");
  const { state, hydrated } = useBillingStore();
  const [statusFilter, setStatusFilter] = useState<InvoiceStatusFilter>("all");
  const currency = state.account.currency;

  const statusItems = useMemo(
    () =>
      INVOICE_STATUS_FILTERS.map((value) => ({
        value,
        label: t(`statusFilter.${value}`),
      })),
    [t],
  );

  const lastIssued = useMemo(
    () =>
      [...state.invoices]
        .filter((i) => i.paymentStatus !== "draft")
        .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt))[0],
    [state.invoices],
  );
  const filteredInvoices = useMemo(() => {
    if (statusFilter === "all") {
      return state.invoices;
    }
    return state.invoices.filter((i) => i.paymentStatus === statusFilter);
  }, [state.invoices, statusFilter]);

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
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: t("summary.outstanding"), value: formatTableMoney(currency) },
          {
            label: t("summary.lastInvoice"),
            value: lastIssued
              ? `${lastIssued.invoiceNumber} · ${formatTableMoney(currency)}`
              : "—",
          },
          {
            label: t("summary.paid"),
            value: formatTableMoney(currency),
          },
        ].map((c) => (
          <div
            key={c.label}
            className="rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3"
          >
            <p className="text-muted-foreground-xs text-xs">{c.label}</p>
            <p className="kpi-value-duco text-lg">{c.value}</p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="invoices">
        <TabsList variant="line">
          <TabsTrigger value="invoices">{t("tabs.invoices")}</TabsTrigger>
          <TabsTrigger value="payments">{t("tabs.payments")}</TabsTrigger>
        </TabsList>
        <TabsContent value="invoices" className="pt-4">
          <div className="mb-3 flex justify-end">
            <Select
              items={statusItems}
              value={statusFilter}
              onValueChange={(v) => v && setStatusFilter(v as InvoiceStatusFilter)}
            >
              <SelectTrigger className="h-11 w-full min-w-44 sm:w-52">
                <SelectValue placeholder={t("statusFilter.label")} />
              </SelectTrigger>
              <SelectContent>
                {statusItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {filteredInvoices.length === 0 ? (
            <p className="text-muted-foreground-sm py-6 text-sm">{t("empty")}</p>
          ) : (
            <InvoicesListingTable invoices={filteredInvoices} currency={currency} />
          )}
        </TabsContent>
        <TabsContent value="payments" className="pt-4">
          {state.payments.length === 0 ? (
            <p className="text-muted-foreground-sm py-6 text-sm">{t("empty")}</p>
          ) : (
            <PaymentsListingTable payments={state.payments} currency={currency} />
          )}
        </TabsContent>
      </Tabs>
    </>
  );
}