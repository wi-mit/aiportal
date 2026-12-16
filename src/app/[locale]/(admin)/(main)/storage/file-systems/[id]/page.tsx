import FileSystemDetails from "@/components/main/storage/file-systems/details";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "File System Details | Tech National Hypercloud",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <FileSystemDetails fileSystemId={id} />;
}