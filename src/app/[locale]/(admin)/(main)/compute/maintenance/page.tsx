import ComputeMaintenanceListing from "@/components/main/compute/maintenance/listing";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Instance Maintenance | Tech National Hypercloud",
};

export default function Page() {
  return <ComputeMaintenanceListing />;
}