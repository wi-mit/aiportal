import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/utils";
import type { VariantProps } from "class-variance-authority";

type ButtonVariantProps = VariantProps<typeof buttonVariants>;

/** Standard `@/components/ui/button` classes — use for links and Buttons, not custom radii. */
export function appButtonClass(
  props: ButtonVariantProps & { className?: string } = {},
) {
  const { className, ...variants } = props;
  return cn(buttonVariants({ size: "default", ...variants }), className);
}

/** Page hero primary CTA on light bleed band (navy solid). */
export const appHeroPrimaryActionClass = appButtonClass({
  variant: "brand",
  className:
    "h-11 w-full shrink-0 justify-center px-5 xsm:w-auto xsm:justify-start sm:self-center",
});

/** Marketing secondary CTA beside hero primary (navy outline). */
export const appHeroBrandSecondaryActionClass = appButtonClass({
  variant: "brandOutline",
  className:
    "h-11 w-full shrink-0 justify-center px-5 xsm:w-auto xsm:justify-start sm:self-center",
});

/** Alias for hero CTA on canvas (same as primary). */
export const appHeroPrimaryActionOnCanvasClass = appHeroPrimaryActionClass;

export const appPrimaryButtonClass = appButtonClass({
  variant: "brand",
  className: "h-11 px-5",
});

export const appOutlineButtonClass = appButtonClass({
  variant: "outline",
});

/** Product marketing secondary CTA (navy outline). */
export const appBrandOutlineButtonClass = appButtonClass({
  variant: "brandOutline",
});

export const appCompactPrimaryButtonClass = appButtonClass({
  variant: "brand",
  size: "sm",
});

export const appCompactOutlineButtonClass = appButtonClass({
  variant: "outline",
  size: "sm",
});

export const appCompactBrandOutlineButtonClass = appButtonClass({
  variant: "brandOutline",
  size: "sm",
});

/** Wizard summary footer — 40px row aligned with icon actions. */
export const appWizardFooterPrimaryActionClass = appButtonClass({
  variant: "brand",
  className: "h-10 min-h-10 gap-2 px-4 shadow-theme-xs",
});

export const appWizardFooterOutlineIconActionClass = appButtonClass({
  variant: "brandOutline",
  size: "icon",
});

export const appWizardFooterOutlineActionClass = appButtonClass({
  variant: "brandOutline",
  className: "h-10 min-h-10 gap-2 px-4 shadow-theme-xs",
});