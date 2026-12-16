import VolumeDetailsPage from "@/components/main/infrastructure/storage/volumes/details";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Volume Details | Storage",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VolumeDetailsPage volumeId={id} />;
}