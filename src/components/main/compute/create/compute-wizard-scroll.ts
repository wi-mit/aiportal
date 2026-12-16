import {
  findWizardScrollParent,
  prefersReducedMotion,
} from "@/components/common/wizard-accordion-scroll";
import {
  computeStepFieldMap,
  type ComputeInstanceFormValues,
  type ComputeWizardStepId,
} from "../lib/schema";

export const COMPUTE_WIZARD_FIELD_IDS = {
  instanceName: "compute-field-instance-name",
  compartmentId: "compute-field-compartment",
  capacityReservationId: "compute-field-capacity-reservation",
  shapeId: "compute-field-shape",
  vpcId: "compute-field-vpc",
  subnetId: "compute-field-subnet",
  subnetOcid: "compute-field-subnet-ocid",
  newVcnName: "compute-field-new-vcn-name",
  newSubnetName: "compute-field-new-subnet-name",
  newSubnetCidr: "compute-field-new-subnet-cidr",
  privateIpv4Manual: "compute-field-private-ipv4-manual",
  privateIpv4Ocid: "compute-field-private-ipv4-ocid",
  nsgIds: "compute-field-nsg",
  sshPublicKeyPaste: "compute-field-ssh-key",
  bootVolumeSizeGb: "compute-field-boot-volume",
  nfsMounts: "compute-field-nfs-mounts",
  termsAccepted: "compute-field-terms",
} as const satisfies Partial<
  Record<keyof ComputeInstanceFormValues, string>
>;

export function getComputeStepForField(
  field: keyof ComputeInstanceFormValues,
): ComputeWizardStepId | undefined {
  for (const step of Object.keys(computeStepFieldMap) as ComputeWizardStepId[]) {
    if (computeStepFieldMap[step].includes(field)) {
      return step;
    }
  }
  return undefined;
}

export function getComputeWizardFieldAnchorId(
  field: keyof ComputeInstanceFormValues | undefined,
): string | undefined {
  if (!field) {
    return undefined;
  }
  return COMPUTE_WIZARD_FIELD_IDS[field as keyof typeof COMPUTE_WIZARD_FIELD_IDS];
}

export function anchorComputeWizardField(
  fieldAnchorId: string,
  options?: { behavior?: ScrollBehavior },
) {
  const anchor = document.getElementById(fieldAnchorId);
  if (!anchor) {
    return;
  }

  const behavior =
    options?.behavior ?? (prefersReducedMotion() ? "auto" : "smooth");
  const scrollParent = findWizardScrollParent(anchor);
  if (!scrollParent) {
    anchor.scrollIntoView({ block: "center", behavior });
  } else {
    const parentTop = scrollParent.getBoundingClientRect().top;
    const anchorRect = anchor.getBoundingClientRect();
    const parentHeight = scrollParent.clientHeight;
    const targetTop =
      scrollParent.scrollTop +
      (anchorRect.top - parentTop) -
      Math.max(0, parentHeight / 2 - anchorRect.height / 2);

    scrollParent.scrollTo({
      top: Math.max(0, targetTop),
      behavior,
    });
  }

  const focusable = anchor.querySelector<HTMLElement>(
    "input:not([type='hidden']):not([disabled]), textarea:not([disabled]), button:not([disabled])",
  );
  focusable?.focus({ preventScroll: true });
}