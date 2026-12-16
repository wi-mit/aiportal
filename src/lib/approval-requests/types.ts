export type ApprovalResourceKind =
  | "gpu_instance"
  | "compute_instance"
  | "notebook"
  | "deployment"
  | "file_system"
  | "ml_job";

export type ApprovalAction = "stop" | "delete";

export type ApprovalRequestStatus = "pending" | "approved" | "rejected";

export type ResourcePendingApproval = {
  requestId: string;
  action: ApprovalAction;
};

export type ApprovalApproverRef = {
  role: "application_owner" | "line_manager";
  name: string;
  email: string;
};

export interface ApprovalRequest {
  id: string;
  resourceKind: ApprovalResourceKind;
  resourceId: string;
  resourceName: string;
  projectId?: string;
  action: ApprovalAction;
  status: ApprovalRequestStatus;
  requesterName: string;
  requesterEmail: string;
  approvers: ApprovalApproverRef[];
  reason?: string;
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}