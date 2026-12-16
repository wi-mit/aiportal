import ManageElasticInstances from "@/components/main/elastic-compute/manage-instances";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manage Compute Instance | Tech National Hypercloud",
  description: "Search, filter, and operate elastic GPU and CPU instances.",
};

export default function ManageElasticInstancesPage() {
  return <ManageElasticInstances />;
}
