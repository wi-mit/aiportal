"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { VerticalDotsIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

interface TableRowActionsMenuProps {
  children: ReactNode;
  align?: "start" | "center" | "end";
  className?: string;
}

export default function TableRowActionsMenu({
  children,
  align = "end",
  className,
}: TableRowActionsMenuProps) {
  const t = useTranslations("common");

  return (
    <div
      className={cn("flex justify-end", className)}
      role="presentation"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="size-8 shrink-0 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
              aria-label={t("openRowActions")}
            >
              <VerticalDotsIcon className="size-5" />
            </Button>
          }
        />
        <DropdownMenuContent align={align} className="min-w-44 p-2">
          {children}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export const tableActionsHeader =
  "w-16 min-w-16 px-4 py-3 text-end text-sm font-medium text-muted-foreground";
