"use client";

import { AiCloudServiceIcon } from "@/components/common/ai-cloud-service-icons";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverBody,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ServicesMenuIcon } from "@/icons";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { AI_CLOUD_SERVICES } from "./ai-cloud-services-data";

function isServiceActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function serviceTileClass(active: boolean) {
  return cn(
    "flex min-h-24 w-full flex-col items-center rounded-md border px-2 py-2.5 text-center transition-colors sm:min-h-28 md:min-h-32 md:min-w-0 md:flex-1 md:px-2 md:py-3",
    active
      ? "border-brand-200 bg-brand-50 dark:border-brand-500/35 dark:bg-brand-500/10"
      : "border-transparent hover:border-brand-200 hover:bg-brand-50 dark:hover:border-brand-500/35 dark:hover:bg-brand-500/10",
    "focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-brand-500/20",
  );
}

export default function AiCloudServicesLauncher() {
  const t = useTranslations("header.cloudServices");
  const pathname = usePathname();

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-9 shrink-0 rounded-md border border-white/20 bg-white/10 text-white hover:bg-white/15 hover:text-white sm:size-10"
            aria-label={t("openLauncher")}
          />
        }
      >
        <ServicesMenuIcon className="size-5" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        side="bottom"
        sideOffset={14}
        className={cn(
          "w-[min(calc(100vw-1.5rem),62rem)] max-w-none overflow-hidden rounded-md border border-gray-200 bg-white p-0",
          "shadow-theme-xl dark:border-gray-800 dark:bg-gray-900",
        )}
      >
        <PopoverHeader className="rounded-none border-gray-200 bg-white px-5 pt-3 pb-3 text-center dark:border-gray-800 dark:bg-gray-900">
          <PopoverTitle className="w-full text-title-sm font-semibold text-brand-emphasis">
            {t("title")}
          </PopoverTitle>
          <PopoverDescription className="mt-0.5 w-full text-sm text-gray-500 dark:text-gray-400">
            {t("subtitle")}
          </PopoverDescription>
        </PopoverHeader>

        <PopoverBody className="bg-white p-0 dark:bg-gray-900">
          <ul className="custom-scrollbar grid grid-cols-2 gap-2 px-4 pt-3 pb-4 sm:grid-cols-3 md:flex md:items-stretch md:gap-0 md:overflow-x-visible md:px-5 md:pb-5">
            {AI_CLOUD_SERVICES.map((service) => {
              const active = isServiceActive(pathname, service.href);
              const isAdmin = service.id === "admin";

              return (
                <li
                  key={service.id}
                  className={cn(
                    "flex min-w-0 md:min-w-0 md:flex-1",
                    isAdmin &&
                      "col-span-2 border-s-0 border-t border-gray-200 pt-2 sm:col-span-1 sm:border-s sm:border-t-0 sm:pt-0 sm:ps-4 md:ms-4 md:ps-6 dark:border-gray-700",
                  )}
                >
                  <PopoverClose
                    nativeButton={false}
                    render={
                      <Link
                        href={service.href}
                        className={serviceTileClass(active)}
                      />
                    }
                  >
                    <span className="mb-1.5 flex size-10 shrink-0 items-center justify-center rounded-md bg-brand-500 p-2 sm:mb-2 sm:size-14 sm:p-2.5 dark:bg-brand-500">
                      <AiCloudServiceIcon
                        id={service.id}
                        alt={t(`items.${service.id}.label`)}
                      />
                    </span>
                    <span className="text-sm font-semibold text-brand-emphasis">
                      {t(`items.${service.id}.label`)}
                    </span>
                    <span className="mt-0.5 line-clamp-2 max-w-36 text-xs leading-snug text-gray-500 dark:text-gray-400">
                      {t(`items.${service.id}.description`)}
                    </span>
                  </PopoverClose>
                </li>
              );
            })}
          </ul>
        </PopoverBody>
      </PopoverContent>
    </Popover>
  );
}