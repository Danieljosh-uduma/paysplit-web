"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OnboardingFrame } from "@/components/onboarding-frame";
import { getMe, messageFromError, updateProfile } from "@/lib/api";
import { qk } from "@/lib/query-keys";
import { profileSchema, type ProfileValues } from "@/lib/validation";

const COUNTRIES = [
  { code: "NG", name: "Nigeria", dial: "+234" },
  { code: "GH", name: "Ghana", dial: "+233" },
  { code: "KE", name: "Kenya", dial: "+254" },
  { code: "ZA", name: "South Africa", dial: "+27" },
  { code: "GB", name: "United Kingdom", dial: "+44" },
  { code: "US", name: "United States", dial: "+1" },
];

export default function OnboardingProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState("");
  const me = useQuery({ queryKey: qk.me, queryFn: getMe });

  useEffect(() => {
    if (me.data?.profile_complete) router.replace("/onboarding/kyc");
  }, [me.data?.profile_complete, router]);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: {
      country: me.data?.country ?? "NG",
      phone: me.data?.phone ?? "",
      expected_salary_day: me.data?.expected_salary_day == null ? "" : String(me.data.expected_salary_day),
    },
    defaultValues: { country: "NG", phone: "", expected_salary_day: "" },
  });
  const selectedCountry = useWatch({ control: form.control, name: "country" });
  const savedPhone = useWatch({ control: form.control, name: "phone" }) ?? "";
  const dialCode = COUNTRIES.map((item) => item.dial).sort((left, right) => right.length - left.length).find((dial) => savedPhone.startsWith(dial))
    ?? COUNTRIES.find((item) => item.code === selectedCountry)?.dial
    ?? "+234";
  const phoneLocal = savedPhone.startsWith(dialCode) ? savedPhone.slice(dialCode.length) : savedPhone.replace(/^\+/, "");

  const mutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: (data) => {
      queryClient.setQueryData(qk.me, data);
      router.push("/onboarding/kyc");
    },
    onError: (error) => {
      setServerError(messageFromError(error));
    },
  });

  function onSubmit(values: ProfileValues) {
    setServerError("");
    mutation.mutate({
      country: values.country.toUpperCase(),
      phone: values.phone,
      expected_salary_day: values.expected_salary_day === "" ? me.data?.expected_salary_day ?? null : Number(values.expected_salary_day),
    });
  }

  const errors = form.formState.errors;

  if (me.isPending || me.data?.profile_complete) {
    return <div className="h-80 rounded-2xl border bg-white" aria-busy="true" />;
  }

  return (
    <OnboardingFrame currentStep={1}>
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Step 1 of 3</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Profile Basics</h1>
        <p className="mt-1 text-base leading-relaxed text-[#475467]">
          Select your operating region and default currency for salary processing.
        </p>
      </div>

        <form className="flex min-h-[450px] flex-col" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          {serverError ? (
            <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {serverError}
            </p>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <select
              id="country"
              className="h-14 w-full rounded-xl border border-[#cfd6df] bg-white px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              aria-invalid={Boolean(errors.country)}
              {...form.register("country")}
            >
              {COUNTRIES.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
            {errors.country ? <p className="text-sm text-destructive">{errors.country.message}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Mobile Phone Number</Label>
            <div className="flex h-14 overflow-hidden rounded-xl border border-[#cfd6df] focus-within:ring-2 focus-within:ring-ring/40">
              <select aria-label="Phone country calling code" className="w-[112px] shrink-0 border-r border-[#cfd6df] bg-white px-3 text-base text-[#667085] outline-none" value={dialCode} onChange={(event) => form.setValue("phone", `${event.target.value}${phoneLocal}`, { shouldValidate: true, shouldDirty: true })}>
                {COUNTRIES.map((country) => <option key={country.dial} value={country.dial}>{country.dial}</option>)}
              </select>
              <Input
                id="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="803 456 7890"
                className="h-full min-w-0 flex-1 rounded-none border-0 px-4 text-base shadow-none focus-visible:ring-0"
                value={phoneLocal}
                aria-invalid={Boolean(errors.phone)}
                onChange={(event) => {
                  const local = event.target.value.replace(/\D/g, "");
                  form.setValue("phone", `${dialCode}${local}`, { shouldValidate: true, shouldDirty: true });
                }}
              />
            </div>
            {errors.phone ? <p className="text-sm text-destructive">{errors.phone.message}</p> : null}
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl bg-[#f7f9fb] px-4 py-3 text-sm"><span className="text-[#667085]">Default currency</span><span className="font-semibold text-[#344054]">NGN · Nigerian naira</span></div>

          <p className="mt-auto pt-8 text-center text-sm text-[#475467]">We’ll use this number for verification and messages about your account.</p>
          <Button type="submit" className="mt-6 h-12 w-full bg-[#329fe8] text-base hover:bg-[#258bcf]" disabled={mutation.isPending}>
            {mutation.isPending ? "Saving..." : "Continue"}
          </Button>
        </form>
    </div>
    </OnboardingFrame>
  );
}
