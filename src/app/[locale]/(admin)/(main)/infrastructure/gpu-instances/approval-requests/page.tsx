import GpuApprovalRequestsScreen from "@/components/main/infrastructure/gpu-instances/approval-requests";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GPU Approval Requests | Infrastructure",
};

export default function GpuApprovalRequestsPage() {
  return <GpuApprovalRequestsScreen />;
}