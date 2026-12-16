import VolumesListingPage from "@/components/main/infrastructure/storage/volumes/listing";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Volumes | Storage | AiPortal",
  description: "Create and manage persistent block storage volumes.",
};

export default function Page() {
  return <VolumesListingPage />;
}