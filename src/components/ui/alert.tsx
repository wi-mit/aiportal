import { cn } from "@/utils";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

const alertVariants = cva(
  "group/alert relative grid w-full gap-0.5 rounded-md border px-2.5 py-2 text-start text-sm has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pe-18 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:text-current *:[svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-white text-gray-700 border-gray-200 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300",
        success:
          "border-brand-cyan-500 bg-brand-cyan-50 text-brand-cyan-800 *:[svg]:text-brand-cyan-500 dark:border-brand-cyan-500/30 dark:bg-brand-cyan-500/10 dark:text-brand-cyan-200 dark:*:[svg]:text-brand-cyan-400",
        warning:
          "border-brand-purple-300 bg-brand-purple-50 text-brand-purple-800 *:[svg]:text-brand-purple-500 dark:border-brand-purple-500/30 dark:bg-brand-purple-500/10 dark:text-brand-purple-200 dark:*:[svg]:text-brand-purple-400",
        destructive:
          "border-brand-magenta-500 bg-brand-magenta-50 *:[svg]:text-brand-magenta-500 dark:border-brand-magenta-500/30 dark:bg-brand-magenta-500/10 dark:*:[svg]:text-brand-magenta-400",
        info: "border-brand-cyan-500 bg-brand-cyan-50 *:[svg]:text-brand-cyan-500 dark:border-brand-cyan-500/30 dark:bg-brand-cyan-500/10 dark:*:[svg]:text-brand-cyan-400",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "[&_a]:hover:text-foreground text-base font-medium text-gray-800 group-has-[>svg]/alert:col-start-2 dark:text-white/90 [&_a]:underline [&_a]:underline-offset-3",
        className,
      )}
      {...props}
    />
  );
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "[&_a]:hover:text-foreground text-sm text-balance text-gray-500 md:text-pretty dark:text-gray-400 [&_a]:underline [&_a]:underline-offset-3 [&_p:not(:last-child)]:mb-4",
        className,
      )}
      {...props}
    />
  );
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn("absolute inset-e-2 top-2", className)}
      {...props}
    />
  );
}

export { Alert, AlertAction, AlertDescription, AlertTitle };
