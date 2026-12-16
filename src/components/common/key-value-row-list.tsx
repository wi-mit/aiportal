import KeyValueRow from "@/components/common/key-value-row";

interface KeyValueRowListProps {
  rows: { label: string; value: string }[];
}

export default function KeyValueRowList({ rows }: KeyValueRowListProps) {
  return (
    <div className="space-y-2">
      {rows.map((row) => (
        <KeyValueRow key={row.label} label={row.label} value={row.value} />
      ))}
    </div>
  );
}
