import type { DashboardWidgetId } from "../lib/dashboard-widgets";

/** Figma dashboard: fixed left / right pairs per row. */
export const OVERVIEW_WIDGET_ROWS: readonly (readonly [
  DashboardWidgetId,
  DashboardWidgetId,
])[] = [
  ["api-requests", "token-consumption"],
  ["cost-analytics", "model-usage"],
  ["deployment-health", "recent-activity"],
  ["budget-utilization", "top-models"],
  ["endpoint-performance", "compute-utilization"],
];