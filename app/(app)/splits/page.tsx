"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Play, RotateCw } from "lucide-react";

import { getMe, getSplits, previewSplit, runSplit, type SplitPreview } from "@/lib/api";
import { formatNaira } from "@/lib/money";
import { qk } from "@/lib/query-keys";

function explainEligibility(me: ReturnType<typeof getMe> extends Promise<infer T> ? T | undefined : never) {
  if (!me) return "We’re checking your identity and salary account status.";
  if (!me.email_verified) return "Verify your email before running a split.";
  if (me.kyc_status !== "approved") return "Complete identity verification before running a split.";
  if (me.salary_account_status !== "active") return "Your salary account must be active before running a split.";
  return "";
}

export default function SplitsPage() {
  const queryClient = useQueryClient();
  const [preview, setPreview] = useState<SplitPreview | null>(null);
  const me = useQuery({ queryKey: qk.me, queryFn: getMe });
  const splits = useQuery({ queryKey: qk.splits, queryFn: getSplits });
  const eligible = Boolean(me.data?.email_verified && me.data.kyc_status === "approved" && me.data.salary_account_status === "active");
  const reason = explainEligibility(me.data);
  const previewMutation = useMutation({ mutationFn: previewSplit, onSuccess: setPreview });
  const runMutation = useMutation({
    mutationFn: runSplit,
    onSuccess: async () => {
      setPreview(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: qk.splits }),
        queryClient.invalidateQueries({ queryKey: qk.dashboard }),
        queryClient.invalidateQueries({ queryKey: qk.transactions }),
      ]);
    },
  });

  if (splits.isPending) return <div className="h-72 animate-pulse rounded-2xl bg-white" aria-busy="true" />;
  if (splits.isError) return <div className="rounded-2xl border bg-white p-6 text-sm text-[#b42318]">We couldn’t load split history. Refresh to try again.</div>;

  return <div className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-2xl font-semibold tracking-tight">Salary splits</h1><p className="mt-1 text-sm text-[#667085]">Review each allocation run or preview the next one.</p></div><Link href="/rules" className="text-sm font-medium text-[#168bd0] hover:underline">Manage split rules <ArrowRight className="inline size-4" /></Link></header>
    {me.data?.kyc_status !== "approved" && <p className="rounded-xl border border-[#fedf89] bg-[#fffaeb] p-4 text-sm text-[#93370d]">Identity verification is {me.data?.kyc_status?.replaceAll("_", " ") ?? "still loading"}. Money movement stays disabled until your account is verified.</p>}
    <section className="rounded-2xl border bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-semibold">Run a split now</h2><p className="mt-1 text-sm text-[#667085]">Preview the rules and amounts before confirming.</p></div><button type="button" disabled={!eligible || previewMutation.isPending} onClick={() => { setPreview(null); previewMutation.mutate(); }} className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#329fe8] px-4 text-sm font-medium text-white hover:bg-[#258bcf] disabled:cursor-not-allowed disabled:opacity-45"><Play className="size-4" />{previewMutation.isPending ? "Preparing preview…" : "Preview Run Now"}</button></div>
      {!eligible && <p className="mt-3 text-sm text-[#a15c00]" role="note">{reason}</p>}
      {previewMutation.isError && <p role="alert" className="mt-3 text-sm text-[#b42318]">{previewMutation.error.message}</p>}
      {runMutation.isError && <p role="alert" className="mt-3 text-sm text-[#b42318]">{runMutation.error.message}</p>}
      {preview && <div className="mt-5 rounded-xl border border-[#e4e7eb] bg-[#f8fafc] p-4"><div className="flex flex-wrap justify-between gap-3"><div><h3 className="font-semibold">Preview · {formatNaira(preview.available_amount)} available</h3><p className="mt-1 text-xs text-[#667085]">{preview.allocations.length} rules · {formatNaira(preview.remaining_amount)} stays in your salary account</p></div><button type="button" aria-label="Close preview" onClick={() => setPreview(null)} className="text-sm text-[#667085] hover:text-[#111827]">Close</button></div>
        {preview.allocations.length ? <div className="mt-4 overflow-x-auto rounded-lg border bg-white"><table className="w-full min-w-[560px] text-left text-sm"><thead className="border-b text-xs text-[#667085]"><tr><th className="px-3 py-2">Rule</th><th className="px-3 py-2">Destination</th><th className="px-3 py-2">Requested</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Reason</th></tr></thead><tbody className="divide-y">{preview.allocations.map((item, index) => <tr key={`${item.rule_id ?? item.destination_id}-${index}`}><td className="px-3 py-3">{item.rule_name}</td><td className="px-3 py-3">{item.destination_name}</td><td className="px-3 py-3">{formatNaira(item.requested_amount)}</td><td className="px-3 py-3 capitalize">{item.status}</td><td className="px-3 py-3 text-[#667085]">{item.reason?.replaceAll("_", " ") ?? "—"}</td></tr>)}</tbody></table></div> : <p className="mt-4 text-sm text-[#667085]">There are no active split rules to preview.</p>}
        <div className="mt-4 flex justify-end"><button type="button" disabled={runMutation.isPending || !preview.allocations.some((item) => item.status === "success")} onClick={() => runMutation.mutate()} className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#329fe8] px-4 text-sm font-medium text-white hover:bg-[#258bcf] disabled:opacity-45"><RotateCw className="size-4" />{runMutation.isPending ? "Running…" : "Confirm and run"}</button></div>
      </div>}
    </section>
    <section className="overflow-hidden rounded-2xl border bg-white"><div className="border-b px-5 py-4"><h2 className="font-semibold">Previous runs</h2></div>{splits.data.length ? <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-[#f9fafb] text-xs text-[#667085]"><tr><th className="px-5 py-3">Run reference</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Trigger</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Allocated</th><th className="px-5 py-3">Remaining</th><th /></tr></thead><tbody className="divide-y">{splits.data.map((item) => <tr key={item.id} className="hover:bg-[#fbfdfe]"><th className="px-5 py-4 font-medium"><Link href={`/splits/${item.id}`} className="text-[#168bd0] hover:underline">{item.run_ref}</Link></th><td className="px-5 py-4">{new Date(item.created_at).toLocaleString()}</td><td className="px-5 py-4 capitalize">{item.trigger}</td><td className="px-5 py-4 capitalize">{item.status}</td><td className="px-5 py-4">{formatNaira(item.allocated_amount)}</td><td className="px-5 py-4">{formatNaira(item.remaining_amount)}</td><td className="pr-4"><Link aria-label={`View run ${item.run_ref}`} href={`/splits/${item.id}`}><ArrowRight className="size-4" /></Link></td></tr>)}</tbody></table></div> : <div className="p-10 text-center"><h3 className="font-medium">No split runs yet</h3><p className="mt-1 text-sm text-[#667085]">When a salary credit is split, the run breakdown will appear here.</p></div>}</section>
  </div>;
}
