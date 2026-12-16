"use client";

import {
  appHeroBrandSecondaryActionClass,
  appHeroPrimaryActionClass,
} from "@/components/common/app-button-classes";
import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "@/i18n/navigation";
import { PlusIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import SupportContactCard from "./contact-card";
import { SUPPORT_HELPDESK_EMAIL, SUPPORT_TEAM_NAME } from "./data";
import { useSupportStore } from "./hooks/use-support-store";
import NewTicketDialog from "./new-ticket-dialog";
import TicketsTable from "./tickets-table";
import type { SupportTicketStatus } from "./types";

const STATUS_FILTERS: Array<"all" | SupportTicketStatus> = [
  "all",
  "open",
  "inProgress",
  "waiting",
  "resolved",
];

export default function SupportPage() {
  const t = useTranslations("support");
  const tCommon = useTranslations("common");
  const { tickets, createTicket } = useSupportStore();
  const [statusFilter, setStatusFilter] = useState<"all" | SupportTicketStatus>(
    "all",
  );
  const [dialogOpen, setDialogOpen] = useState(false);

  const stats = useMemo(
    () => ({
      open: tickets.filter((ticket) => ticket.status === "open").length,
      inProgress: tickets.filter((ticket) => ticket.status === "inProgress")
        .length,
      waiting: tickets.filter((ticket) => ticket.status === "waiting").length,
      resolved: tickets.filter((ticket) => ticket.status === "resolved")
        .length,
    }),
    [tickets],
  );

  const filtered = useMemo(() => {
    if (statusFilter === "all") return tickets;
    return tickets.filter((ticket) => ticket.status === statusFilter);
  }, [statusFilter, tickets]);

  const statusFilterItems = useMemo(
    () =>
      STATUS_FILTERS.map((status) => ({
        value: status,
        label: status === "all" ? t("filterAll") : t(`status.${status}`),
      })),
    [t],
  );

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        title={t("title")}
        subtitle={t("subtitle")}
        crumbs={[
          { label: tCommon("home"), href: "/" },
          { label: t("crumb") },
        ]}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              nativeButton={false}
              className={appHeroBrandSecondaryActionClass}
              render={<Link href="/support/chat" />}
            >
              {t("chat.openChat")}
            </Button>
            <Button
              nativeButton={false}
              className={appHeroBrandSecondaryActionClass}
              render={<Link href="/faq" />}
            >
              {t("faq.crumb")}
            </Button>
            <Button
              nativeButton={false}
              className={appHeroBrandSecondaryActionClass}
              render={<Link href="/docs" />}
            >
              {t("docsCrumb")}
            </Button>
            <Button
              className={appHeroPrimaryActionClass}
              onClick={() => setDialogOpen(true)}
            >
              <PlusIcon className="size-5" />
              {t("newTicket")}
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {(
          [
            ["open", stats.open],
            ["inProgress", stats.inProgress],
            ["waiting", stats.waiting],
            ["resolved", stats.resolved],
          ] as const
        ).map(([key, value]) => (
          <button
            key={key}
            type="button"
            onClick={() =>
              setStatusFilter((current) => (current === key ? "all" : key))
            }
            className={cn(
              "rounded-md border bg-white p-4 text-start transition-colors dark:bg-white/3",
              statusFilter === key
                ? "border-brand-400 ring-2 ring-brand-500/15 dark:border-brand-500/50"
                : "border-gray-200 hover:border-brand-300 dark:border-gray-800",
            )}
          >
            <p className="text-muted-foreground-xs text-xs">
              {t(`status.${key}`)}
            </p>
            <p className="kpi-value-duco text-brand-emphasis mt-1 text-2xl">
              {value}
            </p>
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <ComponentCard
          title={t("tableTitle")}
          desc={t("tableHint")}
          headerAction={
            <Select
              items={statusFilterItems}
              value={statusFilter}
              onValueChange={(value) =>
                value &&
                setStatusFilter(value as "all" | SupportTicketStatus)
              }
            >
              <SelectTrigger
                className="h-10 w-full min-w-44 sm:w-52"
                aria-label={t("statusFilterLabel")}
              >
                <SelectValue placeholder={t("statusFilterLabel")} />
              </SelectTrigger>
              <SelectContent align="end">
                {STATUS_FILTERS.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status === "all"
                      ? t("filterAll")
                      : t(`status.${status}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
        >
          <TicketsTable tickets={filtered} />
        </ComponentCard>

        <SupportContactCard
          email={SUPPORT_HELPDESK_EMAIL}
          team={SUPPORT_TEAM_NAME}
        />
      </div>

      <NewTicketDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onCreate={(ticket) => {
          createTicket(ticket);
          setDialogOpen(false);
        }}
      />
    </>
  );
}
