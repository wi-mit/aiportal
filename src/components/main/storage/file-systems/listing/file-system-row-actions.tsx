"use client";

import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { FileSystemRecord } from "../mock/types";

interface FileSystemRowActionsProps {
  row: FileSystemRecord;
  onRequestDelete: () => void;
  onRequestStop?: () => void;
}

export default function FileSystemRowActions({
  row,
  onRequestDelete,
  onRequestStop,
}: FileSystemRowActionsProps) {
  const t = useTranslations("fileSystems.listing");
  const router = useRouter();
  const awaitingApproval = Boolean(row.pendingApproval);
  const isProvisioning = row.lifecycleStatus === "PROVISIONING";
  const canStop = isProvisioning && !awaitingApproval;
  const canDelete = row.sourceProvider === "aiportal" && !awaitingApproval;

  return (
    <TableRowActionsMenu>
      <DropdownMenuItem onClick={() => router.push(`/storage/file-systems/${row.id}`)}>
        {t("actionView")}
      </DropdownMenuItem>

      {isProvisioning ? (
        <DropdownMenuItem
          onClick={() => router.push(`/storage/file-systems/${row.id}/provisioning`)}
        >
          {t("actionViewProvisioning")}
        </DropdownMenuItem>
      ) : null}

      {canStop ? (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => onRequestStop?.()}>{t("actionStop")}</DropdownMenuItem>
        </>
      ) : null}

      {row.sourceProvider === "aiportal" ? (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={!canDelete}
            className="text-brand-magenta-600"
            onClick={() => onRequestDelete()}
          >
            {t("actionDelete")}
          </DropdownMenuItem>
        </>
      ) : (
        <DropdownMenuItem disabled>{t("actionExternal")}</DropdownMenuItem>
      )}
    </TableRowActionsMenu>
  );
}