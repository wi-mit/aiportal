import { getSubnetsForVpc } from "@/components/main/infrastructure/gpu-instances/lib/network-configuration";
import { getSubnetById } from "@/components/main/infrastructure/gpu-instances/lib/network-configuration";
import { isValidIpv4Cidr } from "@/components/main/infrastructure/network/lib/validate-cidr";
import { COMPUTE_CAPACITY_RESERVATIONS, PROTECTED_NFS_MOUNT_PATHS } from "../catalog/resources";
import { getComputeShape } from "../catalog/compute-shapes";
import {
  BOOT_VOLUME_MAX_GB,
  BOOT_VOLUME_MIN_GB,
  BOOT_VOLUME_STEP_GB,
} from "../catalog/resources";
import { isAdminNfsFileShareId } from "./nfs-file-share-catalog";
import { COMPUTE_NETWORK_REGION_ID, isSubnetPublicForCompute } from "./network-step-utils";
import type { ComputeInstanceRecord } from "../mock/types";
import type { ComputeInstanceFormValues, ComputeWizardStepId } from "./schema";

export interface ValidationIssue {
  field?: string;
  message: string;
  blocking: boolean;
}

function normalizeMountPath(path: string) {
  const segments = path.split("/").filter(Boolean);
  return "/" + segments.join("/");
}

function sshKeyMaterialValid(values: ComputeInstanceFormValues): boolean {
  if (values.sshKeyMode === "generate") {
    return Boolean(values.sshPublicKeyPaste?.includes("ssh-"));
  }
  if (values.sshKeyMode === "upload" || values.sshKeyMode === "paste") {
    return Boolean(values.sshPublicKeyPaste?.includes("ssh-"));
  }
  return true;
}

export function validateComputeStep(
  step: ComputeWizardStepId,
  values: ComputeInstanceFormValues,
  context: {
    existingNames: string[];
    draftName?: string;
    instances: ComputeInstanceRecord[];
    editingInstanceId?: string;
  },
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (step === "basic") {
    if (!values.instanceName.trim()) {
      issues.push({ field: "instanceName", message: "nameRequired", blocking: true });
    }
    const taken = context.instances.some(
      (i) =>
        i.form.instanceName === values.instanceName &&
        i.id !== context.editingInstanceId,
    );
    if (taken) {
      issues.push({ field: "instanceName", message: "nameTaken", blocking: true });
    }
    if (!values.compartmentId) {
      issues.push({
        field: "compartmentId",
        message: "compartmentRequired",
        blocking: true,
      });
    }
    if (values.capacityType === "CAPACITY_RESERVATION") {
      const res = COMPUTE_CAPACITY_RESERVATIONS.find(
        (r) => r.id === values.capacityReservationId,
      );
      if (!res) {
        issues.push({
          field: "capacityReservationId",
          message: "reservationRequired",
          blocking: true,
        });
      }
    }
  }

  if (step === "shape") {
    if (!values.shapeId || !getComputeShape(values.shapeId)) {
      issues.push({ field: "shapeId", message: "shapeRequired", blocking: true });
    }
    if (values.capacityType === "CAPACITY_RESERVATION") {
      const res = COMPUTE_CAPACITY_RESERVATIONS.find(
        (r) => r.id === values.capacityReservationId,
      );
      if (res && res.shapeId !== values.shapeId) {
        issues.push({
          field: "capacityReservationId",
          message: "reservationShapeMismatch",
          blocking: true,
        });
      }
    }
  }

  if (step === "networking") {
    if (values.primaryNetworkMode === "subnet_ocid") {
      if (!values.subnetOcid?.trim()) {
        issues.push({ field: "subnetOcid", message: "subnetOcidRequired", blocking: true });
      }
    } else if (values.primaryNetworkMode === "create_vcn") {
      if (!values.newVcnName?.trim()) {
        issues.push({ field: "newVcnName", message: "vcnNameRequired", blocking: true });
      }
      if (values.subnetMode === "create_public_subnet") {
        if (!values.newSubnetName?.trim()) {
          issues.push({ field: "newSubnetName", message: "subnetNameRequired", blocking: true });
        }
        const cidr = values.newSubnetCidr?.trim() ?? "";
        if (!isValidIpv4Cidr(cidr)) {
          issues.push({ field: "newSubnetCidr", message: "subnetCidrInvalid", blocking: true });
        }
      } else if (!values.subnetId) {
        issues.push({ field: "subnetId", message: "subnetRequired", blocking: true });
      }
    } else {
      if (!values.vpcId) {
        issues.push({ field: "vpcId", message: "vpcRequired", blocking: true });
      }
      if (!values.subnetId) {
        issues.push({ field: "subnetId", message: "subnetRequired", blocking: true });
      }
      if (
        values.vpcId &&
        values.subnetId &&
        !getSubnetsForVpc(values.vpcId, COMPUTE_NETWORK_REGION_ID).some(
          (s) => s.id === values.subnetId,
        )
      ) {
        issues.push({ field: "subnetId", message: "subnetInvalid", blocking: true });
      }
    }

    if (values.privateIpv4Mode === "manual") {
      const ip = values.privateIpv4Manual?.trim() ?? "";
      if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) {
        issues.push({
          field: "privateIpv4Manual",
          message: "privateIpInvalid",
          blocking: true,
        });
      }
    }
    if (values.privateIpv4Mode === "ocid" && !values.privateIpv4Ocid?.trim()) {
      issues.push({
        field: "privateIpv4Ocid",
        message: "privateIpv4OcidRequired",
        blocking: true,
      });
    }

    if (values.assignPublicIpv4 && values.primaryNetworkMode !== "subnet_ocid") {
      const subnet =
        values.subnetMode === "create_public_subnet"
          ? { isPublic: true, name: "", displayName: "" }
          : getSubnetById(values.subnetId);
      if (!isSubnetPublicForCompute(subnet)) {
        issues.push({
          field: "assignPublicIpv4",
          message: "publicIpv4NotEligible",
          blocking: false,
        });
      }
    }

    if (values.useNsg && values.nsgIds.length === 0) {
      issues.push({ field: "nsgIds", message: "nsgRequired", blocking: true });
    }

    if (values.sshKeyMode === "none") {
      issues.push({
        field: "sshKeyMode",
        message: "sshKeyWarning",
        blocking: false,
      });
    }
    if (!sshKeyMaterialValid(values)) {
      issues.push({
        field: "sshPublicKeyPaste",
        message: "sshKeyInvalid",
        blocking: true,
      });
    }
  }

  if (step === "storage") {
    const size = values.bootVolumeSizeGb;
    if (size < BOOT_VOLUME_MIN_GB || size > BOOT_VOLUME_MAX_GB) {
      issues.push({
        field: "bootVolumeSizeGb",
        message: "bootSizeRange",
        blocking: true,
      });
    }
    if ((size - BOOT_VOLUME_MIN_GB) % BOOT_VOLUME_STEP_GB !== 0) {
      issues.push({
        field: "bootVolumeSizeGb",
        message: "bootSizeIncrement",
        blocking: true,
      });
    }
    const paths = new Set<string>();
    const shareIds = new Set<string>();
    for (const mount of values.nfsMounts) {
      if (!isAdminNfsFileShareId(mount.fileShareId)) {
        issues.push({
          field: "nfsMounts",
          message: "fileShareInvalid",
          blocking: true,
        });
      }
      if (shareIds.has(mount.fileShareId)) {
        issues.push({
          field: "nfsMounts",
          message: "fileShareDuplicate",
          blocking: true,
        });
      }
      shareIds.add(mount.fileShareId);
      const norm = normalizeMountPath(mount.guestMountPoint);
      if (PROTECTED_NFS_MOUNT_PATHS.includes(norm)) {
        issues.push({
          field: "nfsMounts",
          message: "mountPathProtected",
          blocking: true,
        });
      }
      if (paths.has(norm)) {
        issues.push({
          field: "nfsMounts",
          message: "mountPathDuplicate",
          blocking: true,
        });
      }
      paths.add(norm);
    }
  }

  if (step === "review") {
    if (!values.termsAccepted) {
      issues.push({
        field: "termsAccepted",
        message: "termsRequired",
        blocking: true,
      });
    }
  }

  return issues;
}

export function validateFullComputeForm(
  values: ComputeInstanceFormValues,
  context: Parameters<typeof validateComputeStep>[2],
): ValidationIssue[] {
  const steps: ComputeWizardStepId[] = [
    "basic",
    "shape",
    "networking",
    "storage",
  ];
  return steps.flatMap((s) => validateComputeStep(s, values, context));
}