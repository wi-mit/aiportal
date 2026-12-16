"use client";

import BrandLogoImage from "@/components/common/brand-logo-image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { LockIcon } from "@/icons";
import { useTranslations } from "next-intl";
import AccessPinForm from "./form";

/**
 * Full-screen PIN gate. The modal is controlled with `open` and no `onOpenChange`, so it cannot
 * be dismissed with Escape or an outside click; it goes away only when the page reloads unlocked.
 */
export default function AccessPinGate() {
  const t = useTranslations("accessPin");

  return (
    <main className="flex min-h-dvh items-start justify-center bg-brand-nav p-8">
      <BrandLogoImage priority width={200} height={40} className="h-10" />
      <Dialog open>
        <DialogContent showCloseButton={false} className="sm:max-w-sm">
          <DialogHeader className="items-center gap-2 text-center">
            <span className="mb-1 flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-300">
              <LockIcon className="size-6" aria-hidden />
            </span>
            <DialogTitle className="text-lg font-semibold text-gray-900 dark:text-white">
              {t("title")}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground-sm text-sm">
              {t("description")}
            </DialogDescription>
          </DialogHeader>
          <AccessPinForm />
        </DialogContent>
      </Dialog>
    </main>
  );
}
