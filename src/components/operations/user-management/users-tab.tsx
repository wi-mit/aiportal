"use client";

import { Badge } from "@/components/ui/badge";
import { appCompactOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import TableRowActionsMenu from "@/components/common/table-row-actions-menu";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown";
import {
  ChevronDownIcon,
  ChevronUpDownIcon,
  ChevronUpIcon,
  PencilIcon,
  PlusIcon,
  RegenerateIcon,
  SearchIcon,
  TrashBinIcon,
} from "@/icons";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { formatTimestamp, type UserRecord } from "./data";

type SortKey = "user" | "role" | "status" | "lastAccessed" | "firstLogin";
type Sort = { key: SortKey; direction: "asc" | "desc" } | null;

type UsersTabProps = {
  users: UserRecord[];
  onNewUser: () => void;
  onEditUser: (user: UserRecord) => void;
  onDeleteUser: (user: UserRecord) => void;
};

const inputClassName =
  "h-10 rounded-md border-gray-200 bg-gray-50 dark:bg-gray-900 pl-9 text-gray-700 shadow-none focus:bg-white";

function sortValue(user: UserRecord, key: SortKey): string | number {
  switch (key) {
    case "user":
      return user.name.toLowerCase();
    case "role":
      return user.role;
    case "status":
      return "active";
    case "lastAccessed":
      return user.lastAccessedAt?.getTime() ?? 0;
    case "firstLogin":
      return user.firstLoginAt?.getTime() ?? 0;
  }
}

export default function UsersTab({
  users,
  onNewUser,
  onEditUser,
  onDeleteUser,
}: UsersTabProps) {
  const t = useTranslations("userManagement");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>(null);

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = users.filter((user) =>
      term ? user.name.toLowerCase().includes(term) : true,
    );
    if (!sort) return filtered;
    const factor = sort.direction === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const left = sortValue(a, sort.key);
      const right = sortValue(b, sort.key);
      if (left < right) return -1 * factor;
      if (left > right) return 1 * factor;
      return 0;
    });
  }, [users, query, sort]);

  const toggleSort = (key: SortKey) => {
    setSort((current) => {
      if (!current || current.key !== key) return { key, direction: "asc" };
      if (current.direction === "asc") return { key, direction: "desc" };
      return null;
    });
  };

  const reset = () => {
    setQuery("");
    setSort(null);
  };

  const columns: { key: SortKey; label: string }[] = [
    { key: "user", label: t("columns.user") },
    { key: "role", label: t("columns.role") },
    { key: "status", label: t("columns.status") },
    { key: "lastAccessed", label: t("columns.lastAccessed") },
    { key: "firstLogin", label: t("columns.firstLogin") },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
          <Input
            value={query}
            placeholder={t("search")}
            onChange={(event) => setQuery(event.target.value)}
            className={inputClassName}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            className={cn(
              appCompactOutlineButtonClass,
              "border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700",
            )}
            aria-label={t("refresh")}
            onClick={reset}
          >
            <RegenerateIcon className="size-4" />
          </Button>
          <Button
            type="button"
            onClick={onNewUser}
            className="h-10 gap-2 px-4 text-white "
          >
            <PlusIcon className="size-4" />
            {t("newUser")}
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-md border border-gray-200 bg-white">
        <Table>
          <TableHeader className="bg-gray-50">
            <TableRow>
              {columns.map((column) => {
                const direction = sort?.key === column.key ? sort.direction : null;
                const active = direction !== null;
                const Icon =
                  direction === null
                    ? ChevronUpDownIcon
                    : direction === "asc"
                      ? ChevronUpIcon
                      : ChevronDownIcon;
                return (
                  <TableCell
                    key={column.key}
                    isHeader
                    aria-sort={
                      direction === null
                        ? undefined
                        : direction === "asc"
                          ? "ascending"
                          : "descending"
                    }
                    className="border-b border-gray-200 px-5 py-3 text-start"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort(column.key)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-800"
                    >
                      {column.label}
                      <Icon
                        className={cn(
                          "size-3.5",
                          active ? "text-gray-700" : "text-gray-400",
                        )}
                      />
                    </button>
                  </TableCell>
                );
              })}
              <TableCell
                isHeader
                className="border-b border-gray-200 px-5 py-3 text-end text-xs font-semibold text-gray-500"
              >
                {t("columns.actions")}
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((user) => (
              <TableRow key={user.id} className="border-b border-gray-100 last:border-0">
                <TableCell className="px-5 py-4">
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-gray-800">{user.name}</span>
                    <span className="text-xs text-gray-500">{user.email}</span>
                  </div>
                </TableCell>
                <TableCell className="px-5 py-4">
                  <Badge variant="light" color="gray" size="sm">
                    {t(`roles.${user.role}`)}
                  </Badge>
                </TableCell>
                <TableCell className="px-5 py-4">
                  <Badge variant="light" color="success" size="sm">
                    {t("status.active")}
                  </Badge>
                </TableCell>
                <TableCell className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                  {formatTimestamp(user.lastAccessedAt, t("never"))}
                </TableCell>
                <TableCell className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                  {formatTimestamp(user.firstLoginAt, t("never"))}
                </TableCell>
                <TableCell className="px-5 py-4 text-end">
                  <TableRowActionsMenu>
                    <DropdownMenuItem onClick={() => onEditUser(user)}>
                      <PencilIcon className="size-4" />
                      {t("menu.edit")}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => onDeleteUser(user)}
                    >
                      <TrashBinIcon className="size-4" />
                      {t("menu.delete")}
                    </DropdownMenuItem>
                  </TableRowActionsMenu>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="px-5 py-10 text-center text-sm text-gray-500">
                  {t("empty")}
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
        <div className="border-t border-gray-200 px-5 py-3 text-xs text-gray-500">
          {t("displaying", { shown: rows.length, total: users.length })}
        </div>
      </div>
    </div>
  );
}
