"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { InfoCircleIcon } from "@/icons";
import { cn } from "@/utils";

interface WizardPrerequisiteHintProps {
  message: string;
  className?: string;
}

export default function WizardPrerequisiteHint({
  message,
  className,
}: WizardPrerequisiteHintProps) {
  return (
    <Alert variant="info" className={cn("mb-1 py-2", className)}>
      <InfoCircleIcon />
      <AlertDescription className="text-xs leading-snug text-gray-600 dark:text-gray-300">
        {message}
      </AlertDescription>
    </Alert>
  );
}