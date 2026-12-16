"use client";

import { ensurePortalDemoStorageVersion } from "@/lib/portal-demo-storage-reset";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

if (typeof window !== "undefined") {
  ensurePortalDemoStorageVersion();
}
import AppHeader from "@/layout/app-layout/header";
import AppShellFooter from "@/layout/app-layout/shell-footer";
import AppSidebar from "@/layout/app-layout/sidebar";
import { ApprovalRequestsProvider } from "@/hooks/use-approval-requests-store";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ApprovalRequestsProvider>
    <SidebarProvider
      data-shell="header-full"
      className="h-svh max-h-svh min-h-0 flex-col overflow-hidden [--app-header-height:calc(var(--brand-mark-height)*2)]"
    >
      <AppHeader />

      <div className="flex min-h-0 w-full flex-1 overflow-hidden">
        <AppSidebar />

        <SidebarInset className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white dark:bg-gray-900">
            <div className="custom-scrollbar scrollbar-gutter-stable min-h-0 flex-1 overflow-auto overscroll-contain touch-pan-y">
            <div className="app-admin-main-shell w-full min-w-0">
              <div className="mx-auto w-full max-w-(--breakpoint-2xl) px-4 py-4 md:px-6 md:py-6">
                {children}
              </div>
            </div>
          </div>
          <AppShellFooter />
        </SidebarInset>
      </div>
    </SidebarProvider>
    </ApprovalRequestsProvider>
  );
}
