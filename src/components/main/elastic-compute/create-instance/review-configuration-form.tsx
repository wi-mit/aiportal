"use client";

import ChoiceTileField from "@/components/common/choice-tile-field";
import QuantityField from "@/components/common/quantity-field";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ComputeCpuIcon, ServerStackIcon, CheckCircleIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { defaultComputeType } from "./data";

const fieldLabel =
  "text-sm font-medium text-muted-foreground";

export default function ReviewConfigurationForm() {
  const t = useTranslations("createElasticInstance.review");
  const [computeType, setComputeType] = useState(defaultComputeType);
  const [gpuCount, setGpuCount] = useState(1);
  const [vcpu, setVcpu] = useState(16);
  const [memory, setMemory] = useState(128);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="instance-name" className={fieldLabel}>
            {t("instanceName")}
          </Label>
          <Input
            id="instance-name"
            defaultValue="llm-inference-03"
            className="h-11 rounded-md border-gray-200 focus-visible:border-brand-500 focus-visible:ring-brand-500/20"
          />
        </div>

        <div className="space-y-2">
          <Label className={fieldLabel}>{t("projectRegion")}</Label>
          <Select defaultValue="GITEX Production-uae">
            <SelectTrigger className="h-11 w-full rounded-md">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="GITEX Production-uae">GITEX Production / DeFiTech DSO Dubai</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <ChoiceTileField
        label={t("computeType")}
        value={computeType}
        onValueChange={setComputeType}
        headerAction={
          <Button type="button" variant="link" size="sm" className="h-auto p-0">
            {t("editComputeSizing")}
          </Button>
        }
        options={[
          {
            value: "gpu",
            title: t("computeGpu"),
            description: t("computeGpuHint"),
            icon: <ComputeCpuIcon />,
          },
          {
            value: "cpu",
            title: t("computeCpu"),
            description: t("computeCpuHint"),
            icon: <ServerStackIcon />,
          },
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className={fieldLabel}>{t("gpuModel")}</Label>
          <Select defaultValue="a100-80">
            <SelectTrigger className="h-11 w-full rounded-md">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="a100-80">NVIDIA A100 · 80 GB</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <QuantityField
          label={t("gpuCount")}
          value={gpuCount}
          unit="GPU"
          min={1}
          max={8}
          onChange={setGpuCount}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <QuantityField
          label={t("vcpu")}
          value={vcpu}
          unit="vCPU"
          min={4}
          max={128}
          onChange={setVcpu}
        />
        <QuantityField
          label={t("memory")}
          value={memory}
          unit="GB"
          min={16}
          max={512}
          onChange={setMemory}
        />
        <div className="space-y-2">
          <Label className={fieldLabel}>{t("bootVolume")}</Label>
          <Select defaultValue="200-ssd">
            <SelectTrigger className="h-11 w-full rounded-md">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="200-ssd">200 GB · SSD</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className={fieldLabel}>{t("operatingSystem")}</Label>
          <Select defaultValue="ubuntu-2204">
            <SelectTrigger className="h-11 w-full rounded-md">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ubuntu-2204">Ubuntu 22.04 LTS</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className={fieldLabel}>{t("networkSsh")}</Label>
          <Select defaultValue="GITEX Production-private">
            <SelectTrigger className="h-11 w-full rounded-md">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="GITEX Production-private">
                GITEX Production-private / dev-team-key
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Alert
        variant="success"
        className="rounded-md border-brand-cyan-200 bg-brand-cyan-50 px-4 py-4 dark:border-brand-cyan-500/30"
      >
        <CheckCircleIcon className="size-5 text-brand-cyan-600 dark:text-brand-cyan-400" />
        <AlertTitle className="text-sm font-semibold text-brand-cyan-800 dark:text-brand-cyan-300">
          {t("capacityPassedTitle")}
        </AlertTitle>
        <AlertDescription className="text-sm text-brand-cyan-700 dark:text-brand-cyan-400/90">
          {t("capacityPassedDetail")}
        </AlertDescription>
      </Alert>
    </div>
  );
}
