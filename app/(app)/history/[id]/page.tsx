"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Download } from "lucide-react";

import { downloadFile, getTransaction } from "@/lib/api";
import { formatNaira } from "@/lib/money";
import { qk } from "@/lib/query-keys";

export default function HistoryDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const transaction = useQuery({ queryKey: qk.transaction(id), queryFn: () => getTransaction(id), enabled: Number.isInteger(id) && id > 0 });
  if (transaction.isPending) return <div className="h-72 animate-pulse rounded-2xl bg-white" aria-busy="true" />;
  if (transaction.isError || !transaction.data) return <div className="rounded-2xl border bg-white p-6"><p className="text-sm text-[#b42318]">We couldn’t load this transaction.</p><Link href="/history" className="mt-3 inline-flex text-sm text-[#168bd0]">Back to history</Link></div>;
  const item = transaction.data;
  const fields = [["Transaction type", item.type.replaceAll("_", " ")], ["Status", item.status], ["Reference", item.ref], ["Provider reference", item.provider_ref ?? "—"], ["Source", item.source], ["Destination", item.destination], ["Amount", formatNaira(item.amount)], ["Fee", formatNaira(item.fee)], ["Narration", item.narration ?? "—"], ["Date", new Date(item.created_at).toLocaleString()]];
  return <div className="mx-auto max-w-4xl space-y-6"><div><Link href="/history" className="inline-flex items-center gap-2 text-sm text-[#168bd0] hover:underline"><ArrowLeft className="size-4" />History</Link><div className="mt-4 flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-2xl font-semibold">Transaction details</h1><p className="mt-1 text-sm text-[#667085]">{item.ref}</p></div><button type="button" onClick={() => downloadFile(`/transactions/${item.id}/receipt.pdf`, `paysplit-receipt-${item.ref}.pdf`)} className="inline-flex h-10 items-center gap-2 rounded-lg border bg-white px-4 text-sm font-medium"><Download className="size-4" />Download receipt</button></div></div>
    <section className="rounded-2xl border bg-white p-5 sm:p-7"><dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">{fields.map(([label, value]) => <div key={label}><dt className="text-xs font-medium text-[#667085]">{label}</dt><dd className="mt-1 break-words text-sm font-medium capitalize">{value}</dd></div>)}</dl></section>
    <section className="overflow-hidden rounded-2xl border bg-white"><div className="border-b px-5 py-4"><h2 className="font-semibold">Ledger entries</h2></div>{item.ledger_entries.length ? <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-[#f9fafb] text-xs text-[#667085]"><tr><th className="px-5 py-3">Account</th><th className="px-5 py-3">Direction</th><th className="px-5 py-3 text-right">Amount</th></tr></thead><tbody className="divide-y">{item.ledger_entries.map((entry, index) => <tr key={`${entry.account_code}-${index}`}><td className="px-5 py-3">{entry.account_code}</td><td className="px-5 py-3 capitalize">{entry.direction}</td><td className="px-5 py-3 text-right">{formatNaira(entry.amount)}</td></tr>)}</tbody></table></div> : <p className="p-5 text-sm text-[#667085]">No ledger entries are attached to this transaction.</p>}</section>
  </div>;
}
