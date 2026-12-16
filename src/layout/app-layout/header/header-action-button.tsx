import { cn } from "@/utils";

export const headerActionButtonClassName =
  "inline-flex size-9 items-center justify-center rounded-md text-white transition-colors hover:bg-white/10 sm:size-10";

export function HeaderActionButton({
  className,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(headerActionButtonClassName, className)}
      {...props}
    />
  );
}
