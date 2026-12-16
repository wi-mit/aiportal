import SnapshotDetailsPage from "@/components/main/infrastructure/storage/snapshots/details";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Snapshot Details | Storage",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SnapshotDetailsPage snapshotId={id} />;
}