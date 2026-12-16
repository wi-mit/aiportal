"use client";

import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown";
import {
  AlertIcon,
  DocIcon,
  EyeIcon,
  // PencilIcon,
  PlayIcon,
  RegenerateIcon,
  StopIcon,
  TrashBinIcon,
} from "@/icons";
import { useTranslations } from "next-intl";
import type { ComputeLifecycleStatus } from "../mock/types";

export type ComputeInstanceRowAction =
  | "view"
  | "viewConfiguration"
  | "maintenance"
  | "createConfiguration"
  | "start"
  | "stop"
  | "restart"
  | "provisioning"
  | "viewFailure"
  | "delete";

interface ComputeInstanceRowActionsProps {
  status: ComputeLifecycleStatus;
  pendingApproval?: boolean;
  showViewConfiguration?: boolean;
  onAction: (action: ComputeInstanceRowAction) => void;
}

function isBusy(status: ComputeLifecycleStatus) {
  return (
    status === "STARTING" ||
    status === "STOPPING" ||
    status === "RESTARTING" ||
    status === "DELETING"
  );
}

export default function ComputeInstanceRowActions({
  status,
  pendingApproval = false,
  showViewConfiguration = false,
  onAction,
}: ComputeInstanceRowActionsProps) {
  const t = useTranslations("compute.listing.actions");
  const tTable = useTranslations("compute.listing.table");
  const busy = isBusy(status) || pendingApproval;
  const isRunning = status === "RUNNING";
  const isStopped = status === "STOPPED";
  const isProvisioning = status === "PROVISIONING";
  const isFailed = status === "FAILED";

  const stopMenu = (fn: () => void) => (event: React.MouseEvent) => {
    event.stopPropagation();
    fn();
  };

  return (
    <TableRowActionsMenu>
      <DropdownMenuItem onClick={stopMenu(() => onAction("view"))}>
        <EyeIcon className="size-4" />
        {t("viewDetails")}
      </DropdownMenuItem>

      {showViewConfiguration ? (
        <DropdownMenuItem onClick={stopMenu(() => onAction("viewConfiguration"))}>
          <DocIcon className="size-4" />
          {t("viewConfiguration")}
        </DropdownMenuItem>
      ) : null}

      {/* <DropdownMenuItem onClick={stopMenu(() => onAction("maintenance"))}>
        <PencilIcon className="size-4" />
        {t("maintenance")}
      </DropdownMenuItem>

      <DropdownMenuItem onClick={stopMenu(() => onAction("createConfiguration"))}>
        <DocIcon className="size-4" />
        {t("createConfiguration")}
      </DropdownMenuItem> */}

      <DropdownMenuSeparator />

      {isStopped ? (
        <DropdownMenuItem disabled={busy} onClick={stopMenu(() => onAction("start"))}>
          <PlayIcon className="size-4" />
          {tTable("start")}
        </DropdownMenuItem>
      ) : null}

      {isRunning ? (
        <DropdownMenuItem disabled={busy} onClick={stopMenu(() => onAction("stop"))}>
          <StopIcon className="size-4" />
          {tTable("stop")}
        </DropdownMenuItem>
      ) : null}

      {isRunning ? (
        <DropdownMenuItem disabled={busy} onClick={stopMenu(() => onAction("restart"))}>
          <RegenerateIcon className="size-4" />
          {tTable("restart")}
        </DropdownMenuItem>
      ) : null}

      {isProvisioning ? (
        <DropdownMenuItem onClick={stopMenu(() => onAction("provisioning"))}>
          <DocIcon className="size-4" />
          {tTable("viewProvisioning")}
        </DropdownMenuItem>
      ) : null}

      {isFailed ? (
        <DropdownMenuItem onClick={stopMenu(() => onAction("viewFailure"))}>
          <AlertIcon className="size-4" />
          {tTable("viewFailure")}
        </DropdownMenuItem>
      ) : null}

      <DropdownMenuSeparator />

      <DropdownMenuItem
        variant="destructive"
        disabled={busy || isProvisioning}
        onClick={stopMenu(() => onAction("delete"))}
      >
        <TrashBinIcon className="size-4" />
        {tTable("delete")}
      </DropdownMenuItem>
    </TableRowActionsMenu>
  );
}