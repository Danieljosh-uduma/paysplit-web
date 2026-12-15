import { AuthBackdrop } from "@/components/auth/auth-backdrop";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#05080b] p-4 sm:p-6">
      <AuthBackdrop />
      <main className="relative z-10 flex w-full justify-center py-8">{children}</main>
    </div>
  );
}
