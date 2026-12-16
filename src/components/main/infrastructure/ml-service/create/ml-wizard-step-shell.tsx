"use client";

import SectionCard from "@/components/common/section-card";
import { usePrimarySectionCardProps } from "@/components/main/infrastructure/gpu-instances/create/gpu-wizard-presentation";
import type { ReactNode } from "react";

export const mlWizardFieldLabel = "text-sm font-medium text-muted-foreground";

export default function MlWizardStepShell({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const section = usePrimarySectionCardProps(title, description);

  return (
    <SectionCard
      title={section.title}
      description={section.description}
      className={section.className}
      compact={section.compact}
    >
      <div className="space-y-5">{children}</div>
    </SectionCard>
  );
}