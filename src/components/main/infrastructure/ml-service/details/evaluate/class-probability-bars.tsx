"use client";

import { BRAND_CYAN, BRAND_MAGENTA, BRAND_PRIMARY, BRAND_PURPLE } from "@/lib/brand-colors";
import { cn } from "@/utils";
import type { DemoEvaluationClassScore } from "../../lib/evaluation-types";

const BAR_COLORS = [BRAND_PRIMARY, BRAND_CYAN, BRAND_PURPLE, BRAND_MAGENTA];

interface ClassProbabilityBarsProps {
  scores: DemoEvaluationClassScore[];
  className?: string;
}

export default function ClassProbabilityBars({ scores, className }: ClassProbabilityBarsProps) {
  const max = Math.max(...scores.map((s) => s.probability), 1);
  return (
    <ul className={cn("space-y-2.5", className)}>
      {scores.map((row, index) => (
        <li key={row.label}>
          <div className="mb-1 flex justify-between gap-2 text-xs">
            <span className="font-medium text-gray-800 dark:text-white/90">{row.label}</span>
            <span className="text-muted-foreground-sm tabular-nums">{row.probability.toFixed(1)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div
              className="h-full rounded-full transition-[width] duration-200 motion-reduce:transition-none"
              style={{
                width: `${(row.probability / max) * 100}%`,
                backgroundColor: BAR_COLORS[index % BAR_COLORS.length],
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}