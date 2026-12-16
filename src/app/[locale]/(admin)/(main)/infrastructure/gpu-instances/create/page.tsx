import GpuCreationWizard from "@/components/main/infrastructure/gpu-instances/create/gpu-creation-wizard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create GPU Instance | Tech National Hypercloud",
  description: "Configure and launch a GPU compute instance with an example training scenario.",
};

export default function CreateGpuInstancePage() {
  return <GpuCreationWizard />;
}
