import FileSystemCreationWizard from "@/components/main/storage/file-systems/create/file-system-creation-wizard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create File System | AiPortal",
};

export default function Page() {
  return <FileSystemCreationWizard />;
}