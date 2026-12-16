"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Skeleton } from "@/components/ui/skeleton";

export default function ComputeProvisioningPageSkeleton() {
  return (
    <div className="min-w-0 space-y-6 pb-8">
      <DashboardPageHero
        breadcrumbLabel="…"
        title="…"
        subtitle="…"
        crumbs={[{ label: "…" }, { label: "…" }]}
      />
      <Skeleton className="h-32 w-full rounded-xl" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Skeleton className="h-96 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    </div>
  );
}