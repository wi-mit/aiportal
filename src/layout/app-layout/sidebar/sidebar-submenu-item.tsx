"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Link } from "@/i18n/navigation";
import { ChevronRightIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { isNavSubItemActive, subItemsContainActivePath } from "./active";
import { SubItem } from "./types";

interface SidebarSubmenuItemProps {
  subItem: SubItem;
  isActive: boolean;
  pathname: string;
  depth?: number;
}

export default function SidebarSubmenuItem({
  subItem,
  isActive,
  pathname,
  depth = 0,
}: SidebarSubmenuItemProps) {
  const t = useTranslations("sidebar");
  const [manualOpen, setManualOpen] = useState<boolean | null>(null);

  const children = subItem.subItems ?? [];

  if (subItem.separator) {
    return (
      <li className="w-full list-none" role="presentation">
        <div
          className="my-2 border-t border-gray-200 dark:border-gray-800"
          role="separator"
          aria-hidden
        />
      </li>
    );
  }

  if (children.length > 0) {
    const hasActiveChild = subItemsContainActivePath(children, pathname);
    const open = manualOpen ?? hasActiveChild;

    return (
      <li className="w-full">
        <Collapsible open={open} onOpenChange={setManualOpen}>
          <CollapsibleTrigger
            className={cn(
              "group menu-dropdown-item w-full cursor-pointer menu-dropdown-item-inactive",
            )}
          >
            <span className="min-w-0 flex-1 truncate text-start">
              {t(`items.${subItem.key}`)}
            </span>
            <ChevronRightIcon
              className={cn(
                "ms-auto size-4 shrink-0 text-gray-400 transition-transform duration-200",
                open && "rotate-90",
              )}
            />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul
              className={cn(
                "menu-submenu mt-1 space-y-0.5 border-s border-gray-200 ps-4 dark:border-gray-700",
                depth > 0 ? "ms-2" : "ms-0",
              )}
            >
              {children.map((child) => (
                <SidebarSubmenuItem
                  key={child.key}
                  subItem={child}
                  isActive={isNavSubItemActive(child.path, pathname)}
                  pathname={pathname}
                  depth={depth + 1}
                />
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      </li>
    );
  }

  const hasBadge = Boolean(subItem.new || subItem.pro || subItem.comingSoon);

  const label = (
    <>
      <span className="min-w-0 flex-1 truncate">{t(`items.${subItem.key}`)}</span>
      {hasBadge ? (
        <span className="ms-auto flex shrink-0 items-center gap-1">
          {subItem.new ? (
            <span
              className={cn(
                "menu-dropdown-badge",
                isActive
                  ? "menu-dropdown-badge-active"
                  : "menu-dropdown-badge-inactive",
              )}
            >
              {t("badges.new")}
            </span>
          ) : null}
          {subItem.pro ? (
            <span
              className={cn(
                "menu-dropdown-badge-pro",
                isActive
                  ? "menu-dropdown-badge-pro-active"
                  : "menu-dropdown-badge-pro-inactive",
              )}
            >
              {t("badges.pro")}
            </span>
          ) : null}
          {subItem.comingSoon ? (
            <span className="menu-dropdown-badge menu-dropdown-badge-inactive">
              {t("badges.comingSoon")}
            </span>
          ) : null}
        </span>
      ) : null}
    </>
  );

  if (subItem.comingSoon) {
    return (
      <li className="w-full">
        <span
          className={cn(
            "group menu-dropdown-item-text-only menu-dropdown-item-inactive cursor-default opacity-70",
          )}
          aria-disabled="true"
        >
          {label}
        </span>
      </li>
    );
  }

  if (!subItem.path) {
    return null;
  }

  return (
    <li className="w-full">
      <Link
        href={subItem.path}
        target={subItem.target}
        className={cn(
          "group menu-dropdown-item-text-only",
          isActive
            ? "menu-dropdown-item-active"
            : "menu-dropdown-item-inactive",
        )}
      >
        {label}
      </Link>
    </li>
  );
}
