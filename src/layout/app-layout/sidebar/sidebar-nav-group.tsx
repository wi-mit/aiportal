"use client";

import AppSidebarToggle from "@/components/common/app-sidebar-toggle";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
} from "@/components/ui/sidebar";
import { HorizontalDotsIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import SidebarMenuItem from "./sidebar-menu-item";
import { MenuType, NavItem } from "./types";

interface SidebarNavGroupProps {
  labelKey: string;
  menuType: MenuType;
  items: NavItem[];
  openSubmenu: { type: MenuType; index: number } | null;
  showContent: boolean;
  pathname: string;
  onToggleSubmenu: (index: number, menuType: MenuType) => void;
  /** First section: Service group label + sidebar toggle on one row (desktop). */
  sectionChrome?: boolean;
}

export default function SidebarNavGroup({
  labelKey,
  menuType,
  items,
  openSubmenu,
  showContent,
  pathname,
  onToggleSubmenu,
  sectionChrome = false,
}: SidebarNavGroupProps) {
  const t = useTranslations("sidebar");

  const labelRow = sectionChrome ? (
    <div
      className={cn(
        "flex h-8 w-full items-center gap-2",
        showContent ? "justify-between" : "justify-center",
      )}
    >
      {showContent ? (
        <SidebarGroupLabel className="mb-0 h-auto shrink-0 p-0 text-xs font-semibold tracking-wide text-gray-500 uppercase dark:text-gray-400">
          {t(labelKey)}
        </SidebarGroupLabel>
      ) : null}
      <AppSidebarToggle
        className={cn(
          "hidden shrink-0 xl:flex",
          showContent && "ms-auto",
        )}
      />
    </div>
  ) : (
    <SidebarGroupLabel
      className={cn(
        "mb-3 flex h-auto p-0 text-xs font-semibold tracking-wide text-gray-500 uppercase",
        !showContent ? "xl:justify-center" : "justify-start",
      )}
    >
      {showContent ? t(labelKey) : <HorizontalDotsIcon />}
    </SidebarGroupLabel>
  );

  return (
    <SidebarGroup className="px-0 py-0">
      {labelRow}
      <SidebarMenu className="gap-1">
        {items.map((nav, index) => (
          <SidebarMenuItem
            key={nav.key}
            nav={nav}
            isOpen={openSubmenu?.type === menuType && openSubmenu?.index === index}
            showContent={showContent}
            pathname={pathname}
            onToggle={() => onToggleSubmenu(index, menuType)}
          />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}