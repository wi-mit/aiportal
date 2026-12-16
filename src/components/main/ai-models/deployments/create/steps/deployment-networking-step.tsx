"use client";

import PaasNetworkingFields from "@/components/main/paas-journeys/components/paas-networking-fields";
import { useFormContext } from "react-hook-form";
import type { DeploymentWizardSchema } from "../../lib/schema";

export default function DeploymentNetworkingStep() {
  const { watch, setValue } = useFormContext<DeploymentWizardSchema>();

  return (
    <PaasNetworkingFields
      includeVirtualNetwork
      fqdn={watch("fqdn") ?? ""}
      port={watch("servicePort")}
      securityGroupId={watch("securityGroupId") ?? ""}
      vcnId={watch("vcnId") ?? ""}
      subnetId={watch("subnetId") ?? ""}
      onFqdnChange={(v) => setValue("fqdn", v, { shouldDirty: true, shouldValidate: true })}
      onPortChange={(v) => setValue("servicePort", v, { shouldValidate: true })}
      onSecurityGroupChange={(v) => setValue("securityGroupId", v, { shouldDirty: true })}
      onVcnChange={(v) => setValue("vcnId", v, { shouldDirty: true, shouldValidate: true })}
      onSubnetChange={(v) => setValue("subnetId", v, { shouldDirty: true, shouldValidate: true })}
    />
  );
}