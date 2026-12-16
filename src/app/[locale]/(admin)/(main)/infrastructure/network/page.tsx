import NetworkListing from "@/components/main/infrastructure/network/listing";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Network | Tech National Hypercloud",
  description: "View virtual cloud networks and subnets in your tenant.",
};

export default function NetworkPage() {
  return <NetworkListing />;
}