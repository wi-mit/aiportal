"use client";

import HistoryRequestsTable from "@/components/common/approval/history-requests-table";
import PendingRequestsTable from "@/components/common/approval/pending-requests-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApprovalRequestsStore } from "@/hooks/use-approval-requests-store";
import type { ApprovalResourceKind } from "@/lib/approval-requests/types";
import { useTranslations } from "next-intl";

interface ApprovalRequestsInboxProps {
  resourceKind?: ApprovalResourceKind;
}

const inboxSurfaceClass =
  "overflow-hidden rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3";

export default function ApprovalRequestsInbox({ resourceKind }: ApprovalRequestsInboxProps) {
  const t = useTranslations("configuration.approvalRequests");
  const { requests, hydrated, listPending, approveRequest, rejectRequest } =
    useApprovalRequestsStore();

  if (!hydrated) {
    return null;
  }

  const pending = listPending().filter(
    (row) => !resourceKind || row.resourceKind === resourceKind,
  );
  const history = requests
    .filter(
      (row) =>
        row.status !== "pending" &&
        (!resourceKind || row.resourceKind === resourceKind),
    )
    .slice(0, 20);

  return (
    <section className={inboxSurfaceClass}>
      <Tabs defaultValue="pending" className="gap-0">
        <div className="px-6 pt-2">
          <TabsList variant="line" className="w-full justify-start">
            <TabsTrigger value="pending">
              {t("tabs.pending")}
              {pending.length > 0 ? (
                <span className="text-muted-foreground-xs font-normal">({pending.length})</span>
              ) : null}
            </TabsTrigger>
            <TabsTrigger value="history">{t("tabs.history")}</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="pending" className="mt-0">
          {pending.length === 0 ? (
            <p className="px-6 pb-6 text-sm text-muted-foreground-sm">{t("empty")}</p>
          ) : (
            <PendingRequestsTable
              rows={pending}
              onApprove={approveRequest}
              onReject={rejectRequest}
            />
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-0">
          {history.length === 0 ? (
            <p className="px-6 pb-6 text-sm text-muted-foreground-sm">{t("historyEmpty")}</p>
          ) : (
            <HistoryRequestsTable rows={history} />
          )}
        </TabsContent>
      </Tabs>
    </section>
  );
}