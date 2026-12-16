import { cn } from "@/utils";
import type { ReactNode } from "react";

export default function OperationsPageShell({
  children,
  footer,
  className,
}: {
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col pb-2", className)}>
      {children}
      {footer}
    </div>
  );
}
