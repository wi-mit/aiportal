"use client";

import ThemeToggler from "@/components/common/theme-toggler";
import NotificationDropdown from "@/layout/header/notification-dropdown";

export default function HeaderUtilityActions() {
  return (
    <nav
      className="flex shrink-0 items-center gap-0.5 sm:gap-1"
      aria-label="Header utilities"
    >
      <NotificationDropdown tone="onBrand" />

      <ThemeToggler variant="header" tone="onBrand" />
    </nav>
  );
}
