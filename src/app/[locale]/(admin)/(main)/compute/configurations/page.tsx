import ComputeConfigurationsListing from "@/components/main/compute/configurations/listing";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Instance Configurations | AiPortal",
};

export default function Page() {
  return <ComputeConfigurationsListing />;
}