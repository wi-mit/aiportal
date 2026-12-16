import ComputeConfigurationWizard from "@/components/main/compute/configurations/configuration-wizard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Configuration | Compute",
};

export default function Page() {
  return <ComputeConfigurationWizard mode="create" />;
}