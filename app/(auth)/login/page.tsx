"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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
import { forgotPassword, login, messageFromError, ApiError } from "@/lib/api";
import { qk } from "@/lib/query-keys";
import { loginSchema, type LoginValues } from "@/lib/validation";

function ForgotPassword({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const send = useMutation({
    mutationFn: forgotPassword,
    onSuccess: (data) => {
      setMessage(data.message);
      setError("");
    },
    onError: (err) => setError(messageFromError(err)),
  });

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    send.mutate(email.trim());
  }

  return (
    <div>
      <AuthHeading
        title="Forgot password"
        subtitle="Enter your email and we'll send you a reset link."
      />
      <form className="mt-6" onSubmit={onSubmit} noValidate>
        <AuthLabel htmlFor="forgot-email">Email</AuthLabel>
        <input
          id="forgot-email"
          type="email"
          autoComplete="email"
          className={authInputClass}
          placeholder="Enter your email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        {error ? <AuthError message={error} /> : null}
        {message ? (
          <p role="status" className="mt-3 text-[12.5px] leading-snug text-[#027a48]">
            {message}
          </p>
        ) : null}
        <div className="-mx-6 mt-5 border-t border-[#eaecf0]" />
        <button type="submit" className={`${primaryButtonClass} mt-4`} disabled={send.isPending}>
          {send.isPending ? "Sending..." : "Send reset link"}
        </button>
      </form>
      <p className="mt-4 text-center text-[13px] text-[#344054]">
        Remembered it?{" "}
        <button
          type="button"
          onClick={onBack}
          className="font-medium text-[#2f9cf0] underline underline-offset-2"
        >
          Sign in
        </button>
      </p>
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState("");
  const [remember, setRemember] = useState(false);
  const [view, setView] = useState<"login" | "forgot">("login");

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: (values: LoginValues) =>
      login({ ...values, remember_me: remember }),
    onSuccess: (me) => {
      queryClient.setQueryData(qk.me, me);
      router.replace("/dashboard");
    },
    onError: (error: ApiError) => {
      const data = error.data as
        | { error: { code: string; email: string } }
        | undefined;
      if (
        error.status === 403 &&
        data?.error?.code === "email_unverified"
      ) {
        router.push(
          `/verify-email?email=${encodeURIComponent(form.getValues().email)}`,
        );
        return;
      }
      setServerError(messageFromError(error));
    },
  });

  function onSubmit(values: LoginValues) {
    setServerError("");
    mutation.mutate(values);
  }

  const errors = form.formState.errors;

  return (
    <AuthModal>
      {view === "forgot" ? (
        <ForgotPassword
          onBack={() => {
            setServerError("");
            setView("login");
          }}
        />
      ) : (
        <div>
          <AuthHeading
            title="Welcome back!"
            subtitle="Please enter your details, to log in to your account"
          />

          <form className="mt-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <AuthLabel htmlFor="email">Email</AuthLabel>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className={authInputClass}
              placeholder="Enter your email"
              aria-invalid={Boolean(errors.email)}
              {...form.register("email")}
            />
            {errors.email ? <AuthError message={errors.email.message ?? ""} /> : null}

            <div className="mt-4">
              <AuthLabel htmlFor="password">Password</AuthLabel>
              <PasswordInput
                id="password"
                autoComplete="current-password"
                placeholder="******"
                aria-invalid={Boolean(errors.password)}
                {...form.register("password")}
              />
              {errors.password ? <AuthError message={errors.password.message ?? ""} /> : null}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <label className="flex items-center gap-2 text-[13px] text-[#344054]">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  className="size-[18px] rounded-[4px] border border-[#d0d5dd] accent-[#3aa9f5]"
                />
                Remember for 30 days
              </label>
              <button
                type="button"
                onClick={() => {
                  setServerError("");
                  setView("forgot");
                }}
                className="text-[13px] text-[#2f9cf0] hover:underline"
              >
                Forgot password
              </button>
            </div>

            <div className="-mx-6 mt-4 border-t border-[#eaecf0]" />

            {serverError ? (
              <p role="alert" className="mt-4 text-center text-[12.5px] text-[#d92d20]">
                {serverError}
              </p>
            ) : null}

            <button
              type="submit"
              className={`${primaryButtonClass} mt-4`}
              disabled={mutation.isPending}
            >
              {mutation.isPending ? "Signing in..." : "Confirm"}
            </button>
          </form>

          <p className="mt-4 text-center text-[13px] text-[#344054]">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-medium text-[#2f9cf0] underline underline-offset-2"
            >
              Create One
            </Link>
          </p>
        </div>
      )}
    </AuthModal>
  );
}
