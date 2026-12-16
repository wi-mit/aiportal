"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MicrosoftIcon } from "@/icons";
import { useState } from "react";
import AccountTile from "./account-tile";
import { DUMMY_ENTRA_ACCOUNT } from "./data";
import type { EntraIdDialogProps } from "./types";

export default function EntraIdDialog({
  open,
  onOpenChange,
  onContinue,
}: EntraIdDialogProps) {
  const [selected, setSelected] = useState(true);
  const [isContinuing, setIsContinuing] = useState(false);

  const handleContinue = () => {
    if (!selected || isContinuing) return;
    setIsContinuing(true);
    onContinue();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setIsContinuing(false);
        onOpenChange(next);
      }}
    >
      <DialogContent
        className="max-w-[440px] gap-5 bg-white p-8 dark:bg-white dark:text-gray-800"
        showCloseButton
      >
        <DialogHeader className="gap-3">
          <div className="flex items-center gap-2">
            <MicrosoftIcon className="size-5" />
            <span className="text-sm font-semibold text-gray-700">
              Microsoft
            </span>
          </div>
          <DialogTitle className="text-2xl font-semibold text-gray-900 dark:text-gray-900">
            Sign in with Intra ID
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500">
            Sign in with your organization account for GITEX. Continue to open
            the customer portal.
          </DialogDescription>
        </DialogHeader>

        <AccountTile
          account={DUMMY_ENTRA_ACCOUNT}
          selected={selected}
          onSelect={() => setSelected(true)}
        />

        <DialogFooter className="mx-0 mb-0 rounded-none bg-transparent p-0">
          <Button
            type="button"
            className="h-11 w-full rounded-md text-base font-semibold sm:w-auto sm:min-w-32"
            disabled={!selected || isContinuing}
            onClick={handleContinue}
          >
            {isContinuing ? "Signing in..." : "Continue"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
