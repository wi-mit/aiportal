import AuthTopBar from "./top-bar";

interface AuthCardShellProps {
  headingId: string;
  title: string;
  children: React.ReactNode;
}

export default function AuthCardShell({
  headingId,
  title,
  children,
}: AuthCardShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-gray-100">
      <AuthTopBar />

      <main className="flex flex-1 items-center justify-center px-4 py-6 sm:px-6 sm:py-8">
        <section
          className="w-full max-w-lg rounded-md border border-white bg-linear-to-t from-brand-tint to-white px-6 py-7 shadow-theme-md sm:px-8 sm:py-8"
          aria-labelledby={headingId}
        >
          <h1
            id={headingId}
            className="font-duco text-2xl font-bold text-black"
          >
            {title}
          </h1>

          <div className="mt-5" aria-label="Identify domain">
            <p className="text-sm text-gray-500">Identify Domain</p>
            <p className="font-duco text-lg font-semibold text-brand-500">
              GITEX
            </p>
          </div>

          <div className="mt-6">{children}</div>
        </section>
      </main>
    </div>
  );
}
