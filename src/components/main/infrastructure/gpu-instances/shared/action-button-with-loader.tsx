"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/utils";
import type { ComponentProps } from "react";

type ActionButtonWithLoaderProps = ComponentProps<typeof Button> & {
  pending?: boolean;
  pendingLabel: string;
};

export default function ActionButtonWithLoader({
  pending,
  pendingLabel,
  children,
  disabled,
  className,
  ...props
}: ActionButtonWithLoaderProps) {
  return (
    <Button
      {...props}
      disabled={disabled || pending}
      aria-busy={pending}
      className={cn(className)}
    >
      {pending ? (
        <>
          <Spinner className="size-4 shrink-0" />
          <span>{pendingLabel}</span>
        </>
      ) : (
        children
      )}
    </Button>
  );
}