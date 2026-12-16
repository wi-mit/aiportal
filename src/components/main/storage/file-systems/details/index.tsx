"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import PendingApprovalBanner from "@/components/common/approval/pending-approval-banner";
import RequestApprovalSubmitDialog from "@/components/common/approval/request-approval-submit-dialog";
import InlineToast from "@/components/main/infrastructure/gpu-instances/shared/inline-toast";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";
import { useResourceApprovalFlow } from "@/hooks/use-resource-approval-flow";
import type { ApprovalAction } from "@/lib/approval-requests/types";
import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { VPC_OPTIONS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { getSubnetsForVpc } from "@/components/main/infrastructure/gpu-instances/lib/network-configuration";
import { useFileSystemStore } from "../hooks/use-file-system-store";
import FileSystemStatusBadge from "../shared/status-badge";
import FileSystemAccessTab from "./file-system-access-tab";
import FileSystemActivityTab from "./file-system-activity-tab";
import FileSystemOverviewTab from "./file-system-overview-tab";
import { FILE_SYSTEM_DETAILS_TABS, type FileSystemDetailsTab } from "./types";

export default function FileSystemDetails({ fileSystemId }: { fileSystemId: string }) {
  const t = useTranslations("fileSystems.details");
  const tList = useTranslations("fileSystems.listing");
  const tCommon = useTranslations("common");
  const { hydrated, getFileSystem, exports, mountTargets, refreshFromStorage } =
    useFileSystemStore();
  const { submitResourceApproval, toast, clearToast, approverSummary } =
    useResourceApprovalFlow();
  const [tab, setTab] = useState<FileSystemDetailsTab>("overview");
  const [approvalAction, setApprovalAction] = useState<ApprovalAction | null>(null);
  const record = hydrated ? getFileSystem(fileSystemId) : undefined;

  const navigateTab = useCallback((next: FileSystemDetailsTab) => {
    setTab(next);
  }, []);

  if (!hydrated) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground-sm">{t("loading")}</div>
    );
  }

  if (!record) {
    return (
      <SectionCard title={t("notFound")}>
        <Link href="/storage/file-systems" className={`${appPrimaryButtonClass} mt-4 inline-flex`}>
          {t("backToListing")}
        </Link>
      </SectionCard>
    );
  }

  const fsExports = exports.filter((e) => e.fileSystemId === record.id);
  const mtIds = new Set(fsExports.map((e) => e.mountTargetId));
  const fsMountTargets = mountTargets.filter((m) => mtIds.has(m.id));
  const primaryMt = record.primaryMountTargetId
    ? mountTargets.find((m) => m.id === record.primaryMountTargetId)
    : fsMountTargets[0];
  const primaryExport = fsExports[0];

  const awaitingApproval = Boolean(record.pendingApproval);
  const canStop = record.lifecycleStatus === "PROVISIONING" && !awaitingApproval;

  const onTabChange = (value: string) => {
    if (FILE_SYSTEM_DETAILS_TABS.includes(value as FileSystemDetailsTab)) {
      setTab(value as FileSystemDetailsTab);
    }
  };

  return (
    <div className="pb-8">
      <DashboardPageHero
        breadcrumbLabel={record.name}
        title={record.name}
        subtitle={record.id}
        crumbs={[
          { label: tCommon("home"), href: "/" },
          { label: tList("storageCrumb"), href: "/storage/file-systems" },
          { label: tList("title"), href: "/storage/file-systems" },
          { label: record.name },
        ]}
        action={<FileSystemStatusBadge status={record.lifecycleStatus} />}
      />

      {record.lifecycleStatus === "PROVISIONING" ? (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-100">
          <span>{t("provisioningBanner")}</span>
          <Link
            href={`/storage/file-systems/${record.id}/provisioning`}
            className={appPrimaryButtonClass}
          >
            {t("viewProvisioning")}
          </Link>
        </div>
      ) : null}

      <InlineToast
        open={toast != null}
        title={toast?.title ?? ""}
        description={toast?.description}
        onDismiss={clearToast}
      />

      {record.pendingApproval ? (
        <PendingApprovalBanner action={record.pendingApproval.action} className="mb-4" />
      ) : null}

      {canStop || record.sourceProvider !== "aiportal" ? (
        <div className="mb-4 flex flex-wrap gap-2">
          {canStop ? (
            <button
              type="button"
              className={appBrandOutlineButtonClass}
              onClick={() => setApprovalAction("stop")}
            >
              {tList("actionStop")}
            </button>
          ) : null}
          {record.sourceProvider !== "aiportal" ? (
            <span className={appBrandOutlineButtonClass}>{tList("actionExternal")}</span>
          ) : null}
        </div>
      ) : null}

      <Tabs value={tab} onValueChange={onTabChange} className="mt-2">
        <TabsList
          variant="line"
          className="mb-4 w-full min-w-0 flex-nowrap justify-start gap-0 overflow-x-auto overflow-y-hidden no-scrollbar"
        >
          <TabsTrigger value="overview">{t("tabs.overview")}</TabsTrigger>
          <TabsTrigger value="exports">{t("tabs.exports")}</TabsTrigger>
          <TabsTrigger value="mountTargets">{t("tabs.mountTargets")}</TabsTrigger>
          <TabsTrigger value="access">{t("tabs.access")}</TabsTrigger>
          <TabsTrigger value="activity">{t("tabs.activity")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <FileSystemOverviewTab
            record={record}
            primaryExport={primaryExport}
            primaryMountTarget={primaryMt}
            onNavigateTab={navigateTab}
          />
        </TabsContent>

        <TabsContent value="exports">
          <ListingTableShell>
            <Table>
              <ListingTableHeaderRow>
                <TableCell isHeader className={listingTableHeaderCellClass}>
                  {t("exportPath")}
                </TableCell>
                <TableCell isHeader className={listingTableHeaderCellClass}>
                  {t("secureExport")}
                </TableCell>
                <TableCell isHeader className={listingTableHeaderCellClass}>
                  {t("ldapGroupList")}
                </TableCell>
                <TableCell isHeader className={listingTableHeaderCellClass}>
                  {tList("colState")}
                </TableCell>
              </ListingTableHeaderRow>
              <TableBody>
                {fsExports.map((exp) => (
                  <TableRow key={exp.id}>
                    <TableCell className={`${listingTableBodyCellClass} font-mono text-sm`}>
                      {exp.exportPath}
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      {exp.secureExportOptions ? t("enabled") : t("disabled")}
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      {exp.useLdapForGroupList ? t("enabled") : t("disabled")}
                    </TableCell>
                    <TableCell className={listingTableBodyCellClass}>
                      <FileSystemStatusBadge status={exp.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ListingTableShell>
        </TabsContent>

        <TabsContent value="mountTargets">
          <ListingTableShell>
            <Table>
              <ListingTableHeaderRow>
                <TableCell isHeader className={listingTableHeaderCellClass}>
                  {t("mountTargetName")}
                </TableCell>
                <TableCell isHeader className={listingTableHeaderCellClass}>
                  {t("vcn")}
                </TableCell>
                <TableCell isHeader className={listingTableHeaderCellClass}>
                  {t("subnet")}
                </TableCell>
                <TableCell isHeader className={listingTableHeaderCellClass}>
                  {t("privateIp")}
                </TableCell>
                <TableCell isHeader className={listingTableHeaderCellClass}>
                  {t("hostname")}
                </TableCell>
              </ListingTableHeaderRow>
              <TableBody>
                {fsMountTargets.map((mt) => {
                  const vpc = VPC_OPTIONS.find((v) => v.id === mt.vcnId);
                  const subnet = vpc
                    ? getSubnetsForVpc(mt.vcnId, mt.regionId).find((s) => s.id === mt.subnetId)
                    : undefined;
                  return (
                    <TableRow key={mt.id}>
                      <TableCell className={listingTableBodyCellClass}>{mt.name}</TableCell>
                      <TableCell className={listingTableBodyCellClass}>
                        {vpc?.displayName ?? mt.vcnId}
                      </TableCell>
                      <TableCell className={listingTableBodyCellClass}>
                        {subnet?.displayName ?? mt.subnetId}
                      </TableCell>
                      <TableCell className={listingTableBodyCellClass}>
                        {mt.privateIpv4 ?? tList("notAvailable")}
                      </TableCell>
                      <TableCell className={listingTableBodyCellClass}>
                        {mt.hostname ?? "—"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </ListingTableShell>
        </TabsContent>

        <TabsContent value="access">
          <FileSystemAccessTab
            record={record}
            primaryExport={primaryExport}
            primaryMountTarget={primaryMt}
          />
        </TabsContent>

        <TabsContent value="activity">
          <FileSystemActivityTab record={record} />
        </TabsContent>
      </Tabs>

      <RequestApprovalSubmitDialog
        open={approvalAction != null}
        onOpenChange={(open) => {
          if (!open) {
            setApprovalAction(null);
          }
        }}
        resourceName={record.name}
        action={approvalAction ?? "stop"}
        resourceKind="file_system"
        approverSummary={approverSummary(record.compartmentId)}
        onSubmit={(reason) => {
          if (!approvalAction) {
            return;
          }
          submitResourceApproval(
            {
              resourceKind: "file_system",
              resourceId: record.id,
              resourceName: record.name,
              projectId: record.compartmentId,
              action: approvalAction,
              reason,
            },
            () => {
              refreshFromStorage();
              setApprovalAction(null);
            },
          );
        }}
      />
    </div>
  );
}