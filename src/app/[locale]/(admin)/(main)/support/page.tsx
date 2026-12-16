import SupportPage from "@/components/main/support";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Support | Tech National Hypercloud",
  description:
    "Open and track support tickets for GPU instances, notebooks, storage, and billing.",
};

export default function Page() {
  return <SupportPage />;
}
