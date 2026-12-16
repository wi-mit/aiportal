"use client";

import AuthCardShell from "@/components/others/auth/shared/auth-card-shell";
import ForgotPasswordForm from "./form";

export default function ForgotPassword() {
  return (
    <AuthCardShell headingId="forgot-password-heading" title="Forgot password">
      <ForgotPasswordForm />
    </AuthCardShell>
  );
}
