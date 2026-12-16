import CiscoHyperfabricScreen from "@/components/operations/cisco-hyperfabric";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cisco Hyperfabric | Operations Console",
};

export default function CiscoHyperfabricPage() {
  return <CiscoHyperfabricScreen />;
}
