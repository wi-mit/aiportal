"use client";

import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import {
  listingTableActionsHeaderClass,
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { DropdownMenuItem } from "@/components/ui/dropdown";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { getProvider } from "../mock/providers";
import type { AiModel } from "../mock/types";
import { canTryModel } from "../lib/model-helpers";
import ModelCapabilityBadge from "../shared/model-capability-badge";
import ModelStatusBadge from "../shared/model-status-badge";

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;
const rowInteractive =
  "cursor-pointer transition-colors hover:bg-brand-50/50 dark:hover:bg-brand-500/5";

interface ModelListTableProps {
  models: AiModel[];
  page: number;
  pageSize: number;
  totalFiltered: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export default function ModelListTable({
  models,
  page,
  pageSize,
  totalFiltered,
  onPageChange,
  onPageSizeChange,
}: ModelListTableProps) {
  const t = useTranslations("aiModels.catalog.table");
  const router = useRouter();

  return (
    <ListingTableShell
      pagination={{
        total: totalFiltered,
        page,
        pageSize,
        onPageChange,
        onPageSizeChange,
      }}
    >
      <Table className="min-w-3xl">
        <ListingTableHeaderRow>
          <TableCell isHeader className={headerCell}>
            {t("model")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("provider")}
          </TableCell>
          <TableCell isHeader className={headerCell}>
              {t("capabilities")}
            </TableCell>
          <TableCell isHeader className={headerCell}>
            {t("availability")}
          </TableCell>
          <TableCell isHeader className={listingTableActionsHeaderClass}>
            {t("actions")}
          </TableCell>
        </ListingTableHeaderRow>
        <TableBody>
          {models.map((model) => {
            const provider = getProvider(model.providerId);
            const tryEnabled = canTryModel(model);
            return (
              <TableRow
                key={model.id}
                className={rowInteractive}
                tabIndex={0}
                role="link"
                onClick={() => router.push(`/ai-models/${model.id}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    router.push(`/ai-models/${model.id}`);
                  }
                }}
              >
                <TableCell className={cell}>
                  <div>
                    <p className="font-semibold text-brand-emphasis">
                      {model.name}
                    </p>
                    <p className="text-xs text-gray-500">{model.id}</p>
                  </div>
                </TableCell>
                <TableCell className={cell}>{provider?.name}</TableCell>
                <TableCell className={cell}>
                  <div className="flex flex-wrap gap-1">
                    {model.capabilities.map((cap) => (
                      <ModelCapabilityBadge key={cap} capability={cap} />
                    ))}
                  </div>
                </TableCell>
                <TableCell className={cell}>
                  <ModelStatusBadge
                    status={model.availabilityStatus}
                    sharedInferenceAvailable={model.sharedInferenceAvailable}
                  />
                </TableCell>
                <TableCell className={`${cell} text-end`}>
                  <TableRowActionsMenu>
                    <DropdownMenuItem
                      render={<Link href={`/ai-models/${model.id}`} />}
                    >
                      {t("view")}
                    </DropdownMenuItem>
                    {tryEnabled ? (
                      <DropdownMenuItem
                        render={
                          <Link href={`/ai-models/playground?model=${model.id}`} />
                        }
                      >
                        {t("try")}
                      </DropdownMenuItem>
                    ) : null}
                  </TableRowActionsMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </ListingTableShell>
  );
}
