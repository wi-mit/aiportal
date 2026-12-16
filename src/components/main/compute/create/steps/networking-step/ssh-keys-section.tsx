"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { AlertIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { buildDemoSshKeyPair, downloadTextFile } from "../../../lib/demo-ssh-key";
import type { ComputeInstanceFormValues } from "../../../lib/schema";
import { COMPUTE_WIZARD_FIELD_IDS } from "../../compute-wizard-scroll";

const SSH_MODES = ["generate", "upload", "paste", "none"] as const;

export default function SshKeysSection() {
  const t = useTranslations("compute.wizard.networking");
  const tWizard = useTranslations("compute.wizard");
  const {
    control,
    register,
    setValue,
    formState: { errors },
  } = useFormContext<ComputeInstanceFormValues>();
  const sshKeyMode = useWatch({ control, name: "sshKeyMode" });
  const instanceName = useWatch({ control, name: "instanceName" });
  const generatedRef = useRef(false);

  useEffect(() => {
    if (sshKeyMode !== "generate" || generatedRef.current) {
      return;
    }
    const pair = buildDemoSshKeyPair();
    setValue("sshPublicKeyPaste", pair.publicKey, { shouldDirty: false });
    generatedRef.current = true;
  }, [sshKeyMode, setValue]);

  const onDownloadKeys = () => {
    const pair = buildDemoSshKeyPair();
    const base = instanceName?.trim() || "compute-instance";
    downloadTextFile(`${base}-key`, pair.privateKey);
    downloadTextFile(`${base}-key.pub`, pair.publicKey);
  };

  return (
    <section className="space-y-3 border-t border-gray-100 pt-5 dark:border-gray-800">
      <SectionIntro heading={t("sshTitle")} description={t("sshDescription")} />
      <Controller
        control={control}
        name="sshKeyMode"
        render={({ field }) => (
          <RadioGroup
            value={field.value === "existing" ? "generate" : field.value}
            onValueChange={(v) => {
              if (
                v === "generate" ||
                v === "upload" ||
                v === "paste" ||
                v === "none"
              ) {
                field.onChange(v);
                if (v === "generate") {
                  generatedRef.current = false;
                }
              }
            }}
            className="space-y-2"
          >
            {SSH_MODES.map((mode) => {
              const id = `ssh-mode-${mode}`;
              return (
                <div key={mode} className="flex items-center gap-2.5">
                  <RadioGroupItem value={mode} id={id} />
                  <label htmlFor={id} className="cursor-pointer text-sm font-medium">
                    {t(
                      (
                        {
                          generate: "sshModeGenerate",
                          upload: "sshModeUpload",
                          paste: "sshModePaste",
                          none: "sshModeNone",
                        } as const
                      )[mode],
                    )}
                  </label>
                </div>
              );
            })}
          </RadioGroup>
        )}
      />

      {sshKeyMode === "generate" ? (
        <div className="space-y-2 ps-1">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onDownloadKeys}>
              {t("sshDownloadPrivate")}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={onDownloadKeys}>
              {t("sshDownloadPublic")}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground-xs">{t("sshGenerateHint")}</p>
        </div>
      ) : null}

      {sshKeyMode === "upload" ? (
        <Field>
          <FieldLabel>{t("sshUploadLabel")}</FieldLabel>
          <Input
            type="file"
            accept=".pub,text/plain"
            className="text-sm"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) {
                return;
              }
              void file.text().then((text) => {
                setValue("sshPublicKeyPaste", text.trim(), { shouldDirty: true });
              });
            }}
          />
        </Field>
      ) : null}

      {sshKeyMode === "paste" || sshKeyMode === "upload" ? (
        <Field
          id={COMPUTE_WIZARD_FIELD_IDS.sshPublicKeyPaste}
          data-invalid={Boolean(errors.sshPublicKeyPaste)}
        >
          <FieldLabel>
            {sshKeyMode === "upload" ? t("sshModeUpload") : t("sshModePaste")}
          </FieldLabel>
          <Textarea
            rows={3}
            aria-invalid={Boolean(errors.sshPublicKeyPaste)}
            placeholder={t("sshPastePlaceholder")}
            {...register("sshPublicKeyPaste")}
          />
          <FieldError errors={[errors.sshPublicKeyPaste]} />
        </Field>
      ) : null}

      {sshKeyMode === "none" ? (
        <Alert variant="warning">
          <AlertIcon aria-hidden />
          <AlertDescription>{tWizard("errors.sshKeyWarning")}</AlertDescription>
        </Alert>
      ) : null}
    </section>
  );
}

function SectionIntro({ heading, description }: { heading: string; description: string }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-brand-emphasis">{heading}</h3>
      <p className="mt-1 text-xs text-muted-foreground-sm">{description}</p>
    </div>
  );
}