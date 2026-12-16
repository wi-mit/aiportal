"use client";

import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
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
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { MOCK_REGIONS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { createBucketSchema } from "../../lib/schema";
import { useStorageStore } from "../../hooks/use-storage-store";
import type { z } from "zod";

type FormValues = z.infer<typeof createBucketSchema>;

export default function CreateBucketPage() {
  const t = useTranslations("storage.objectStorage.createPage");
  const tCrumbs = useTranslations("storage.crumbs");
  const router = useRouter();
  const { createBucket, buckets } = useStorageStore();

  const form = useForm<FormValues>({
    resolver: zodResolver(createBucketSchema),
    defaultValues: {
      name: "",
      regionId: MOCK_REGIONS[0]?.id ?? "",
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    if (buckets.some((b) => b.name === values.name)) {
      form.setError("name", { message: "Bucket name already exists" });
      return;
    }
    const bucket = createBucket(values);
    router.push(`/infrastructure/storage/object-storage/${bucket.id}`);
  });

  return (
    <>
      <DashboardPageHero
        breadcrumbLabel={t("title")}
        title={t("title")}
        crumbs={[
          { label: tCrumbs("storage"), href: "/infrastructure/storage/volumes" },
          {
            label: tCrumbs("objectStorage"),
            href: "/infrastructure/storage/object-storage",
          },
          { label: tCrumbs("create") },
        ]}
      />
      <ComponentCard title={t("title")} className="max-w-lg">
        <form onSubmit={onSubmit} className="space-y-4">
          <Controller
            name="name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field>
                <FieldLabel>{t("name")}</FieldLabel>
                <Input {...field} placeholder="my-model-artifacts" />
                {fieldState.error ? <FieldError>{fieldState.error.message}</FieldError> : null}
              </Field>
            )}
          />
          <Controller
            name="regionId"
            control={form.control}
            render={({ field }) => (
              <Field>
                <FieldLabel>{t("region")}</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MOCK_REGIONS.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          />
          <p className="text-muted-foreground-sm text-sm">
            {t("access")}: Private · {t("encryption")}
          </p>
          <div className="flex gap-2">
            <Button type="submit" variant="brand">
              {t("submit")}
            </Button>
            <Link href="/infrastructure/storage/object-storage">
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