"use client";

import {
  AI_OVERVIEW_COMPUTE_BAR,
  BRAND_CHART_STACK_DARK_BASE,
  BRAND_PRIMARY,
} from "@/lib/brand-colors";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import {
  buildPercentAxisTicks,
  categoryTickFontSize,
  roundedBarTopPath,
  shouldRenderCategoryTick,
  shouldShowBarValueLabels,
  SVG_BAR_CHART_HEIGHT,
  SVG_BAR_PAD_LEFT,
  SVG_BAR_PAD_RIGHT,
  SVG_BAR_PAD_TOP,
  SVG_BAR_WIDTH,
  svgBarPlotMetrics,
  tooltipAnchorX,
} from "./shared/svg-bar-chart-layout";

const BAR_RADIUS = 4;

function yAxisMaxPercent(data: number[]) {
  if (!data.length) return 80;
  const peak = Math.max(...data);
  const step = 20;
  return Math.ceil((peak + 8) / step) * step;
}

export interface ComputeUtilizationBarChartProps {
  categories: string[];
  values: number[];
  isDark: boolean;
  className?: string;
}

export default function ComputeUtilizationBarChart({
  categories,
  values,
  isDark,
  className,
}: ComputeUtilizationBarChartProps) {
  const t = useTranslations("aiModels.overview");
  const [hovered, setHovered] = useState<number | null>(null);
  const valueLabel = t("gpuUtil");

  const count = categories.length;
  const yMax = useMemo(() => yAxisMaxPercent(values), [values]);
  const yTicks = useMemo(() => buildPercentAxisTicks(yMax), [yMax]);

  const { plotH, plotBottom, slotW, barW } = svgBarPlotMetrics(count);
  const showBarLabels = shouldShowBarValueLabels(count, barW);
  const categoryFontSize = categoryTickFontSize(count);
  const barFill = isDark ? BRAND_CHART_STACK_DARK_BASE : AI_OVERVIEW_COMPUTE_BAR;

  const axisLabelClass = isDark ? "fill-gray-400" : "fill-gray-600";
  const gridClass = isDark ? "stroke-gray-800" : "stroke-gray-200";
  const valueLabelFill = isDark ? "#a3b5d4" : BRAND_PRIMARY;

  return (
    <div className={cn("ai-overview-compute-chart relative w-full", className)}>
      <svg
        viewBox={`0 0 ${SVG_BAR_WIDTH} ${SVG_BAR_CHART_HEIGHT}`}
        className="h-auto w-full max-w-full"
        role="img"
        aria-label={t("widgets.computeUtilization")}
        preserveAspectRatio="xMidYMid meet"
      >
        {yTicks.map((tick) => {
          const y = plotBottom - (tick / yMax) * plotH;
          return (
            <g key={tick}>
              <line
                x1={SVG_BAR_PAD_LEFT}
                x2={SVG_BAR_WIDTH - SVG_BAR_PAD_RIGHT}
                y1={y}
                y2={y}
                className={gridClass}
                strokeDasharray="4 4"
                strokeWidth={1}
              />
              <text
                x={SVG_BAR_PAD_LEFT - 8}
                y={y + 4}
                textAnchor="end"
                className={cn("font-inter text-[12px]", axisLabelClass)}
              >
                {`${tick}%`}
              </text>
            </g>
          );
        })}

        {categories.map((label, i) => {
          const x = SVG_BAR_PAD_LEFT + i * slotW + (slotW - barW) / 2;
          const value = values[i] ?? 0;
          const scale = plotH / yMax;
          const barH = value * scale;
          const yTop = plotBottom - barH;

          return (
            <g
              key={label}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              <rect
                x={x}
                y={SVG_BAR_PAD_TOP}
                width={barW}
                height={plotH}
                fill="transparent"
              />
              {hovered === i ? (
                <rect
                  x={x - 2}
                  y={SVG_BAR_PAD_TOP}
                  width={barW + 4}
                  height={plotH}
                  className="fill-gray-100/80 dark:fill-gray-900/40"
                  rx={4}
                />
              ) : null}

              {barH > 0 ? (
                <path
                  d={roundedBarTopPath(x, yTop, barW, barH, BAR_RADIUS)}
                  fill={barFill}
                />
              ) : null}

              {showBarLabels ? (
                barH > 18 ? (
                  <text
                    x={x + barW / 2}
                    y={yTop + 16}
                    textAnchor="middle"
                    className="font-inter text-[12px] font-semibold"
                    fill={valueLabelFill}
                  >
                    {`${Math.round(value)}%`}
                  </text>
                ) : (
                  <text
                    x={x + barW / 2}
                    y={yTop - 6}
                    textAnchor="middle"
                    className="font-inter text-[12px] font-semibold"
                    fill={valueLabelFill}
                  >
                    {`${Math.round(value)}%`}
                  </text>
                )
              ) : null}

              {shouldRenderCategoryTick(i, count) ? (
                <text
                  x={x + barW / 2}
                  y={plotBottom + 22}
                  textAnchor="middle"
                  className={cn("font-inter", axisLabelClass)}
                  fontSize={categoryFontSize}
                >
                  {label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>

      {hovered != null ? (
        <div
          className="pointer-events-none absolute z-10 min-w-36 rounded-md border border-gray-200 bg-white px-3 py-2 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
          style={{
            left: tooltipAnchorX(hovered, count),
            top: "28%",
            transform: "translateX(-50%)",
          }}
        >
          <p className="text-title-sm font-medium text-gray-900 dark:text-white">
            {categories[hovered]}
          </p>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-gray-600 dark:text-gray-400">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: isDark ? BRAND_PRIMARY : barFill }}
            />
            <span>
              {valueLabel}:{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                {Math.round(values[hovered] ?? 0)}%
              </span>
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}