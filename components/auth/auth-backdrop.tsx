"use client";

import { usePathname } from "next/navigation";

export function AuthBackdrop() {
  const pathname = usePathname();
  const blurred = pathname === "/login";
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 bg-[url('/auth-hero.webp')] bg-cover bg-center transition-[filter,transform] duration-700 ease-out ${
        blurred ? "scale-105 blur-[5px]" : "scale-100 blur-0"
      }`}
    >
      <div className="absolute inset-0 bg-black/45" />
    </div>
  );
}
