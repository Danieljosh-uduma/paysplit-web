"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminPayIn, getAdminUser, messageFromError } from "@/lib/api";
import { qk } from "@/lib/query-keys";
import { label } from "@/lib/format";
import { formatNaira, nairaToKobo } from "@/lib/money";
import { useParams } from "next/navigation";

export default function AdminUserPage() {
  const id = Number(useParams<{ id: string }>().id);
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");
  const [payError, setPayError] = useState("");
  const [payMessage, setPayMessage] = useState("");
  const user = useQuery({ queryKey: qk.adminUser(id), queryFn: () => getAdminUser(id), enabled: Number.isInteger(id) && id > 0 });
  const payIn = useMutation({ mutationFn: (kobo: number) => adminPayIn(id, kobo), onSuccess: (result) => { setPayError(""); setPayMessage(`Salary credit confirmed${result.run_id ? `; split run #${result.run_id} created` : "."}`); setAmount(""); queryClient.invalidateQueries({ queryKey: qk.adminUser(id) }); queryClient.invalidateQueries({ queryKey: qk.adminStats }); queryClient.invalidateQueries({ queryKey: qk.adminRuns }); }, onError: (error) => { setPayMessage(""); setPayError(messageFromError(error)); } });
  if (user.isPending) return <p className="p-8 text-sm text-[#667085]">Loading user…</p>;
  if (user.isError) return <div role="alert" className="rounded-xl border bg-white p-6 text-sm text-[#b42318]">{messageFromError(user.error, "Could not load this user.")}</div>;
  const data = user.data;
  const canPay = data.user.email_verified && data.user.kyc_status === "approved" && data.salary_account?.status === "active";
  return <div className="mx-auto max-w-6xl space-y-6"><header><Link href="/admin/users" className="text-sm text-[#168bd0] hover:underline">← Users</Link><h1 className="mt-3 text-2xl font-semibold">{data.user.first_name} {data.user.last_name}</h1><p className="mt-1 text-sm text-[#667085]">{data.user.email} · user #{data.user.id}</p></header>
    <section className="grid gap-3 sm:grid-cols-3">{[["Email", data.user.email_verified ? "Verified" : "Unverified"], ["Identity", label(data.user.kyc_status)], ["Salary account", label(data.salary_account?.status ?? "unavailable")]].map(([title, value]) => <article key={title} className="rounded-xl border bg-white p-5"><p className="text-sm text-[#667085]">{title}</p><p className="mt-2 font-semibold">{value}</p></article>)}</section>
    <section className="rounded-2xl border bg-white p-5"><h2 className="font-semibold">Record salary pay-in</h2><p className="mt-1 text-sm text-[#667085]">This creates a confirmed test-mode credit and processes it through the salary split flow.</p>{!canPay && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Pay-in unavailable: user must have verified email, approved identity verification, and an active salary account.</p>}<form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); const kobo = nairaToKobo(amount); if (kobo === null || kobo <= 0) { setPayError("Enter a valid amount above zero."); return; } setPayError(""); payIn.mutate(kobo); }}><label className="grid gap-2 text-sm font-medium">Amount (NGN)<input inputMode="decimal" className="h-11 w-64 rounded-lg border px-3" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="850000.00" /></label><button disabled={!canPay || payIn.isPending} className="h-11 rounded-lg bg-[#329fe8] px-5 text-sm font-semibold text-white disabled:opacity-50">{payIn.isPending ? "Processing…" : "Record pay-in"}</button></form>{payError && <p role="alert" className="mt-3 text-sm text-[#b42318]">{payError}</p>}{payMessage && <p role="status" className="mt-3 text-sm text-emerald-700">{payMessage}</p>}</section>
    <section className="grid gap-4 lg:grid-cols-2"><article className="rounded-2xl border bg-white p-5"><h2 className="font-semibold">Wallets</h2>{data.wallets.length ? <ul className="mt-3 divide-y text-sm">{data.wallets.map((item) => <li className="py-3" key={item.id}>{item.name} · {formatNaira(item.balance)}</li>)}</ul> : <p className="mt-3 text-sm text-[#667085]">No wallets yet.</p>}</article><article className="rounded-2xl border bg-white p-5"><h2 className="font-semibold">Beneficiaries</h2>{data.beneficiaries.length ? <ul className="mt-3 divide-y text-sm">{data.beneficiaries.map((item) => <li className="py-3" key={item.id}>{item.name} · {item.bank_name}</li>)}</ul> : <p className="mt-3 text-sm text-[#667085]">No beneficiaries yet.</p>}</article><article className="rounded-2xl border bg-white p-5"><h2 className="font-semibold">Split rules</h2>{data.rules.length ? <ul className="mt-3 divide-y text-sm">{data.rules.map((item) => <li className="py-3" key={item.id}>{item.name} · {label(item.status)}</li>)}</ul> : <p className="mt-3 text-sm text-[#667085]">No split rules yet.</p>}</article><article className="rounded-2xl border bg-white p-5"><h2 className="font-semibold">Recent runs</h2>{data.runs.length ? <ul className="mt-3 divide-y text-sm">{data.runs.map((item) => <li className="py-3" key={item.id}>{item.run_ref} · {label(item.status)} · {formatNaira(item.total_amount)}</li>)}</ul> : <p className="mt-3 text-sm text-[#667085]">No recent runs yet.</p>}</article></section>
    <section className="rounded-2xl border bg-white p-5"><h2 className="font-semibold">Latest identity check</h2>{data.kyc ? <p className="mt-3 text-sm">{label(data.kyc.id_type)} · •••• {data.kyc.id_last4} · {label(data.kyc.status)}{data.kyc.reason ? ` · ${data.kyc.reason}` : ""}</p> : <p className="mt-3 text-sm text-[#667085]">No identity check has been submitted.</p>}</section>
  </div>;
}
