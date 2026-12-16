import AuditLogsScreen from "@/components/operations/system/audit-logs-screen";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Audit Logs | Operations Console",
};

export default function AuditLogsPage() {
  return <AuditLogsScreen />;
}
