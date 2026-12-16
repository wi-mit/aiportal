import ComputeMaintenanceEditor from "@/components/main/compute/maintenance/editor";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manage Configuration | Instance Maintenance",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ComputeMaintenanceEditor instanceId={id} />;
}