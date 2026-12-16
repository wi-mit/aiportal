import SignIn from "@/components/others/auth/sign-in";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign in | GITEX",
  description: "Sign in to GITEX — National Hypercloud customer portal",
};

export default function SignInPage() {
  return <SignIn />;
}
