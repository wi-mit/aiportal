"use client";

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Link, useRouter } from "@/i18n/navigation";
import { BellIcon, DotIcon, XIcon } from "@/icons";
import { headerActionButtonClassName } from "@/layout/app-layout/header/header-action-button";
import { cn, getInitials } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { notifications } from "./data";

interface NotificationDropdownProps {
  tone?: "default" | "onBrand";
}

export default function NotificationDropdown({
  tone = "default",
}: NotificationDropdownProps) {
  const t = useTranslations("header.notifications");
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [notifying, setNotifying] = useState(true);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      setNotifying(false);
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger
        render={
          tone === "onBrand" ? (
            <button
              type="button"
              className={cn(headerActionButtonClassName, "relative")}
              aria-label="Toggle notifications"
            >
              <BellIcon className="size-5 stroke-[1.5]" />
            </button>
          ) : (
            <Button
              variant="outline"
              size="icon-lg"
              className="relative"
              aria-label="Toggle notifications"
            >
              <span
                className={cn(
                  "absolute inset-e-0 -top-0.5 z-10 h-2 w-2 translate-x-1/2 rounded-full bg-brand-purple-400",
                  !notifying ? "hidden" : "flex",
                )}
              >
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-purple-400 opacity-75" />
              </span>
              <BellIcon className="size-auto!" />
            </Button>
          )
        }
      />

      <DropdownMenuContent
        align="end"
        sideOffset={12}
        className="flex max-h-[min(28rem,85dvh)] w-[min(22.5625rem,calc(100vw-1.5rem))] flex-col overflow-hidden p-0 dark:bg-surface-elevated-dark"
      >
        <div className="flex shrink-0 items-center justify-between px-4 pt-3 pb-3">
          <h5 className="text-title-sm font-semibold text-gray-800 dark:text-gray-200">
            {t("title")}
          </h5>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => setIsOpen(false)}
            aria-label="Close notifications"
          >
            <XIcon className="size-5" />
          </Button>
        </div>

        <DropdownMenuSeparator className="my-0" />

        <ScrollArea className="min-h-0 flex-1" viewportClassName="max-h-72">
          <ul className="flex w-full flex-col gap-0.5 px-2 py-2">
            {notifications.map((item) => {
              const avatarLabel =
                item.kind === "approval" && item.messageValues?.approver
                  ? item.messageValues.approver
                  : "DeFiTech";

              const menuItem = (
                <DropdownMenuItem
                  className={cn(
                    "flex w-full max-w-none items-start gap-3 rounded-md px-3 py-3",
                    "hover:bg-gray-100 dark:hover:bg-white/5",
                    "data-highlighted:bg-gray-100 dark:data-highlighted:bg-white/5",
                  )}
                  onClick={() => {
                    setIsOpen(false);
                    if (item.href) {
                      router.push(item.href);
                    }
                  }}
                >
                  <Avatar size="default" className="shrink-0">
                    <AvatarImage src={item.avatar} alt={avatarLabel} />
                    <AvatarFallback>{getInitials(avatarLabel)}</AvatarFallback>
                    <AvatarBadge variant={item.status} />
                  </Avatar>
                  <span className="min-w-0 flex-1 text-start">
                    <p className="text-pretty text-sm leading-snug text-gray-800 dark:text-white/90">
                      {t(`items.${item.messageKey}`, item.messageValues ?? {})}
                    </p>
                    <span className="mt-1.5 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                      <span>{t(item.metaKey)}</span>
                      <DotIcon className="size-2 text-gray-400 dark:text-gray-500" />
                      <span>{t(item.timeKey, { count: item.timeCount })}</span>
                    </span>
                  </span>
                </DropdownMenuItem>
              );

              return (
                <li key={item.id} className="w-full">
                  {menuItem}
                </li>
              );
            })}
          </ul>
        </ScrollArea>

        <div className="shrink-0 border-t border-gray-100 bg-white px-3 pt-3 pb-3 dark:border-gray-800 dark:bg-surface-elevated-dark">
          <Button
            variant="outline"
            size="default"
            nativeButton={false}
            render={<Link href="/configuration/approval-requests" />}
            className="w-full bg-white dark:bg-surface-elevated-dark"
            onClick={() => setIsOpen(false)}
          >
            {t("viewAll")}
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}