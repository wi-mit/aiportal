"use client";

import SectionCard from "@/components/common/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CopyIcon, PencilIcon, PlusIcon, TrashBinIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useGpuInstancesStore } from "../../hooks/use-gpu-instances-store";
import {
  certificateLabel,
  mockDnsTarget,
  validateEndpointForm,
} from "../../lib/instance-endpoints";
import { MOCK_TLS_CERTIFICATES } from "../../mock/catalog";
import type { GpuInstanceRecord, InstanceEndpointRecord } from "../../mock/types";
import CopyInline from "../shared/copy-inline";
import {
  gpuCompactOutlineActionClass,
  gpuCompactPrimaryActionClass,
  gpuOutlineActionClass,
  gpuPrimaryActionClass,
} from "../../shared/gpu-button-classes";

interface EndpointsTabProps {
  record: GpuInstanceRecord;
}

type EndpointFormState = {
  name: string;
  hostname: string;
  applicationPort: string;
  tlsMode: "MANAGED" | "EXISTING" | "CUSTOM" | "";
  certificateId: string;
};

const emptyForm = (): EndpointFormState => ({
  name: "",
  hostname: "",
  applicationPort: "8080",
  tlsMode: "MANAGED",
  certificateId: "",
});

export default function EndpointsTab({ record }: EndpointsTabProps) {
  const t = useTranslations("gpuInstances.details.endpoints");
  const { upsertEndpoint, removeEndpoint, updateInstance } = useGpuInstancesStore();
  const endpoints = record.endpoints ?? [];
  const dnsTarget = mockDnsTarget(record.form.regionId);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<InstanceEndpointRecord | null>(null);
  const [form, setForm] = useState<EndpointFormState>(emptyForm);
  const [errors, setErrors] = useState<string[]>([]);
  const [verifyPending, setVerifyPending] = useState<string | null>(null);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm());
    setErrors([]);
    setDialogOpen(true);
  };

  const openEdit = (ep: InstanceEndpointRecord) => {
    setEditing(ep);
    setForm({
      name: ep.name,
      hostname: ep.hostname,
      applicationPort: String(ep.applicationPort),
      tlsMode: ep.tlsMode || "MANAGED",
      certificateId: ep.certificateId ?? "",
    });
    setErrors([]);
    setDialogOpen(true);
  };

  const saveEndpoint = () => {
    const port = Number(form.applicationPort);
    const validation = validateEndpointForm({
      endpointName: form.name,
      endpointHostname: form.hostname,
      endpointApplicationPort: port,
      endpointTlsMode: form.tlsMode || "",
      endpointCertificateId: form.certificateId || undefined,
    });
    if (validation.length) {
      setErrors(validation);
      return;
    }
    const now = new Date().toISOString();
    const next: InstanceEndpointRecord = {
      id: editing?.id ?? `ep-${Date.now().toString(36)}`,
      name: form.name.trim(),
      hostname: form.hostname.trim(),
      applicationPort: port,
      exposureType: editing?.exposureType ?? "PUBLIC",
      backendProtocol: editing?.backendProtocol ?? "HTTP",
      tlsMode: form.tlsMode,
      certificateId: form.certificateId || undefined,
      redirectHttps: editing?.redirectHttps ?? true,
      healthPath: editing?.healthPath ?? "/health",
      status: editing?.status ?? "pending_dns",
      dnsVerified: editing?.dnsVerified ?? false,
      createdAt: editing?.createdAt ?? now,
      updatedAt: now,
    };
    upsertEndpoint(record.id, next);
    setDialogOpen(false);
  };

  const simulateVerify = async (ep: InstanceEndpointRecord) => {
    setVerifyPending(ep.id);
    await new Promise((r) => setTimeout(r, 800));
    updateInstance(record.id, (current) => ({
      ...current,
      endpoints: (current.endpoints ?? []).map((item) =>
        item.id === ep.id
          ? { ...item, dnsVerified: true, status: "active" as const, updatedAt: new Date().toISOString() }
          : item,
      ),
    }));
    setVerifyPending(null);
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title={t("list.title")}
        description={t("list.description")}
        headerAside={
          <Button
            type="button"
            size="sm"
            className={gpuCompactPrimaryActionClass}
            onClick={openAdd}
          >
            <PlusIcon className="size-4" />
            {t("list.add")}
          </Button>
        }
      >
        {endpoints.length ? (
          <div className="min-w-0 w-full overflow-x-auto">
          <Table className="w-full min-w-3xl table-fixed">
            <TableHeader>
              <TableRow className="bg-gray-50 dark:bg-white/5">
                <TableCell isHeader className="px-4">
                  {t("table.name")}
                </TableCell>
                <TableCell isHeader className="px-4">
                  {t("table.host")}
                </TableCell>
                <TableCell isHeader className="px-4">
                  {t("table.port")}
                </TableCell>
                <TableCell isHeader className="px-4">
                  {t("table.tls")}
                </TableCell>
                <TableCell isHeader className="px-4">
                  {t("table.status")}
                </TableCell>
                <TableCell isHeader className="px-4 text-end">
                  {t("table.actions")}
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {endpoints.map((ep) => (
                <TableRow key={ep.id}>
                  <TableCell className="px-4 font-medium">{ep.name}</TableCell>
                  <TableCell className="px-4">
                    <CopyInline value={ep.hostname} />
                  </TableCell>
                  <TableCell className="px-4">{ep.applicationPort}</TableCell>
                  <TableCell className="px-4">
                    {ep.tlsMode ? (
                      <span className="text-sm">
                        {t(`tlsMode.${ep.tlsMode}`)}
                        {ep.certificateId ? ` · ${certificateLabel(ep.certificateId) ?? ep.certificateId}` : ""}
                      </span>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="px-4">
                    <Badge variant="light" color={ep.status === "active" ? "success" : "warning"}>
                      {t(`status.${ep.status}`)}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-4">
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className={gpuCompactOutlineActionClass}
                        disabled={ep.dnsVerified || verifyPending === ep.id}
                        onClick={() => simulateVerify(ep)}
                      >
                        <CopyIcon className="size-4" />
                        {t("verifyDns")}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className={gpuCompactOutlineActionClass}
                        onClick={() => openEdit(ep)}
                      >
                        <PencilIcon className="size-4" />
                        {t("edit")}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className={gpuCompactOutlineActionClass}
                        onClick={() => removeEndpoint(record.id, ep.id)}
                      >
                        <TrashBinIcon className="size-4" />
                        {t("remove")}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        ) : (
          <p className="text-muted-foreground-sm">{t("list.empty")}</p>
        )}
      </SectionCard>

      <SectionCard title={t("dns.title")} description={t("dns.description")}>
        <DetailDnsRow label={t("dns.cname")} value={dnsTarget} />
        <p className="mt-3 text-muted-foreground-xs">{t("dns.note")}</p>
      </SectionCard>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? t("dialog.editTitle") : t("dialog.addTitle")}</DialogTitle>
            <DialogDescription>{t("dialog.description")}</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel>{t("dialog.name")}</FieldLabel>
            <Input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </Field>
          <Field>
            <FieldLabel>{t("dialog.hostname")}</FieldLabel>
            <Input
              value={form.hostname}
              onChange={(e) => setForm((f) => ({ ...f, hostname: e.target.value }))}
            />
          </Field>
          <Field>
            <FieldLabel>{t("dialog.port")}</FieldLabel>
            <Input
              type="number"
              value={form.applicationPort}
              onChange={(e) => setForm((f) => ({ ...f, applicationPort: e.target.value }))}
            />
          </Field>
          <Field>
            <FieldLabel>{t("dialog.tlsMode")}</FieldLabel>
            <Select
              value={form.tlsMode || "MANAGED"}
              onValueChange={(v) => setForm((f) => ({ ...f, tlsMode: v as EndpointFormState["tlsMode"] }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MANAGED">{t("tlsMode.MANAGED")}</SelectItem>
                <SelectItem value="EXISTING">{t("tlsMode.EXISTING")}</SelectItem>
                <SelectItem value="CUSTOM">{t("tlsMode.CUSTOM")}</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          {form.tlsMode === "EXISTING" ? (
            <Field>
              <FieldLabel>{t("dialog.certificate")}</FieldLabel>
              <Select
                value={form.certificateId}
                onValueChange={(v) => setForm((f) => ({ ...f, certificateId: v ?? "" }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("dialog.selectCert")} />
                </SelectTrigger>
                <SelectContent>
                  {MOCK_TLS_CERTIFICATES.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          ) : null}
          {errors.length ? (
            <ul className="space-y-1 text-sm text-brand-magenta-600 dark:text-brand-magenta-400">
              {errors.map((err) => (
                <li key={err}>
                  <FieldError>{err}</FieldError>
                </li>
              ))}
            </ul>
          ) : null}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className={gpuOutlineActionClass}
              onClick={() => setDialogOpen(false)}
            >
              {t("dialog.cancel")}
            </Button>
            <Button type="button" className={gpuPrimaryActionClass} onClick={saveEndpoint}>
              {t("dialog.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DetailDnsRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gray-200 px-4 py-3 dark:border-gray-800">
      <span className="text-muted-foreground-sm">{label}</span>
      <CopyInline value={value} />
    </div>
  );
}