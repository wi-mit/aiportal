/** Same dashed empty box the VCN details Subnets tab already used. */
export default function VcnEmptyState({ message }: { message: string }) {
  return (
    <p className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-muted-foreground-sm dark:border-gray-800">
      {message}
    </p>
  );
}
