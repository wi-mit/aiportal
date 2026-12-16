"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import FileSystemWizardStepIntro from "../file-system-wizard-step-intro";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/utils";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { listComputeCompartments } from "@/components/main/compute/lib/compartments";
import { idsToSelectItems } from "../../lib/select-items";
import { DEFAULT_SECURITY_GROUPS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { MOCK_ORGANIZATION } from "@/components/main/infrastructure/network/mock/seed";
import { DEMO_REGION_ID, DEMO_VCN_ID } from "@/lib/demo-tenancy";
import { useNetworkStore } from "@/components/main/infrastructure/network/hooks/use-network-store";
import { getSubnetsForVpc } from "@/components/main/infrastructure/gpu-instances/lib/network-configuration";
import type { MountTargetRecord } from "../../mock/types";
import type { FileSystemCreateFormValues } from "../../lib/schema";
import TagsInlineEditor from "../../shared/tags-inline-editor";
import ResourceLockField from "../resource-lock-field";

export default function FileSystemMountTargetStep({
  mountTargets,
}: {
  mountTargets: MountTargetRecord[];
}) {
  const t = useTranslations("fileSystems.wizard");
  const tStep = useTranslations("fileSystems.wizard.mountTarget");
  const { vcns } = useNetworkStore();
  const { register, control, watch, setValue } = useFormContext<FileSystemCreateFormValues>();
  const compartments = listComputeCompartments();
  const mode = watch("mountTargetMode");
  const vcnId = watch("vcnId");
  const regionId = DEMO_REGION_ID;
  const subnets = vcnId ? getSubnetsForVpc(vcnId, regionId) : [];
  const useNsg = watch("useNsg");

  const mountTargetItems = useMemo(
    () =>
      idsToSelectItems(
        mountTargets.map((mt) => ({
          id: mt.id,
          label: `${mt.name} — ${mt.privateIpv4 ?? mt.id}`,
        })),
      ),
    [mountTargets],
  );
  const compartmentItems = useMemo(
    () => idsToSelectItems(compartments.map((c) => ({ id: c.id, label: c.label }))),
    [compartments],
  );
  const vcnItems = useMemo(
    () =>
      idsToSelectItems(
        vcns
          .filter(
            (v) =>
              v.id === DEMO_VCN_ID &&
              v.organizationId === MOCK_ORGANIZATION.id &&
              v.regionIds.includes(regionId) &&
              v.status === "ACTIVE",
          )
          .map((vpc) => ({ id: vpc.id, label: vpc.displayName })),
      ),
    [regionId, vcns],
  );
  const subnetItems = useMemo(
    () => idsToSelectItems(subnets.map((s) => ({ id: s.id, label: s.displayName }))),
    [subnets],
  );
  const nsgItems = useMemo(
    () =>
      idsToSelectItems(DEFAULT_SECURITY_GROUPS.map((sg) => ({ id: sg.id, label: sg.name }))),
    [],
  );

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <FileSystemWizardStepIntro title={tStep("title")} subtitle={tStep("subtitle")} />
      <Controller
        control={control}
        name="mountTargetMode"
        render={({ field }) => (
          <div className="mb-4 flex flex-wrap gap-2">
            {(["existing", "new"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => field.onChange(m)}
                className={cn(
                  "rounded-md border px-3 py-2 text-sm",
                  field.value === m
                    ? "border-brand-500 bg-brand-50 text-brand-emphasis"
                    : "border-gray-200 dark:border-gray-800",
                )}
              >
                {m === "existing" ? t("existingMountTarget") : t("newMountTarget")}
              </button>
            ))}
          </div>
        )}
      />

      {mode === "existing" ? (
        <label className="mb-4 block space-y-2">
          {t("existingMountTarget")}
          <Controller
            control={control}
            name="existingMountTargetId"
            render={({ field }) => (
              <Select
                items={mountTargetItems}
                value={field.value ?? ""}
                onValueChange={(v) => v && field.onChange(v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("selectMountTarget")} />
                </SelectTrigger>
                <SelectContent>
                  {mountTargetItems.map((mt) => (
                    <SelectItem key={mt.value} value={mt.value}>
                      {mt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </label>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>{t("newMountTargetName")}</Label>
            <Input placeholder="ai-storage-mt-01" {...register("newMountTargetName")} />
          </div>
          <div className="space-y-2">
            <Label>{t("compartment")}</Label>
            <Controller
              control={control}
              name="mountTargetCompartmentId"
              render={({ field }) => (
                <Select
                  items={compartmentItems}
                  value={field.value ?? ""}
                  onValueChange={(v) => v && field.onChange(v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("compartment")} />
                  </SelectTrigger>
                  <SelectContent>
                    {compartmentItems.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>{t("vcn")}</Label>
              <Select
                items={vcnItems}
                value={vcnId ?? ""}
                onValueChange={(v) => {
                  if (v) {
                    setValue("vcnId", v);
                    setValue("subnetId", "");
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("vcn")} />
                </SelectTrigger>
                <SelectContent>
                  {vcnItems.map((vpc) => (
                    <SelectItem key={vpc.value} value={vpc.value}>
                      {vpc.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("subnet")}</Label>
              <Controller
                control={control}
                name="subnetId"
                render={({ field }) => (
                  <Select
                    items={subnetItems}
                    value={field.value ?? ""}
                    onValueChange={(v) => v && field.onChange(v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("subnet")} />
                    </SelectTrigger>
                    <SelectContent>
                      {subnetItems.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <p className="font-medium">{t("useNsg")}</p>
            <Controller
              control={control}
              name="useNsg"
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>
          {useNsg ? (
            <Controller
              control={control}
              name="nsgIds"
              render={({ field }) => (
                <Select
                  items={nsgItems}
                  value={field.value[0] ?? ""}
                  onValueChange={(v) => field.onChange(v ? [v] : [])}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("selectNsg")} />
                  </SelectTrigger>
                  <SelectContent>
                    {nsgItems.map((sg) => (
                      <SelectItem key={sg.value} value={sg.value}>
                        {sg.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>{t("privateIp")}</Label>
              <Input placeholder={t("autoAssign")} {...register("privateIpv4Manual")} />
            </div>
            <div className="space-y-2">
              <Label>{t("hostname")}</Label>
              <Input placeholder="training-nfs" {...register("hostname")} />
            </div>
          </div>
          <TagsInlineEditor fieldName="mountTargetTags" />
          <ResourceLockField name="mountTargetResourceLock" />
        </div>
      )}
    </div>
  );
}