"use client";

import { Button } from "@/components/ui/button";
import { useTheme } from "@/context/theme-context";
import { MoonIcon, SunIcon } from "@/icons";
import { headerActionButtonClassName } from "@/layout/app-layout/header/header-action-button";
import { useTranslations } from "next-intl";

type ThemeTogglerProps = {
  variant?: "header" | "auth";
  tone?: "default" | "onBrand";
};

export default function ThemeToggler({
  variant = "auth",
  tone = "default",
}: ThemeTogglerProps) {
  const { toggleTheme, theme } = useTheme();
  const t = useTranslations("common");
  const label = t("themeToggle");

  if (variant === "header") {
    if (tone === "onBrand") {
      return (
        <button
          type="button"
          className={headerActionButtonClassName}
          aria-label={label}
          onClick={toggleTheme}
        >
          {theme === "dark" ? (
            <SunIcon className="size-5 stroke-[1.5]" />
          ) : (
            <MoonIcon className="size-5 stroke-[1.5]" />
          )}
        </button>
      );
    }

    return (
      <Button
        variant="outline"
        size="icon-lg"
        className="relative"
        aria-label={label}
        onClick={toggleTheme}
      >
        {theme === "dark" ? <SunIcon /> : <MoonIcon />}
      </Button>
    );
  }

  return (
    <Button
      onClick={toggleTheme}
      className="size-14 rounded-full"
      aria-label={label}
    >
      <MoonIcon className="block dark:hidden" />
      <SunIcon className="hidden dark:block" />
    </Button>
  );
}