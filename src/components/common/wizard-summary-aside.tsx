import { cn } from "@/utils";

import type { ReactNode } from "react";



interface WizardSummaryAsideProps {

  children: ReactNode;

  className?: string;

  /** `4` for 12-column wizard grids (default); `1` for 3-column layouts (e.g. elastic compute). */

  xlColSpan?: 1 | 4;

}



/** Right column wrapper for create wizards — enables sticky summary height + scroll body. */

export default function WizardSummaryAside({

  children,

  className,

  xlColSpan = 4,

}: WizardSummaryAsideProps) {

  return (

    <div

      className={cn(

        "wizard-summary-aside",

        xlColSpan === 4 ? "xl:col-span-4" : "xl:col-span-1",

        className,

      )}

    >

      {children}

    </div>

  );

}
