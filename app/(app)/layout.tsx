import { Suspense } from "react";

import AppShell from "./app-shell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#f6f7f9]" aria-busy="true" />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
