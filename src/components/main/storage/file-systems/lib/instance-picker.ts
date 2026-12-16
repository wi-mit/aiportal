import { useMemo } from "react";
import { useFileSystemStore } from "../hooks/use-file-system-store";
import type {
  FileSystemExportRecord,
  FileSystemInstancePickerRow,
  FileSystemRecord,
  MountTargetRecord,
} from "../mock/types";

export function buildInstancePickerRows(input: {
  fileSystems: FileSystemRecord[];
  exports: FileSystemExportRecord[];
  mountTargets: MountTargetRecord[];
  sourceFilter?: "all" | "aiportal" | "national_hypercloud";
}): FileSystemInstancePickerRow[] {
  const rows: FileSystemInstancePickerRow[] = [];
  for (const fs of input.fileSystems) {
    if (fs.lifecycleStatus !== "ACTIVE" && fs.lifecycleStatus !== "REGISTERED") {
      continue;
    }
    if (
      input.sourceFilter &&
      input.sourceFilter !== "all" &&
      fs.sourceProvider !== input.sourceFilter
    ) {
      continue;
    }
    for (const exportId of fs.exportIds) {
      const exp = input.exports.find((e) => e.id === exportId);
      if (!exp) {
        continue;
      }
      const mt = input.mountTargets.find((m) => m.id === exp.mountTargetId);
      const endpoint = fs.nfsEndpoint ?? mt?.privateIpv4 ?? "";
      rows.push({
        fileSystemId: fs.id,
        exportId: exp.id,
        name: fs.name,
        sourceProvider: fs.sourceProvider,
        exportPath: exp.exportPath,
        mountTargetId: exp.mountTargetId,
        nfsEndpoint: endpoint,
        regionId: fs.regionId,
        networkId: mt?.vcnId ?? "",
        accessMode: "read_write",
        connectionType: fs.connectionType,
        eligibility:
          fs.sourceProvider === "national_hypercloud" ? "unverified" : "eligible",
        eligibilityReason:
          fs.sourceProvider === "national_hypercloud"
            ? "Connectivity has not been verified."
            : undefined,
      });
    }
  }
  return rows;
}

/** Legacy compute mount key — file system id. */
export function pickerRowToFileShareId(row: FileSystemInstancePickerRow) {
  return row.fileSystemId;
}

export function resolveFileShareName(
  fileSystems: FileSystemRecord[],
  fileShareId: string,
): string {
  return fileSystems.find((f) => f.id === fileShareId)?.name ?? fileShareId;
}

export function useNfsPickerRows(sourceFilter: "all" | "aiportal" | "national_hypercloud" = "all") {
  const { fileSystems, exports, mountTargets, hydrated } = useFileSystemStore();
  const rows = useMemo(
    () =>
      buildInstancePickerRows({
        fileSystems,
        exports,
        mountTargets,
        sourceFilter,
      }),
    [exports, fileSystems, mountTargets, sourceFilter],
  );
  return { rows, hydrated };
}