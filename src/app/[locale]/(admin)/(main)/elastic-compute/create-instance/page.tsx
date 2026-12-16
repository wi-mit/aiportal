import CreateElasticInstance from "@/components/main/elastic-compute/create-instance";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Compute Instance | Tech National Hypercloud",
  description:
    "Review and create a GPU or CPU compute instance in DeFiTech DSO Dubai.",
};

export default function CreateElasticInstancePage() {
  return <CreateElasticInstance />;
}
