"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { executeApprovedAction } from "@/lib/approval-requests/execute-approved-action";
import {
  resolveApprovers,
  resolveRequesterIdentity,
} from "@/lib/approval-requests/resolve-approvers";
import { setResourcePendingApproval } from "@/lib/approval-requests/resource-pending";
import {
  loadApprovalRequests,
  saveApprovalRequests,
} from "@/lib/approval-requests/storage";
import type {
  ApprovalAction,
  ApprovalRequest,
  ApprovalResourceKind,
} from "@/lib/approval-requests/types";

function generateRequestId() {
  return `appr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

interface CreateApprovalInput {
  resourceKind: ApprovalResourceKind;
  resourceId: string;
  resourceName: string;
  projectId?: string;
  action: ApprovalAction;
  reason?: string;
}

interface ApprovalRequestsContextValue {
  requests: ApprovalRequest[];
  hydrated: boolean;
  createRequest: (input: CreateApprovalInput) => ApprovalRequest;
  approveRequest: (requestId: string) => boolean;
  rejectRequest: (requestId: string) => boolean;
  getRequest: (requestId: string) => ApprovalRequest | undefined;
  listPending: () => ApprovalRequest[];
  refreshFromStorage: () => void;
}

const ApprovalRequestsContext = createContext<ApprovalRequestsContextValue | null>(null);

export function ApprovalRequestsProvider({ children }: { children: ReactNode }) {
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const refreshFromStorage = useCallback(() => {
    setRequests(loadApprovalRequests());
  }, []);

  useEffect(() => {
    refreshFromStorage();
    setHydrated(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key === "platform:approval-requests:v1") {
        refreshFromStorage();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refreshFromStorage]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    saveApprovalRequests(requests);
  }, [hydrated, requests]);

  const createRequest = useCallback((input: CreateApprovalInput): ApprovalRequest => {
    const requester = resolveRequesterIdentity();
    const id = generateRequestId();
    const record: ApprovalRequest = {
      id,
      resourceKind: input.resourceKind,
      resourceId: input.resourceId,
      resourceName: input.resourceName,
      projectId: input.projectId,
      action: input.action,
      status: "pending",
      requesterName: requester.name,
      requesterEmail: requester.email,
      approvers: resolveApprovers(input.projectId),
      reason: input.reason?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    setRequests((prev) => [record, ...prev]);
    setResourcePendingApproval(input.resourceKind, input.resourceId, {
      requestId: id,
      action: input.action,
    });
    return record;
  }, []);

  const resolveRequest = useCallback((requestId: string, status: "approved" | "rejected") => {
    const prev = loadApprovalRequests();
    const existing = prev.find((r) => r.id === requestId && r.status === "pending");
    if (!existing) {
      return false;
    }
    if (status === "approved") {
      executeApprovedAction(existing.resourceKind, existing.resourceId, existing.action);
    } else {
      setResourcePendingApproval(existing.resourceKind, existing.resourceId, null);
    }
    const resolvedAt = new Date().toISOString();
    const next = prev.map((row) =>
      row.id === requestId
        ? {
            ...row,
            status,
            resolvedAt,
            resolvedBy: resolveRequesterIdentity().name,
          }
        : row,
    );
    setRequests(next);
    return true;
  }, []);

  const approveRequest = useCallback(
    (requestId: string) => resolveRequest(requestId, "approved"),
    [resolveRequest],
  );

  const rejectRequest = useCallback(
    (requestId: string) => resolveRequest(requestId, "rejected"),
    [resolveRequest],
  );

  const getRequest = useCallback(
    (requestId: string) => requests.find((r) => r.id === requestId),
    [requests],
  );

  const listPending = useCallback(
    () => requests.filter((r) => r.status === "pending"),
    [requests],
  );

  const value = useMemo(
    () => ({
      requests,
      hydrated,
      createRequest,
      approveRequest,
      rejectRequest,
      getRequest,
      listPending,
      refreshFromStorage,
    }),
    [
      requests,
      hydrated,
      createRequest,
      approveRequest,
      rejectRequest,
      getRequest,
      listPending,
      refreshFromStorage,
    ],
  );

  return (
    <ApprovalRequestsContext.Provider value={value}>
      {children}
    </ApprovalRequestsContext.Provider>
  );
}

export function useApprovalRequestsStore() {
  const ctx = useContext(ApprovalRequestsContext);
  if (!ctx) {
    throw new Error("useApprovalRequestsStore requires ApprovalRequestsProvider");
  }
  return ctx;
}