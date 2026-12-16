"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { SidebarMenuItem as UiSidebarMenuItem } from "@/components/ui/sidebar";
import { Link } from "@/i18n/navigation";
import { ChevronDownIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import {
  isNavSubItemActive,
  isPathActive,
  subItemsContainActivePath,
} from "./active";
import SidebarSubmenuItem from "./sidebar-submenu-item";
import { NavItem } from "./types";

interface SidebarMenuItemProps {
  nav: NavItem;
  isOpen: boolean;
  showContent: boolean;
  pathname: string;
  onToggle: () => void;
}

export default function SidebarMenuItem({
  nav,
  isOpen,
  showContent,
  pathname,
  onToggle,
}: SidebarMenuItemProps) {
  const t = useTranslations("sidebar");

  const hasSubItems = Boolean(nav.subItems?.length);
  const hasActiveChild = subItemsContainActivePath(nav.subItems, pathname);
  const isDirectActive = isPathActive(nav.path, pathname);
  const isItemActive = hasSubItems
    ? isOpen || hasActiveChild
    : isDirectActive;
  const isPanelOpen = showContent && isOpen;

  const itemClass = cn(
    "group menu-item",
    isItemActive ? "menu-item-active" : "menu-item-inactive",
    !showContent ? "lg:justify-center" : "lg:justify-start",
  );

  const iconClass = cn(
    isItemActive ? "menu-item-icon-active" : "menu-item-icon-inactive",
  );

  return (
    <UiSidebarMenuItem>
      {hasSubItems ? (
        <Collapsible open={isPanelOpen} onOpenChange={onToggle}>
          <CollapsibleTrigger className={cn(itemClass, "cursor-pointer")}>
            <span className={iconClass}>{nav.icon}</span>
            {showContent && (
              <span className="menu-item-text">{t(`items.${nav.key}`)}</span>
            )}
            {nav.new && showContent && (
              <span
                className={cn(
                  "menu-dropdown-badge absolute inset-e-10 ms-auto",
                  isItemActive
                    ? "menu-dropdown-badge-active"
                    : "menu-dropdown-badge-inactive",
                )}
              >
                {t("badges.new")}
              </span>
            )}
            {showContent ? (
              <ChevronDownIcon
                className={cn(
                  "ms-auto h-5 w-5 transition-transform duration-200",
                  isOpen ? "rotate-180 text-brand-500" : "",
                )}
              />
            ) : null}
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="menu-submenu">
              {nav.subItems?.map((subItem) => (
                <SidebarSubmenuItem
                  key={subItem.key}
                  subItem={subItem}
                  pathname={pathname}
                  isActive={isNavSubItemActive(subItem.path, pathname)}
                />
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      ) : (
        nav.path && (
          <Link href={nav.path} target={nav.target} className={itemClass}>
            <span className={iconClass}>{nav.icon}</span>
            {showContent && (
              <span className="menu-item-text">{t(`items.${nav.key}`)}</span>
            )}
            {nav.comingSoon && showContent ? (
              <span className="menu-dropdown-badge menu-dropdown-badge-inactive ms-auto">
                {t("badges.comingSoon")}
              </span>
            ) : null}
          </Link>
        )
      )}
    </UiSidebarMenuItem>
  );
}
