import { TableHeader, TableRow } from "@/components/ui/table";
import type { ReactNode } from "react";

interface ListingTableHeaderRowProps {
  children: ReactNode;
}

export default function ListingTableHeaderRow({ children }: ListingTableHeaderRowProps) {
  return (
    <TableHeader>
      <TableRow className="bg-gray-50 dark:bg-gray-900/50 [&_th]:text-start">{children}</TableRow>
    </TableHeader>
  );
}