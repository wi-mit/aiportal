"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { CheckCircleIcon, XIcon } from "@/icons";
import { useTranslations } from "next-intl";

interface ManageSuccessBannerProps {
  open: boolean;
  onDismiss: () => void;
}

export default function ManageSuccessBanner({
  open,
  onDismiss,
}: ManageSuccessBannerProps) {
  const t = useTranslations("manageElasticInstances.banner");

  if (!open) {
    return null;
  }

  return (
    <Alert
      variant="success"
      className="relative mb-6 rounded-md border-brand-cyan-200 bg-brand-cyan-50 px-4 py-4 pe-12 dark:border-brand-cyan-500/30"
    >
      <CheckCircleIcon className="size-5 text-brand-cyan-600 dark:text-brand-cyan-400" />
      <AlertTitle className="text-sm font-semibold text-brand-cyan-900 dark:text-brand-cyan-300">
        {t("title")}
      </AlertTitle>
      <AlertDescription className="text-sm text-brand-cyan-800 dark:text-brand-cyan-400/90">
        {t("description")}{" "}
        <Link
          href="/elastic-compute/manage-instances"
          className="font-medium text-brand-500 underline-offset-2 hover:underline dark:text-brand-200"
        >
          {t("viewInstance")}
        </Link>
      </AlertDescription>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        className="absolute end-3 top-3 text-brand-cyan-700 hover:bg-brand-cyan-100 dark:text-brand-cyan-400"
        onClick={onDismiss}
        aria-label={t("dismiss")}
      >
        <XIcon className="size-4" />
      </Button>
    </Alert>
  );
}
