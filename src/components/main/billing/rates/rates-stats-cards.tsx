"use client";

import BillingCurrencyIcon from "@/components/common/billing-currency-icon";
import ListingStatCard from "@/components/common/listing/listing-stat-card";
import { useBillingStore } from "../hooks/use-billing-store";
import { BarChartIcon, ClockIcon, TagIcon } from "@/icons";
import { useTranslations } from "next-intl";
import type { BillingRateStatus } from "../mock/types";

interface RatesStatsCardsProps {
  stats: {
    total: number;
    active: number;
    scheduled: number;
    deprecated: number;
  };
  activeStatusFilter: BillingRateStatus | "all";
  onStatusFilter: (status: BillingRateStatus | "all") => void;
}

export default function RatesStatsCards({
  stats,
  activeStatusFilter,
  onStatusFilter,
}: RatesStatsCardsProps) {
  const { state } = useBillingStore();
  const t = useTranslations("billing.rates.stats");

  const toggleStatus = (status: BillingRateStatus) => {
    onStatusFilter(activeStatusFilter === status ? "all" : status);
  };

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <ListingStatCard
        title={t("total")}
        value={stats.total}
        description={t("totalHint")}
        icon={<BillingCurrencyIcon currency={state.account.currency} className="size-5" />}
      />
      <ListingStatCard
        title={t("active")}
        value={stats.active}
        description={t("activeHint")}
        icon={<BarChartIcon className="size-5" />}
        badge={{ label: t("activeBadge"), color: "operational" }}
        active={activeStatusFilter === "active"}
        onClick={() => toggleStatus("active")}
      />
      <ListingStatCard
        title={t("scheduled")}
        value={stats.scheduled}
        description={t("scheduledHint")}
        icon={<ClockIcon className="size-5" />}
        badge={{ label: t("scheduledBadge"), color: "warning" }}
        active={activeStatusFilter === "scheduled"}
        onClick={() => toggleStatus("scheduled")}
      />
      <ListingStatCard
        title={t("deprecated")}
        value={stats.deprecated}
        description={t("deprecatedHint")}
        icon={<TagIcon className="size-5" />}
        badge={{ label: t("deprecatedBadge"), color: "gray" }}
        active={activeStatusFilter === "deprecated"}
        onClick={() => toggleStatus("deprecated")}
      />
    </div>
  );
}