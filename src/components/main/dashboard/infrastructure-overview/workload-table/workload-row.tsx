"use client";

import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown";
import { TableCell, TableRow } from "@/components/ui/table";
import { CloudShellIcon, EyeIcon, RegenerateIcon } from "@/icons";
import { Link, useRouter } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { WorkloadRow } from "../data";
import WorkloadLoadCell from "./load-cell";

const rowCell =
  "px-5 py-4 align-middle text-sm text-gray-700 dark:text-gray-300";

export interface WorkloadTableRowProps {
  row: WorkloadRow;
  statusLabel: string;
}

export default function WorkloadTableRow({
  row,
  statusLabel,
}: WorkloadTableRowProps) {
  const t = useTranslations("infrastructureOverview.workloads");
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const detailsHref = `/compute/instances/${row.computeInstanceId}`;
  const terminalHref = `${detailsHref}?tab=access`;

  const openTerminal = () => {
    router.push(terminalHref);
  };

  const refreshInstance = () => {
    if (refreshing) {
      return;
    }
    setRefreshing(true);
    window.setTimeout(() => setRefreshing(false), 700);
  };

  return (
    <TableRow className="border-b border-gray-200 last:border-b-0 dark:border-gray-800">
      <TableCell className={rowCell}>
        <Badge
          variant="light"
          color="operational"
          size="sm"
          className="rounded-full px-2.5"
        >
          <span
            className="size-1.5 shrink-0 rounded-full bg-brand-magenta-500"
            aria-hidden
          />
          {statusLabel}
        </Badge>
      </TableCell>
      <TableCell className={rowCell}>
        <Link
          href={detailsHref}
          className="font-semibold text-brand-500 hover:text-brand-emphasis-muted dark:hover:text-brand-300"
        >
          {row.instanceName}
        </Link>
      </TableCell>
      <TableCell className={cn(rowCell, "text-gray-600 dark:text-gray-400")}>
        {row.resources}
      </TableCell>
      <TableCell className={rowCell}>
        <WorkloadLoadCell value={row.computeLoad} />
      </TableCell>
      <TableCell className={rowCell}>
        <WorkloadLoadCell value={row.vramLoad} />
      </TableCell>
      <TableCell className={cn(rowCell, "relative z-10 text-end")}>
        <div
          className="flex items-center justify-end gap-1"
          role="presentation"
          onClick={(event) => event.stopPropagation()}
        >
          <Button
            variant="link"
            size="sm"
            nativeButton={false}
            render={<Link href={terminalHref} />}
            className="h-auto px-2 py-1 text-sm font-medium text-brand-emphasis"
          >
            {t("terminal")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="text-brand-500 hover:bg-brand-500/10 hover:text-brand-emphasis-muted"
            aria-label={t("refreshInstance")}
            disabled={refreshing}
            onClick={refreshInstance}
          >
            <RegenerateIcon className={cn("size-4", refreshing && "animate-spin")} />
          </Button>
          <TableRowActionsMenu>
            <DropdownMenuItem onClick={() => router.push(detailsHref)}>
              <EyeIcon className="size-4" />
              {t("actions.view")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={openTerminal}>
              <CloudShellIcon className="size-4" />
              {t("actions.connect")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={refreshInstance}>
              <RegenerateIcon className="size-4" />
              {t("refreshInstance")}
            </DropdownMenuItem>
          </TableRowActionsMenu>
        </div>
      </TableCell>
    </TableRow>
  );
}
