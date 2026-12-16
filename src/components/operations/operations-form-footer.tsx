"use client";

import { Button } from "@/components/ui/button";
import { FloppyDiscIcon, RegenerateIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";

export default function OperationsFormFooter({
  dirty,
  onDiscard,
  onSave,
  saveDisabled,
  className,
}: {
  dirty: boolean;
  onDiscard: () => void;
  onSave: () => void;
  saveDisabled?: boolean;
  className?: string;
}) {
  const t = useTranslations("operations.common");

  return (
    <div
      className={cn(
        "mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-gray-200 pt-6 dark:border-gray-800",
        className,
      )}
    >
      <Button
        type="button"
        variant="ghost"
        disabled={!dirty}
        onClick={onDiscard}
        className="gap-2"
      >
        <RegenerateIcon className="size-4" />
        {t("actions.discard")}
      </Button>
      <Button
        type="button"
        disabled={!dirty || saveDisabled}
        onClick={onSave}
        className="min-w-36 gap-2"
      >
        <FloppyDiscIcon className="size-4" />
        {t("actions.save")}
      </Button>
    </div>
  );
}
