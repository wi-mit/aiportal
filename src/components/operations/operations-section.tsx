import SectionCard from "@/components/common/section-card";
import type { ReactNode } from "react";

export default function OperationsSection({
  title,
  description,
  children,
  headerAside,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  headerAside?: ReactNode;
  className?: string;
}) {
  return (
    <SectionCard
      title={title}
      description={description}
      headerAside={headerAside}
      className={className}
    >
      {children}
    </SectionCard>
  );
}
