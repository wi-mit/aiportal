import type { ReactNode } from "react";

export interface DetailPair {
  label: string;
  value: ReactNode;
}

interface DetailPairGridProps {
  pairs: DetailPair[];
}

export default function DetailPairGrid({ pairs }: DetailPairGridProps) {
  return (
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {pairs.map((pair) => (
        <div key={pair.label} className="min-w-0">
          <dt className="text-xs font-medium text-muted-foreground">{pair.label}</dt>
          <dd className="mt-0.5 text-sm font-medium text-gray-900 dark:text-white/90">
            {pair.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}