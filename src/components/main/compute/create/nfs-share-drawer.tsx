"use client";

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
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/utils";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  pickerRowToFileShareId,
  useNfsPickerRows,
} from "@/components/main/storage/file-systems/lib/instance-picker";
import FileSystemSourceBadge from "@/components/main/storage/file-systems/shared/source-badge";

export interface NfsDraft {
  fileShareId: string;
  guestMountPoint: string;
  accessMode: "read_write" | "read_only";
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingMountPoints: string[];
  onAdd: (mount: NfsDraft) => void;
}

type SourceFilter = "all" | "aiportal" | "national_hypercloud";

export default function NfsShareDrawer({
  open,
  onOpenChange,
  existingMountPoints,
  onAdd,
}: Props) {
  const t = useTranslations("compute.wizard");
  const tFs = useTranslations("fileSystems.listing");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const { rows } = useNfsPickerRows(sourceFilter);
  const [selectedKey, setSelectedKey] = useState("");
  const [mountPoint, setMountPoint] = useState("/mnt/");
  const [accessMode, setAccessMode] = useState<"read_write" | "read_only">("read_write");
  const [error, setError] = useState<string | null>(null);

  const rowByKey = useMemo(() => {
    const map = new Map<string, (typeof rows)[number]>();
    for (const row of rows) {
      map.set(`${row.fileSystemId}:${row.exportId}`, row);
    }
    return map;
  }, [rows]);

  const selectedRow = selectedKey ? rowByKey.get(selectedKey) : undefined;

  const onConfirm = () => {
    if (!selectedRow) {
      setError(tFs("selectFileSystem"));
      return;
    }
    if (selectedRow.eligibility === "ineligible") {
      setError(selectedRow.eligibilityReason ?? tFs("ineligible"));
      return;
    }
    const path = mountPoint.trim();
    if (!path.startsWith("/") || path === "/") {
      setError(tFs("invalidMountPoint"));
      return;
    }
    if (existingMountPoints.includes(path)) {
      setError(tFs("duplicateMountPoint"));
      return;
    }
    onAdd({
      fileShareId: pickerRowToFileShareId(selectedRow),
      guestMountPoint: path,
      accessMode,
    });
    setSelectedKey("");
    setMountPoint("/mnt/");
    setError(null);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{t("attachNfs")}</SheetTitle>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-4 py-4">
          <div className="flex flex-wrap gap-2">
            {(["all", "aiportal", "national_hypercloud"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setSourceFilter(f);
                  setSelectedKey("");
                }}
                className={cn(
                  "rounded-md border px-2 py-1 text-xs",
                  sourceFilter === f
                    ? "border-brand-500 bg-brand-50 text-brand-emphasis"
                    : "border-gray-200 dark:border-gray-800",
                )}
              >
                {f === "all"
                  ? tFs("allSources")
                  : f === "aiportal"
                    ? tFs("aiportal")
                    : tFs("nationalHypercloud")}
              </button>
            ))}
          </div>
          {rows.length === 0 ? (
            <p className="text-muted-foreground-sm">{tFs("noExternalStorage")}</p>
          ) : (
            <>
              <div className="space-y-2">
                <Label>{tFs("selectFileSystem")}</Label>
                <Select
                  value={selectedKey}
                  onValueChange={(v) => {
                    if (v) {
                      setSelectedKey(v);
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={tFs("selectFileSystem")} />
                  </SelectTrigger>
                  <SelectContent>
                    {rows.map((row) => {
                      const key = `${row.fileSystemId}:${row.exportId}`;
                      return (
                        <SelectItem
                          key={key}
                          value={key}
                          disabled={row.eligibility === "ineligible"}
                        >
                          {row.name} — {row.exportPath}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              {selectedRow ? (
                <div className="rounded-lg border border-gray-200 p-3 text-sm dark:border-gray-800">
                  <FileSystemSourceBadge source={selectedRow.sourceProvider} />
                  <p className="mt-2 font-mono text-xs">{selectedRow.exportPath}</p>
                  <p className="text-muted-foreground-xs">{selectedRow.nfsEndpoint || tFs("notAvailable")}</p>
                  {selectedRow.eligibilityReason ? (
                    <p className="mt-1 text-brand-purple-700 text-xs">{selectedRow.eligibilityReason}</p>
                  ) : null}
                </div>
              ) : null}
              <div className="space-y-2">
                <Label>{tFs("guestMountPoint")}</Label>
                <Input value={mountPoint} onChange={(e) => setMountPoint(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>{tFs("accessMode")}</Label>
                <Select
                  value={accessMode}
                  onValueChange={(v) => setAccessMode(v as typeof accessMode)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="read_write">{tFs("readWrite")}</SelectItem>
                    <SelectItem value="read_only">{tFs("readOnly")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <p className="text-muted-foreground-xs">{tFs("mountRequestNote")}</p>
            </>
          )}
          {error ? <p className="text-sm text-brand-magenta-600">{error}</p> : null}
        </div>
        {rows.length ? (
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {tFs("cancel")}
            </Button>
            <Button type="button" variant="brand" onClick={onConfirm}>
              {tFs("addFileShare")}
            </Button>
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}