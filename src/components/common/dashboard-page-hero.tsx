"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { cn } from "@/utils";
import { Fragment, type ReactNode } from "react";

export interface DashboardHeroCrumb {
  label: string;
  href?: string;
}

export interface DashboardPageHeroProps {
  breadcrumbLabel: string;
  crumbs: DashboardHeroCrumb[];
  title: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
  bleed?: boolean;
  /** When false, only the title block is shown (no breadcrumb trail). */
  showBreadcrumb?: boolean;
}

export default function DashboardPageHero({
  breadcrumbLabel,
  crumbs,
  title,
  subtitle,
  action,
  className,
  bleed = true,
  showBreadcrumb = true,
}: DashboardPageHeroProps) {
  const heroContent = (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between md:items-center">
      <div className="min-w-0 flex-1 space-y-2">
        {showBreadcrumb ? (
          <div className="-mx-1 flex min-w-0 items-center overflow-x-auto px-1 no-scrollbar">
            <Breadcrumb aria-label={breadcrumbLabel} className="min-w-0 shrink-0">
              <BreadcrumbList className="flex-nowrap gap-1 text-sm font-normal whitespace-nowrap">
                {crumbs.map((crumb, index) => (
                  <Fragment key={`${crumb.label}-${index}`}>
                    {index > 0 ? (
                      <BreadcrumbSeparator className="px-0.5">
                        /
                      </BreadcrumbSeparator>
                    ) : null}
                    <BreadcrumbItem>
                      {crumb.href ? (
                        <BreadcrumbLink href={crumb.href}>
                          {crumb.label}
                        </BreadcrumbLink>
                      ) : (
                        <BreadcrumbPage className="font-normal">
                          {crumb.label}
                        </BreadcrumbPage>
                      )}
                    </BreadcrumbItem>
                  </Fragment>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        ) : null}

        <div className="space-y-1">
          <h1 className="text-heading-six font-duco font-semibold break-words text-brand-emphasis">
            {title}
          </h1>
          {subtitle ? (
            <p className="dashboard-hero-subtitle">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
      {action ? (
        <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:items-end">
          {action}
        </div>
      ) : null}
    </div>
  );

  if (bleed) {
    return (
      <div className={cn("dashboard-hero-bleed", className)}>
        <div className="dashboard-hero-bleed-surface">{heroContent}</div>
        <div className="brand-gradient-strip" aria-hidden />
      </div>
    );
  }

  return <div className={cn("mb-6", className)}>{heroContent}</div>;
}
