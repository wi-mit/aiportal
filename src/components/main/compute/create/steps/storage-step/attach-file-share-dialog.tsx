"use client";

import NetworkAccessMethodCard from "@/components/main/infrastructure/gpu-instances/shared/network-access-method-card";
import { idsToSelectItems } from "@/components/main/storage/file-systems/lib/select-items";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LockIcon, UsersIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useState } from "react";
import { listComputeCompartments, getCompartmentLabel } from "../../../lib/compartments";
import {
  getNfsFileShareById,
  listAdminNfsFileShares,
} from "../../../lib/nfs-file-share-catalog";
import type { ComputeInstanceFormValues } from "../../../lib/schema";

export type FileShareMountDraft = ComputeInstanceFormValues["nfsMounts"][number];

const DEFAULT_FILE_SHARE_ID = "nfs-demo-checkpoints";

interface AttachFileShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  compartmentId: string;
  existingMountPoints: string[];
  attachedShareIds: string[];
  onAttach: (mount: FileShareMountDraft) => void;
}

function compartmentLabel(id: string) {
  const row = listComputeCompartments().find((c) => c.id === id);
  if (!row) {
    return getCompartmentLabel(id);
  }
  return row.parentHint ? `${row.label} (${row.parentHint})` : row.label;
}

export default function AttachFileShareDialog({
  open,
  onOpenChange,
  compartmentId,
  existingMountPoints,
  attachedShareIds,
  onAttach,
}: AttachFileShareDialogProps) {
  const t = useTranslations("compute.wizard.storage");
  const tWizard = useTranslations("compute.wizard");
  const attachedKey = attachedShareIds.join(",");
  const attachedSet = useMemo(
    () => new Set(attachedKey ? attachedKey.split(",") : []),
    [attachedKey],
  );

  const resolveDefaultShareId = useCallback(
    (targetCompartmentId: string) => {
      const available = listAdminNfsFileShares({
        compartmentId: targetCompartmentId || undefined,
      }).filter((s) => !attachedSet.has(s.id));
      return available.some((s) => s.id === DEFAULT_FILE_SHARE_ID)
        ? DEFAULT_FILE_SHARE_ID
        : "";
    },
    [attachedSet],
  );

  const [shareCompartmentId, setShareCompartmentId] = useState(compartmentId);
  const [fileShareId, setFileShareId] = useState(() => resolveDefaultShareId(compartmentId));
  const [mountPoint, setMountPoint] = useState("/mnt/");
  const [accessMode, setAccessMode] = useState<"read_write" | "read_only">("read_write");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setShareCompartmentId(compartmentId);
      setFileShareId(resolveDefaultShareId(compartmentId));
      setMountPoint("/mnt/");
      setAccessMode("read_write");
      setError(null);
    }
  }, [compartmentId, open, resolveDefaultShareId]);

  const compartmentItems = useMemo(
    () =>
      idsToSelectItems(
        listComputeCompartments().map((c) => ({
          id: c.id,
          label: compartmentLabel(c.id),
        })),
      ),
    [],
  );

  const shares = useMemo(
    () =>
      listAdminNfsFileShares({
        compartmentId: shareCompartmentId || undefined,
      }),
    [shareCompartmentId],
  );

  const shareItems = useMemo(
    () =>
      idsToSelectItems(
        shares
          .filter((s) => !attachedSet.has(s.id))
          .map((s) => ({ id: s.id, label: s.name })),
      ),
    [attachedSet, shares],
  );

  const selectedShare = fileShareId ? getNfsFileShareById(fileShareId) : undefined;

  const onConfirm = () => {
    if (!fileShareId) {
      setError(t("fileShareRequired"));
      return;
    }
    const path = mountPoint.trim();
    if (!path.startsWith("/") || path === "/") {
      setError(t("invalidMountPoint"));
      return;
    }
    if (existingMountPoints.includes(path)) {
      setError(t("duplicateMountPoint"));
      return;
    }
    onAttach({
      fileShareId,
      guestMountPoint: path,
      accessMode,
    });
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex h-full flex-col gap-0 overflow-hidden p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        <SheetHeader className="shrink-0 px-6 pt-6 pe-14 pb-4">
          <SheetTitle>{tWizard("attachFileShare")}</SheetTitle>
        </SheetHeader>
        <div className="custom-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto px-6 pb-6">
          <p className="text-xs text-muted-foreground-sm">{t("adminCatalogNote")}</p>
          <Field>
            <FieldLabel>{t("shareCompartmentLabel")}</FieldLabel>
            <Select
              items={compartmentItems}
              value={shareCompartmentId}
              onValueChange={(v) => {
                if (v) {
                  setShareCompartmentId(v);
                  setFileShareId(resolveDefaultShareId(v));
                }
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {compartmentItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>{t("fileShareSelectLabel")}</FieldLabel>
            <Select
              items={shareItems}
              value={fileShareId}
              onValueChange={(v) => v && setFileShareId(v)}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("fileShareSelectPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {shareItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          {selectedShare ? (
            <div className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-800">
              <p className="font-mono text-xs text-muted-foreground-sm">
                {selectedShare.serverHost}:{selectedShare.exportPath}
              </p>
              {selectedShare.interconnectLabel ? (
                <p className="mt-1 text-xs text-brand-cyan-700 dark:text-brand-cyan-300">
                  {selectedShare.interconnectLabel}
                </p>
              ) : null}
              {selectedShare.description ? (
                <p className="mt-1 text-xs text-muted-foreground-xs">{selectedShare.description}</p>
              ) : null}
            </div>
          ) : null}
          <Field>
            <FieldLabel>{t("mountPointLabel")}</FieldLabel>
            <Input
              value={mountPoint}
              onChange={(e) => setMountPoint(e.target.value)}
              placeholder="/mnt/training-data"
            />
            <p className="mt-1 text-xs text-muted-foreground-xs">{t("mountAtBootHint")}</p>
          </Field>
          <div className="space-y-2">
            <FieldLabel>{t("accessTypeLabel")}</FieldLabel>
            <NetworkAccessMethodCard
              selected={accessMode === "read_write"}
              title={t("accessReadWrite")}
              description={t("accessReadWriteDesc")}
              icon={<UsersIcon className="size-5" aria-hidden />}
              onSelect={() => setAccessMode("read_write")}
            />
            <NetworkAccessMethodCard
              selected={accessMode === "read_only"}
              title={t("accessReadOnly")}
              description={t("accessReadOnlyDesc")}
              icon={<LockIcon className="size-5" aria-hidden />}
              onSelect={() => setAccessMode("read_only")}
            />
          </div>
          {error ? <p className="text-sm text-brand-magenta-600">{error}</p> : null}
        </div>
        <SheetFooter className="mt-0 shrink-0 border-t border-gray-200 px-6 py-4 dark:border-gray-800">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("cancel")}
          </Button>
          <Button type="button" variant="brand" onClick={onConfirm} disabled={shareItems.length === 0}>
            {tWizard("attachFileShare")}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}