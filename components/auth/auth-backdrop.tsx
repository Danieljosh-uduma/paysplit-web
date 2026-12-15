"use client";

import { usePathname } from "next/navigation";

export function AuthBackdrop() {
  const pathname = usePathname();
  const blurred = pathname === "/login";
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 bg-[url('/auth-hero.webp')] bg-cover bg-center ${
        blurred ? "scale-105 blur-[5px]" : ""
      }`}
    >
      <div className="absolute inset-0 bg-black/45" />
    </div>
  );
}
