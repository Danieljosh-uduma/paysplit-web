"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";

import {
  AuthError,
  AuthHeading,
  AuthModal,
  primaryButtonClass,
} from "@/components/auth/auth-ui";
import { getMe, messageFromError, resendVerification, verifyEmail } from "@/lib/api";
import { qk } from "@/lib/query-keys";

function StepCard({ step, title, body }: { step: string; title: string; body: string }) {
  return (
    <div className="rounded-[16px] border border-[#e4e7ec] bg-white p-4">
      <span className="inline-flex items-center gap-1 rounded-full bg-[#f2f4f7] px-2.5 py-1 text-[11px] font-medium text-[#667085]">
        <Star className="size-3 fill-[#98a2b3] text-[#98a2b3]" />
        {step}
      </span>
      <p className="mt-2.5 text-[15px] font-semibold leading-snug text-[#101828]">{title}</p>
      <p className="mt-1 text-[12.5px] text-[#667085]">{body}</p>
    </div>
  );
}

function SuccessModal() {
  const me = useQuery({ queryKey: qk.me, queryFn: getMe });
  const name = me.data ? `, ${me.data.first_name}` : "";

  return (
    <AuthModal wide>
      <div className="relative h-[260px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_90%,transparent_100%)]">
        <Image
          src="/success-badge.webp"
          alt=""
          width={803}
          height={589}
          priority
          className="absolute left-1/2 top-[14px] w-[760px] max-w-none -translate-x-1/2 select-none"
        />
      </div>

      <div className="px-6 text-center">
        <h1 className="text-[21px] font-semibold tracking-[-0.01em] text-[#101828]">
          Welcome to PaySplit{name}
        </h1>
        <p className="mx-auto mt-2 max-w-[540px] text-[13px] leading-[1.5] text-[#667085]">
          Your account and security credentials are confirmed. Let&apos;s personalise your
          profile and set up your salary partitions in under 3 minutes.
        </p>

        <div className="mt-5 grid gap-4 text-left sm:grid-cols-2">
          <StepCard step="Step 1" title="Profile & Identity Verification" body="BVN verification" />
          <StepCard step="Step 2" title="Setup Checklist" body="Income, vaults & rules" />
        </div>

        <div className="-mx-6 mt-6 border-t border-[#eaecf0]" />

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="flex h-[50px] flex-1 items-center justify-center rounded-[10px] border border-[#d0d5dd] bg-white text-[14px] font-medium text-[#344054] transition-colors hover:bg-[#f9fafb]"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/onboarding/kyc"
            className={`${primaryButtonClass} flex h-[50px] flex-1 items-center justify-center`}
          >
            Continue to KYC
          </Link>
        </div>
      </div>
    </AuthModal>
  );
}

function VerifyEmail() {
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const token = params.get("token") ?? "";

  const [digits, setDigits] = useState<string[]>(() => Array(6).fill(""));
  const [active, setActive] = useState(0);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [done, setDone] = useState(false);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const started = useRef(false);

  const verify = useMutation({
    mutationFn: verifyEmail,
    onSuccess: () => {
      setError("");
      setDone(true);
    },
    onError: (err) => setError(messageFromError(err)),
  });

  const resend = useMutation({
    mutationFn: resendVerification,
    onSuccess: () => {
      setInfo("A new code is on its way.");
      setError("");
    },
    onError: (err) => setError(messageFromError(err)),
  });

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    verify.mutate({ token });
  }, [token, verify]);

  if (done) return <SuccessModal />;

  function putDigits(index: number, raw: string) {
    const clean = raw.replace(/\D/g, "");
    if (!clean) return;
    const next = [...digits];
    let cursor = index;
    for (const char of clean) {
      if (cursor > 5) break;
      next[cursor] = char;
      cursor += 1;
    }
    setDigits(next);
    setInfo("");
    const focus = Math.min(cursor, 5);
    setActive(focus);
    inputs.current[focus]?.focus();
  }

  function submit() {
    const code = digits.join("");
    if (code.length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }
    if (!email) {
      setError("Open this page from sign up so we know where to send your code.");
      return;
    }
    verify.mutate({ email, code });
  }

  if (token) {
    return (
      <AuthModal>
        <AuthHeading
          title="Please check your email"
          subtitle={
            verify.isError
              ? "This link is invalid or has expired."
              : "Checking your verification link..."
          }
        />
        {verify.isError ? (
          <Link
            href="/login"
            className={`${primaryButtonClass} mt-5 flex items-center justify-center`}
          >
            Back to sign in
          </Link>
        ) : null}
      </AuthModal>
    );
  }

  return (
    <AuthModal>
      <AuthHeading
        title="Please check your email"
        subtitle={
          <>
            We&apos;ve sent a code to <span className="underline">{email || "your email"}</span>
          </>
        }
      />

      <div className="mt-6 flex justify-center gap-4">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(node) => {
              inputs.current[index] = node;
            }}
            value={digit}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={1}
            aria-label={`Digit ${index + 1}`}
            onChange={(event) => putDigits(index, event.target.value)}
            onPaste={(event) => {
              event.preventDefault();
              putDigits(index, event.clipboardData.getData("text"));
            }}
            onKeyDown={(event) => {
              if (event.key === "Backspace" && !digits[index] && index > 0) {
                const previous = index - 1;
                const next = [...digits];
                next[previous] = "";
                setDigits(next);
                setActive(previous);
                inputs.current[previous]?.focus();
              }
              if (event.key === "Enter") submit();
            }}
            onFocus={(event) => {
              setActive(index);
              event.target.select();
            }}
            className={`h-[52px] w-[51px] rounded-[10px] border bg-white text-center text-[20px] font-medium text-[#101828] outline-none ${
              active === index ? "border-[#3aa9f5]" : "border-[#d0d5dd]"
            }`}
          />
        ))}
      </div>

      <p className="mt-4 text-center text-[13px] text-[#344054]">
        Didn&apos;t get a code?{" "}
        <button
          type="button"
          onClick={() => {
            if (!email) {
              setError("Open this page from sign up to resend your code.");
              return;
            }
            resend.mutate(email);
          }}
          disabled={resend.isPending}
          className="disabled:opacity-60"
        >
          Click to resend.
        </button>
      </p>

      {info ? (
        <p role="status" className="mt-3 text-center text-[12.5px] text-[#027a48]">
          {info}
        </p>
      ) : null}
      {error ? (
        <div className="text-center">
          <AuthError message={error} />
        </div>
      ) : null}

      <button
        type="button"
        onClick={submit}
        disabled={verify.isPending}
        className={`${primaryButtonClass} mt-5`}
      >
        {verify.isPending ? "Verifying..." : "Verify email"}
      </button>
    </AuthModal>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <AuthModal>
          <AuthHeading title="Please check your email" subtitle="Loading..." />
        </AuthModal>
      }
    >
      <VerifyEmail />
    </Suspense>
  );
}
