import { cn } from "@/utils";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";

const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 font-medium whitespace-nowrap transition-colors select-none [&>svg]:pointer-events-none [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        light: "",
        solid: "",
        ghost: "bg-transparent",
      },
      color: {
        primary: "",
        success: "",
        error: "",
        warning: "",
        info: "",
        operational: "",
        gray: "",
        light: "",
        dark: "",
      },
      size: {
        sm: "h-5.5 rounded-md px-2 py-0.5 text-xs [&:has(>svg:first-child)]:ps-1.5 [&:has(>svg:last-child)]:pe-1.5 [&>svg]:size-3",
        default:
          "h-6 rounded-md px-2.5 py-0.5 text-sm [&:has(>svg:first-child)]:ps-2 [&:has(>svg:last-child)]:pe-2 [&>svg]:size-3.5",
        lg: "h-7 rounded-md px-3 py-1 text-sm [&:has(>svg:first-child)]:ps-2.5 [&:has(>svg:last-child)]:pe-2.5 [&>svg]:size-3.5",
      },
    },
    compoundVariants: [
      // Ghost size overrides
      {
        variant: "ghost",
        className:
          "px-0 py-0 [&:has(>svg:first-child)]:ps-0 [&:has(>svg:last-child)]:pe-0",
      },
      // Primary
      {
        variant: "light",
        color: "primary",
        className:
          "bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-200",
      },
      {
        variant: "solid",
        color: "primary",
        className:
          "bg-brand-500 text-white shadow-[0_4px_8px_0_var(--color-brand-200)] dark:shadow-[0_4px_8px_0_rgba(5,43,121,0.20)]",
      },
      {
        variant: "ghost",
        color: "primary",
        className: "text-brand-emphasis",
      },
      // Success (brand cyan)
      {
        variant: "light",
        color: "success",
        className:
          "bg-brand-cyan-50 text-brand-cyan-600 dark:bg-brand-cyan-500/15 dark:text-brand-cyan-400",
      },
      {
        variant: "solid",
        color: "success",
        className:
          "bg-brand-cyan-500 text-white shadow-[0_4px_8px_0_var(--color-brand-cyan-200)] dark:shadow-[0_4px_8px_0_rgba(0,169,206,0.20)]",
      },
      {
        variant: "ghost",
        color: "success",
        className: "text-brand-cyan-600 dark:text-brand-cyan-400",
      },
      // Error (brand magenta)
      {
        variant: "light",
        color: "error",
        className:
          "bg-brand-magenta-50 text-brand-magenta-600 dark:bg-brand-magenta-500/15 dark:text-brand-magenta-400",
      },
      {
        variant: "solid",
        color: "error",
        className:
          "bg-brand-magenta-500 text-white shadow-[0_4px_8px_0_var(--color-brand-magenta-200)] dark:shadow-[0_4px_8px_0_rgba(199,36,177,0.20)]",
      },
      {
        variant: "ghost",
        color: "error",
        className: "text-brand-magenta-600 dark:text-brand-magenta-400",
      },
      // Warning (brand purple)
      {
        variant: "light",
        color: "warning",
        className:
          "bg-brand-purple-50 text-brand-purple-700 dark:bg-brand-purple-500/15 dark:text-brand-purple-300",
      },
      {
        variant: "solid",
        color: "warning",
        className:
          "bg-brand-purple-600 text-white shadow-[0_4px_8px_0_var(--color-brand-purple-200)] dark:bg-brand-purple-500 dark:shadow-[0_4px_8px_0_rgba(117,59,189,0.20)]",
      },
      {
        variant: "ghost",
        color: "warning",
        className: "text-brand-purple-600 dark:text-brand-purple-300",
      },
      // Info (brand cyan)
      {
        variant: "light",
        color: "info",
        className:
          "bg-brand-cyan-50 text-brand-cyan-500 dark:bg-brand-cyan-500/15 dark:text-brand-cyan-400",
      },
      {
        variant: "solid",
        color: "info",
        className:
          "bg-brand-cyan-500 text-white shadow-[0_4px_8px_0_var(--color-brand-cyan-200)] dark:shadow-[0_4px_8px_0_rgba(0,169,206,0.20)]",
      },
      {
        variant: "ghost",
        color: "info",
        className: "text-brand-cyan-500 dark:text-brand-cyan-400",
      },
      // Operational (running / active workloads — magenta)
      {
        variant: "light",
        color: "operational",
        className:
          "bg-brand-magenta-50 text-brand-magenta-600 dark:bg-brand-magenta-500/15 dark:text-brand-magenta-400",
      },
      {
        variant: "solid",
        color: "operational",
        className:
          "bg-brand-magenta-500 text-white shadow-[0_4px_8px_0_var(--color-brand-magenta-200)] dark:shadow-[0_4px_8px_0_rgba(199,36,177,0.20)]",
      },
      {
        variant: "ghost",
        color: "operational",
        className: "text-brand-magenta-600 dark:text-brand-magenta-400",
      },
      // Gray
      {
        variant: "light",
        color: "gray",
        className:
          "bg-gray-100 text-gray-700 dark:bg-white/5 dark:text-white/80",
      },
      {
        variant: "solid",
        color: "gray",
        className:
          "bg-gray-700 text-white shadow-[0_4px_8px_0_rgba(209,213,220,1)] dark:bg-gray-700 dark:text-white dark:shadow-[0_4px_8px_0_rgba(255,255,255,0.10)]",
      },
      {
        variant: "ghost",
        color: "gray",
        className: "text-gray-700 dark:text-gray-300",
      },
      // Light (alias)
      {
        variant: "light",
        color: "light",
        className:
          "bg-gray-100 text-gray-700 dark:bg-white/5 dark:text-white/80",
      },
      {
        variant: "solid",
        color: "light",
        className: "bg-gray-400 text-white dark:bg-white/5 dark:text-white/80",
      },
      {
        variant: "ghost",
        color: "light",
        className: "text-gray-700 dark:text-gray-300",
      },
      // Dark (alias)
      {
        variant: "light",
        color: "dark",
        className:
          "bg-gray-500/15 text-gray-800 dark:bg-white/5 dark:text-white",
      },
      {
        variant: "solid",
        color: "dark",
        className: "bg-gray-800 text-white dark:bg-gray-700 dark:text-white",
      },
      {
        variant: "ghost",
        color: "dark",
        className: "text-gray-800 dark:text-white",
      },
    ],
    defaultVariants: {
      variant: "light",
      color: "primary",
      size: "default",
    },
  },
);

export interface BadgeProps
  extends
    Omit<useRender.ComponentProps<"span">, "color">,
    VariantProps<typeof badgeVariants> {}

function Badge({
  className,
  variant = "light",
  color = "primary",
  size = "default",
  render,
  ...props
}: BadgeProps) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps(
      {
        className: cn(badgeVariants({ variant, color, size }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
      color,
      size,
    },
  });
}

export { Badge, badgeVariants };
