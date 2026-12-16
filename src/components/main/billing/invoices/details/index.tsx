"use client";

import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Badge } from "@/components/ui/badge";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/utils";
import { formatTableMoney } from "../../lib/demo-display";
import { invoicePaymentStatusColor } from "../../lib/invoice-status";
import { Link } from "@/i18n/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { notFound } from "next/navigation";
import { useBillingStore } from "../../hooks/use-billing-store";
import { formatBillingAddress } from "../../mock/demo-billing-profile";
import { sumMinor } from "../../lib/money";
import { SERVICE_LABELS } from "../../lib/service-labels";
import { appHeroBrandSecondaryActionClass } from "@/components/common/app-button-classes";

interface InvoiceDetailsProps {
  invoiceId: string;
}

export default function InvoiceDetailsPage({ invoiceId }: InvoiceDetailsProps) {
  const t = useTranslations("billing.invoiceDetails");
  const tCommon = useTranslations("billing.common");
  const format = useFormatter();
  const { state } = useBillingStore();
  const invoice = state.invoices.find((i) => i.id === invoiceId);
  if (!invoice) {
    notFound();
  }
  const currency = invoice.currency;
  const payments = state.payments.filter((p) => p.invoiceId === invoice.id && p.status === "succeeded");
  const paidMinor = sumMinor(payments.map((p) => p.amountMinor));
  const balanceMinor = Math.max(0, invoice.totalMinor - paidMinor);

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={invoice.invoiceNumber}
        title={invoice.invoiceNumber}
        crumbs={[
          { label: tCommon("home"), href: "/" },
          { label: tCommon("billing"), href: "/billing" },
          { label: t("crumbInvoices"), href: "/billing/invoices" },
          { label: invoice.invoiceNumber },
        ]}
        action={
          <div className="flex items-center gap-2">
            <Badge variant="light" color={invoicePaymentStatusColor(invoice.paymentStatus)} size="sm">
              {invoice.paymentStatus}
            </Badge>
            <Link href="/billing/invoices" className={appHeroBrandSecondaryActionClass}>
              {t("back")}
            </Link>
          </div>
        }
      />

      <div className="mb-4 grid gap-4 lg:grid-cols-2">
        <ComponentCard title={t("infoTitle")}>
          <dl className="space-y-2 text-sm">
            <Row label={t("org")} value={state.profile.legalBusinessName} />
            <Row label={t("email")} value={state.profile.billingEmail} />
            <Row label={t("address")} value={formatBillingAddress(state.profile)} multiline />
            <Row
              label={t("trn")}
              value={state.profile.taxRegistrationNumber?.trim() || "—"}
            />
            <Row
              label={t("period")}
              value={`${format.dateTime(new Date(invoice.billingPeriodStart), { dateStyle: "medium" })} – ${format.dateTime(new Date(invoice.billingPeriodEnd), { dateStyle: "medium" })}`}
            />
            <Row
              label={t("issued")}
              value={format.dateTime(new Date(invoice.issuedAt), { dateStyle: "medium" })}
            />
            <Row
              label={t("due")}
              value={format.dateTime(new Date(invoice.dueAt), { dateStyle: "medium" })}
            />
            <Row label={t("currency")} value={currency} />
            <Row
              label={t("tax")}
              value={
                invoice.taxConfigured && invoice.taxAmountMinor != null
                  ? formatTableMoney(currency)
                  : t("taxNotConfigured")
              }
            />
          </dl>
        </ComponentCard>
        <ComponentCard title={t("totalsTitle")}>
          <dl className="space-y-2 text-sm">
            <Row label={t("subtotal")} value={formatTableMoney(currency)} />
            <Row
              label={t("credits")}
              value={formatTableMoney(currency)}
            />
            <Row label={t("total")} value={formatTableMoney(currency)} />
            <Row label={t("paid")} value={formatTableMoney(currency)} />
            <Row label={t("balance")} value={formatTableMoney(currency)} />
          </dl>
          <Link
            href={`/billing/cost-usage?period=last_month`}
            className="mt-3 inline-block text-sm text-brand-emphasis hover:underline"
          >
            {t("viewCharges")}
          </Link>
        </ComponentCard>
      </div>

      <ComponentCard title={t("linesTitle")}>
        <ListingTableShell>
          <Table className="w-full min-w-3xl">
            <ListingTableHeaderRow>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("col.description")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("col.service")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("col.qty")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("col.rate")}
              </TableCell>
              <TableCell isHeader className={cn(listingTableHeaderCellClass, "text-end")}>
                {t("col.amount")}
              </TableCell>
            </ListingTableHeaderRow>
            <TableBody>
              {invoice.lineItems.map((line) => (
                <TableRow
                  key={line.id}
                  className="transition-colors hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
                >
                  <TableCell className={listingTableBodyCellClass}>{line.description}</TableCell>
                  <TableCell className={listingTableBodyCellClass}>
                    {line.serviceType ? SERVICE_LABELS[line.serviceType] : "—"}
                  </TableCell>
                  <TableCell className={listingTableBodyCellClass}>
                    {line.quantity} {line.unit}
                  </TableCell>
                  <TableCell className={cn(listingTableBodyCellClass, "tabular-nums whitespace-nowrap")}>
                    {formatTableMoney(currency)}
                  </TableCell>
                  <TableCell
                    className={cn(
                      listingTableBodyCellClass,
                      "text-end font-medium tabular-nums whitespace-nowrap",
                    )}
                  >
                    {formatTableMoney(currency)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListingTableShell>
      </ComponentCard>
    </>
  );
}

function Row({
  label,
  value,
  multiline,
}: {
  label: string;
  value: string;
  multiline?: boolean;
}) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("font-medium text-end", multiline && "whitespace-pre-line")}>{value}</dd>
    </div>
  );
}