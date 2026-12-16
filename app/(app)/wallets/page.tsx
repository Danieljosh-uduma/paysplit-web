"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Modal } from "@/components/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createWallet, getBeneficiaries, getMe, getTransactions, getWallets, messageFromError } from "@/lib/api";
import { formatNaira, nairaToKobo, ruleValue } from "@/lib/money";
import { qk } from "@/lib/query-keys";
import { optionalNairaAmount } from "@/lib/validation";

const CATEGORIES = ["Savings", "Investment", "Bills", "Family", "Emergency", "Other"];

const walletSchema = z.object({
  name: z.string().trim().min(1, "Give the wallet a name."),
  category: z.string().trim().min(1, "Pick a category."),
  target: optionalNairaAmount,
  description: z.string().trim().max(500, "Keep it under 500 characters."),
});

type WalletValues = z.infer<typeof walletSchema>;

export default function WalletsPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState("");
  const [destinationTab, setDestinationTab] = useState<"wallets" | "beneficiaries">("wallets");
  const [activityFilter, setActivityFilter] = useState<"all" | "in" | "out">("all");
  const [activitySearch, setActivitySearch] = useState("");
  const me = useQuery({ queryKey: qk.me, queryFn: getMe });
  const wallets = useQuery({ queryKey: qk.wallets, queryFn: getWallets });
  const beneficiaries = useQuery({ queryKey: qk.beneficiaries, queryFn: getBeneficiaries });
  const transactions = useQuery({ queryKey: qk.transactions, queryFn: () => getTransactions() });
  const kycVerified = Boolean(me.data?.email_verified && me.data.kyc_status === "approved");
  const kycNotice = !me.data
    ? "Checking your verification status…"
    : !me.data.email_verified
      ? "Verify your email before creating a wallet."
      : me.data.kyc_status !== "approved"
        ? `Identity verification is ${me.data.kyc_status.replaceAll("_", " ")}. Complete KYC verification before creating a wallet.`
        : "";
  const activity = useMemo(() => (transactions.data ?? []).filter((item) => {
    const incoming = item.type === "salary_credit" || item.type === "wallet_to_salary";
    const filterMatch = activityFilter === "all" || (activityFilter === "in" ? incoming : !incoming);
    return filterMatch && `${item.ref} ${item.destination} ${item.source} ${item.type}`.toLowerCase().includes(activitySearch.toLowerCase());
  }), [transactions.data, activityFilter, activitySearch]);

  const form = useForm<WalletValues>({
    resolver: zodResolver(walletSchema),
    defaultValues: { name: "", category: "Savings", target: "", description: "" },
  });

  const create = useMutation({
    mutationFn: (values: WalletValues) =>
      createWallet({
        name: values.name,
        category: values.category,
        target_amount: values.target === "" ? null : nairaToKobo(values.target),
        description: values.description === "" ? null : values.description,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.wallets });
      form.reset({ name: "", category: "Savings", target: "", description: "" });
      setServerError("");
      setOpen(false);
    },
    onError: (error) => {
      setServerError(messageFromError(error));
    },
  });

  const errors = form.formState.errors;

  return (
    <div className="space-y-7 text-[#202124]">
      <header><h1 className="text-[30px] font-normal tracking-tight">Destinations</h1><p className="mt-2 text-[16px] text-[#778198]"><Link href="/dashboard" className="text-[#35a4ee]">Dashboard</Link><span className="mx-3 text-[#c3c8d0]">/</span>Destinations</p></header>
      <section className="rounded-[30px] border border-[#e0e0e0] bg-white p-4 sm:p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-2xl bg-[#f8f8f8] p-1" role="tablist" aria-label="Destination type">{([ ["wallets", "Wallets"], ["beneficiaries", "Beneficiary"] ] as const).map(([key, title]) => <button key={key} type="button" role="tab" aria-selected={destinationTab === key} onClick={() => setDestinationTab(key)} className={`rounded-xl px-4 py-2.5 text-sm ${destinationTab === key ? "bg-[#ededed] text-black" : "text-[#888]"}`}>{title}</button>)}</div>
          {destinationTab === "wallets" ? (
            <Button
              className="h-11 rounded-2xl bg-[#35a4ee] px-5"
              disabled={!kycVerified}
              title={!kycVerified ? kycNotice : undefined}
              onClick={() => {
                if (kycVerified) setOpen(true);
              }}
            >
              ＋　Create Wallet
            </Button>
          ) : <Link href="/beneficiaries" className="inline-flex h-11 items-center rounded-2xl bg-[#35a4ee] px-5 text-sm text-white">＋　Add Beneficiary</Link>}
        </div>
        {destinationTab === "wallets" && me.data && !kycVerified ? (
          <div role="note" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#fedf89] bg-[#fffaeb] px-4 py-3.5 text-sm text-[#93370d]">
            <p>{kycNotice}</p>
            <Link href="/onboarding/kyc" className="font-medium text-[#168bd0] hover:underline">
              Verify identity →
            </Link>
          </div>
        ) : null}
        {destinationTab === "wallets" && wallets.isPending ? <div className="h-52 animate-pulse rounded-2xl bg-[#f5f7f9]" aria-busy="true"/> : null}
        {destinationTab === "wallets" && wallets.isError ? <p role="alert" className="p-6 text-sm text-red-700">We couldn’t load wallets.</p> : null}
        {destinationTab === "wallets" && !wallets.isPending && wallets.data?.length === 0 ? (
          <div className="rounded-2xl bg-[#fafafa] p-10 text-center">
            <p className="font-medium">No wallets yet</p>
            <p className="mt-1 text-sm text-[#667085]">
              {kycVerified
                ? "Create a wallet to set money aside for a goal."
                : "Complete KYC verification to create a wallet."}
            </p>
          </div>
        ) : null}
        {destinationTab === "wallets" && wallets.data?.length ? <ul className="grid gap-4 lg:grid-cols-3">{wallets.data.map((wallet, index) => { const progress = wallet.target_amount && wallet.target_amount > 0 ? Math.min(100, Math.round(wallet.balance / wallet.target_amount * 100)) : 0; const style = ["bg-gradient-to-b from-[#e8ffeb] to-white", "bg-gradient-to-b from-[#ffebe7] to-white", "bg-gradient-to-b from-[#f2e7ff] to-white"][index % 3]; const icon = ["✈", "⌁", "▱"][index % 3]; const iconColor = ["bg-[#149b2d]", "bg-[#ff4d2e]", "bg-[#8738f4]"][index % 3]; return <li key={wallet.id}><Link href={`/wallets/${wallet.id}`} className={`block min-h-[270px] rounded-[28px] p-6 ${style}`}><div className="flex items-center gap-4"><span className={`flex size-[58px] items-center justify-center rounded-xl text-3xl text-white ${iconColor}`}>{icon}</span><div className="min-w-0 flex-1"><h2 className="truncate text-lg font-medium">{wallet.name}</h2><p className="text-sm text-[#666]">{wallet.category}</p></div><span className="text-xl font-normal">{formatNaira(wallet.balance)}</span></div><div className="mt-10 flex justify-between text-sm text-[#666]"><span>Target: {wallet.target_amount ? formatNaira(wallet.target_amount) : "Not set"}</span><span className="font-semibold text-black">{progress}%</span></div><div className="mt-3 h-3 overflow-hidden rounded-full bg-[#edf0ee]"><div className="h-full rounded-full bg-[#171717]" style={{ width: `${progress}%` }}/></div><div className="mt-8 flex justify-between border-t border-dashed border-[#d7e2dc] pt-4 text-sm"><span className="text-[#777]">Created: {new Date(wallet.created_at).toLocaleDateString("en-US", {month:"short", day:"2-digit", year:"numeric"})}</span><span className="font-medium">View wallet　→</span></div>{wallet.rule ? <span className="sr-only">{`Rule: ${ruleValue(wallet.rule.method, wallet.rule.value)}`}</span> : null}</Link></li>; })}</ul> : null}
        {destinationTab === "beneficiaries" ? beneficiaries.isPending ? <div className="h-52 animate-pulse rounded-2xl bg-[#f5f7f9]"/> : beneficiaries.isError ? <p role="alert" className="p-6 text-sm text-red-700">We couldn’t load beneficiaries.</p> : beneficiaries.data?.length ? <ul className="grid gap-4 lg:grid-cols-3">{beneficiaries.data.map((item, index) => <li key={item.id}><Link href={`/beneficiaries/${item.id}`} className={`block min-h-[220px] rounded-[28px] p-6 ${["bg-gradient-to-b from-[#e8ffeb] to-white","bg-gradient-to-b from-[#ffebe7] to-white","bg-gradient-to-b from-[#f2e7ff] to-white"][index%3]}`}><h2 className="text-lg font-medium">{item.name}</h2><p className="mt-1 text-sm text-[#666]">{item.category}</p><p className="mt-6 text-lg">{item.account_name}</p><p className="mt-1 text-sm text-[#666]">{item.bank_name} · {item.account_number}</p><p className="mt-7 border-t border-dashed border-[#ddd] pt-4 text-right text-sm">View beneficiary　→</p></Link></li>)}</ul> : <div className="rounded-2xl bg-[#fafafa] p-10 text-center"><p className="font-medium">No beneficiaries yet</p><Link href="/beneficiaries" className="mt-3 inline-block text-sm text-[#35a4ee]">Add your first beneficiary</Link></div> : null}
      </section>
      {destinationTab === "wallets" ? <section className="rounded-[28px] border border-[#e0e0e0] bg-[#fafafa] p-4 sm:p-6" aria-labelledby="wallet-activity-title"><div className="mb-4 flex flex-wrap items-center justify-between gap-4"><h2 id="wallet-activity-title" className="text-[22px]">All Wallet Activity</h2><div className="flex flex-wrap gap-2"><label className="flex h-11 items-center gap-2 rounded-2xl border bg-white px-4"><span className="sr-only">Search wallet activity</span><span className="text-[#999]">⌕</span><input value={activitySearch} onChange={(event)=>setActivitySearch(event.target.value)} placeholder="Search" className="w-28 bg-transparent text-sm outline-none"/></label><div className="inline-flex rounded-2xl border bg-[#f6f6f6] p-0.5">{([ ["all","All"],["in","Money in"],["out","Money out"] ] as const).map(([key,title])=><button key={key} type="button" aria-pressed={activityFilter===key} onClick={()=>setActivityFilter(key)} className={`rounded-xl px-3 py-2 text-sm ${activityFilter===key?"bg-white shadow-sm":""}`}>{title}</button>)}</div></div></div>{transactions.isPending ? <div className="h-48 animate-pulse rounded-xl bg-white"/> : transactions.isError ? <p role="alert" className="p-5 text-sm text-red-700">We couldn’t load wallet activity.</p> : <div className="overflow-x-auto rounded-2xl border bg-white" role="region" aria-label="Wallet activity table" tabIndex={0}><table className="w-full min-w-[900px] text-left text-sm"><caption className="sr-only">Wallet activity transactions</caption><thead><tr className="h-14 border-b text-[#666]"><th scope="col" className="px-5">Reference</th><th scope="col">Destination</th><th scope="col">Category</th><th scope="col">Date</th><th scope="col">Status</th><th scope="col">Amount</th></tr></thead><tbody>{activity.slice(0,5).map((item)=><tr key={item.id} className="h-16 border-b last:border-0"><td className="px-5"><Link href={`/history/${item.id}`}>{item.ref}</Link></td><td>{item.destination}</td><td>{item.type.replaceAll("_"," ")}</td><td>{new Date(item.created_at).toLocaleString()}</td><td className="capitalize text-[#55a16a]">{item.status}</td><td className="text-[#35a4ee]">{formatNaira(item.amount)}</td></tr>)}</tbody></table>{!activity.length?<p className="p-8 text-center text-sm text-[#667085]">No matching activity.</p>:null}</div>}</section> : null}

      <Modal
        open={open}
        title="New wallet"
        onClose={() => {
          setOpen(false);
          setServerError("");
        }}
      >
        <form className="space-y-4" onSubmit={form.handleSubmit((values) => create.mutate(values))} noValidate>
          {serverError ? (
            <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {serverError}
            </p>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="wallet-name">Name</Label>
            <Input
              id="wallet-name"
              className="h-11"
              placeholder="Rent"
              aria-invalid={Boolean(errors.name)}
              {...form.register("name")}
            />
            {errors.name ? <p className="text-sm text-destructive">{errors.name.message}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="wallet-category">Category</Label>
            <select
              id="wallet-category"
              className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              {...form.register("category")}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="wallet-target">Target (optional)</Label>
            <Input
              id="wallet-target"
              inputMode="decimal"
              className="h-11"
              placeholder="500000"
              aria-invalid={Boolean(errors.target)}
              {...form.register("target")}
            />
            {errors.target ? <p className="text-sm text-destructive">{errors.target.message}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="wallet-description">Description (optional)</Label>
            <Input
              id="wallet-description"
              className="h-11"
              placeholder="Yearly rent"
              {...form.register("description")}
            />
          </div>

          <Button type="submit" className="h-11 w-full" disabled={create.isPending}>
            {create.isPending ? "Creating..." : "Create wallet"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
