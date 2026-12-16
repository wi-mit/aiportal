"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { getLanguage, languages } from "@/i18n/languages";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import {
  ChevronDownIcon,
  GlobeIcon,
  InfoCircleIcon,
  LogOutIcon,
  UserCircleIcon,
} from "@/icons";
import { DEMO_CUSTOMER_USER } from "@/constants/demo-customer-user";
import { cn, getInitials } from "@/utils";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";

interface UserDropdownProps {
  tone?: "default" | "onBrand";
}

export default function UserDropdown({ tone = "default" }: UserDropdownProps) {
  const { fullName, email, company } = DEMO_CUSTOMER_USER;
  const initials = getInitials(fullName);
  const t = useTranslations("userDropdown");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const currentLang = getLanguage(locale);
  const CurrentFlagIcon = currentLang.FlagIcon;

  const handleSelectLanguage = (id: Locale) => {
    router.replace(pathname, { locale: id });
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger
        className={cn(
          "dropdown-toggle flex items-center outline-hidden",
          tone === "onBrand"
            ? "gap-2.5 rounded-md py-0.5 ps-0.5 pe-1 text-white transition-colors hover:bg-white/10"
            : "text-gray-700 dark:text-gray-400",
        )}
      >
        {tone === "onBrand" ? (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand-header-avatar text-xs font-semibold uppercase tracking-wide text-white">
            {initials}
          </span>
        ) : (
          <span className="me-3 h-11 w-11 overflow-hidden rounded-md">
            <Image
              width={44}
              height={44}
              src="/images/user/owner.png"
              alt="User"
            />
          </span>
        )}

        {tone !== "onBrand" ? (
          <span className="me-1 hidden whitespace-nowrap text-sm font-medium md:block">
            {fullName}
          </span>
        ) : null}

        <ChevronDownIcon
          className={cn(
            "size-4 duration-200",
            tone === "onBrand"
              ? "hidden text-white/80 xsm:block"
              : "size-5 text-gray-500 dark:text-gray-400",
            isOpen ? "rotate-180" : "rotate-0",
          )}
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={12}
        className="w-65 max-w-[calc(100vw-1.5rem)] p-3"
      >
        <div className="px-3 py-2">
          <span className="block text-sm font-medium text-gray-700 dark:text-gray-400">
            {fullName}
          </span>
          <span className="mt-0.5 block text-xs text-gray-600 dark:text-gray-400">
            {company}
          </span>
          <span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">
            {email}
          </span>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem render={<Link href="/profile" />}>
          <UserCircleIcon className="size-6" />
          {t("editProfile")}
        </DropdownMenuItem>

        <DropdownMenuItem render={<Link href="/support" />}>
          <InfoCircleIcon className="size-6" />
          {t("support")}
        </DropdownMenuItem>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <GlobeIcon className="size-6" />
            <span>{t("language")}</span>
            <Badge
              variant="light"
              color="gray"
              size="sm"
              className="ms-auto me-1 h-auto gap-1.5 border border-gray-200 bg-gray-50 px-2 py-1 text-xs font-medium text-gray-700 text-shadow-none dark:border-gray-800 dark:bg-white/3 dark:text-gray-300 dark:text-shadow-none [&>svg]:size-3.5"
            >
              <span>{currentLang.shortName}</span>
              <CurrentFlagIcon className="size-3.5 shrink-0 overflow-hidden rounded-full" />
            </Badge>
          </DropdownMenuSubTrigger>

          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-56 p-2">
              {languages.map((language) => {
                const isSelected = locale === language.id;
                const FlagIcon = language.FlagIcon;

                return (
                  <DropdownMenuItem
                    key={language.id}
                    onClick={() => handleSelectLanguage(language.id)}
                    className={cn(
                      "flex items-center justify-between gap-2",
                      isSelected &&
                        "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-200",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "size-1.5 shrink-0 rounded-full transition-opacity",
                          isSelected
                            ? "bg-brand-500 opacity-100 dark:bg-brand-400"
                            : "opacity-0",
                        )}
                      />
                      <FlagIcon className="size-5 shrink-0 overflow-hidden rounded-full" />
                      <span className="truncate">{language.name}</span>
                    </span>

                    {language.badge && (
                      <Badge
                        variant="light"
                        color="warning"
                        className="rounded text-xs"
                      >
                        {language.badge}
                      </Badge>
                    )}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>

        <DropdownMenuSeparator />

        <Button
          variant="brand"
          className="w-full"
          nativeButton={false}
          render={<Link href="/signin" />}
          onClick={() => setIsOpen(false)}
        >
          <LogOutIcon className="size-5" />
          {t("signOut")}
        </Button>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
