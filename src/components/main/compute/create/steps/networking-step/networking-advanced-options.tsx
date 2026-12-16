"use client";

import { idsToSelectItems } from "@/components/main/storage/file-systems/lib/select-items";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { DEFAULT_SECURITY_GROUPS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { getSecurityGroupsForNetwork } from "@/components/main/infrastructure/gpu-instances/lib/network-configuration";
import { MOCK_ORGANIZATION } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { ChevronDownIcon, InfoCircleIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { shapeHasPerformantNetworking } from "../../../lib/network-step-utils";
import { getComputeShape } from "../../../catalog/compute-shapes";
import type { ComputeInstanceFormValues } from "../../../lib/schema";
import { COMPUTE_WIZARD_FIELD_IDS } from "../../compute-wizard-scroll";

export default function NetworkingAdvancedOptions({
  effectiveVpcId,
}: {
  effectiveVpcId: string | undefined;
}) {
  const t = useTranslations("compute.wizard.networking");
  const [open, setOpen] = useState(false);
  const {
    control,
    register,
    setValue,
    formState: { errors },
  } = useFormContext<ComputeInstanceFormValues>();
  const shapeId = useWatch({ control, name: "shapeId" });
  const useNsg = useWatch({ control, name: "useNsg" });
  const shape = getComputeShape(shapeId);
  const showPerformant = shapeHasPerformantNetworking(shape);

  const nsgItems = useMemo(() => {
    if (!effectiveVpcId) {
      return [];
    }
    return idsToSelectItems(
      getSecurityGroupsForNetwork(
        MOCK_ORGANIZATION.id,
        effectiveVpcId,
        DEFAULT_SECURITY_GROUPS,
      ).map((g) => ({ id: g.id, label: g.name })),
    );
  }, [effectiveVpcId]);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-md border border-gray-200 bg-white px-4 py-3 text-start text-sm font-semibold text-gray-800 transition-colors duration-200 hover:border-brand-300 motion-reduce:transition-none dark:border-gray-800 dark:bg-transparent dark:text-white/90 dark:hover:border-brand-500/40",
        )}
      >
        <span>{t("advancedSummary")}</span>
        <ChevronDownIcon
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </CollapsibleTrigger>
      <CollapsibleContent
        panelAnimation="content-stable"
        className="mt-3 space-y-4 rounded-md border border-gray-200 px-4 py-4 dark:border-gray-800"
      >
        {showPerformant ? (
          <div className="flex items-start gap-2 rounded-md border border-brand-cyan-200 bg-brand-cyan-50 px-3 py-2.5 text-sm text-gray-800 dark:border-brand-cyan-500/30 dark:bg-brand-cyan-500/10 dark:text-white/90">
            <InfoCircleIcon className="mt-0.5 size-4 shrink-0 text-brand-cyan-500" aria-hidden />
            <p className="text-muted-foreground-sm">{t("performantNetworkingHint")}</p>
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-4">
          <FieldLabel htmlFor="use-nsg">{t("useNsg")}</FieldLabel>
          <Controller
            control={control}
            name="useNsg"
            render={({ field }) => (
              <Switch
                id="use-nsg"
                checked={field.value}
                onCheckedChange={(checked) => {
                  field.onChange(checked);
                  if (!checked) {
                    setValue("nsgIds", [], { shouldDirty: true });
                  }
                }}
              />
            )}
          />
        </div>
        {useNsg ? (
          <Field
            id={COMPUTE_WIZARD_FIELD_IDS.nsgIds}
            data-invalid={Boolean(errors.nsgIds)}
          >
            <FieldLabel>{t("nsgLabel")}</FieldLabel>
            <Controller
              control={control}
              name="nsgIds"
              render={({ field }) => (
                <Select
                  items={nsgItems}
                  value={field.value[0] ?? ""}
                  onValueChange={(v) => field.onChange(v ? [v] : [])}
                  disabled={!effectiveVpcId || nsgItems.length === 0}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        effectiveVpcId ? t("selectNsg") : t("nsgEmpty")
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {nsgItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={[errors.nsgIds]} />
          </Field>
        ) : null}

        <div className="flex items-center justify-between gap-4">
          <FieldLabel htmlFor="private-dns">{t("privateDns")}</FieldLabel>
          <Controller
            control={control}
            name="privateDnsEnabled"
            render={({ field }) => (
              <Switch
                id="private-dns"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
        </div>

        <Field>
          <FieldLabel htmlFor="fqdn">{t("fqdnLabel")}</FieldLabel>
          <Input id="fqdn" placeholder={t("fqdnPlaceholder")} {...register("fqdn")} />
        </Field>
      </CollapsibleContent>
    </Collapsible>
  );
}