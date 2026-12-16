import type {
  BillingBudget,
  BillingServiceType,
  UsageRecord,
} from "../mock/types";
import {
  PORTAL_BILLING_SERVICE_ORDER,
  PORTAL_BILLING_SERVICES,
  SERVICE_LABELS,
  isPortalBillingUsage,
  portalServiceKeyFromUsage,
  type PortalBillingService,
} from "./service-labels";
import { sumMinor } from "./money";

export type BillingPeriodKey = "this_month" | "last_month" | "7d" | "30d" | "custom";

export interface DateRange {
  start: Date;
  end: Date;
}

export function resolvePeriod(period: BillingPeriodKey, custom?: DateRange): DateRange {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  if (period === "this_month") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { start, end };
  }
  if (period === "last_month") {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
    return { start, end: monthEnd };
  }
  if (period === "7d") {
    const start = new Date(now);
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    return { start, end };
  }
  if (period === "30d") {
    const start = new Date(now);
    start.setDate(start.getDate() - 29);
    start.setHours(0, 0, 0, 0);
    return { start, end };
  }
  return custom ?? { start: new Date(now.getFullYear(), now.getMonth(), 1), end };
}

export function filterUsageInRange(records: UsageRecord[], range: DateRange): UsageRecord[] {
  return records.filter((r) => {
    const end = new Date(r.usageEnd);
    return end >= range.start && end <= range.end;
  });
}

export interface CostUsageFilters {
  period: BillingPeriodKey;
  customRange?: DateRange;
  service: PortalBillingService | "all";
  region: string;
  resourceQuery: string;
  project: string;
  chargeType: string;
}

export function applyCostUsageFilters(
  records: UsageRecord[],
  filters: CostUsageFilters,
): UsageRecord[] {
  const range = resolvePeriod(filters.period, filters.customRange);
  let rows = filterUsageInRange(records, range).filter(isPortalBillingUsage);
  if (filters.service !== "all") {
    rows = rows.filter((r) => portalServiceKeyFromUsage(r) === filters.service);
  }
  if (filters.region !== "all") {
    rows = rows.filter((r) => r.regionId === filters.region);
  }
  if (filters.project !== "all") {
    rows = rows.filter((r) => r.projectId === filters.project);
  }
  if (filters.chargeType !== "all") {
    rows = rows.filter((r) => r.chargeType === filters.chargeType);
  }
  const q = filters.resourceQuery.trim().toLowerCase();
  if (q) {
    rows = rows.filter(
      (r) =>
        r.resourceNameSnapshot.toLowerCase().includes(q) ||
        r.resourceId.toLowerCase().includes(q),
    );
  }
  return rows;
}

export function aggregateByDay(records: UsageRecord[]): { date: string; totalMinor: number }[] {
  const map = new Map<string, number>();
  for (const r of records) {
    const key = r.usageEnd.slice(0, 10);
    map.set(key, (map.get(key) ?? 0) + r.costAmountMinor);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, totalMinor]) => ({ date, totalMinor }));
}

function isoDay(value: Date): string {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Fill every calendar day in the range so sparse periods (e.g. This Month on day 1) still plot. */
export function fillDailySeries(
  range: DateRange,
  points: { date: string; totalMinor: number }[],
): { date: string; totalMinor: number }[] {
  const totals = new Map(points.map((point) => [point.date, point.totalMinor]));
  const days: { date: string; totalMinor: number }[] = [];
  const cursor = new Date(range.start);
  cursor.setHours(0, 0, 0, 0);
  const end = new Date(range.end);
  end.setHours(0, 0, 0, 0);
  while (cursor <= end) {
    const date = isoDay(cursor);
    days.push({ date, totalMinor: totals.get(date) ?? 0 });
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export function aggregateByService(
  records: UsageRecord[],
): { service: BillingServiceType; totalMinor: number; label: string }[] {
  const map = new Map<BillingServiceType, number>();
  for (const r of records) {
    map.set(r.serviceType, (map.get(r.serviceType) ?? 0) + r.costAmountMinor);
  }
  return Array.from(map.entries())
    .map(([service, totalMinor]) => ({
      service,
      totalMinor,
      label: SERVICE_LABELS[service],
    }))
    .sort((a, b) => b.totalMinor - a.totalMinor);
}

export function aggregateByPortalService(records: UsageRecord[]): {
  service: PortalBillingService;
  totalMinor: number;
}[] {
  const map = new Map<PortalBillingService, number>();
  for (const r of records.filter(isPortalBillingUsage)) {
    const key = portalServiceKeyFromUsage(r);
    map.set(key, (map.get(key) ?? 0) + r.costAmountMinor);
  }
  return PORTAL_BILLING_SERVICES.filter((key) => map.has(key)).map((service) => ({
    service,
    totalMinor: map.get(service) ?? 0,
  }));
}

export function sortPortalServiceBreakdown<
  T extends { service: PortalBillingService; totalMinor: number },
>(rows: T[]): T[] {
  return [...rows].sort(
    (a, b) =>
      PORTAL_BILLING_SERVICE_ORDER[a.service] - PORTAL_BILLING_SERVICE_ORDER[b.service] ||
      b.totalMinor - a.totalMinor,
  );
}

export function topCostlyResources(
  records: UsageRecord[],
  limit = 5,
): {
  resourceId: string;
  name: string;
  service: PortalBillingService;
  regionId: string;
  totalMinor: number;
}[] {
  const map = new Map<
    string,
    {
      resourceId: string;
      name: string;
      service: PortalBillingService;
      regionId: string;
      totalMinor: number;
    }
  >();
  for (const r of records.filter(isPortalBillingUsage)) {
    const prev = map.get(r.resourceId);
    if (prev) {
      prev.totalMinor += r.costAmountMinor;
    } else {
      map.set(r.resourceId, {
        resourceId: r.resourceId,
        name: r.resourceNameSnapshot,
        service: portalServiceKeyFromUsage(r),
        regionId: r.regionId,
        totalMinor: r.costAmountMinor,
      });
    }
  }
  return Array.from(map.values())
    .sort((a, b) => b.totalMinor - a.totalMinor || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export function monthToDateCostMinor(records: UsageRecord[]): number {
  const range = resolvePeriod("this_month");
  return sumMinor(filterUsageInRange(records, range).map((r) => r.costAmountMinor));
}

export function forecastMonthEndMinor(records: UsageRecord[]): number | null {
  const now = new Date();
  const range = resolvePeriod("this_month");
  const mtd = filterUsageInRange(records, range);
  if (mtd.length < 3) {
    return null;
  }
  const dayOfMonth = now.getDate();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const mtdTotal = sumMinor(mtd.map((r) => r.costAmountMinor));
  const dailyAvg = mtdTotal / dayOfMonth;
  return Math.round(dailyAvg * daysInMonth);
}

export function computeBudgetSpend(
  budget: BillingBudget,
  records: UsageRecord[],
): number {
  const range = resolvePeriod("this_month");
  let scoped = filterUsageInRange(records, range);
  if (budget.scope === "service" && budget.scopeService) {
    scoped = scoped.filter((r) => r.serviceType === budget.scopeService);
  }
  if (budget.scope === "project" && budget.scopeProjectId) {
    scoped = scoped.filter((r) => r.projectId === budget.scopeProjectId);
  }
  return sumMinor(scoped.map((r) => r.costAmountMinor));
}

export function budgetUtilizationPct(spendMinor: number, limitMinor: number): number {
  if (limitMinor <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((spendMinor / limitMinor) * 100));
}

export function deriveBudgetStatus(
  utilizationPct: number,
  thresholds: number[],
): "within" | "approaching" | "exceeded" {
  const warn = thresholds.find((t) => t >= 80) ?? 80;
  const hard = thresholds.find((t) => t >= 100) ?? 100;
  if (utilizationPct >= hard) {
    return "exceeded";
  }
  if (utilizationPct >= warn) {
    return "approaching";
  }
  return "within";
}

export function outstandingBalanceMinor(
  invoices: {
    paymentStatus: string;
    totalMinor: number;
    id: string;
  }[],
  payments: { invoiceId: string; amountMinor: number; status: string }[],
): number {
  const paidMap = new Map<string, number>();
  for (const p of payments) {
    if (p.status !== "succeeded") {
      continue;
    }
    paidMap.set(p.invoiceId, (paidMap.get(p.invoiceId) ?? 0) + p.amountMinor);
  }
  return invoices
    .filter((i) => i.paymentStatus === "issued" || i.paymentStatus === "overdue" || i.paymentStatus === "partially_paid")
    .reduce((sum, inv) => {
      const paid = paidMap.get(inv.id) ?? 0;
      return sum + Math.max(0, inv.totalMinor - paid);
    }, 0);
}

export function usageRecordsToCsv(rows: UsageRecord[]): string {
  const header =
    "Service,Resource,Resource ID,Region,Meter,Quantity,Unit,Unit Rate (USD),Cost (USD),Period Start,Period End,Status";
  const lines = rows.map((r) =>
    [
      SERVICE_LABELS[r.serviceType],
      `"${r.resourceNameSnapshot.replace(/"/g, '""')}"`,
      r.resourceId,
      r.regionId,
      r.meterType,
      r.quantity,
      r.unit,
      (r.unitRateMinor / 100).toFixed(4),
      (r.costAmountMinor / 100).toFixed(2),
      r.usageStart,
      r.usageEnd,
      r.recordStatus,
    ].join(","),
  );
  return [header, ...lines].join("\n");
}