import BucketDetailsPage from "@/components/main/infrastructure/storage/object-storage/details";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bucket Details | Object Storage",
};

export default async function Page({
  params,
}: {
  params: Promise<{ bucketId: string }>;
}) {
  const { bucketId } = await params;
  return <BucketDetailsPage bucketId={bucketId} />;
}