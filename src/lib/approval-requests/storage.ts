import { readJsonStorage, writeJsonStorage } from "@/components/main/infrastructure/gpu-instances/lib/storage";
import type { ApprovalRequest } from "./types";

export const APPROVAL_REQUESTS_STORAGE_KEY = "platform:approval-requests:v1";

export function loadApprovalRequests(): ApprovalRequest[] {
  return readJsonStorage<ApprovalRequest[]>(APPROVAL_REQUESTS_STORAGE_KEY, []);
}

export function saveApprovalRequests(requests: ApprovalRequest[]): void {
  writeJsonStorage(APPROVAL_REQUESTS_STORAGE_KEY, requests);
}