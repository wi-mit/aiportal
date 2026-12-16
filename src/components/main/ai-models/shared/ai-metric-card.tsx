interface AiMetricCardProps {
  label: string;
  value: string;
}

export default function AiMetricCard({ label, value }: AiMetricCardProps) {
  return (
    <div className="rounded-md border border-gray-200 bg-white px-5 py-4 shadow-theme-xs dark:border-gray-800 dark:bg-white/3">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="kpi-value-duco mt-2 text-2xl text-brand-emphasis">
        {value}
      </p>
    </div>
  );
}
