import type { ReactNode } from "react";

interface ChartHeaderAsideProps {
  children?: ReactNode;
}

/** Groups optional chart header metadata with the axis unit hint. */
export default function ChartHeaderAside({ children }: ChartHeaderAsideProps) {
  if (!children) {
    return null;
  }
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}