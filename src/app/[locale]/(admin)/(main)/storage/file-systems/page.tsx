import FileSystemsListing from "@/components/main/storage/file-systems/listing";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "File Systems | Tech National Hypercloud",
  description:
    "Create and manage shared NFS file systems for compute and GPU workloads.",
};

export default function Page() {
  return <FileSystemsListing />;
}