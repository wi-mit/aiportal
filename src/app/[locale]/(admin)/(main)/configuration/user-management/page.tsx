import UserManagementScreen from "@/components/operations/user-management";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "User Management | Operations Console",
};

export default function UserManagementPage() {
  return <UserManagementScreen />;
}
