import KubernetesSettingsScreen from "@/components/operations/system/kubernetes-settings-screen";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kubernetes Settings | Operations Console",
};

export default function KubernetesSettingsPage() {
  return <KubernetesSettingsScreen />;
}
