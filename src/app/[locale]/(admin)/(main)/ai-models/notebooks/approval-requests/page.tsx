import NotebookApprovalRequestsScreen from "@/components/main/ai-models/notebooks/approval-requests";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Notebook Approval Requests | AI Models",
};

export default function NotebookApprovalRequestsPage() {
  return <NotebookApprovalRequestsScreen />;
}