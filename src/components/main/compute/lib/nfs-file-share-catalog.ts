import { COMPUTE_NFS_FILE_SHARES } from "../catalog/resources";
import type { ComputeNfsFileShareMock } from "../mock/types";
import { COMPUTE_NETWORK_REGION_ID } from "./network-step-utils";

export type ListAdminNfsFileSharesOptions = {
  compartmentId?: string;
  regionId?: string;
};

export function listAdminNfsFileShares(
  options: ListAdminNfsFileSharesOptions = {},
): ComputeNfsFileShareMock[] {
  const regionId = options.regionId ?? COMPUTE_NETWORK_REGION_ID;
  return COMPUTE_NFS_FILE_SHARES.filter((share) => {
    if (share.regionId !== regionId) {
      return false;
    }
    if (options.compartmentId && share.compartmentId !== options.compartmentId) {
      return false;
    }
    return true;
  });
}

export function getNfsFileShareById(id: string): ComputeNfsFileShareMock | undefined {
  return COMPUTE_NFS_FILE_SHARES.find((s) => s.id === id);
}

export function getNfsFileShareLabel(id: string): string {
  return getNfsFileShareById(id)?.name ?? id;
}

export function isAdminNfsFileShareId(id: string): boolean {
  return COMPUTE_NFS_FILE_SHARES.some((s) => s.id === id);
}