"use client";

import { useGpuWizardPresentation } from "./gpu-wizard-presentation";
import { cn } from "@/utils";
import type { ReactNode } from "react";

const sectionTitle =
  "text-sm font-semibold text-brand-emphasis";

export default function WizardSubsectionHeading({
  title,
  description,
  id,
  className,
  trailing,
}: {
  title: string;
  description?: string;
  id?: string;
  className?: string;
  trailing?: ReactNode;
}) {
  const presentation = useGpuWizardPresentation();
  const showDescription = presentation !== "accordion" && description;

  return (
    <div className={cn(className)}>
      <div className="flex flex-wrap items-center gap-2">
        <h3 id={id} className={sectionTitle}>
          {title}
        </h3>
        {trailing}
      </div>
      {showDescription ? (
        <p className="mt-0.5 text-muted-foreground-xs">
          {description}
        </p>
      ) : description ? (
        <p className="sr-only">{description}</p>
      ) : null}
    </div>
  );
}