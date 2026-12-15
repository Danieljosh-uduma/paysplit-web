"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getAdminRun, messageFromError } from "@/lib/api";
import { qk } from "@/lib/query-keys";
import { formatNaira } from "@/lib/money";
import { label } from "@/lib/format";

export default function AdminRunPage() {
  const id = Number(useParams<{ id: string }>().id);
  const run = useQuery({ queryKey: qk.adminRun(id), queryFn: () => getAdminRun(id), enabled: Number.isInteger(id) && id > 0 });
  if (run.isPending) return <p className="p-8 text-sm text-[#667085]">Loading split run…</p>;
  if (run.isError) return <div role="alert" className="rounded-xl border bg-white p-6 text-sm text-[#b42318]">{messageFromError(run.error, "Could not load this run.")}</div>;
  const data = run.data;
  return <div className="mx-auto max-w-5xl space-y-5"><header><Link href="/admin/runs" className="text-sm text-[#168bd0] hover:underline">← Split runs</Link><h1 className="mt-3 text-2xl font-semibold">{data.run_ref}</h1><p className="mt-1 text-sm text-[#667085]">Run #{id} · {label(data.status)} · {new Date(data.created_at).toLocaleString()}</p></header><section className="grid gap-3 sm:grid-cols-3">{[["Total", data.total_amount], ["Allocated", data.allocated_amount], ["Remaining", data.remaining_amount]].map(([title, value]) => <article key={title} className="rounded-xl border bg-white p-5"><p className="text-sm text-[#667085]">{title}</p><p className="mt-2 text-xl font-semibold">{formatNaira(Number(value))}</p></article>)}</section>{data.failure_reason && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{data.failure_reason}</p>}<section className="rounded-2xl border bg-white p-5"><h2 className="font-semibold">Allocations</h2>{data.allocations.length ? <ul className="mt-3 divide-y">{data.allocations.map((item, i) => <li key={`${item.rule_id ?? item.destination_id}-${i}`} className="flex flex-wrap justify-between gap-3 py-3 text-sm"><span>{item.rule_name} · {item.destination_name}</span><span>{formatNaira(item.allocated_amount)} · {label(item.status)}</span></li>)}</ul> : <p className="mt-3 text-sm text-[#667085]">No allocations recorded.</p>}</section><section className="rounded-2xl border bg-white p-5"><h2 className="font-semibold">Transactions</h2>{data.transactions.length ? <ul className="mt-3 divide-y">{data.transactions.map((item) => <li key={item.id} className="flex flex-wrap justify-between gap-3 py-3 text-sm"><Link className="text-[#168bd0] hover:underline" href={`/history/${item.id}`}>{item.ref}</Link><span>{item.destination}</span><span>{formatNaira(item.amount)}</span><span>{label(item.status)}</span></li>)}</ul> : <p className="mt-3 text-sm text-[#667085]">No transactions recorded for this run.</p>}</section></div>;
}
