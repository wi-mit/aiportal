import CreateVolumePage from "@/components/main/infrastructure/storage/volumes/create";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Volume | Storage",
};

export default function Page() {
  return <CreateVolumePage />;
}