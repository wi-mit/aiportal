import CreateSnapshotPage from "@/components/main/infrastructure/storage/snapshots/create";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Snapshot | Storage",
};

export default function Page() {
  return <CreateSnapshotPage />;
}