"use client";

import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useRouter } from "@/i18n/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { notFound } from "next/navigation";
import { STORAGE_TYPES } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { formatStorageRegion } from "../../lib/format";
import { useStorageStore } from "../../hooks/use-storage-store";
import { readGpuInstancesFromStorage } from "../../lib/sync-gpu";
import { findAttachableInstances } from "../../lib/gpu-mutations";
import { shortResourceId } from "../../lib/records";
import { formatMonthlyEstimate } from "../../lib/pricing";
import VolumeStatusBadge from "../../shared/volume-status-badge";
import StorageActivityTimeline from "../../shared/storage-activity-timeline";

interface VolumeDetailsProps {
  volumeId: string;
}

export default function VolumeDetailsPage({ volumeId }: VolumeDetailsProps) {
  const t = useTranslations("storage.volumes.details");
  const tVol = useTranslations("storage.volumes");
  const tCrumbs = useTranslations("storage.crumbs");
  const format = useFormatter();
  const router = useRouter();
  const {
    getVolume,
    snapshots,
    activity,
    attachVolume,
    detachVolume,
    resizeVolume,
    deleteVolume,
    createSnapshot,
  } = useStorageStore();

  const volume = getVolume(volumeId);
  const [attachOpen, setAttachOpen] = useState(false);
  const [detachOpen, setDetachOpen] = useState(false);
  const [resizeOpen, setResizeOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [snapOpen, setSnapOpen] = useState(false);
  const [targetInstance, setTargetInstance] = useState("");
  const [newSize, setNewSize] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [snapName, setSnapName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const attachable = useMemo(() => {
    if (!volume) {
      return [];
    }
    return findAttachableInstances(readGpuInstancesFromStorage(), volume.regionId);
  }, [volume]);

  const volumeSnapshots = useMemo(
    () => snapshots.filter((s) => s.sourceVolumeId === volumeId),
    [snapshots, volumeId],
  );

  if (!volume) {
    notFound();
  }

  const typeLabel =
    STORAGE_TYPES.find((s) => s.id === volume.storageTypeId)?.label ?? volume.storageTypeId;
  const canDataOps =
    volume.role === "data" && !volume.serviceOwner && volume.status !== "deleting";
  const canDetach = canDataOps && volume.attachment;
  const canAttach = canDataOps && !volume.attachment && volume.status === "available";
  const canResize =
    (volume.role === "boot" || volume.role === "data") &&
    volume.status !== "creating" &&
    volume.status !== "resizing";
  const canDelete = canDataOps && !volume.attachment;

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch {
      setMessage("Action blocked or invalid.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={volume.name}
        title={volume.name}
        subtitle={shortResourceId(volume.id)}
        crumbs={[
          { label: tCrumbs("storage"), href: "/infrastructure/storage/volumes" },
          { label: tCrumbs("volumes"), href: "/infrastructure/storage/volumes" },
          { label: volume.name },
        ]}
        action={
          <div className="flex flex-wrap gap-2">
            {canAttach ? (
              <Button variant="brand" size="sm" onClick={() => setAttachOpen(true)}>
                {t("attach")}
              </Button>
            ) : null}
            {canDetach ? (
              <Button variant="outline" size="sm" onClick={() => setDetachOpen(true)}>
                {t("detach")}
              </Button>
            ) : null}
            {canResize ? (
              <Button variant="outline" size="sm" onClick={() => {
                setNewSize(String(volume.sizeGb + 100));
                setResizeOpen(true);
              }}>
                {t("resize")}
              </Button>
            ) : null}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSnapName(`${volume.name}-snap`);
                setSnapOpen(true);
              }}
            >
              {t("createSnapshot")}
            </Button>
            <Link
              href={`/billing/cost-usage?resourceId=${volumeId}`}
              className="inline-flex h-8 items-center rounded-md border border-gray-200 px-3 text-sm hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/5"
            >
              Usage & Cost
            </Link>
            {canDelete ? (
              <Button variant="outline" size="sm" onClick={() => setDeleteOpen(true)}>
                {tVol("deleteModal.confirm")}
              </Button>
            ) : null}
          </div>
        }
      />

      {message ? (
        <p className="mb-4 text-sm text-brand-magenta-600">{message}</p>
      ) : null}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { title: "Capacity", value: `${volume.sizeGb} GB` },
          { title: "Storage Type", value: typeLabel },
          {
            title: "Attachment",
            value: volume.attachment ? volume.attachment.instanceName : "Unattached",
          },
          { title: "Region", value: formatStorageRegion(volume.regionId) },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3"
          >
            <p className="text-muted-foreground-xs text-xs">{card.title}</p>
            <p className="text-lg font-semibold">{card.value}</p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="overview">
        <TabsList variant="line">
          <TabsTrigger value="overview">{t("tabs.overview")}</TabsTrigger>
          <TabsTrigger value="attachments">{t("tabs.attachments")}</TabsTrigger>
          <TabsTrigger value="snapshots">{t("tabs.snapshots")}</TabsTrigger>
          <TabsTrigger value="activity">{t("tabs.activity")}</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="pt-4">
          <ComponentCard title="Volume Information">
            <dl className="grid gap-3 sm:grid-cols-2">
              <Detail label="Volume ID" value={volume.id} />
              <Detail label="Name" value={volume.name} />
              <Detail label="Status" value={<VolumeStatusBadge status={volume.status} />} />
              <Detail
                label="Role"
                value={
                  volume.role === "boot"
                    ? t("roleBoot")
                    : volume.serviceOwner
                      ? t("roleManaged")
                      : t("roleData")
                }
              />
              <Detail
                label="Created"
                value={format.dateTime(new Date(volume.createdAt), { dateStyle: "medium" })}
              />
              <Detail
                label="Billing"
                value={formatMonthlyEstimate(volume.storageTypeId, volume.sizeGb) || "—"}
              />
            </dl>
          </ComponentCard>
        </TabsContent>
        <TabsContent value="attachments" className="pt-4">
          <ComponentCard title={t("tabs.attachments")}>
            {volume.attachment ? (
              <dl className="space-y-2 text-sm">
                <Detail label="Instance" value={volume.attachment.instanceName} />
                <Detail label="Instance ID" value={volume.attachment.instanceId} />
                <Detail label="State" value={volume.attachment.attachmentStatus} />
                <Detail
                  label="Attached"
                  value={format.dateTime(new Date(volume.attachment.attachedAt), {
                    dateStyle: "medium",
                  })}
                />
                <Link
                  href={`/infrastructure/gpu-instances/${volume.attachment.instanceId}`}
                  className="text-brand-emphasis text-sm hover:underline"
                >
                  Open GPU Instance
                </Link>
              </dl>
            ) : (
              <p className="text-muted-foreground-sm text-sm">{tVol("table.notAttached")}</p>
            )}
          </ComponentCard>
        </TabsContent>
        <TabsContent value="snapshots" className="pt-4">
          <ComponentCard title={t("tabs.snapshots")}>
            {volumeSnapshots.length === 0 ? (
              <p className="text-muted-foreground-sm text-sm">—</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {volumeSnapshots.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={`/infrastructure/storage/snapshots/${s.id}`}
                      className="text-brand-emphasis hover:underline"
                    >
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </ComponentCard>
        </TabsContent>
        <TabsContent value="activity" className="pt-4">
          <ComponentCard title={t("tabs.activity")}>
            <StorageActivityTimeline
              events={activity}
              resourceId={volumeId}
              resourceType="volume"
            />
          </ComponentCard>
        </TabsContent>
      </Tabs>

      <Dialog open={attachOpen} onOpenChange={setAttachOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tVol("attachModal.title")}</DialogTitle>
            <DialogDescription>{t("attachSuccessNote")}</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel>{tVol("attachModal.volume")}</FieldLabel>
            <Input readOnly value={volume.name} />
          </Field>
          <Field>
            <FieldLabel>{tVol("attachModal.instance")}</FieldLabel>
            <Select
              value={targetInstance}
              onValueChange={(v) => v && setTargetInstance(v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="—" />
              </SelectTrigger>
              <SelectContent>
                {attachable.map((inst) => (
                  <SelectItem key={inst.id} value={inst.id}>
                    {inst.form.instanceName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <DialogFooter>
            <Button
              variant="brand"
              disabled={!targetInstance || busy}
              onClick={() =>
                run(async () => {
                  await attachVolume(volumeId, targetInstance);
                  setAttachOpen(false);
                  setMessage(t("attachSuccessNote"));
                })
              }
            >
              {tVol("attachModal.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detachOpen} onOpenChange={setDetachOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tVol("detachModal.title")}</DialogTitle>
            <DialogDescription>{tVol("detachModal.warning")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="brand"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await detachVolume(volumeId);
                  setDetachOpen(false);
                })
              }
            >
              {tVol("detachModal.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={resizeOpen} onOpenChange={setResizeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tVol("resizeModal.title")}</DialogTitle>
            <DialogDescription>{tVol("resizeModal.fsWarning")}</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel>{tVol("resizeModal.new")}</FieldLabel>
            <Input
              type="number"
              value={newSize}
              onChange={(e) => setNewSize(e.target.value)}
            />
          </Field>
          <DialogFooter>
            <Button
              variant="brand"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await resizeVolume(volumeId, Number(newSize));
                  setResizeOpen(false);
                })
              }
            >
              {tVol("resizeModal.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tVol("deleteModal.title")}</DialogTitle>
          </DialogHeader>
          <Field>
            <FieldLabel>{tVol("deleteModal.typeName")}</FieldLabel>
            <Input value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)} />
          </Field>
          <DialogFooter>
            <Button
              variant="brand"
              disabled={busy || deleteConfirm !== volume.name}
              onClick={() =>
                run(async () => {
                  await deleteVolume(volumeId);
                  router.push("/infrastructure/storage/volumes");
                })
              }
            >
              {tVol("deleteModal.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={snapOpen} onOpenChange={setSnapOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("createSnapshot")}</DialogTitle>
          </DialogHeader>
          <Field>
            <FieldLabel>Name</FieldLabel>
            <Input value={snapName} onChange={(e) => setSnapName(e.target.value)} />
          </Field>
          <DialogFooter>
            <Button
              variant="brand"
              disabled={!snapName.trim() || busy}
              onClick={() => {
                const snap = createSnapshot({
                  name: snapName,
                  sourceVolumeId: volumeId,
                });
                setSnapOpen(false);
                router.push(`/infrastructure/storage/snapshots/${snap.id}`);
              }}
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-muted-foreground-xs text-xs">{label}</dt>
      <dd className="text-sm font-medium">{value}</dd>
    </div>
  );
}