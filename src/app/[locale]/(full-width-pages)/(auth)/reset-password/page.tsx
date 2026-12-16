import ForgotPassword from "@/components/others/auth/forgot-password";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Forgot password | GITEX",
  description: "Reset your GITEX portal password",
};

export default function ResetPasswordPage() {
  return <ForgotPassword />;
}
