"use client";

import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown";
import {
  AlertIcon,
  CloudShellIcon,
  DocIcon,
  EyeIcon,
  PencilIcon,
  PlayIcon,
  RegenerateIcon,
  StopIcon,
  TrashBinIcon,
} from "@/icons";
import { useTranslations } from "next-intl";
import type { InstanceLifecycleStatus } from "../mock/types";

export type InstanceRowAction =
  | "view"
  | "connect"
  | "start"
  | "stop"
  | "restart"
  | "editName"
  | "provisioning"
  | "viewFailure"
  | "delete";

interface InstanceRowActionsProps {
  status: InstanceLifecycleStatus;
  pendingApproval?: boolean;
  onAction: (action: InstanceRowAction) => void;
}

function isBusy(status: InstanceLifecycleStatus) {
  return (
    status === "starting" ||
    status === "stopping" ||
    status === "restarting" ||
    status === "deleting"
  );
}

export default function InstanceRowActions({
  status,
  pendingApproval = false,
  onAction,
}: InstanceRowActionsProps) {
  const t = useTranslations("gpuInstances.listing.table");
  const busy = isBusy(status) || pendingApproval;
  const isRunning = status === "running";
  const isStopped = status === "stopped";
  const isProvisioning = status === "provisioning";
  const isFailed = status === "failed";

  const stopMenu = (fn: () => void) => (event: React.MouseEvent) => {
    event.stopPropagation();
    fn();
  };

  return (
    <TableRowActionsMenu>
      <DropdownMenuItem onClick={stopMenu(() => onAction("view"))}>
        <EyeIcon className="size-4" />
        {t("view")}
      </DropdownMenuItem>

      {isRunning ? (
        <DropdownMenuItem disabled={busy} onClick={stopMenu(() => onAction("connect"))}>
          <CloudShellIcon className="size-4" />
          {t("connect")}
        </DropdownMenuItem>
      ) : null}

      <DropdownMenuSeparator />

      {isStopped ? (
        <DropdownMenuItem disabled={busy} onClick={stopMenu(() => onAction("start"))}>
          <PlayIcon className="size-4" />
          {t("start")}
        </DropdownMenuItem>
      ) : null}

      {isRunning ? (
        <DropdownMenuItem disabled={busy} onClick={stopMenu(() => onAction("stop"))}>
          <StopIcon className="size-4" />
          {t("stop")}
        </DropdownMenuItem>
      ) : null}

      {isRunning ? (
        <DropdownMenuItem disabled={busy} onClick={stopMenu(() => onAction("restart"))}>
          <RegenerateIcon className="size-4" />
          {t("restart")}
        </DropdownMenuItem>
      ) : null}

      {isProvisioning ? (
        <DropdownMenuItem onClick={stopMenu(() => onAction("provisioning"))}>
          <DocIcon className="size-4" />
          {t("viewProvisioning")}
        </DropdownMenuItem>
      ) : null}

      {isFailed ? (
        <DropdownMenuItem onClick={stopMenu(() => onAction("viewFailure"))}>
          <AlertIcon className="size-4" />
          {t("viewFailure")}
        </DropdownMenuItem>
      ) : null}

      <DropdownMenuSeparator />

      <DropdownMenuItem disabled={busy} onClick={stopMenu(() => onAction("editName"))}>
        <PencilIcon className="size-4" />
        {t("editDisplayName")}
      </DropdownMenuItem>

      <DropdownMenuSeparator />

      <DropdownMenuItem
        variant="destructive"
        disabled={busy || isProvisioning}
        onClick={stopMenu(() => onAction("delete"))}
      >
        <TrashBinIcon className="size-4" />
        {t("delete")}
      </DropdownMenuItem>
    </TableRowActionsMenu>
  );
}