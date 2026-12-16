"use client";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import type { ComputeInstanceFormValues } from "../../../lib/schema";
import ComputeWizardStepIntro from "../../compute-wizard-step-intro";
import AttachFileShareDialog from "./attach-file-share-dialog";
import BootVolumeSection from "./boot-volume-section";
import FileShareTable from "./file-share-table";
import { COMPUTE_WIZARD_FIELD_IDS } from "../../compute-wizard-scroll";

export default function ComputeStorageStep() {
  const t = useTranslations("compute.wizard");
  const tStep = useTranslations("compute.wizard.storage");
  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext<ComputeInstanceFormValues>();
  const mounts = useWatch({ control, name: "nfsMounts" });
  const compartmentId = useWatch({ control, name: "compartmentId" });
  const [attachOpen, setAttachOpen] = useState(false);

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <ComputeWizardStepIntro title={tStep("title")} subtitle={tStep("subtitle")} />
      <div className="space-y-8">
        <BootVolumeSection />

        <section
          id={COMPUTE_WIZARD_FIELD_IDS.nfsMounts}
          className="space-y-3"
          data-invalid={Boolean(errors.nfsMounts)}
        >
          <div>
            <h3 className="text-sm font-semibold text-brand-emphasis">{tStep("fileShareTitle")}</h3>
            <p className="mt-1 text-xs text-muted-foreground-sm">{tStep("fileShareDescription")}</p>
          </div>
          <div>
            <Button type="button" variant="brand" size="sm" onClick={() => setAttachOpen(true)}>
              {t("attachFileShare")}
            </Button>
          </div>
          <FileShareTable
            mounts={mounts ?? []}
            onRemove={(idx) =>
              setValue(
                "nfsMounts",
                (mounts ?? []).filter((_, i) => i !== idx),
                { shouldDirty: true },
              )
            }
          />
          <FieldError errors={[errors.nfsMounts]} />
        </section>
      </div>

      <AttachFileShareDialog
        open={attachOpen}
        onOpenChange={setAttachOpen}
        compartmentId={compartmentId}
        existingMountPoints={(mounts ?? []).map((m) => m.guestMountPoint)}
        attachedShareIds={(mounts ?? []).map((m) => m.fileShareId)}
        onAttach={(mount) =>
          setValue("nfsMounts", [...(mounts ?? []), mount], { shouldDirty: true })
        }
      />
    </div>
  );
}