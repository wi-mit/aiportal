import { Link } from "@/i18n/navigation";

interface BreadcrumbProps {
  pageTitle: string;
}

const PageBreadcrumb: React.FC<BreadcrumbProps> = ({ pageTitle }) => {
  return (
    <div className="dashboard-hero-bleed">
      <div className="dashboard-hero-bleed-surface py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <h2 className="text-xl font-semibold text-brand-emphasis" x-text="pageName">
              {pageTitle}
            </h2>
          </div>
          <nav aria-label="Breadcrumb" className="dashboard-hero-crumb-trail">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link
                  className="inline-flex items-center gap-1.5 text-sm"
                  href="/"
                >
                  Home
                  <svg
                    className="stroke-current rtl:rotate-180"
                    width="17"
                    height="16"
                    viewBox="0 0 17 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M6.0765 12.667L10.2432 8.50033L6.0765 4.33366"
                      stroke=""
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </li>
              <li className="dashboard-hero-crumb-current text-sm">
                {pageTitle}
              </li>
            </ol>
          </nav>
        </div>
      </div>
      <div className="brand-gradient-strip" aria-hidden />
    </div>
  );
};

export default PageBreadcrumb;