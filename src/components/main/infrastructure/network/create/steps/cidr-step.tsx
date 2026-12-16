"use client";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { appBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import { PlusIcon, TrashBinIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useFormContext } from "react-hook-form";
import type { VcnCreateFormValues } from "../../lib/schema";
import VcnWizardStepIntro from "../vcn-wizard-step-intro";

export default function VcnCidrStep() {
  const t = useTranslations("network.wizard.cidr");
  const {
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<VcnCreateFormValues>();

  const blocks = watch("ipv4CidrBlocks") ?? [];
  const blockErrors = errors.ipv4CidrBlocks;

  const updateBlock = (index: number, value: string) => {
    const next = [...blocks];
    next[index] = value;
    setValue("ipv4CidrBlocks", next, { shouldDirty: true, shouldValidate: true });
  };

  const removeBlock = (index: number) => {
    if (blocks.length <= 1) {
      return;
    }
    setValue(
      "ipv4CidrBlocks",
      blocks.filter((_, i) => i !== index),
      { shouldDirty: true, shouldValidate: true },
    );
  };

  const addBlock = () => {
    setValue("ipv4CidrBlocks", [...blocks, ""], { shouldDirty: true });
  };

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <VcnWizardStepIntro title={t("title")} subtitle={t("subtitle")} />
      <p className="text-muted-foreground-xs">{t("overlapHint")}</p>
      <div className="space-y-3">
        {blocks.map((field, index) => (
          <Field key={`cidr-${index}`} data-invalid={Boolean(blockErrors?.[index])}>
            <FieldLabel>
              {index === 0 ? t("cidrLabel") : t("additionalCidrLabel", { index: index + 1 })}
            </FieldLabel>
            <div className="flex items-center gap-2">
              <Input
                value={field}
                onChange={(e) => updateBlock(index, e.target.value)}
                placeholder={t("cidrPlaceholder")}
                className="min-w-0 flex-1"
              />
              {blocks.length > 1 ? (
                <Button
                  type="button"
                  variant="brandOutline"
                  size="icon-sm"
                  className={appBrandOutlineButtonClass}
                  aria-label={t("removeCidr")}
                  onClick={() => removeBlock(index)}
                >
                  <TrashBinIcon className="size-4" aria-hidden />
                </Button>
              ) : null}
              {index === blocks.length - 1 ? (
                <Button
                  type="button"
                  variant="brandOutline"
                  size="sm"
                  className={`shrink-0 gap-1 px-2.5 ${appBrandOutlineButtonClass}`}
                  onClick={addBlock}
                >
                  <PlusIcon className="size-4 shrink-0" aria-hidden />
                  {t("addCidrShort")}
                </Button>
              ) : null}
            </div>
            <FieldError errors={[blockErrors?.[index]]} />
          </Field>
        ))}
      </div>
      <p className="text-muted-foreground-xs">{t("cidrHint")}</p>
    </div>
  );
}