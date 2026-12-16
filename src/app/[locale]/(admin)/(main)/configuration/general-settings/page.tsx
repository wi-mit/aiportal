import GeneralSettingsScreen from "@/components/operations/general-settings";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "General Settings | Operations Console",
};

export default function GeneralSettingsPage() {
  return <GeneralSettingsScreen />;
}
