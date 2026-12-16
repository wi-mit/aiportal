"use client";

import SectionCard from "@/components/common/section-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import AttachedVolumesTable from "../shared/attached-volumes-table";
import { DatabaseIcon, PlusIcon } from "@/icons";
import { Link } from "@/i18n/navigation";
import { bootVolumeIdForInstance } from "@/components/main/infrastructure/storage/lib/records";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useGpuInstancesStore } from "../../hooks/use-gpu-instances-store";
import { STORAGE_TYPES } from "../../mock/catalog";
import type { AttachedVolumeRecord, GpuInstanceRecord } from "../../mock/types";
import MetricSummaryCard from "../shared/metric-summary-card";
import DetailPairGrid from "../shared/detail-pair-grid";
import {
  gpuCompactOutlineActionClass,
  gpuCompactPrimaryActionClass,
  gpuOutlineActionClass,
  gpuPrimaryActionClass,
} from "../../shared/gpu-button-classes";

interface StorageTabProps {
  record: GpuInstanceRecord;
}

export default function StorageTab({ record }: StorageTabProps) {
  const t = useTranslations("gpuInstances.details.storage");
  const { addRuntimeVolume, detachRuntimeVolume, resizeBootDisk } = useGpuInstancesStore();

  const bootType = STORAGE_TYPES.find((s) => s.id === record.form.bootDiskTypeId);
  const volumes = useMemo(
    () => (record.runtimeVolumes ?? record.form.additionalVolumes.map((v) => ({ ...v, attachmentStatus: "attached" as const }))),
    [record.form.additionalVolumes, record.runtimeVolumes],
  );
  const attached = volumes.filter((v) => v.attachmentStatus !== "detached");

  const totalGb =
    record.form.bootDiskSizeGb +
    attached.reduce((sum, v) => sum + v.sizeGb, 0);

  const [addOpen, setAddOpen] = useState(false);
  const [resizeOpen, setResizeOpen] = useState(false);
  const [detachTarget, setDetachTarget] = useState<AttachedVolumeRecord | null>(null);
  const [addName, setAddName] = useState("");
  const [addSize, setAddSize] = useState("100");
  const [addTypeId, setAddTypeId] = useState(STORAGE_TYPES[0]?.id ?? "");
  const [newBootSize, setNewBootSize] = useState(String(record.form.bootDiskSizeGb));
  const [addError, setAddError] = useState<string | null>(null);

  const canMutate = record.status === "running" || record.status === "stopped";

  const submitAdd = () => {
    const size = Number(addSize);
    if (!addName.trim() || !Number.isFinite(size) || size < 10) {
      setAddError(t("add.errors.invalid"));
      return;
    }
    const volume: AttachedVolumeRecord = {
      id: `vol-${Date.now().toString(36)}`,
      source: "NEW",
      name: addName.trim(),
      sizeGb: size,
      storageTypeId: addTypeId,
      deleteOnTermination: false,
      attachmentMode: "READ_WRITE",
      mountPath: `/data/${addName.trim().toLowerCase().replace(/\s+/g, "-")}`,
      autoMount: true,
      attachmentStatus: "attached",
    };
    addRuntimeVolume(record.id, volume);
    setAddOpen(false);
    setAddName("");
    setAddSize("100");
    setAddError(null);
  };

  const submitResize = () => {
    const size = Number(newBootSize);
    if (!Number.isFinite(size) || size < record.form.bootDiskSizeGb) {
      return;
    }
    resizeBootDisk(record.id, size);
    setResizeOpen(false);
  };

  const confirmDetach = () => {
    if (!detachTarget) {
      return;
    }
    detachRuntimeVolume(record.id, detachTarget.id);
    setDetachTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricSummaryCard
          icon={<DatabaseIcon className="size-5" />}
          label={t("summary.total")}
          primary={`${totalGb} GB`}
          secondary={t("summary.demo")}
        />
        <MetricSummaryCard
          icon={<DatabaseIcon className="size-5" />}
          label={t("summary.boot")}
          primary={`${record.form.bootDiskSizeGb} GB`}
          secondary={bootType?.label}
        />
        <MetricSummaryCard
          icon={<DatabaseIcon className="size-5" />}
          label={t("summary.volumes")}
          primary={String(attached.length)}
          secondary={t("summary.attached")}
        />
      </div>

      <SectionCard
        title={t("boot.title")}
        description={t("boot.description")}
        headerAside={
          canMutate ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={gpuCompactOutlineActionClass}
              onClick={() => {
                setNewBootSize(String(record.form.bootDiskSizeGb));
                setResizeOpen(true);
              }}
            >
              {t("boot.resize")}
            </Button>
          ) : null
        }
      >
        <DetailPairGrid
          pairs={[
            {
              label: t("boot.name"),
              value: (
                <Link
                  href={`/infrastructure/storage/volumes/${bootVolumeIdForInstance(record.id)}`}
                  className="text-brand-emphasis hover:underline"
                >
                  {record.form.bootDiskName || t("boot.defaultName")}
                </Link>
              ),
            },
            { label: t("boot.size"), value: `${record.form.bootDiskSizeGb} GB` },
            { label: t("boot.type"), value: bootType?.label ?? "—" },
            {
              label: t("boot.encryption"),
              value: record.form.diskEncryptionEnabled ? t("boot.on") : t("boot.off"),
            },
          ]}
        />
      </SectionCard>

      <SectionCard
        title={t("volumes.title")}
        description={t("volumes.description")}
        headerAside={
          canMutate ? (
            <Button
              type="button"
              size="sm"
              className={gpuCompactPrimaryActionClass}
              onClick={() => setAddOpen(true)}
            >
              <PlusIcon className="size-4" />
              {t("volumes.add")}
            </Button>
          ) : null
        }
      >
        {attached.length ? (
          <AttachedVolumesTable
            volumes={attached}
            canMutate={canMutate}
            onDetach={(vol) => setDetachTarget(vol)}
          />
        ) : (
          <p className="text-muted-foreground-sm">{t("volumes.empty")}</p>
        )}
      </SectionCard>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("add.title")}</DialogTitle>
            <DialogDescription>{t("add.description")}</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel>{t("add.name")}</FieldLabel>
            <Input value={addName} onChange={(e) => setAddName(e.target.value)} />
          </Field>
          <Field>
            <FieldLabel>{t("add.size")}</FieldLabel>
            <Input
              type="number"
              min={10}
              value={addSize}
              onChange={(e) => setAddSize(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel>{t("add.type")}</FieldLabel>
            <Select
              value={addTypeId}
              onValueChange={(v) => v && setAddTypeId(v)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STORAGE_TYPES.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          {addError ? <FieldError>{addError}</FieldError> : null}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className={gpuOutlineActionClass}
              onClick={() => setAddOpen(false)}
            >
              {t("add.cancel")}
            </Button>
            <Button type="button" className={gpuPrimaryActionClass} onClick={submitAdd}>
              {t("add.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={resizeOpen} onOpenChange={setResizeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("resize.title")}</DialogTitle>
            <DialogDescription>{t("resize.description")}</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel>{t("resize.size")}</FieldLabel>
            <Input
              type="number"
              min={record.form.bootDiskSizeGb}
              value={newBootSize}
              onChange={(e) => setNewBootSize(e.target.value)}
            />
          </Field>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className={gpuOutlineActionClass}
              onClick={() => setResizeOpen(false)}
            >
              {t("resize.cancel")}
            </Button>
            <Button type="button" className={gpuPrimaryActionClass} onClick={submitResize}>
              {t("resize.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detachTarget != null} onOpenChange={() => setDetachTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("detach.title")}</DialogTitle>
            <DialogDescription>{t("detach.body", { name: detachTarget?.name ?? "" })}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className={gpuOutlineActionClass}
              onClick={() => setDetachTarget(null)}
            >
              {t("detach.cancel")}
            </Button>
            <Button type="button" variant="destructive" onClick={confirmDetach}>
              {t("detach.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}