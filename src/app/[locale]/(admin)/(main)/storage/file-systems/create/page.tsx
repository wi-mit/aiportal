import FileSystemCreationWizard from "@/components/main/storage/file-systems/create/file-system-creation-wizard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create File System | Tech National Hypercloud",
};

export default function Page() {
  return <FileSystemCreationWizard />;
}