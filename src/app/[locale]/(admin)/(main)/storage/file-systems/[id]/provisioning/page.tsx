import FileSystemProvisioning from "@/components/main/storage/file-systems/provisioning";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "File System Provisioning | Tech National Hypercloud",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <FileSystemProvisioning fileSystemId={id} />;
}