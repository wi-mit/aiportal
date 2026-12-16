import type { ReactNode } from "react";

export interface ApexLabeledDonutSlice {
  label: string;
  value: number;
  color?: string;
}

export interface ApexLabeledDonutChartProps {
  slices: ApexLabeledDonutSlice[];
  width?: number;
  className?: string;
  ariaLabel?: string;
  emptyMessage?: ReactNode;
  formatValue?: (value: number) => string;
  formatExternalLabel?: (
    name: string,
    opts: { seriesIndex: number; percent: number; value: number },
  ) => string | string[];
  /** When all slice values are 0, render equal segments labeled as zero (e.g. 0% usage). */
  zeroValuePlaceholder?: boolean;
}
