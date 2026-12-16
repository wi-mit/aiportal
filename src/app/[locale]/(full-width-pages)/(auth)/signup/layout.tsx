import ThemeToggler from "@/components/common/theme-toggler";
import AuthMarketingPanel from "@/components/others/auth/marketing-panel";

export default function SignUpLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen w-full flex-col justify-center bg-white p-6 sm:p-0 lg:flex-row dark:bg-gray-900">
      {children}
      <AuthMarketingPanel />

      <div className="fixed inset-e-6 bottom-6 z-50 hidden sm:block">
        <ThemeToggler />
      </div>
    </div>
  );
}
