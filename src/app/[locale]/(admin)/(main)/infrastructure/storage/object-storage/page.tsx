import ObjectStorageListingPage from "@/components/main/infrastructure/storage/object-storage/listing";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Object Storage",
};

export default function Page() {
  return <ObjectStorageListingPage />;
}