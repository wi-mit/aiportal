"use client";

import AuthDivider from "@/components/others/auth/divider";
import { authInputClassName } from "@/components/others/auth/shared/input-styles";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { EyeCloseIcon, EyeIcon, MicrosoftIcon } from "@/icons";
import { Link, useRouter } from "@/i18n/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  DEMO_SIGN_IN_USERNAME,
  generateDemoPassword,
} from "./demo-defaults";
import EntraIdDialog from "./entra-id-dialog";
import { signInSchema, type SignInFormData } from "./schema";

export default function SignInFormFields() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [entraOpen, setEntraOpen] = useState(false);

  const completeSignIn = () => {
    setEntraOpen(false);
    router.push("/");
  };

  const defaultPassword = useMemo(() => generateDemoPassword(), []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      username: DEMO_SIGN_IN_USERNAME,
      password: defaultPassword,
    },
    mode: "onTouched",
  });

  const handleFormSubmit = async (_data: SignInFormData) => {
    completeSignIn();
  };

  return (
    <div className="space-y-4">
      <Button
        type="button"
        variant="outline"
        className="h-12 w-full rounded-md text-base font-semibold"
        onClick={() => setEntraOpen(true)}
      >
        <MicrosoftIcon className="size-5" />
        Sign in with Intra ID
      </Button>

      <EntraIdDialog
        open={entraOpen}
        onOpenChange={setEntraOpen}
        onContinue={completeSignIn}
      />

      <AuthDivider />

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

        <Field data-invalid={Boolean(errors.password)}>
          <FieldLabel className="mb-1.5 block text-sm font-medium text-gray-600">
            Password
          </FieldLabel>
          <InputGroup className={authInputClassName}>
            <InputGroupInput
              {...register("password")}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter password"
              aria-invalid={errors.password ? "true" : undefined}
              data-slot="input-group-control"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                type="button"
                size="icon-xs"
                variant="ghost"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="text-gray-500"
              >
                {showPassword ? (
                  <EyeIcon className="size-5 fill-current" />
                ) : (
                  <EyeCloseIcon className="size-5 fill-current" />
                )}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <FieldError errors={[errors.password]} />
        </Field>

        <div className="flex justify-end">
          <Link
            href="/reset-password"
            className="text-sm font-semibold text-brand-500 hover:text-brand-600"
          >
            Forgot Password?
          </Link>
        </div>

        <Button
          className="h-12 w-full rounded-md text-base font-semibold"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>

        <p className="pt-1 text-center">
          <Link
            href="/reset-password"
            className="text-sm font-semibold text-brand-500 hover:text-brand-600"
          >
            Need help signing in?
          </Link>
        </p>
      </form>
    </div>
  );
}
