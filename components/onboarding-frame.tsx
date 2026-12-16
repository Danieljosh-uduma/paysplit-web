import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, Circle, FileCheck2 } from "lucide-react";

const PROFILE_STEPS = ["Profile Basics", "Identity Verification", "Biometrics Liveness"];

export function OnboardingFrame({
  currentStep,
  steps = PROFILE_STEPS,
  previousHref,
  skipHref = "/dashboard",
  children,
}: {
  currentStep: number;
  steps?: readonly string[];
  previousHref?: string;
  skipHref?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-[1280px]">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Complete KYC</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          <Link href="/dashboard" className="text-primary hover:underline">Dashboard</Link>
          <span className="mx-2 text-muted-foreground/60">/</span>Onboarding
        </p>
      </div>
      <div className="grid min-h-[680px] gap-4 rounded-[28px] border border-[#e3e7eb] bg-white p-3 lg:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.4fr)]">
        <aside className="flex flex-col items-center justify-center rounded-[22px] bg-gradient-to-b from-[#e9f6ff] to-white px-6 py-12 text-center">
          <div className="mb-16 flex size-28 items-center justify-center rounded-[28px] bg-white/80 text-[#5b7181] shadow-sm" aria-hidden="true"><FileCheck2 className="size-16 stroke-[1.25]" /></div>
          <ol className="w-full max-w-xs space-y-8">
            {steps.map((step, index) => {
              const number = index + 1;
              const done = number < currentStep;
              const active = number === currentStep;
              return (
                <li key={step} className={`flex flex-col items-center gap-2 transition-colors duration-300 ${active ? "text-[#329fe8]" : done ? "text-[#667085]" : "text-[#98a2a8]"}`} aria-current={active ? "step" : undefined}>
                  <span className={`flex size-9 items-center justify-center rounded-full transition-all duration-300 ${done ? "bg-[#182230] text-white" : active ? "scale-105 bg-[#329fe8] text-white shadow-[0_0_0_5px_rgba(50,159,232,0.16)]" : "border-2 border-[#aeb6bb]"}`}>
                    {done ? <Check className="size-5" /> : <Circle className={active ? "size-3 fill-current" : "size-3"} />}
                  </span>
                  <span className="text-lg font-medium">{step}</span>
                </li>
              );
            })}
          </ol>
          <p className="mt-auto max-w-sm pt-12 text-sm leading-relaxed text-[#475467]">
            Your information is encrypted and used to set up your salary account securely.
          </p>
        </aside>
        <section className="min-w-0 rounded-[22px] border border-[#e2e2e2] bg-[#fafafa] p-2 sm:p-3">
          <div className="flex items-center justify-between px-2 py-2 sm:px-4">
            {previousHref ? <Link href={previousHref} className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-[#344054] hover:bg-white"><ChevronLeft className="size-4" />Previous</Link> : <span className="inline-flex items-center gap-2 px-2 py-1.5 text-sm text-[#98a2b3]" aria-disabled="true"><ChevronLeft className="size-4" />Previous</span>}
            <Link href={skipHref} className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-[#329fe8] hover:bg-white">Skip step<ChevronRight className="size-4" /></Link>
          </div>
          <div className="min-h-[620px] rounded-[20px] border border-[#e2e2e2] bg-white p-5 sm:p-8 lg:p-10">
            <div key={currentStep} className="animate-ps-fade-up mx-auto flex min-h-[540px] w-full max-w-[760px] flex-col justify-center">{children}</div>
          </div>
        </section>
      </div>
    </div>
  );
}
