import SnapshotsListingPage from "@/components/main/infrastructure/storage/snapshots/listing";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Snapshots | Storage",
};

export default function Page() {
  return <SnapshotsListingPage />;
}