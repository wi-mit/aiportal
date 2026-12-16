"use client";

import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { notFound } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { useStorageStore } from "../../hooks/use-storage-store";
import { formatBytes } from "../../lib/listing";
import StorageActivityTimeline from "../../shared/storage-activity-timeline";
import { formatStorageRegion } from "../../lib/format";

interface BucketDetailsProps {
  bucketId: string;
}

export default function BucketDetailsPage({ bucketId }: BucketDetailsProps) {
  const t = useTranslations("storage.objectStorage.bucket");
  const tRoot = useTranslations("storage.objectStorage");
  const tCrumbs = useTranslations("storage.crumbs");
  const router = useRouter();
  const {
    getBucket,
    listObjectsInBucket,
    uploadMockObjects,
    createFolder,
    deleteObject,
    downloadObject,
    deleteBucket,
    activity,
  } = useStorageStore();

  const bucket = getBucket(bucketId);
  const [prefix, setPrefix] = useState("");
  const parentPrefix = useMemo(() => {
    if (!prefix) {
      return null;
    }
    const parts = prefix.replace(/\/$/, "").split("/");
    parts.pop();
    return parts.length ? `${parts.join("/")}/` : "";
  }, [prefix]);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const rows = useMemo(
    () => (bucket ? listObjectsInBucket(bucketId, prefix) : []),
    [bucket, bucketId, listObjectsInBucket, prefix],
  );

  if (!bucket) {
    notFound();
  }

  const onUpload = async (files: FileList | null) => {
    if (!files?.length) {
      return;
    }
    setBusy(true);
  setProgress(0);
    try {
      await uploadMockObjects(bucketId, prefix, Array.from(files), setProgress);
      setUploadOpen(false);
    } finally {
      setBusy(false);
      setProgress(0);
    }
  };

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={bucket.name}
        title={bucket.name}
        subtitle={bucket.id}
        crumbs={[
          { label: tCrumbs("storage"), href: "/infrastructure/storage/volumes" },
          {
            label: tCrumbs("objectStorage"),
            href: "/infrastructure/storage/object-storage",
          },
          { label: bucket.name },
        ]}
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="brand" size="sm" onClick={() => setUploadOpen(true)}>
              {tRoot("bucket.upload")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => setFolderOpen(true)}>
              {t("newfolder")}
            </Button>
          </div>
        }
      />

      <Tabs defaultValue="objects">
        <TabsList variant="line">
          <TabsTrigger value="objects">{t("tabs.objects")}</TabsTrigger>
          <TabsTrigger value="permissions">{t("tabs.permissions")}</TabsTrigger>
          <TabsTrigger value="settings">{t("tabs.settings")}</TabsTrigger>
          <TabsTrigger value="activity">{t("tabs.activity")}</TabsTrigger>
        </TabsList>
        <TabsContent value="objects" className="pt-4">
          <ComponentCard title={t("tabs.objects")}>
            <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">/</span>
              {prefix ? (
                <button
                  type="button"
                  className="text-brand-emphasis hover:underline"
                  onClick={() => setPrefix("")}
                >
                  {bucket.name}
                </button>
              ) : (
                <span>{bucket.name}</span>
              )}
              {prefix
                .split("/")
                .filter(Boolean)
                .map((part, i, arr) => {
                  const path = arr.slice(0, i + 1).join("/") + "/";
                  return (
                    <span key={path}>
                      /{" "}
                      <button
                        type="button"
                        className="text-brand-emphasis hover:underline"
                        onClick={() => setPrefix(path)}
                      >
                        {part}
                      </button>
                    </span>
                  );
                })}
            </div>
            {parentPrefix !== null ? (
              <Button variant="outline" size="sm" className="mb-3" onClick={() => setPrefix(parentPrefix)}>
                ..
              </Button>
            ) : null}
            {rows.length === 0 ? (
              <p className="text-muted-foreground-sm text-sm">{t("empty")}</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Size</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((obj) => (
                    <TableRow key={obj.id + obj.objectKey}>
                      <TableCell>
                        {obj.isFolder ? (
                          <button
                            type="button"
                            className="text-brand-emphasis hover:underline"
                            onClick={() => setPrefix(obj.objectKey)}
                          >
                            {obj.name}/
                          </button>
                        ) : (
                          obj.name
                        )}
                      </TableCell>
                      <TableCell>{obj.isFolder ? "Folder" : "Object"}</TableCell>
                      <TableCell>{obj.isFolder ? "—" : formatBytes(obj.sizeBytes)}</TableCell>
                      <TableCell className="flex gap-2">
                        {!obj.isFolder && obj.dataAvailability === "local-demo" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => downloadObject(obj.id)}
                          >
                            Download
                          </Button>
                        ) : null}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => deleteObject(obj.id)}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </ComponentCard>
        </TabsContent>
        <TabsContent value="permissions" className="pt-4">
          <ComponentCard title={t("tabs.permissions")}>
            <p className="text-muted-foreground-sm text-sm">{t("permissionsBlurb")}</p>
            <ul className="mt-4 list-disc space-y-1 ps-5 text-sm">
              <li>{tRoot("accessPrivate")}</li>
              <li>Public access: blocked</li>
              <li>Credential management: not connected</li>
            </ul>
          </ComponentCard>
        </TabsContent>
        <TabsContent value="settings" className="pt-4">
          <ComponentCard title={t("tabs.settings")}>
            <dl className="space-y-2 text-sm">
              <SettingsRow label="Region" value={formatStorageRegion(bucket.regionId)} />
              <SettingsRow label="Versioning" value="Disabled" />
            </dl>
            <Button
              variant="outline"
              className="mt-4"
              onClick={async () => {
                const res = await deleteBucket(bucketId);
                if (res.ok) {
                  router.push("/infrastructure/storage/object-storage");
                } else {
                  alert(t("deleteBucketBlocked"));
                }
              }}
            >
              Delete bucket
            </Button>
          </ComponentCard>
        </TabsContent>
        <TabsContent value="activity" className="pt-4">
          <ComponentCard title={t("tabs.activity")}>
            <StorageActivityTimeline events={activity} resourceId={bucketId} resourceType="bucket" />
          </ComponentCard>
        </TabsContent>
      </Tabs>

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tRoot("bucket.upload")}</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground-sm text-sm">{tRoot("bucket.uploadDemo")}</p>
          <input
            ref={fileRef}
            type="file"
            multiple
            className="text-sm"
            onChange={(e) => onUpload(e.target.files)}
          />
          {progress > 0 ? <p className="text-sm">Simulated progress: {progress}%</p> : null}
          <DialogFooter>
            <Button variant="brand" disabled={busy} onClick={() => fileRef.current?.click()}>
              Select files
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={folderOpen} onOpenChange={setFolderOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("newfolder")}</DialogTitle>
          </DialogHeader>
          <Field>
            <FieldLabel>Folder name</FieldLabel>
            <Input value={folderName} onChange={(e) => setFolderName(e.target.value)} />
          </Field>
          <DialogFooter>
            <Button
              variant="brand"
              onClick={() => {
                createFolder(bucketId, prefix, folderName);
                setFolderOpen(false);
                setFolderName("");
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

function SettingsRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground-xs text-xs">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}