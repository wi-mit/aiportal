"use client";

import type { BillingCurrency } from "@/lib/billing-currency";
import { DEFAULT_BILLING_CURRENCY } from "@/lib/billing-currency";
import { aiCostStackColors } from "@/lib/brand-colors";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import {
  buildNiceAxisTicks,
  categoryTickFontSize,
  roundedBarTopPath,
  shouldRenderCategoryTick,
  SVG_BAR_CHART_HEIGHT,
  SVG_BAR_PAD_LEFT,
  SVG_BAR_PAD_RIGHT,
  SVG_BAR_PAD_TOP,
  SVG_BAR_WIDTH,
  svgBarPlotMetrics,
  tooltipAnchorX,
} from "./shared/svg-bar-chart-layout";

const BAR_RADIUS = 4;

function stackPeak(
  base: number[],
  mid: number[],
  top: number[],
  index: number,
) {
  return (base[index] ?? 0) + (mid[index] ?? 0) + (top[index] ?? 0);
}

function yAxisMax(base: number[], mid: number[], top: number[]) {
  if (!base.length) return 0.6;
  let peak = 0;
  for (let i = 0; i < base.length; i++) {
    peak = Math.max(peak, stackPeak(base, mid, top, i));
  }
  const step = 0.2;
  return Math.ceil((peak + 0.08) / step) * step;
}

export interface CostAnalyticsStackedChartProps {
  categories: string[];
  base: number[];
  mid: number[];
  top: number[];
  isDark: boolean;
  currency?: BillingCurrency;
  className?: string;
}

function formatCostAmount(value: number, currency: BillingCurrency) {
  return `${value.toFixed(2)} ${currency}`;
}

export default function CostAnalyticsStackedChart({
  categories,
  base,
  mid,
  top,
  isDark,
  currency = DEFAULT_BILLING_CURRENCY,
  className,
}: CostAnalyticsStackedChartProps) {
  const t = useTranslations("aiModels.overview");
  const [hovered, setHovered] = useState<number | null>(null);

  const count = categories.length;
  const peakSpend = useMemo(() => {
    let peak = 0;
    for (let i = 0; i < base.length; i++) {
      peak = Math.max(peak, stackPeak(base, mid, top, i));
    }
    return peak;
  }, [base, mid, top]);
  const yMax = useMemo(() => yAxisMax(base, mid, top), [base, mid, top]);
  const yTicks = useMemo(() => buildNiceAxisTicks(yMax, 5), [yMax]);
  const categoryFontSize = categoryTickFontSize(count);

  const { plotH, plotBottom, slotW, barW } = svgBarPlotMetrics(count);

  const axisLabelClass = isDark ? "fill-gray-400" : "fill-gray-600";
  const gridClass = isDark ? "stroke-gray-800" : "stroke-gray-200";
  const [stackBase, stackMid, stackTop] = useMemo(
    () => aiCostStackColors(isDark),
    [isDark],
  );

  return (
    <div className={cn("ai-overview-cost-chart relative w-full", className)}>
      <svg
        viewBox={`0 0 ${SVG_BAR_WIDTH} ${SVG_BAR_CHART_HEIGHT}`}
        className="h-auto w-full max-w-full"
        role="img"
        aria-label={t("widgets.costAnalytics")}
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
                className={cn("font-inter text-xs", axisLabelClass)}
              >
                {tick >= 1 ? tick.toFixed(1) : tick.toFixed(2)}
              </text>
            </g>
          );
        })}

        {peakSpend <= 0 ? (
          <line
            x1={SVG_BAR_PAD_LEFT}
            x2={SVG_BAR_WIDTH - SVG_BAR_PAD_RIGHT}
            y1={plotBottom}
            y2={plotBottom}
            stroke={stackBase}
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.55}
          />
        ) : null}

        {categories.map((label, i) => {
          const x = SVG_BAR_PAD_LEFT + i * slotW + (slotW - barW) / 2;
          const scale = plotH / yMax;
          const hBase = (base[i] ?? 0) * scale;
          const hMid = (mid[i] ?? 0) * scale;
          const hTop = (top[i] ?? 0) * scale;
          let yCursor = plotBottom;

          const segments = [
            { h: hBase, fill: stackBase, key: "base" },
            { h: hMid, fill: stackMid, key: "mid" },
            { h: hTop, fill: stackTop, key: "top" },
          ];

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

              {segments.map((seg, segIndex) => {
                if (seg.h <= 0) return null;
                yCursor -= seg.h;
                const isTop = segIndex === segments.length - 1;
                if (isTop) {
                  return (
                    <path
                      key={seg.key}
                      d={roundedBarTopPath(x, yCursor, barW, seg.h, BAR_RADIUS)}
                      fill={seg.fill}
                    />
                  );
                }
                return (
                  <rect
                    key={seg.key}
                    x={x}
                    y={yCursor}
                    width={barW}
                    height={seg.h}
                    fill={seg.fill}
                  />
                );
              })}

              {peakSpend <= 0 ? (
                <circle
                  cx={x + barW / 2}
                  cy={plotBottom}
                  r={4}
                  fill={stackBase}
                  opacity={hovered === i ? 1 : 0.7}
                />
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
          className="pointer-events-none absolute z-10 min-w-28 rounded-md border border-gray-200 bg-white px-3 py-2 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
          style={{
            left: tooltipAnchorX(hovered, count),
            top: "28%",
            transform: "translateX(-50%)",
          }}
        >
          <p className="text-title-sm font-medium text-gray-900 dark:text-white">
            {categories[hovered]}
          </p>
          <ul className="mt-1 space-y-0.5 text-[11px] text-gray-600 dark:text-gray-400">
            <li>
              <span
                className="me-1.5 inline-block size-2 rounded-full"
                style={{ backgroundColor: stackBase }}
              />
              {t("costSeries.base")}:{" "}
              {formatCostAmount(base[hovered] ?? 0, currency)}
            </li>
            <li>
              <span
                className="me-1.5 inline-block size-2 rounded-full"
                style={{ backgroundColor: stackMid }}
              />
              {t("costSeries.mid")}:{" "}
              {formatCostAmount(mid[hovered] ?? 0, currency)}
            </li>
            <li>
              <span
                className="me-1.5 inline-block size-2 rounded-full"
                style={{ backgroundColor: stackTop }}
              />
              {t("costSeries.top")}:{" "}
              {formatCostAmount(top[hovered] ?? 0, currency)}
            </li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}