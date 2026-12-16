"use client";

import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Link, useRouter } from "@/i18n/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { notFound } from "next/navigation";
import { useEffect, useState } from "react";
import { useStorageStore } from "../../hooks/use-storage-store";
import StorageActivityTimeline from "../../shared/storage-activity-timeline";
import { STORAGE_TYPES } from "@/components/main/infrastructure/gpu-instances/mock/catalog";

interface SnapshotDetailsProps {
  snapshotId: string;
}

export default function SnapshotDetailsPage({ snapshotId }: SnapshotDetailsProps) {
  const t = useTranslations("storage.snapshots");
  const tCrumbs = useTranslations("storage.crumbs");
  const format = useFormatter();
  const router = useRouter();
  const {
    getSnapshot,
    deleteSnapshot,
    createVolumeFromSnapshot,
    activity,
  } = useStorageStore();
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [volName, setVolName] = useState("restored-volume");
  const [sizeGb, setSizeGb] = useState("");

  const snap = getSnapshot(snapshotId);

  useEffect(() => {
    if (snap) {
      setSizeGb(String(snap.sourceSizeGb));
    }
  }, [snap]);

  if (!snap) {
    notFound();
  }

  const storageTypeId = STORAGE_TYPES[0]?.id ?? "standard-ssd";

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={snap.name}
        title={snap.name}
        subtitle={snap.id}
        crumbs={[
          { label: tCrumbs("storage"), href: "/infrastructure/storage/volumes" },
          { label: tCrumbs("snapshots"), href: "/infrastructure/storage/snapshots" },
          { label: snap.name },
        ]}
        action={
          <div className="flex gap-2">
            <Button variant="brand" size="sm" onClick={() => setRestoreOpen(true)}>
              {t("restore.title")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => setDeleteOpen(true)}>
              {t("deleteModal.confirm")}
            </Button>
          </div>
        }
      />
      <ComponentCard title="Snapshot">
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground-xs text-xs">Source</dt>
            <dd>
              <Link
                href={`/infrastructure/storage/volumes/${snap.sourceVolumeId}`}
                className="text-brand-emphasis hover:underline"
              >
                {snap.sourceVolumeName}
              </Link>
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground-xs text-xs">Source size</dt>
            <dd>{snap.sourceSizeGb} GB</dd>
          </div>
          <div>
            <dt className="text-muted-foreground-xs text-xs">Created</dt>
            <dd>{format.dateTime(new Date(snap.createdAt), { dateStyle: "medium" })}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground-xs text-xs">Status</dt>
            <dd>{snap.status}</dd>
          </div>
        </dl>
      </ComponentCard>
      <ComponentCard title="Activity" className="mt-4">
        <StorageActivityTimeline events={activity} resourceId={snapshotId} resourceType="snapshot" />
      </ComponentCard>

      <Dialog open={restoreOpen} onOpenChange={setRestoreOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("restore.title")}</DialogTitle>
          </DialogHeader>
          <Field>
            <FieldLabel>Volume name</FieldLabel>
            <Input value={volName} onChange={(e) => setVolName(e.target.value)} />
          </Field>
          <Field>
            <FieldLabel>Size (GB)</FieldLabel>
            <Input type="number" value={sizeGb} onChange={(e) => setSizeGb(e.target.value)} />
          </Field>
          <DialogFooter>
            <Button
              variant="brand"
              onClick={() => {
                const vol = createVolumeFromSnapshot({
                  snapshotId,
                  name: volName,
                  regionId: snap.regionId,
                  storageTypeId,
                  sizeGb: Number(sizeGb),
                });
                setRestoreOpen(false);
                router.push(`/infrastructure/storage/volumes/${vol.id}`);
              }}
            >
              {t("restore.submit")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("deleteModal.title")}</DialogTitle>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="brand"
              onClick={() => {
                deleteSnapshot(snapshotId);
                router.push("/infrastructure/storage/snapshots");
              }}
            >
              {t("deleteModal.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}