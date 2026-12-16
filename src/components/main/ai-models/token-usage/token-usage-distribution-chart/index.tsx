"use client";

import ApexLabeledDonutChart from "@/components/common/apex-labeled-donut-chart";
import {
  BRAND_CYAN,
  BRAND_MAGENTA,
  BRAND_PRIMARY,
  BRAND_PURPLE,
} from "@/lib/brand-colors";
import { cn } from "@/utils";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo } from "react";

interface TokenUsageDistributionChartProps {
  input: number;
  output: number;
  cache: number;
  image: number;
  className?: string;
}

export default function TokenUsageDistributionChart({
  input,
  output,
  cache,
  image,
  className,
}: TokenUsageDistributionChartProps) {
  const t = useTranslations("aiModels.tokenUsage.charts.distribution");
  const format = useFormatter();

  const slices = useMemo(
    () => [
      { label: t("input"), value: input, color: BRAND_PRIMARY },
      { label: t("output"), value: output, color: BRAND_CYAN },
      { label: t("cache"), value: cache, color: BRAND_PURPLE },
      { label: t("image"), value: image, color: BRAND_MAGENTA },
    ],
    [cache, image, input, output, t],
  );

  const formatValue = useMemo(
    () => (value: number) => format.number(value),
    [format],
  );

  return (
    <ApexLabeledDonutChart
      className={cn(className)}
      slices={slices}
      ariaLabel={t("title")}
      emptyMessage={t("empty")}
      formatValue={formatValue}
      zeroValuePlaceholder
      width={480}
    />
  );
}
