"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getAdminRuns, messageFromError } from "@/lib/api";
import { qk } from "@/lib/query-keys";
import { formatNaira } from "@/lib/money";

export default function AdminRunsPage() {
  const runs = useQuery({ queryKey: qk.adminRuns, queryFn: getAdminRuns });
  return <div className="mx-auto max-w-6xl space-y-5"><header><h1 className="text-2xl font-semibold">Split runs</h1><p className="mt-1 text-sm text-[#667085]">Latest platform split activity.</p></header>{runs.isPending ? <p>Loading split runs…</p> : runs.isError ? <p role="alert" className="text-sm text-[#b42318]">{messageFromError(runs.error, "Could not load split runs.")}</p> : runs.data.length ? <div className="overflow-x-auto rounded-2xl border bg-white"><table className="w-full min-w-[650px] text-left text-sm"><thead className="border-b bg-[#f9fafb] text-[#667085]"><tr>{["Reference", "User", "Status", "Amount", "Created", ""].map((v) => <th key={v} className="px-4 py-3 font-medium">{v}</th>)}</tr></thead><tbody>{runs.data.map((run) => <tr key={run.id} className="border-b last:border-0"><td className="px-4 py-4 font-medium">{run.run_ref}</td><td className="px-4 py-4">{run.user_id}</td><td className="px-4 py-4">{run.status}</td><td className="px-4 py-4">{formatNaira(run.total_amount)}</td><td className="px-4 py-4">{new Date(run.created_at).toLocaleString()}</td><td className="px-4 py-4"><Link className="text-[#168bd0] hover:underline" href={`/admin/runs/${run.id}`}>Details</Link></td></tr>)}</tbody></table></div> : <div className="rounded-2xl border bg-white p-10 text-center text-sm text-[#667085]">No split runs yet.</div>}</div>;
}
