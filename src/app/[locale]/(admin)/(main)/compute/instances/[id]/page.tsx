import ComputeInstanceDetails from "@/components/main/compute/details";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compute Instance | Tech National Hypercloud",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ComputeInstanceDetails instanceId={id} />;
}