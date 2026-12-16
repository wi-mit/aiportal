"use client";

import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  type InstanceCategoryTab,
  instanceTabCounts,
} from "./data";

const tabs: InstanceCategoryTab[] = [
  "all",
  "running",
  "highLoad",
  "stopped",
];

interface InstanceCategoryTabsProps {
  value?: InstanceCategoryTab;
  onChange?: (tab: InstanceCategoryTab) => void;
  className?: string;
}

export default function InstanceCategoryTabs({
  value: valueProp,
  onChange,
  className,
}: InstanceCategoryTabsProps) {
  const t = useTranslations("manageElasticInstances.tabs");
  const [internal, setInternal] = useState<InstanceCategoryTab>("all");
  const value = valueProp ?? internal;

  const setValue = (tab: InstanceCategoryTab) => {
    setInternal(tab);
    onChange?.(tab);
  };

  return (
    <div
      className={cn("flex flex-wrap gap-2", className)}
      role="tablist"
      aria-label={t("label")}
    >
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={value === tab}
          onClick={() => setValue(tab)}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-medium transition-colors",
            value === tab
              ? "bg-brand-500 text-white shadow-theme-xs dark:bg-brand-500"
              : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800/80",
          )}
        >
          {t(tab, { count: instanceTabCounts[tab] })}
        </button>
      ))}
    </div>
  );
}
