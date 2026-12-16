import ComputeConfigurationsListing from "@/components/main/compute/configurations/listing";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Instance Configurations | Tech National Hypercloud",
};

export default function Page() {
  return <ComputeConfigurationsListing />;
}