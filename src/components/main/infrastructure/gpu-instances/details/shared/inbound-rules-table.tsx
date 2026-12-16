"use client";

import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { FirewallRuleMock } from "../../mock/types";

interface InboundRulesTableProps {
  rules: FirewallRuleMock[];
}

function formatPorts(rule: FirewallRuleMock) {
  if (rule.fromPort === rule.toPort || rule.toPort == null) {
    return rule.fromPort ?? "—";
  }
  return `${rule.fromPort ?? "—"}–${rule.toPort}`;
}

export default function InboundRulesTable({ rules }: InboundRulesTableProps) {
  const t = useTranslations("gpuInstances.details.networking.rules");

  if (!rules.length) {
    return (
      <p className="text-muted-foreground-sm px-1">{t("empty")}</p>
    );
  }

  return (
    <>
      <ul className="space-y-3 md:hidden">
        {rules.map((rule, idx) => (
          <li
            key={`${rule.protocol}-${rule.id}-${idx}`}
            className="space-y-2 rounded-md border border-gray-200 p-3 dark:border-gray-800"
          >
            <RuleMeta label={t("protocol")} value={rule.protocol.toUpperCase()} />
            <RuleMeta label={t("port")} value={String(formatPorts(rule))} />
            <RuleMeta
              label={t("source")}
              value={rule.sourceCidr ?? "—"}
              mono
            />
            <RuleMeta
              label={t("description")}
              value={rule.description || "—"}
            />
          </li>
        ))}
      </ul>

      <div className="hidden min-w-0 w-full overflow-x-auto md:block">
        <Table className="w-full min-w-xl table-fixed">
          <ListingTableHeaderRow>
            <TableCell isHeader className={cn(listingTableHeaderCellClass, "w-[18%]")}>
              {t("protocol")}
            </TableCell>
            <TableCell isHeader className={cn(listingTableHeaderCellClass, "w-[14%]")}>
              {t("port")}
            </TableCell>
            <TableCell isHeader className={cn(listingTableHeaderCellClass, "w-[28%]")}>
              {t("source")}
            </TableCell>
            <TableCell isHeader className={cn(listingTableHeaderCellClass, "w-[40%]")}>
              {t("description")}
            </TableCell>
          </ListingTableHeaderRow>
          <TableBody>
            {rules.map((rule, idx) => (
              <TableRow key={`${rule.protocol}-${rule.id}-${idx}`}>
                <TableCell className={cn(listingTableBodyCellClass, "uppercase")}>
                  {rule.protocol}
                </TableCell>
                <TableCell className={listingTableBodyCellClass}>
                  {formatPorts(rule)}
                </TableCell>
                <TableCell className={cn(listingTableBodyCellClass, "font-mono text-xs")}>
                  {rule.sourceCidr ?? "—"}
                </TableCell>
                <TableCell className={listingTableBodyCellClass}>
                  {rule.description || "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}

function RuleMeta({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-muted-foreground-xs shrink-0">{label}</span>
      <span
        className={cn(
          "min-w-0 text-end text-sm text-gray-800 dark:text-gray-200",
          mono && "font-mono text-xs",
        )}
      >
        {value}
      </span>
    </div>
  );
}
