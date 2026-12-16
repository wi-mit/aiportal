import VcnDetailsPage from "@/components/main/infrastructure/network/details";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Virtual Cloud Network | Tech National Hypercloud",
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <VcnDetailsPage vcnId={id} />;
}