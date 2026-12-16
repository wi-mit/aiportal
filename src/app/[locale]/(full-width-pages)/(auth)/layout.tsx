import { ThemeProvider } from "@/context/theme-context";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider>
      <div className="relative z-1 min-h-screen w-full">{children}</div>
    </ThemeProvider>
  );
}
