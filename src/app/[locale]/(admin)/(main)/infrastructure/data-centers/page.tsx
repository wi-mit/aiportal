import ManageDataCenters from "@/components/main/infrastructure/data-centers";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Data Centers | AiPortal",
  description: "View and manage data centers, locations, and row inventory.",
};

export default function DataCentersPage() {
  return <ManageDataCenters />;
}
