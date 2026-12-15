"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Pause, Play, Trash2 } from "lucide-react";

import { AsyncList } from "@/components/async-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  deleteRule,
  getRules,
  messageFromError,
  pauseRule,
  resumeRule,
} from "@/lib/api";
import { ruleValue } from "@/lib/money";
import { qk } from "@/lib/query-keys";

const TABS = [
  { key: "", name: "All" },
  { key: "active", name: "Active" },
  { key: "paused", name: "Paused" },
];

export default function RulesPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const rules = useQuery({
    queryKey: qk.rulesByStatus(tab),
    queryFn: () => getRules(tab || undefined),
  });
  const visibleRules = useMemo(() => (rules.data ?? []).filter((rule) => `${rule.name} ${rule.destination_name} ${rule.destination_type}`.toLowerCase().includes(search.toLowerCase())), [rules.data, search]);

  function refresh() {
    setError("");
    queryClient.invalidateQueries({ queryKey: qk.rules });
    queryClient.invalidateQueries({ queryKey: qk.wallets });
    queryClient.invalidateQueries({ queryKey: qk.walletPrefix });
    queryClient.invalidateQueries({ queryKey: qk.beneficiaries });
    queryClient.invalidateQueries({ queryKey: qk.beneficiaryPrefix });
  }

  function onError(err: unknown) {
    setError(messageFromError(err));
  }

  const pause = useMutation({ mutationFn: pauseRule, onSuccess: refresh, onError });
  const resume = useMutation({ mutationFn: resumeRule, onSuccess: refresh, onError });
  const remove = useMutation({ mutationFn: deleteRule, onSuccess: refresh, onError });

  return (
    <div className="space-y-6 text-[#202124]">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-[30px] font-normal tracking-tight">Split Rules</h1><p className="mt-2 text-[16px] text-[#778198]"><Link href="/dashboard" className="text-[#35a4ee]">Dashboard</Link><span className="mx-3 text-[#c3c8d0]">/</span>Split Rules</p></div><Link href="/rules/new" className="flex h-11 items-center rounded-2xl bg-[#35a4ee] px-5 text-sm text-white">＋　Create Rule</Link></div>

      <section className="rounded-[28px] border border-[#e0e0e0] bg-[#fafafa] p-4 sm:p-6" aria-labelledby="all-rules-title">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4"><h2 id="all-rules-title" className="text-[22px]">All Salary Rules</h2><div className="flex flex-wrap items-center gap-3"><label className="flex h-11 w-52 items-center gap-2 rounded-2xl border border-[#e2e2e2] bg-white px-4 text-[#999]"><Search className="size-5"/><span className="sr-only">Search rules</span><Input value={search} onChange={(event)=>setSearch(event.target.value)} placeholder="Search" className="h-auto min-w-0 flex-1 border-0 bg-transparent px-0 text-sm text-[#222] shadow-none focus-visible:ring-0"/></label>
      <div className="inline-flex rounded-2xl border border-[#e2e2e2] bg-[#f6f6f6] p-0.5" role="tablist" aria-label="Filter rules">
        {TABS.map((item) => (
          <Button
            key={item.key}
            type="button"
            variant="ghost"
            aria-pressed={tab === item.key}
            className={
              tab === item.key
                ? "h-10 rounded-xl bg-white px-3 text-sm font-medium text-black shadow-sm"
                : "h-10 rounded-xl px-3 text-sm text-[#555]"
            }
            onClick={() => setTab(item.key)}
          >
            {item.name}
          </Button>
        ))}
      </div>
      </div></div>

      {error ? (
        <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <AsyncList
        query={rules}
        isEmpty={(data) => data.length === 0}
        emptyTitle="No rules yet"
        emptyBody="A rule sends a fixed amount or a percentage of your salary to a wallet or a beneficiary."
        emptyAction="Build your first rule"
        emptyHref="/rules/new"
      >
        {() => (
          <div className="overflow-x-auto rounded-[22px] border border-[#e0e0e0] bg-white" role="region" aria-label="Salary rules table" tabIndex={0}>
            <table className="w-full min-w-[1000px] text-left text-sm">
              <caption className="sr-only">All salary split rules</caption>
              <thead className="border-b border-[#dedede] text-[#5c5c5c]">
                <tr>
                  <th scope="col" className="px-5 py-4 font-normal">Rule Name</th>
                  <th scope="col" className="px-4 py-4 font-normal">Destination</th>
                  <th scope="col" className="px-4 py-4 font-normal">Method</th>
                  <th scope="col" className="px-4 py-4 font-normal">Date Created</th>
                  <th scope="col" className="px-4 py-4 font-normal">Allocated This Month</th>
                  <th scope="col" className="px-4 py-4 text-right font-normal">Action</th>
                </tr>
              </thead>
              <tbody>
                {visibleRules.map((rule) => (
                  <tr key={rule.id} className="h-[72px] border-b border-[#e1e1e1] last:border-0">
                    <td className="px-5 font-medium">{rule.name}</td>
                    <td className="px-4 py-3">
                      <p>{rule.destination_name}</p>
                      <p className="text-xs capitalize text-muted-foreground">
                        {rule.destination_type}
                      </p>
                    </td>
                    <td className="px-4">{ruleValue(rule.method, rule.value)}</td>
                    <td className="whitespace-nowrap px-4">{new Date(rule.created_at).toLocaleString("en-US", {month:"short", day:"2-digit", year:"numeric", hour:"2-digit", minute:"2-digit"})}</td>
                    <td className="px-4 font-medium">{ruleValue(rule.method, rule.value)}</td>
                    <td className="px-4"><div className="flex justify-end gap-2">
                        {rule.status === "active" ? (
                          <Button
                            variant="outline"
                            size="icon"
                            aria-label={`Pause ${rule.name}`}
                            title="Pause rule"
                            className="size-9 border-0 text-[#555]"
                            onClick={() => pause.mutate(rule.id)}
                            disabled={pause.isPending}
                          >
                            <Pause className="size-5"/>
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="icon"
                            aria-label={`Resume ${rule.name}`}
                            title="Resume rule"
                            className="size-9 border-0 text-[#555]"
                            onClick={() => resume.mutate(rule.id)}
                            disabled={resume.isPending}
                          >
                            <Play className="size-5"/>
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${rule.name}`}
                          title="Delete rule"
                          className="size-9 text-[#d85445] hover:bg-red-50"
                          onClick={() => remove.mutate(rule.id)}
                          disabled={remove.isPending}
                        >
                          <Trash2 className="size-5"/>
                        </Button>
                      </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AsyncList>
      </section>
    </div>
  );
}
