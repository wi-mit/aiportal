import { badgeVariants } from "@/components/ui/badge";

/** Wizard hero / summary meta chips (magenta light). */
export const appWizardMetaBadgeClass = badgeVariants({
  variant: "light",
  color: "operational",
  size: "sm",
});

export const appWizardMetaBadgeProps = {
  variant: "light",
  color: "operational",
  size: "sm",
} as const;