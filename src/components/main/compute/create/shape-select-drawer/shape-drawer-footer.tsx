"use client";

import { appBrandOutlineButtonClass, appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

interface ShapeDrawerFooterProps {
  canConfirm: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ShapeDrawerFooter({
  canConfirm,
  onCancel,
  onConfirm,
}: ShapeDrawerFooterProps) {
  const t = useTranslations("compute.wizard.shapeDrawer");

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-gray-200 pt-4 dark:border-gray-800">
      <Button type="button" variant="outline" className={appBrandOutlineButtonClass} onClick={onCancel}>
        {t("cancel")}
      </Button>
      <Button
        type="button"
        variant="brand"
        className={appPrimaryButtonClass}
        disabled={!canConfirm}
        onClick={onConfirm}
      >
        {t("selectShape")}
      </Button>
    </div>
  );
}