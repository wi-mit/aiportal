"use client";

import AuthCardShell from "@/components/others/auth/shared/auth-card-shell";
import SignInFormFields from "./form";

export default function SignIn() {
  return (
    <AuthCardShell headingId="sign-in-project-heading" title="Sign in">
      <SignInFormFields />
    </AuthCardShell>
  );
}
