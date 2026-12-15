"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import {
  AuthError,
  AuthHeading,
  AuthLabel,
  AuthModal,
  PasswordInput,
  authInputClass,
  primaryButtonClass,
} from "@/components/auth/auth-ui";
import { messageFromError, registerAccount } from "@/lib/api";
import { PASSWORD_RULES, registerSchema, type RegisterValues } from "@/lib/validation";

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { first_name: "", last_name: "", email: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: (values: RegisterValues) =>
      registerAccount({ ...values, confirm_password: values.password }),
    onSuccess: (_data, values) => {
      router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
    },
    onError: (error) => {
      setServerError(messageFromError(error));
    },
  });

  function onSubmit(values: RegisterValues) {
    setServerError("");
    mutation.mutate(values);
  }

  const errors = form.formState.errors;

  return (
    <AuthModal>
      <AuthHeading title="Create an account" subtitle="Enter your email to create account" />

      <form className="mt-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <AuthLabel htmlFor="first_name">First Name</AuthLabel>
            <input
              id="first_name"
              autoComplete="given-name"
              className={authInputClass}
              placeholder="Enter first name"
              aria-invalid={Boolean(errors.first_name)}
              {...form.register("first_name")}
            />
            {errors.first_name ? <AuthError message={errors.first_name.message ?? ""} /> : null}
          </div>
          <div>
            <AuthLabel htmlFor="last_name">Last Name</AuthLabel>
            <input
              id="last_name"
              autoComplete="family-name"
              className={authInputClass}
              placeholder="Enter last name"
              aria-invalid={Boolean(errors.last_name)}
              {...form.register("last_name")}
            />
            {errors.last_name ? <AuthError message={errors.last_name.message ?? ""} /> : null}
          </div>
        </div>

        <div className="mt-4">
          <AuthLabel htmlFor="email">Email or phone number</AuthLabel>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={authInputClass}
            placeholder="Enter your email/phone number"
            aria-invalid={Boolean(errors.email)}
            {...form.register("email")}
          />
          {errors.email ? <AuthError message={errors.email.message ?? ""} /> : null}
        </div>

        <div className="mt-4">
          <AuthLabel htmlFor="password">Password</AuthLabel>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder="Enter password"
            aria-describedby="password-rules"
            aria-invalid={Boolean(errors.password)}
            {...form.register("password")}
          />
          <p id="password-rules" className="mt-1.5 text-[11.5px] text-[#667085]">
            {PASSWORD_RULES}
          </p>
          {errors.password ? <AuthError message={errors.password.message ?? ""} /> : null}
        </div>

        {serverError ? (
          <p role="alert" className="mt-4 text-center text-[12.5px] text-[#d92d20]">
            {serverError}
          </p>
        ) : null}

        <div className="-mx-6 mt-5 border-t border-[#eaecf0]" />

        <button
          type="submit"
          className={`${primaryButtonClass} mt-4`}
          disabled={mutation.isPending}
        >
          {mutation.isPending ? "Creating account..." : "Confirm"}
        </button>
      </form>

      <p className="mt-4 text-center text-[13px] text-[#344054]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-[#2f9cf0] underline underline-offset-2"
        >
          Sign in
        </Link>
      </p>
    </AuthModal>
  );
}
