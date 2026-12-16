import AiportalHorizontalLockup from "@/components/common/aiportal-horizontal-lockup";
import GridShape from "@/components/common/grid-shape";
import { Link } from "@/i18n/navigation";

export default function AuthMarketingPanel() {
  return (
    <div className="relative hidden h-full w-full items-center justify-center bg-brand-950 lg:grid lg:w-1/2 dark:bg-white/5">
      <div className="z-1 flex h-full items-center justify-center">
        <GridShape />

        <div className="flex max-w-xs flex-col items-center">
          <Link href="/" className="mb-4 inline-flex">
            <AiportalHorizontalLockup priority tone="onBrand" />
          </Link>
          <p className="text-center text-gray-400 dark:text-white/60">
            Free and Open-Source Tailwind CSS Admin Dashboard Template
          </p>
        </div>
      </div>
    </div>
  );
}
