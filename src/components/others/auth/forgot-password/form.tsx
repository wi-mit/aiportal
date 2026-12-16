"use client";

import { authInputClassName } from "@/components/others/auth/shared/input-styles";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { forgotPasswordSchema, type ForgotPasswordFormData } from "./schema";

export default function ForgotPasswordForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      username: "",
    },
    mode: "onTouched",
  });

  const handleFormSubmit = async (_data: ForgotPasswordFormData) => {
    // handle password reset request
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="font-duco text-lg font-semibold text-brand-500">
          Forgot password
        </h2>
        <p className="text-sm text-gray-600">
          Enter your user name and we&apos;ll send you instructions to reset your
          password.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(handleFormSubmit)}
        className="space-y-4"
        noValidate
      >
        <Field data-invalid={Boolean(errors.username)}>
          <FieldLabel className="mb-1.5 block text-sm font-medium text-gray-600">
            User name
          </FieldLabel>
          <Input
            {...register("username")}
            type="text"
            autoComplete="username"
            placeholder="Enter your user name"
            aria-invalid={errors.username ? "true" : undefined}
            className={authInputClassName}
          />
          <FieldError errors={[errors.username]} />
        </Field>

        <Button
          className="h-12 w-full rounded-md text-base font-semibold"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Sending..." : "Reset password"}
        </Button>

        <p className="pt-1 text-center">
          <Link
            href="/signin"
            className="text-sm font-semibold text-brand-500 hover:text-brand-600"
          >
            Back to sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
