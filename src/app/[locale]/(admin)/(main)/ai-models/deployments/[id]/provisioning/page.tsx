import DeploymentProvisioningPage from "@/components/main/ai-models/deployments/provisioning";
import type { Metadata } from "next";

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = {
  title: "Deployment Provisioning | AI Services",
};

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <DeploymentProvisioningPage deploymentId={id} />;
}
