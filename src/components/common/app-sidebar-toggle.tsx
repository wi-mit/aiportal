"use client";

import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { MenuTwoIcon, XIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";

interface AppSidebarToggleProps {
  className?: string;
  tone?: "default" | "onBrand";
}

export default function AppSidebarToggle({
  className,
  tone = "default",
}: AppSidebarToggleProps) {
  const t = useTranslations("header");
  const { openMobile, toggleSidebar } = useSidebar();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn(
        "size-9 shrink-0 rounded-md sm:size-10",
        tone === "onBrand"
          ? "text-white hover:bg-white/10 hover:text-white"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white",
        className,
      )}
      onClick={toggleSidebar}
      aria-label={t("toggleSidebar")}
    >
      {openMobile ? (
        <XIcon className="size-5" />
      ) : (
        <MenuTwoIcon className="size-4 rtl:-scale-x-100" />
      )}
    </Button>
  );
}