export default function GpuListingSkeleton() {
  return (
    <div className="animate-pulse motion-reduce:animate-none">
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-md border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-900/40"
          />
        ))}
      </div>
      <div className="mb-4 h-10 rounded-md bg-gray-100 dark:bg-gray-900/40" />
      <div className="space-y-2 rounded-md border border-gray-200 p-4 dark:border-gray-800">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-12 rounded-md bg-gray-100 dark:bg-gray-900/40" />
        ))}
      </div>
    </div>
  );
}