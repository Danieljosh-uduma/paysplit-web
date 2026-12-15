"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getAdminStats, messageFromError } from "@/lib/api";
import { qk } from "@/lib/query-keys";
import { formatNaira } from "@/lib/money";

export default function AdminPage() {
  const stats = useQuery({ queryKey: qk.adminStats, queryFn: getAdminStats });
  if (stats.isPending) return <div className="p-8 text-sm text-[#667085]">Loading admin statistics…</div>;
  if (stats.isError) return <div role="alert" className="rounded-xl border bg-white p-6 text-sm text-[#b42318]">{messageFromError(stats.error, "Could not load admin statistics.")}</div>;
  const items = [ ["Users", stats.data.users], ["Verified", stats.data.verified], ["Salary credits", stats.data.salary_credits], ["Split runs", stats.data.runs], ["Confirmed salary", formatNaira(stats.data.total_confirmed_salary)] ] as const;
  return <div className="mx-auto max-w-6xl space-y-7"><header><h1 className="text-2xl font-semibold">Administration</h1><p className="mt-1 text-sm text-[#667085]">Platform activity from the live service.</p></header><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map(([title, value]) => <article key={title} className="rounded-2xl border bg-white p-5"><p className="text-sm text-[#667085]">{title}</p><p className="mt-3 text-2xl font-semibold">{value}</p></article>)}</section><nav className="grid gap-3 sm:grid-cols-2"><Link className="rounded-xl border bg-white p-5 font-medium hover:border-[#329fe8]" href="/admin/users">Manage users →</Link><Link className="rounded-xl border bg-white p-5 font-medium hover:border-[#329fe8]" href="/admin/runs">Review split runs →</Link></nav></div>;
}
