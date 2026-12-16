import RoleManagementScreen from "@/components/operations/role-management";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Role Management | Operations Console",
};

export default function RoleManagementPage() {
  return <RoleManagementScreen />;
}
