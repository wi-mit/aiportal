"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { ACCESS_PIN_API_PATH, ACCESS_PIN_LENGTH } from "@/lib/access-pin/config";
import { zodResolver } from "@hookform/resolvers/zod";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { accessPinSchema, type AccessPinFormData } from "./schema";

interface VerifyResponse {
  ok?: boolean;
  attemptsLeft?: number;
  retryAfterSeconds?: number;
}

export default function AccessPinForm() {
  const t = useTranslations("accessPin");
  const [serverError, setServerError] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AccessPinFormData>({
    resolver: zodResolver(accessPinSchema),
    defaultValues: { pin: "" },
  });

  const verify = async ({ pin }: AccessPinFormData) => {
    setServerError(null);
    try {
      const response = await fetch(ACCESS_PIN_API_PATH, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = (await response.json().catch(() => null)) as VerifyResponse | null;

      if (response.ok && data?.ok) {
        setUnlocked(true);
        // A full reload (not router.push) is intentional: the proxy now sees the session cookie
        // and serves the real page; on the lock page's own URL it redirects to the app home.
        window.location.reload();
        return;
      }

      if (response.status === 429) {
        const minutes = Math.max(1, Math.ceil((data?.retryAfterSeconds ?? 60) / 60));
        setServerError(t("errors.locked", { minutes }));
      } else if (response.status === 401) {
        setServerError(t("errors.invalid", { count: data?.attemptsLeft ?? 0 }));
      } else {
        setServerError(t("errors.generic"));
      }
    } catch {
      setServerError(t("errors.generic"));
    }
    setValue("pin", "");
  };

  const busy = isSubmitting || unlocked;
  const clientError = errors.pin?.message
    ? t(`errors.${errors.pin.message}` as "errors.pinIncomplete")
    : null;
  const error = serverError ?? clientError;

  return (
    <form
      onSubmit={handleSubmit(verify)}
      className="space-y-5"
      noValidate
    >
      <Field data-invalid={Boolean(error)} className="items-center">
        <FieldLabel className="sr-only">{t("pinLabel")}</FieldLabel>
        <Controller
          control={control}
          name="pin"
          render={({ field }) => (
            <InputOTP
              ref={field.ref}
              name={field.name}
              maxLength={ACCESS_PIN_LENGTH}
              value={field.value}
              onChange={(value) => {
                field.onChange(value);
                setServerError(null);
              }}
              onComplete={(value) => void verify({ pin: value })}
              pattern={REGEXP_ONLY_DIGITS}
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              disabled={busy}
              // Digits always read left to right, also in RTL locales.
              dir="ltr"
              containerClassName="justify-center"
            >
              <InputOTPGroup>
                {Array.from({ length: ACCESS_PIN_LENGTH }, (_, index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    aria-invalid={error ? true : undefined}
                    className="size-9 xsm:size-11"
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
          )}
        />
        <FieldError className="text-center">{error}</FieldError>
      </Field>

      <Button
        type="submit"
        className="h-11 w-full rounded-md text-base font-semibold"
        disabled={busy}
      >
        {busy ? (
          <>
            <Spinner aria-hidden />
            {unlocked ? t("unlocked") : t("unlocking")}
          </>
        ) : (
          t("unlock")
        )}
      </Button>
    </form>
  );
}
