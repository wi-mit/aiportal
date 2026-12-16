export type DashboardWidgetId =
  | "overview-stats"
  | "api-requests"
  | "token-consumption"
  | "cost-analytics"
  | "model-usage"
  | "deployment-health"
  | "recent-activity"
  | "budget-utilization"
  | "top-models"
  | "endpoint-performance"
  | "compute-utilization";

export interface DashboardWidgetDefinition {
  id: DashboardWidgetId;
  labelKey: string;
  order: number;
}

export const DASHBOARD_WIDGET_REGISTRY: DashboardWidgetDefinition[] = [
  { id: "overview-stats", labelKey: "widgets.overviewStats", order: 0 },
  { id: "api-requests", labelKey: "widgets.apiRequests", order: 1 },
  { id: "token-consumption", labelKey: "widgets.tokenConsumption", order: 2 },
  { id: "cost-analytics", labelKey: "widgets.costAnalytics", order: 3 },
  { id: "model-usage", labelKey: "widgets.modelUsage", order: 4 },
  { id: "deployment-health", labelKey: "widgets.deploymentHealth", order: 5 },
  { id: "recent-activity", labelKey: "widgets.recentActivity", order: 6 },
  { id: "budget-utilization", labelKey: "widgets.budgetUtilization", order: 7 },
  { id: "top-models", labelKey: "widgets.topModels", order: 8 },
  { id: "endpoint-performance", labelKey: "widgets.endpointPerformance", order: 9 },
  { id: "compute-utilization", labelKey: "widgets.computeUtilization", order: 10 },
];

export type DashboardWidgetVisibility = Record<DashboardWidgetId, boolean>;

export function defaultDashboardVisibility(): DashboardWidgetVisibility {
  return Object.fromEntries(
    DASHBOARD_WIDGET_REGISTRY.map((w) => [w.id, true]),
  ) as DashboardWidgetVisibility;
}

export function normalizeDashboardVisibility(
  saved: Partial<DashboardWidgetVisibility> | null | undefined,
): DashboardWidgetVisibility {
  const defaults = defaultDashboardVisibility();
  if (!saved) {
    return defaults;
  }
  for (const widget of DASHBOARD_WIDGET_REGISTRY) {
    if (typeof saved[widget.id] === "boolean") {
      defaults[widget.id] = saved[widget.id] as boolean;
    }
  }
  return defaults;
}