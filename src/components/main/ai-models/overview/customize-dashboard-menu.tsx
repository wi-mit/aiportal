"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { GearIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useAiDeploymentsStore } from "../deployments/hooks/use-ai-deployments-store";
import {
  DASHBOARD_WIDGET_REGISTRY,
  defaultDashboardVisibility,
  type DashboardWidgetId,
} from "../lib/dashboard-widgets";

export default function CustomizeDashboardMenu() {
  const t = useTranslations("aiModels.overview.customize");
  const tWidgets = useTranslations("aiModels.overview");
  const {
    dashboardWidgetVisibility,
    setDashboardWidgetVisibility,
    resetDashboardWidgetVisibility,
  } = useAiDeploymentsStore();

  const sorted = useMemo(
    () => [...DASHBOARD_WIDGET_REGISTRY].sort((a, b) => a.order - b.order),
    [],
  );

  const visibleCount = sorted.filter((w) => dashboardWidgetVisibility[w.id]).length;

  function toggle(id: DashboardWidgetId, checked: boolean) {
    setDashboardWidgetVisibility({
      ...dashboardWidgetVisibility,
      [id]: checked,
    });
  }

  function selectAll() {
    setDashboardWidgetVisibility(defaultDashboardVisibility());
  }

  function deselectAll() {
    setDashboardWidgetVisibility(
      Object.fromEntries(DASHBOARD_WIDGET_REGISTRY.map((w) => [w.id, false])) as Record<
        DashboardWidgetId,
        boolean
      >,
    );
  }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button type="button" variant="outline" className={appOutlineButtonClass}>
            <GearIcon className="size-4" />
            {t("trigger")}
          </Button>
        }
      />
      <PopoverContent align="end" className="w-80 max-w-[calc(100vw-2rem)] p-0">
        <PopoverHeader>
          <PopoverTitle>{t("title")}</PopoverTitle>
          <p className="mt-1 text-muted-foreground-xs">
            {t("visibleCount", { visible: visibleCount, total: sorted.length })}
          </p>
        </PopoverHeader>
        <PopoverBody className="max-h-80 space-y-0.5 overflow-y-auto px-3 py-2 custom-scrollbar">
          {sorted.map((widget) => {
            const inputId = `widget-${widget.id}`;
            const checked = dashboardWidgetVisibility[widget.id];
            return (
              <label
                key={widget.id}
                htmlFor={inputId}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm text-gray-800 transition-colors",
                  "hover:bg-gray-50 dark:text-white/90 dark:hover:bg-white/5",
                )}
              >
                <Checkbox
                  id={inputId}
                  checked={checked}
                  onCheckedChange={(v) => toggle(widget.id, Boolean(v))}
                  className="shrink-0"
                />
                <span className="min-w-0 flex-1 font-normal leading-snug">
                  {tWidgets(widget.labelKey)}
                </span>
              </label>
            );
          })}
        </PopoverBody>
        <PopoverFooter className="border-t border-gray-200 px-5 py-3 dark:border-gray-800">
          <div className="flex w-full flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={appOutlineButtonClass}
              onClick={selectAll}
            >
              {t("selectAll")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={appOutlineButtonClass}
              onClick={deselectAll}
            >
              {t("deselectAll")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={appOutlineButtonClass}
              onClick={resetDashboardWidgetVisibility}
            >
              {t("reset")}
            </Button>
          </div>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}