"use client";

import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import { Badge } from "@/components/ui/badge";
import { useHydrated } from "@/hooks/use-hydrated";

interface WizardDraftHeroBadgeProps {
  hasDraft: boolean;
  draftLabel: string;
  newLabel: string;
}

export default function WizardDraftHeroBadge({
  hasDraft,
  draftLabel,
  newLabel,
}: WizardDraftHeroBadgeProps) {
  const hydrated = useHydrated();
  const showDraft = hydrated && hasDraft;

  if (showDraft) {
    return (
      <Badge variant="light" color="primary">
        {draftLabel}
      </Badge>
    );
  }

  return <Badge {...appWizardMetaBadgeProps}>{newLabel}</Badge>;
}