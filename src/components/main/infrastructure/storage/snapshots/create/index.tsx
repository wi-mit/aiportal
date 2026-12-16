"use client";

import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useStorageStore } from "../../hooks/use-storage-store";

export default function CreateSnapshotPage() {
  const t = useTranslations("storage.snapshots.createPage");
  const tCrumbs = useTranslations("storage.crumbs");
  const router = useRouter();
  const { volumes, createSnapshot } = useStorageStore();
  const [name, setName] = useState("");
  const [sourceVolumeId, setSourceVolumeId] = useState("");
  const [description, setDescription] = useState("");

  const eligible = volumes.filter((v) => v.status !== "deleting");

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={t("title")}
        title={t("title")}
        subtitle={t("consistency")}
        crumbs={[
          { label: tCrumbs("storage"), href: "/infrastructure/storage/volumes" },
          { label: tCrumbs("snapshots"), href: "/infrastructure/storage/snapshots" },
          { label: tCrumbs("create") },
        ]}
      />
      <ComponentCard title={t("title")} className="max-w-xl">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const snap = createSnapshot({ name, description, sourceVolumeId });
            router.push(`/infrastructure/storage/snapshots/${snap.id}`);
          }}
        >
          <Field>
            <FieldLabel>{t("name")}</FieldLabel>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </Field>
          <Field>
            <FieldLabel>{t("source")}</FieldLabel>
            <Select
              value={sourceVolumeId}
              onValueChange={(v) => v && setSourceVolumeId(v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="—" />
              </SelectTrigger>
              <SelectContent>
                {eligible.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.name} · {v.sizeGb} GB
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>{t("description")}</FieldLabel>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <div className="flex gap-2">
            <Button type="submit" variant="brand" disabled={!name || !sourceVolumeId}>
              {t("submit")}
            </Button>
            <Link href="/infrastructure/storage/snapshots">
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </ComponentCard>
    </>
  );
}