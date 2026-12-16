"use client";

import { Button } from "@/components/ui/button";
import { RegenerateIcon } from "@/icons";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/utils";

interface ListingToolbarRefreshProps {
  refreshLabel: string;
  refreshHint?: string;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  outlineButtonClassName: string;
}

export default function ListingToolbarRefresh({
  refreshLabel,
  refreshHint,
  onClick,
  disabled,
  loading,
  outlineButtonClassName,
}: ListingToolbarRefreshProps) {
  return (
    <Button
      type="button"
      variant="outline"
      title={refreshHint}
      className={cn(outlineButtonClassName, "h-11 shrink-0 gap-2")}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading ? (
        <Spinner className="size-4" />
      ) : (
        <RegenerateIcon className="size-4" />
      )}
      {refreshLabel}
    </Button>
  );
}