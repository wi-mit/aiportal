"use client";

export default function DetailLabelValueList({
  rows,
}: {
  rows: { label: string; value: React.ReactNode }[];
}) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {rows.map((row) => (
        <div key={row.label} className="min-w-0">
          <dt className="text-xs font-medium text-muted-foreground-xs">{row.label}</dt>
          <dd className="mt-1 text-sm font-medium text-gray-900 break-words dark:text-white/90">
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}