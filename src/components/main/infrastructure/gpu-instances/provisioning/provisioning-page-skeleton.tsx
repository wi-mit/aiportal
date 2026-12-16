export default function ProvisioningPageSkeleton() {
  return (
    <div className="animate-pulse space-y-6 motion-reduce:animate-none">
      <div className="h-28 rounded-md border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-900/40" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
        <div className="h-96 rounded-md border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-900/40" />
        <div className="h-80 rounded-md border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-900/40" />
      </div>
    </div>
  );
}