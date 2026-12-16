import ApprovalRequestsScreen from "@/components/main/configuration/approval-requests";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Approval Requests | Operations Console",
};

export default function ApprovalRequestsPage() {
  return <ApprovalRequestsScreen />;
}