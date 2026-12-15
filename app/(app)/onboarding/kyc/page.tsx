"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Circle, LockKeyhole } from "lucide-react";
import { useForm } from "react-hook-form";

import { OnboardingFrame } from "@/components/onboarding-frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getKycStatus, getMe, messageFromError, startKyc, type KycStatus } from "@/lib/api";
import { label } from "@/lib/format";
import { qk } from "@/lib/query-keys";
import { kycSchema, type KycValues } from "@/lib/validation";

const KYC_STEPS = ["Identity Verification", "Biometrics Liveness"];

export default function OnboardingKycPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState("");
  const me = useQuery({ queryKey: qk.me, queryFn: getMe });
  const statusQuery = useQuery({ queryKey: qk.kycStatus, queryFn: getKycStatus });
  const form = useForm<KycValues>({
    resolver: zodResolver(kycSchema),
    defaultValues: { first_name: "", last_name: "", dob: "", id_number: "" },
  });

  useEffect(() => {
    if (!me.data) return;
    if (!me.data.profile_complete) {
      router.replace("/onboarding/profile");
      return;
    }
    form.setValue("first_name", me.data.first_name);
    form.setValue("last_name", me.data.last_name);
  }, [me.data, form, router]);

  function applyStatus(data: KycStatus) {
    queryClient.setQueryData(qk.kycStatus, data);
    queryClient.invalidateQueries({ queryKey: qk.me });
    queryClient.invalidateQueries({ queryKey: qk.salaryAccount });
  }

  const start = useMutation({
    mutationFn: startKyc,
    onSuccess: (data) => {
      setServerError("");
      form.resetField("id_number");
      applyStatus(data);
    },
    onError: (error) => setServerError(messageFromError(error)),
  });

  if (statusQuery.isPending || me.isPending || !me.data?.profile_complete) {
    return <div className="h-64 rounded-xl border border-border bg-card" aria-busy="true" />;
  }
  if (statusQuery.isError || !statusQuery.data || !me.data) {
    return <div className="rounded-xl border border-border bg-card p-6"><p className="text-sm text-destructive">We could not load your KYC status.</p><Button className="mt-4 h-9" variant="outline" onClick={() => statusQuery.refetch()}>Try again</Button></div>;
  }

  const status = statusQuery.data;
  const approved = status.kyc_status === "approved";
  const errors = form.formState.errors;

  function onSubmit(values: KycValues) {
    setServerError("");
    start.mutate({
      id_type: "bvn",
      id_number: values.id_number,
      first_name: values.first_name,
      last_name: values.last_name,
      dob: values.dob || null,
    });
  }

  return (
    <OnboardingFrame currentStep={1} steps={KYC_STEPS}>
      <div className="flex min-h-[500px] flex-col">
        <div>
          <p className="text-sm font-medium text-[#329fe8]">Step 1 of 2</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Select Verification Region</h1>
          <p className="mt-2 text-base leading-relaxed text-[#475467]">Provide government identification credentials corresponding to your country.</p>
        </div>

        {serverError ? <p role="alert" className="mt-5 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{serverError}</p> : null}

        {approved ? (
          <section className="mt-7 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-full bg-emerald-600 text-white"><Check className="size-5" /></span><div><h2 className="font-semibold text-emerald-950">Identity approved</h2><p className="text-sm text-emerald-800">Your BVN was verified by Paystack.</p></div></div>
            {status.salary_account?.status === "active" ? <p className="mt-4 text-sm text-emerald-900">Salary account: {status.salary_account.account_number} · {status.salary_account.bank_name}</p> : <p className="mt-4 text-sm text-emerald-900">Your identity is approved. Your salary account is {label(status.salary_account?.status ?? "pending").toLowerCase()}.</p>}
            <Link href="/onboarding/liveness" className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-[#329fe8] text-base font-medium text-white hover:bg-[#258bcf]">Continue</Link>
          </section>
        ) : (
          <form className="mt-7 flex flex-1 flex-col" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <fieldset>
              <legend className="sr-only">Verification region</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex min-h-[76px] items-center justify-between rounded-2xl border-2 border-[#182230] px-4 py-3" aria-current="true">
                  <span><span className="block font-medium">Nigeria Identity</span><span className="mt-1 block text-sm text-[#858b91]">BVN</span></span>
                  <span className="flex size-6 items-center justify-center rounded-full border-2 border-[#182230]"><span className="size-3 rounded-full bg-[#182230]" /></span>
                </div>
                <div className="flex min-h-[76px] items-center justify-between rounded-2xl border border-[#e2e5e8] px-4 py-3 text-[#98a2a8]" aria-disabled="true" title="International identity verification is not currently supported">
                  <span><span className="block font-medium">International ID</span><span className="mt-1 block text-sm">Passport / Driver’s License · unavailable</span></span>
                  <Circle className="size-6" />
                </div>
              </div>
            </fieldset>

            <div className="mt-5 space-y-2">
              <Label htmlFor="identity-method">Select Identity Verification Method *</Label>
              <div id="identity-method" className="inline-flex max-w-full rounded-xl bg-[#f5f6f7] p-1" role="group" aria-label="Identity verification method">
                <span className="rounded-lg bg-white px-3 py-2 text-sm font-medium shadow-sm sm:px-4">Bank Verification Number (BVN)</span>
                <span className="cursor-not-allowed px-3 py-2 text-sm text-[#98a2a8] sm:px-4" aria-disabled="true" title="NIN verification is not available">National ID (NIN)</span>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              <Label htmlFor="id_number">Bank Verification Number</Label>
              <Input id="id_number" inputMode="numeric" autoComplete="off" maxLength={11} placeholder="e.g., 22234918239" className="h-14 rounded-xl px-4 text-base" aria-invalid={Boolean(errors.id_number)} {...form.register("id_number")} />
              {errors.id_number ? <p className="text-sm text-destructive">{errors.id_number.message}</p> : null}
              <p className="flex gap-2 text-sm leading-relaxed text-[#475467]"><LockKeyhole className="mt-0.5 size-4 shrink-0" aria-hidden="true" />Your identifier is encrypted and sent securely to Paystack for verification. We never store the raw BVN in plaintext.</p>
            </div>

            <details className="mt-4 rounded-xl border border-[#e8edf1] px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium text-[#344054]">Details on your BVN record</summary>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="first_name">First name</Label><Input id="first_name" autoComplete="given-name" className="h-11" aria-invalid={Boolean(errors.first_name)} {...form.register("first_name")} />{errors.first_name ? <p className="text-xs text-destructive">{errors.first_name.message}</p> : null}</div>
                <div className="space-y-2"><Label htmlFor="last_name">Last name</Label><Input id="last_name" autoComplete="family-name" className="h-11" aria-invalid={Boolean(errors.last_name)} {...form.register("last_name")} />{errors.last_name ? <p className="text-xs text-destructive">{errors.last_name.message}</p> : null}</div>
                <div className="space-y-2 sm:col-span-2"><Label htmlFor="dob">Date of birth (if requested)</Label><Input id="dob" type="date" autoComplete="bday" className="h-11" aria-invalid={Boolean(errors.dob)} {...form.register("dob")} />{errors.dob ? <p className="text-xs text-destructive">{errors.dob.message}</p> : null}</div>
              </div>
            </details>

            {status.check?.status === "rejected" ? <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">The last check failed: {label(status.check.reason ?? "try_again")}. Check your details and try again.</p> : null}

            <Button type="submit" className="mt-auto h-12 w-full bg-[#329fe8] text-base hover:bg-[#258bcf] sm:mt-6" disabled={start.isPending}>{start.isPending ? "Checking your BVN…" : "Verify BVN"}</Button>
          </form>
        )}
      </div>
    </OnboardingFrame>
  );
}
