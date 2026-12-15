"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Search, ChevronRight } from "lucide-react";

import { downloadFile, getTransactions } from "@/lib/api";
import { formatNaira } from "@/lib/money";
import { qk } from "@/lib/query-keys";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Kind = "all" | "wallet" | "beneficiary";
const PAGE_SIZE = 10;

export default function HistoryPage() {
  const [kind, setKind] = useState<Kind>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const history = useQuery({ queryKey: qk.transactions, queryFn: () => getTransactions() });
  const rows = useMemo(() => (history.data ?? []).filter((item) => {
    const isBeneficiary = item.type === "beneficiary_transfer";
    const matchesKind = kind === "all" || (kind === "beneficiary" ? isBeneficiary : !isBeneficiary && item.type !== "salary_credit");
    const text = `${item.ref} ${item.source} ${item.destination} ${item.type}`.toLowerCase();
    return matchesKind && text.includes(search.trim().toLowerCase());
  }), [history.data, kind, search]);
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const exportCsv = () => downloadFile(`/transactions/export.csv${search ? `?search=${encodeURIComponent(search)}` : ""}`, "paysplit-statement.csv");

  return <div className="space-y-6 text-[#202124]">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-[30px] font-normal tracking-tight">Transactions</h1><p className="mt-2 text-[16px] text-[#778198]"><Link href="/dashboard" className="text-[#35a4ee]">Dashboard</Link><span className="mx-3 text-[#c3c8d0]">/</span>Transactions</p></div>
      <Button type="button" onClick={exportCsv} className="h-[58px] gap-3 rounded-2xl bg-[#35a4ee] px-6 text-[16px] text-white hover:bg-[#258bcf]"><Download className="size-5"/>Export Statement CSV</Button>
    </header>

    <section className="rounded-[30px] border border-[#e0e0e0] bg-white p-4 sm:p-6" aria-labelledby="history-title">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 px-1">
        <h2 id="history-title" className="text-[23px] font-normal">Transaction &amp; Splits History</h2>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex h-12 w-[210px] items-center gap-3 rounded-2xl border border-[#e2e2e2] bg-[#fafafa] px-4 text-[#999]"><Search className="size-5"/><span className="sr-only">Search transactions</span><Input value={search} onChange={(event) => {setSearch(event.target.value); setPage(1);}} placeholder="Search" className="h-auto min-w-0 flex-1 border-0 bg-transparent px-0 text-sm text-[#252525] shadow-none focus-visible:ring-0"/></label>
          <div className="inline-flex rounded-2xl border border-[#e2e2e2] bg-[#f7f7f7] p-0.5" aria-label="Filter transactions">
            {([ ["all", "All"], ["wallet", "Wallet"], ["beneficiary", "Beneficiary"] ] as [Kind, string][]).map(([key, title]) => <Button key={key} type="button" variant="ghost" onClick={() => {setKind(key); setPage(1);}} aria-pressed={kind === key} className={`h-10 rounded-xl px-3 text-sm ${kind === key ? "bg-white shadow-sm" : "text-[#444]"}`}>{title}</Button>)}
          </div>
        </div>
      </div>

      {history.isPending ? <div className="h-80 animate-pulse rounded-2xl bg-[#f5f7f9]" aria-busy="true"/> : history.isError ? <div role="alert" className="rounded-2xl bg-red-50 p-6 text-sm text-red-700">We couldn’t load your transaction history.</div> : <>
        <div className="overflow-x-auto rounded-[24px] border border-[#e2e2e2]" role="region" aria-label="Transaction history table" tabIndex={0}>
          <Table className="w-full min-w-[1050px] border-collapse text-left text-[15px]">
            <caption className="sr-only">Transaction and salary split history</caption>
            <TableHeader><TableRow className="h-[58px] border-b border-[#dedede] text-[#5c5c5c]"><TableHead scope="col" className="w-16 px-5 font-normal"><Checkbox aria-label="Select all transactions" className="border-[#cfd4da] data-checked:border-[#35a4ee] data-checked:bg-[#35a4ee]"/></TableHead><TableHead scope="col" className="font-normal">Reference</TableHead><TableHead scope="col" className="font-normal">Destination</TableHead><TableHead scope="col" className="font-normal">Category</TableHead><TableHead scope="col" className="font-normal">Date</TableHead><TableHead scope="col" className="font-normal">Status</TableHead><TableHead scope="col" className="font-normal">Amount</TableHead><TableHead scope="col" className="w-12"><span className="sr-only">Details</span></TableHead></TableRow></TableHeader>
            <TableBody>{pageRows.map((item) => {
              const incoming = item.type === "salary_credit" || item.type === "wallet_to_salary";
              const beneficiary = item.type === "beneficiary_transfer";
              const category = incoming ? "Salary" : beneficiary ? (item.narration || "Beneficiary") : item.destination.toLowerCase().includes("emergency") ? "Emergency" : "Savings";
              return <TableRow key={item.id} className="h-[68px] border-b border-[#e1e1e1] last:border-0 hover:bg-[#fbfdff]"><TableCell className="px-5"><Checkbox aria-label={`Select transaction ${item.ref}`} className="border-[#cfd4da] data-checked:border-[#35a4ee] data-checked:bg-[#35a4ee]"/></TableCell><TableCell><Link href={`/history/${item.id}`} className="font-medium text-[#292929] hover:text-[#168bd0]">{item.ref}</Link></TableCell><TableCell><span className={`mr-3 inline-flex size-7 items-center justify-center rounded-md ${incoming ? "bg-[#e9f8ed] text-[#15952e]" : beneficiary ? "bg-[#fff0ee] text-[#e05d4d]" : "bg-[#eef8ff] text-[#35a4ee]"}`}>↗</span>{incoming ? `Transfer from ${item.source}` : item.destination}</TableCell><TableCell><span className="rounded-xl border border-[#e1e1e1] px-3 py-1.5">{category}</span></TableCell><TableCell className="whitespace-nowrap">{new Date(item.created_at).toLocaleString("en-US", { month: "short", day: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}</TableCell><TableCell><span className="rounded-full bg-[#edf6f0] px-3 py-1.5 text-sm capitalize text-[#55a16a]">{item.status}</span></TableCell><TableCell className={`whitespace-nowrap font-medium ${incoming ? "text-[#15952e]" : beneficiary ? "text-[#d85445]" : "text-[#35a4ee]"}`}>{incoming ? "+" : "−"}{formatNaira(item.amount)}</TableCell><TableCell><Link href={`/history/${item.id}`} aria-label={`View transaction ${item.ref}`} className="inline-flex p-2 text-[#555]"><ChevronRight className="size-5"/></Link></TableCell></TableRow>;
            })}</TableBody>
          </Table>
          {!pageRows.length ? <p className="p-12 text-center text-sm text-[#667085]">No transactions match your search.</p> : null}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-sm text-[#888]"><p>Showing {rows.length ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, rows.length)} of {rows.length.toLocaleString()} activity entries</p><nav aria-label="Transaction pages" className="flex items-center gap-1"><button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)} className="size-10 rounded-full disabled:opacity-30">‹</button>{Array.from({ length: Math.min(pageCount, 5) }, (_, index) => index + 1).map((number) => <button key={number} type="button" aria-current={page === number ? "page" : undefined} onClick={() => setPage(number)} className={`size-10 rounded-full ${page === number ? "bg-black text-white" : "text-black hover:bg-[#f1f2f3]"}`}>{number}</button>)}{pageCount > 5 ? <span className="px-2">…</span> : null}<button type="button" aria-label="Next page" disabled={page >= pageCount} onClick={() => setPage(page + 1)} className="size-10 rounded-full disabled:opacity-30">›</button></nav></div>
      </>}
    </section>
  </div>;
}
