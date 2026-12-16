import CreateBucketPage from "@/components/main/infrastructure/storage/object-storage/create";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Bucket | Object Storage",
};

export default function Page() {
  return <CreateBucketPage />;
}