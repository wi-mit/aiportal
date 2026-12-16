import TenantLifecycleScreen from "@/components/operations/tenant-lifecycle";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tenant Lifecycle | Operations Console",
};

export default function TenantLifecyclePage() {
  return <TenantLifecycleScreen />;
}
