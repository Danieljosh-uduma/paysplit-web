"use client";

import Link from "next/link";
import { Eye, EyeOff, X } from "lucide-react";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";

export const BRAND_BLUE = "#3aa9f5";

export const authInputClass =
  "h-[52px] w-full rounded-[10px] border border-[#d0d5dd] bg-white px-3.5 text-[15px] text-[#101828] outline-none transition-colors placeholder:text-[#667085] focus:border-[#3aa9f5] focus:ring-2 focus:ring-[#3aa9f5]/20 disabled:opacity-60";

export const primaryButtonClass =
  "h-[52px] w-full rounded-[10px] bg-[#3aa9f5] text-[15px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#2b9ce9] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60";

export function AuthLogo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <circle cx="24" cy="24" r="24" fill="currentColor" />
      <path
        d="M13.5 31.5C20 26 28 20 34.5 13.5"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AuthModal({
  children,
  wide = false,
  closeHref = "/",
}: {
  children: ReactNode;
  wide?: boolean;
  closeHref?: string;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className={`animate-ps-scale-in relative w-full ${
        wide ? "max-w-[760px] pb-6 pt-2" : "max-w-[512px] px-6 pb-7 pt-4"
      } rounded-[24px] bg-white text-[#101828] shadow-[0_24px_60px_rgba(0,0,0,0.35)]`}
    >
      <Link
        href={closeHref}
        aria-label="Close"
        className="absolute right-6 top-6 z-10 rounded-full text-[#475467] transition-colors hover:text-[#101828]"
      >
        <X className="size-[18px]" strokeWidth={1.5} />
      </Link>
      {children}
    </div>
  );
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle: ReactNode }) {
  return (
    <div className="text-center">
      <AuthLogo className="mx-auto mt-1 size-[46px] text-[#0b0f13]" />
      <h1 className="mt-5 text-[22px] font-semibold leading-[1.2] tracking-[-0.01em] text-[#101828]">
        {title}
      </h1>
      <p className="mt-1.5 text-[13px] leading-[1.45] text-[#667085]">{subtitle}</p>
    </div>
  );
}

export function AuthLabel({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-[13px] font-medium text-[#344054]">
      {children}
    </label>
  );
}

export function AuthError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="animate-ps-fade-up mt-3 text-[12.5px] leading-snug text-[#d92d20]">
      {message}
    </p>
  );
}

export function PasswordInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={show ? "text" : "password"} className={`${authInputClass} pr-12`} />
      <button
        type="button"
        onClick={() => setShow((value) => !value)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#344054]"
      >
        {show ? (
          <EyeOff className="size-5" strokeWidth={1.6} />
        ) : (
          <Eye className="size-5" strokeWidth={1.6} />
        )}
      </button>
    </div>
  );
}
