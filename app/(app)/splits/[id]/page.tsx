"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Download } from "lucide-react";

import { getSplit, downloadFile } from "@/lib/api";
import { formatNaira } from "@/lib/money";
import { qk } from "@/lib/query-keys";

export default function SplitDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const split = useQuery({ queryKey: qk.split(id), queryFn: () => getSplit(id), enabled: Number.isInteger(id) && id > 0 });
  if (split.isPending) return <div className="h-80 animate-pulse rounded-2xl bg-white" aria-busy="true" />;
  if (split.isError || !split.data) return <div className="rounded-2xl border bg-white p-6"><p className="text-sm text-[#b42318]">We couldn’t load this split run.</p><Link href="/splits" className="mt-3 inline-flex text-sm text-[#168bd0]">Back to splits</Link></div>;
  const run = split.data;
  return <div className="space-y-6"><div><Link href="/splits" className="inline-flex items-center gap-2 text-sm text-[#168bd0] hover:underline"><ArrowLeft className="size-4" />All splits</Link><h1 className="mt-4 text-2xl font-semibold">{run.run_ref}</h1><p className="mt-1 text-sm text-[#667085]">{new Date(run.created_at).toLocaleString()} · {run.trigger} run</p></div>
    <section className="grid gap-3 sm:grid-cols-3">{[["Salary credit", run.total_amount], ["Allocated", run.allocated_amount], ["Remaining", run.remaining_amount]].map(([label, amount]) => <div key={label} className="rounded-2xl border bg-white p-5"><p className="text-sm text-[#667085]">{label}</p><p className="mt-2 text-xl font-semibold">{formatNaira(Number(amount))}</p></div>)}</section>
    {run.failure_reason && <p className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#b42318]">{run.failure_reason.replaceAll("_", " ")}</p>}
    <section className="overflow-hidden rounded-2xl border bg-white"><div className="border-b px-5 py-4"><h2 className="font-semibold">Allocation breakdown</h2></div>{run.allocations.length ? <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-[#f9fafb] text-xs text-[#667085]"><tr><th className="px-5 py-3">Rule</th><th className="px-5 py-3">Destination</th><th className="px-5 py-3">Requested</th><th className="px-5 py-3">Allocated</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Reason</th></tr></thead><tbody className="divide-y">{run.allocations.map((item, index) => <tr key={`${item.rule_id ?? item.destination_id}-${index}`}><td className="px-5 py-4">{item.rule_name}</td><td className="px-5 py-4">{item.destination_name}</td><td className="px-5 py-4">{formatNaira(item.requested_amount)}</td><td className="px-5 py-4">{formatNaira(item.allocated_amount)}</td><td className="px-5 py-4 capitalize">{item.status}</td><td className="px-5 py-4">{item.reason?.replaceAll("_", " ") ?? "—"}</td></tr>)}</tbody></table></div> : <p className="p-6 text-sm text-[#667085]">This run has no allocation records.</p>}</section>
    <section className="rounded-2xl border bg-white"><div className="flex items-center justify-between border-b px-5 py-4"><h2 className="font-semibold">Transactions</h2>{run.transactions[0] && <button type="button" onClick={() => downloadFile(`/transactions/${run.transactions[0].id}/receipt.pdf`, `paysplit-receipt-${run.transactions[0].ref}.pdf`)} className="inline-flex items-center gap-2 text-sm font-medium text-[#168bd0]"><Download className="size-4" />Receipt PDF</button>}</div>{run.transactions.length ? <ul className="divide-y">{run.transactions.map((item) => <li key={item.id} className="flex flex-wrap justify-between gap-3 px-5 py-4 text-sm"><span>{item.destination} · {item.type.replaceAll("_", " ")}</span><span className="capitalize text-[#667085]">{item.status}</span><span>{formatNaira(item.amount)}</span></li>)}</ul> : <p className="p-6 text-sm text-[#667085]">No transactions were created for this run.</p>}</section>
  </div>;
}
