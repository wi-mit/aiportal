import { cn } from "@/utils";

interface KeyValueRowProps {
  label: string;
  value: React.ReactNode;
  className?: string;
  labelClassName?: string;
  valueClassName?: string;
}

export default function KeyValueRow({
  label,
  value,
  className,
  labelClassName,
  valueClassName,
}: KeyValueRowProps) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-3 text-sm",
        className,
      )}
    >
      <span
        className={cn("text-muted-foreground", labelClassName)}
      >
        {label}
      </span>
      <span
        className={cn(
          "min-w-0 max-w-[65%] shrink text-end font-semibold text-gray-800 dark:text-white/90",
          valueClassName,
        )}
      >
        {value}
      </span>
    </div>
  );
}
