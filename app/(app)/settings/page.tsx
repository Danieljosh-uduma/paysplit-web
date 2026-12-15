"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changePassword, downloadFile, getDashboard, getKycStatus, getMe, getSalaryAccount, getWallets, messageFromError, updateProfile, type Me } from "@/lib/api";
import { formatNaira } from "@/lib/money";
import { label } from "@/lib/format";
import { qk } from "@/lib/query-keys";

const COUNTRIES = [
  { code: "NG", name: "Nigeria" }, { code: "GH", name: "Ghana" },
  { code: "KE", name: "Kenya" }, { code: "ZA", name: "South Africa" },
  { code: "GB", name: "United Kingdom" }, { code: "US", name: "United States" },
];

export default function SettingsPage() {
  const me = useQuery({ queryKey: qk.me, queryFn: getMe });
  if (me.isPending) return <div className="h-80 rounded-2xl border bg-white" aria-busy="true" />;
  if (!me.data || me.isError) return <div className="rounded-2xl border bg-white p-6 text-sm text-destructive">We could not load your profile.</div>;
  return <SettingsContent profile={me.data} />;
}

function SettingsContent({ profile }: { profile: Me }) {
  const queryClient = useQueryClient();
  const kyc = useQuery({ queryKey: qk.kycStatus, queryFn: getKycStatus });
  const account = useQuery({ queryKey: qk.salaryAccount, queryFn: getSalaryAccount });
  const wallets = useQuery({ queryKey: qk.wallets, queryFn: getWallets });
  const dashboard = useQuery({ queryKey: qk.dashboard, queryFn: getDashboard });
  const [country, setCountry] = useState(profile.country ?? "NG");
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [salaryDay, setSalaryDay] = useState(profile.expected_salary_day == null ? "" : String(profile.expected_salary_day));
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [notificationType, setNotificationType] = useState("Push Notifications");
  const [notificationPreferences, setNotificationPreferences] = useState([true, true, true, false]);

  const save = useMutation({
    mutationFn: () => updateProfile({ country, phone, expected_salary_day: salaryDay ? Number(salaryDay) : null }),
    onSuccess: (data) => {
      queryClient.setQueryData(qk.me, data);
      setError("");
      setSaved(true);
    },
    onError: (err) => {
      setSaved(false);
      setError(messageFromError(err));
    },
  });
  const password = useMutation({
    mutationFn: changePassword,
    onSuccess: (result) => { setPasswordMessage(result.message); setPasswordError(""); setCurrentPassword(""); setNewPassword(""); setConfirmPassword(""); },
    onError: (error) => { setPasswordMessage(""); setPasswordError(messageFromError(error)); },
  });

  return (
    <div className="space-y-6 text-[#202124]">
      <div><h1 className="text-[30px] font-normal tracking-tight">Profile &amp; Setting</h1><p className="mt-2 text-[16px] text-[#778198]"><Link href="/dashboard" className="text-[#35a4ee]">Dashboard</Link><span className="mx-3 text-[#c3c8d0]">/</span>Profile &amp; Setting</p></div>

      <div className="grid gap-4 lg:grid-cols-[minmax(250px,0.7fr)_minmax(0,1.3fr)]">
        <aside className="space-y-4">
          <section className="rounded-[26px] border border-[#dceefa] bg-gradient-to-br from-[#eaf7ff] to-white p-6"><div className="flex items-center gap-4"><div className="flex size-[68px] items-center justify-center rounded-full border-4 border-white bg-[#d8efff] text-xl font-semibold text-[#168bd0]">{profile.first_name[0]}{profile.last_name[0]}</div><div><h2 className="text-2xl font-normal">{profile.first_name} {profile.last_name}</h2><p className="mt-1 text-sm text-[#888]">{label(kyc.data?.kyc_status ?? profile.kyc_status)}</p></div></div><div className="mt-6 space-y-3 border-t border-[#dceefa] pt-5 text-sm"><div className="flex justify-between gap-3"><span className="text-[#888]">Account ID</span><span className="font-medium">USER{String(profile.id).padStart(6,"0")}</span></div><div className="flex justify-between gap-3"><span className="text-[#888]">Member since</span><span className="font-medium">{new Date().toLocaleDateString("en-US",{month:"long",year:"numeric"})}</span></div></div><button type="button" className="mt-5 h-12 w-full rounded-xl border-2 border-[#35a4ee] bg-white text-[#35a4ee]">Change profile photo</button></section>
          <section className="rounded-[26px] border border-[#e0e0e0] bg-[#fafafa] p-4"><h2 className="px-2 text-lg">Account Details</h2><div className="mt-3 rounded-2xl border border-[#e0e0e0] bg-white p-5"><p className="text-sm text-[#888]">Account Number</p><p className="mt-1 text-3xl">{account.data?.account_number ?? "Not available"}</p><p className="mt-5 text-sm text-[#888]">Account Name</p><p className="mt-1">{account.data?.account_name ?? `${profile.first_name} ${profile.last_name}`}</p><p className="mt-4 text-sm text-[#888]">Bank Name</p><p className="mt-1">{account.data?.bank_name ?? "Not available"}</p></div><h3 className="mt-5 px-2 text-lg">Wallets</h3><div className="mt-3 space-y-2">{(wallets.data ?? []).slice(0,3).map((wallet,index)=><Link key={wallet.id} href={`/wallets/${wallet.id}`} className={`flex items-center justify-between gap-3 rounded-2xl p-4 ${["bg-[#eaffed]","bg-[#fff0eb]","bg-[#f4eaff]"][index%3]}`}><span><span className="block font-medium">{wallet.name}</span><span className="text-sm text-[#666]">{wallet.category}</span></span><span className="whitespace-nowrap">{formatNaira(wallet.balance)}　›</span></Link>)}</div><h3 className="mt-5 px-2 text-lg">Here to help</h3><div className="mt-3 rounded-2xl border bg-white p-4 text-sm text-[#888]">Questions about your account? Our support team is available around the clock.<p className="mt-4 text-[#35a4ee]">Contact support →</p></div>{kyc.data?.kyc_status !== "approved" ? <Link href="/onboarding/kyc" className="mt-4 inline-flex text-sm font-medium text-[#168bd0] hover:underline">Continue identity verification</Link> : null}</section>
        </aside>

        <div className="space-y-4">
          <section className="rounded-2xl border border-[#e7e8e9] bg-white p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Personal details</h2>
            <p className="mt-1 text-sm text-[#667085]">Your account and contact information.</p>
            <form className="mt-5 space-y-4" onSubmit={(event) => { event.preventDefault(); setSaved(false); save.mutate(); }}>
              {error ? <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p> : null}
              {saved ? <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Your profile has been saved.</p> : null}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="settings-first">First name</Label><Input id="settings-first" className="h-11" value={profile.first_name} readOnly /></div>
                <div className="space-y-2"><Label htmlFor="settings-last">Last name</Label><Input id="settings-last" className="h-11" value={profile.last_name} readOnly /></div>
              </div>
                <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="settings-email">Email address</Label><Input id="settings-email" type="email" className="h-11" value={profile.email} readOnly /></div>
                <div className="space-y-2"><Label htmlFor="settings-phone">Phone Number</Label><Input id="settings-phone" type="tel" autoComplete="tel" className="h-11" value={phone} onChange={(event) => setPhone(event.target.value)} /></div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="settings-country">Country</Label><select id="settings-country" className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm" value={country} onChange={(event) => setCountry(event.target.value)}>{COUNTRIES.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}</select></div><div className="space-y-2"><Label htmlFor="settings-salary-day">Expected Payday Day of Month</Label><select id="settings-salary-day" className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm" value={salaryDay} onChange={(event) => setSalaryDay(event.target.value)}><option value="">Choose payday</option>{Array.from({length:31},(_,i)=><option key={i+1} value={i+1}>{i+1}{["st","nd","rd"][((i+1)%10)-1] && i+1<20? ["th","st","nd","rd"][i+1] : "th"}</option>)}</select></div></div>
              <div className="flex justify-end"><Button type="submit" className="h-10 bg-[#329fe8] hover:bg-[#258bcf]" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save changes"}</Button></div>
            </form>
          </section>

          <section className="rounded-2xl border border-[#e7e8e9] bg-white p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Salary Income Source</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2"><div className="space-y-2 sm:col-span-2"><Label>Employer</Label><Input className="h-11" value="Not provided" readOnly /></div><div className="space-y-2"><Label>Monthly Salary Amount</Label><Input className="h-11" value={dashboard.data ? formatNaira(dashboard.data.current_month_income) : "Not available"} readOnly /></div><div className="space-y-2"><Label>Expected Payday Day of Month</Label><Input className="h-11" value={salaryDay ? `${salaryDay}${Number(salaryDay) === 1 ? "st" : Number(salaryDay) === 2 ? "nd" : Number(salaryDay) === 3 ? "rd" : "th"}` : "Not set"} readOnly /></div></div>
          </section>

          <section className="rounded-2xl border border-[#e7e8e9] bg-white p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Notifications</h2>
            <div className="mt-4 inline-flex rounded-2xl bg-[#f7f7f7] p-1">{["Push Notifications", "SMS Alerts", "Email Notifications"].map((item)=><button type="button" key={item} aria-pressed={notificationType===item} onClick={()=>setNotificationType(item)} className={`rounded-xl px-3 py-2 text-sm ${notificationType===item?"bg-white text-[#35a4ee] shadow-sm":"text-[#888]"}`}>{item}</button>)}</div>
            <div className="mt-4 divide-y">{["Salary payment received", "Split completed", "Wallet target reached", "Security and account updates"].map((item,index)=><label key={item} className="flex min-h-14 items-center justify-between gap-4 py-3 text-sm"><span>{item}</span><input type="checkbox" checked={notificationPreferences[index]} onChange={()=>setNotificationPreferences((current)=>current.map((value,i)=>i===index?!value:value))} className="size-5 accent-[#35a4ee]"/></label>)}</div>
          </section>

          <section className="rounded-2xl border border-[#e7e8e9] bg-white p-5 sm:p-6">
            <h2 className="font-semibold">Change password</h2><p className="mt-1 text-sm text-[#667085]">Confirm your current password, then choose a new one.</p>
            <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); password.mutate({ current_password: currentPassword, password: newPassword, confirm_password: confirmPassword }); }}>
              {passwordError && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive sm:col-span-2">{passwordError}</p>}{passwordMessage && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 sm:col-span-2">{passwordMessage}</p>}
              <div className="space-y-2"><Label htmlFor="current-password">Current password</Label><Input id="current-password" type="password" autoComplete="current-password" required className="h-11" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></div>
              <div className="space-y-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" autoComplete="new-password" required minLength={8} className="h-11" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /><p className="text-xs text-[#667085]">At least 8 characters, with one letter and one number.</p></div>
              <div className="space-y-2"><Label htmlFor="confirm-password">Confirm new password</Label><Input id="confirm-password" type="password" autoComplete="new-password" required minLength={8} className="h-11" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></div>
              <div className="flex items-end justify-end"><Button type="submit" disabled={password.isPending || !currentPassword || newPassword !== confirmPassword} className="h-10 bg-[#329fe8] hover:bg-[#258bcf]">{password.isPending ? "Updating…" : "Update password"}</Button></div>
            </form>
          </section>

          <section className="rounded-2xl border border-[#e7e8e9] bg-white p-5 sm:p-6">
            <h2 className="font-semibold">Your data</h2><p className="mt-1 text-sm text-[#667085]">Download your transaction history as a CSV or PDF statement.</p>
            <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => downloadFile("/transactions/export.csv", "paysplit-statement.csv")} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium"><Download className="size-4" />Export CSV</button><button type="button" onClick={() => downloadFile("/transactions/export.pdf", "paysplit-statement.pdf")} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium"><Download className="size-4" />Export PDF</button></div>
          </section>
        </div>
      </div>
    </div>
  );
}
