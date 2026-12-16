"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useTranslations } from "next-intl";
import { formatComputeSummary, formatEnvironmentName, formatStorageSummary } from "../lib/format";
import { formatDisplayDate } from "../lib/records";
import { projectPrimaryLabel } from "../../projects/lib/display";
import { resolveProjectContext } from "../lib/records";
import { getNotebookEnvironment, getNotebookServiceSku } from "../mock/catalog";
import { DEFAULT_SSH_KEYS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { listPaasSecurityGroups } from "@/components/main/paas-journeys/components/paas-networking-fields";
import { SEED_FILE_SYSTEMS } from "@/components/main/storage/file-systems/mock/seed";
import type { NotebookRecord } from "../mock/types";
import DetailLabelValueList from "./detail-label-value-list";

interface NotebookConfigurationSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notebook: NotebookRecord;
}

function maskEnvValue(name: string, value: string): string {
  const sensitive = /secret|password|token|key|api/i.test(name);
  return sensitive && value ? "••••••••" : value || "—";
}

export default function NotebookConfigurationSheet({
  open,
  onOpenChange,
  notebook,
}: NotebookConfigurationSheetProps) {
  const t = useTranslations("aiModels.notebooks.details.viewConfig");
  const tDetails = useTranslations("aiModels.notebooks.details");
  const tKind = useTranslations("paasJourneys.principals.kind");
  const sku = getNotebookServiceSku(notebook.serviceSkuId);
  const project = resolveProjectContext(notebook.projectId);

  const env = getNotebookEnvironment(notebook.environmentId);
  const snap = notebook.form;
  const fileShare = SEED_FILE_SYSTEMS.find((fs) => fs.id === snap?.fileShareId);
  const securityGroup = snap?.securityGroupId
    ? listPaasSecurityGroups().find((g) => g.id === snap.securityGroupId)
    : undefined;
  const sshKeys = (snap?.sshKeyIds ?? []).map(
    (id) => DEFAULT_SSH_KEYS.find((k) => k.id === id)?.name ?? id,
  );
  const principals = snap?.accessPrincipals ?? [];
  const tags = snap?.tags ?? [];

  const envRows =
    notebook.environmentVariables.length > 0
      ? notebook.environmentVariables.map(
          (row) => `${row.name}=${maskEnvValue(row.name, row.value)}`,
        ).join("\n")
      : "—";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="text-brand-emphasis">{t("title")}</SheetTitle>
          <SheetDescription>{t("description")}</SheetDescription>
        </SheetHeader>
        <div className="mt-6">
          <DetailLabelValueList
            rows={[
              { label: t("fields.name"), value: notebook.technicalName },
              { label: t("fields.description"), value: notebook.description ?? "—" },
              {
                label: t("fields.project"),
                value: `${projectPrimaryLabel(project)} · ${notebook.workspaceName}`,
              },
              { label: t("fields.serviceSku"), value: sku?.label ?? notebook.serviceSkuId },
              { label: t("fields.image"), value: formatEnvironmentName(notebook) },
              { label: t("fields.imageVersion"), value: env?.imageVersion ?? "—" },
              { label: t("fields.compute"), value: formatComputeSummary(notebook) },
              { label: t("fields.storage"), value: formatStorageSummary(notebook) },
              {
                label: t("fields.autoStop"),
                value: notebook.autoStopEnabled
                  ? tDetails("autoStopOn", { minutes: notebook.idleTimeoutMinutes })
                  : tDetails("autoStopOff"),
              },
              {
                label: t("fields.networking"),
                value: snap?.fqdn ? `${snap.fqdn}:${snap.servicePort ?? 443}` : t("fields.platformDefault"),
              },
              { label: t("fields.securityGroup"), value: securityGroup?.name ?? "—" },
              { label: t("fields.fileShare"), value: fileShare?.name ?? "—" },
              { label: t("fields.sshKeys"), value: sshKeys.length > 0 ? sshKeys.join(", ") : "—" },
              {
                label: t("fields.access"),
                value:
                  principals.length > 0
                    ? principals.map((p) => `${tKind(p.kind)}: ${p.label}`).join(", ")
                    : "—",
              },
              { label: t("fields.tags"), value: tags.length > 0 ? tags.join(", ") : "—" },
              { label: t("fields.envVars"), value: <span className="whitespace-pre-wrap font-mono text-xs">{envRows}</span> },
              { label: t("fields.createdAt"), value: formatDisplayDate(notebook.createdAt) },
            ]}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}