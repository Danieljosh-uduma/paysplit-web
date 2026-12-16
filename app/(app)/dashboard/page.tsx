"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  Plus,
  Search,
  WalletCards,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { getDashboard, type DashboardData } from "@/lib/api";
import { formatNaira } from "@/lib/money";
import { qk } from "@/lib/query-keys";

const date = (value: string, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }) =>
  new Intl.DateTimeFormat("en-NG", options).format(new Date(value));
const month = (value: string) => new Intl.DateTimeFormat("en-NG", { month: "short", year: "2-digit" }).format(new Date(`${value}-01T00:00:00`));
const monthLong = (value: string) => new Intl.DateTimeFormat("en-NG", { month: "long", year: "numeric" }).format(new Date(`${value}-01T00:00:00`));

function DashboardCard({ title, value, left, right, href, stagger = 0 }: { title: string; value: string; left: React.ReactNode; right: React.ReactNode; href: string; stagger?: number }) {
  return (
    <Link href={href} style={{ "--stagger": stagger } as React.CSSProperties} className="animate-ps-fade-up group flex min-h-[164px] min-w-0 flex-col rounded-[28px] bg-gradient-to-br from-[#e8f5fd] via-[#f3f9fd] to-[#f8fbfd] px-6 py-5 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:ring-1 hover:ring-[#a4d9fb] hover:shadow-[0_10px_28px_rgba(32,120,180,0.08)] xl:min-h-[190px] xl:px-7 xl:py-6">
      <span className="flex items-start justify-between gap-3 text-[15px] font-normal text-[#262a2d] xl:text-lg">{title}<ChevronRight className="size-5 shrink-0 text-[#444b4f] transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" /></span>
      <strong className="mt-auto truncate pt-6 text-[clamp(1.75rem,2.25vw,2.75rem)] font-semibold leading-none tracking-[-0.045em] text-[#202426]">{value}</strong>
      <span className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-[#62696d] xl:text-sm">{left}{right}</span>
    </Link>
  );
}

function FlowChart({ data }: { data: DashboardData["chart"] }) {
  const max = Math.max(1, ...data.flatMap((item) => [item.wallet_allocated, item.beneficiary_paid]));
  const labels = ["65", "45", "25", "0", "25", "45", "65"];
  return (
    <figure aria-labelledby="cash-flow-title" className="mt-5">
      <figcaption id="cash-flow-title" className="sr-only">Wallet allocations and beneficiary payments by month. Values are available in the chart data summary.</figcaption>
      <div className="grid grid-cols-[42px_minmax(0,1fr)] gap-2 sm:grid-cols-[56px_minmax(0,1fr)]">
        <div className="flex h-[250px] flex-col justify-between pb-7 pt-1 text-[10px] text-[#646a6e] sm:h-[300px] sm:text-xs" aria-hidden="true">
          {labels.map((value, index) => <span key={`${value}-${index}`} className="text-right">{index < 3 ? "₦" : index === 3 ? "₦0" : `−₦${value}`}{index < 3 ? value : ""}</span>)}
        </div>
        <div className="relative h-[250px] border-b border-l border-[#dfe3e6] sm:h-[300px]">
          {labels.map((_, index) => <div key={index} className={`pointer-events-none absolute inset-x-0 border-t ${index === 3 ? "border-2 border-dashed border-[#707578]" : "border-[#eceef0]"}`} style={{ top: `${index * 100 / 6}%` }} />)}
          <div key={data.length} className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${Math.max(data.length, 1)}, minmax(0, 1fr))` }}>
            {data.map((item, index) => {
              const positive = item.received || item.wallet_allocated;
              const negative = item.beneficiary_paid;
              const positiveHeight = positive ? Math.max(2, positive / max * 44) : 0;
              const negativeHeight = negative ? Math.max(2, negative / max * 30) : 0;
              return (
                <div key={item.month} className="group/bar relative min-w-0 border-r border-dashed border-[#e4e6e8] transition-colors duration-150 hover:bg-[#f5fafd]/70 last:border-r-0" title={`${monthLong(item.month)}: received ${formatNaira(item.received)}, wallets ${formatNaira(item.wallet_allocated)}, beneficiaries ${formatNaira(item.beneficiary_paid)}`}>
                  {positiveHeight > 0 && <div className="animate-ps-bar-up absolute bottom-1/2 left-1/2 w-[58%] -translate-x-1/2 rounded-t-[13px] bg-gradient-to-t from-[#eaf6fd] to-[#d7edfa] transition-[filter] duration-150 group-hover/bar:brightness-[0.97]" style={{ height: `${positiveHeight}%`, "--stagger": index } as React.CSSProperties}><span className="absolute -top-px inset-x-0 border-t-[3px] border-[#35a4ee]" /></div>}
                  {negativeHeight > 0 && <div className="animate-ps-bar-down absolute top-1/2 left-1/2 w-[58%] -translate-x-1/2 rounded-b-[13px] bg-gradient-to-b from-[#f1f2f2] to-[#fafafa] transition-[filter] duration-150 group-hover/bar:brightness-[0.97]" style={{ height: `${negativeHeight}%`, "--stagger": index } as React.CSSProperties}><span className="absolute -bottom-px inset-x-0 border-b-[3px] border-[#222526]" /></div>}
                  {item.wallet_allocated > 0 && item.beneficiary_paid > 0 && <span className="absolute left-1/2 top-1/2 z-[2] h-[4px] w-[58%] -translate-x-1/2 bg-[#202324]" />}
                  <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] text-[#62696d] sm:text-xs">{month(item.month)}</span>
                </div>
              );
            })}
          </div>
          <div className="pointer-events-none absolute left-[52%] top-[51%] z-[3] size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#35a4ee] bg-white" />
        </div>
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-5 text-xs text-[#33383b] sm:text-sm"><span className="inline-flex items-center gap-2"><i className="size-2.5 rounded-full bg-[#35a4ee]" />Wallets</span><span className="inline-flex items-center gap-2"><i className="size-2.5 rounded-full bg-[#202324]" />Beneficiaries</span></div>
        <details className="text-xs text-[#667085]"><summary className="cursor-pointer rounded px-2 py-1 hover:bg-[#f7fafc]">View chart data</summary><ul className="mt-2 space-y-1">{data.map((item) => <li key={item.month}>{monthLong(item.month)}: received {formatNaira(item.received)}, wallets {formatNaira(item.wallet_allocated)}, beneficiaries {formatNaira(item.beneficiary_paid)}</li>)}</ul></details>
      </div>
    </figure>
  );
}

function exportDashboard(data: DashboardData) {
  const rows = [
    ["PaySplit dashboard summary", ""],
    ["Salary account balance", formatNaira(data.salary_balance)],
    ["Income received this month", formatNaira(data.current_month_income)],
    ["Wallet balances", formatNaira(data.wallet_total)],
    ["Successful allocations", formatNaira(data.allocated_total)],
    ["" , ""],
    ["Recent activity", "Status", "Amount", "Destination", "Date"],
    ...data.transactions.map((tx) => [tx.type, tx.status, formatNaira(tx.amount), tx.destination, tx.created_at]),
  ];
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\r\n");
  const file = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "paysplit-dashboard.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export default function DashboardPage() {
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [filter, setFilter] = useState("All transactions");
  const [search, setSearch] = useState("");
  const [chartMonths, setChartMonths] = useState(9);
  const [copied, setCopied] = useState(false);
  const dashboard = useQuery({ queryKey: qk.dashboard, queryFn: getDashboard });
  const rows = useMemo(() => {
    const all = dashboard.data?.transactions ?? [];
    return all.filter((item) => {
      const isWallet = item.type === "wallet_allocation";
      const matchesType = filter === "All transactions" || (filter === "Wallets" ? isWallet : !isWallet);
      const text = `${item.destination} ${item.narration ?? ""} ${item.type} ${item.status}`.toLowerCase();
      return matchesType && text.includes(search.toLowerCase());
    });
  }, [dashboard.data?.transactions, filter, search]);

  if (dashboard.isPending) return <div className="h-[70dvh] animate-pulse bg-white" aria-busy="true" />;
  if (dashboard.isError || !dashboard.data) return <div className="rounded-2xl border border-[#e4e7eb] bg-white p-6 text-sm text-[#667085]">We couldn’t load your account summary. Refresh the page to try again.</div>;

  const data = dashboard.data;
  const user = data.user;
  const kycVerified = user.email_verified && user.kyc_status === "approved";
  const remaining = Math.max(0, data.current_month_income - data.current_month_allocated);
  const monthAllocationPercent = data.current_month_income > 0 ? Math.min(100, Math.round(data.current_month_allocated / data.current_month_income * 100)) : 0;
  const walletShare = data.current_month_income > 0 ? Math.min(100, data.current_month_wallet_allocated / data.current_month_income * 100) : 0;
  const beneficiaryShare = data.current_month_income > 0 ? Math.min(100 - walletShare, data.current_month_beneficiary_allocated / data.current_month_income * 100) : 0;
  const allocatedShare = walletShare + beneficiaryShare;
  const today = new Date();
  const greeting = today.getHours() < 12 ? "Good Morning" : today.getHours() < 17 ? "Good Afternoon" : "Good Evening";
  const todayText = new Intl.DateTimeFormat("en-NG", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(today);
  const expectedRun = data.next_payday ? date(data.next_payday, { month: "short", day: "numeric", year: "numeric" }) : "Not set";
  const previousIncome = data.chart.at(-2)?.received ?? 0;
  const previousChange = previousIncome > 0 ? Math.round(((data.current_month_income - previousIncome) / previousIncome) * 100) : null;
  const chartData = data.chart.slice(-chartMonths);
  const chartRange = chartData.length > 1
    ? `${date(`${chartData[0].month}-01`, { month: "short", day: "2-digit" })} - ${date(today.toISOString(), { month: "short", day: "2-digit" })}`
    : "This month";

  return (
    <div className="space-y-0">
      <section className="relative isolate grid min-h-[480px] items-end gap-8 overflow-hidden bg-[radial-gradient(ellipse_at_62%_100%,#102a38_0%,#0b171e_47%,#101214_100%)] px-6 pb-8 pt-10 text-white sm:min-h-[520px] sm:px-10 lg:grid-cols-[1fr_1fr_auto] lg:px-14 xl:min-h-[568px] xl:px-16">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(115deg,transparent_28%,rgba(31,115,155,.1)_70%,transparent)]" />
        <div className="pointer-events-none absolute -right-10 top-1/2 -z-10 hidden h-72 w-[45%] -translate-y-1/2 rounded-[42px] border border-white/[0.035] bg-white/[0.012] lg:block" />
        <div style={{ "--stagger": 1 } as React.CSSProperties} className="animate-ps-fade-up pb-1 lg:pb-2"><h1 className="text-[clamp(2.25rem,4.2vw,3.8rem)] font-normal leading-tight tracking-[-0.04em] text-white">{greeting}, {user.first_name}!</h1><p className="mt-3 text-base text-white/70 xl:text-lg"><span className="font-medium text-white">{todayText.split(",")[0]},</span>{todayText.slice(todayText.indexOf(",") + 1)}</p></div>
        <div id="latest-update" style={{ "--stagger": 2 } as React.CSSProperties} className="animate-ps-fade-up mx-auto flex min-h-[320px] w-full max-w-[550px] flex-col rounded-[26px] border border-white/[0.06] bg-[linear-gradient(135deg,rgba(5,13,18,.96),rgba(9,25,34,.9))] p-6 shadow-[0_18px_70px_rgba(0,0,0,.28)] backdrop-blur-md transition-[border-color,transform] duration-200 hover:border-white/[0.12] sm:min-h-[360px] sm:p-7 xl:min-h-[400px] xl:p-8">
          <div className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-3 text-base"><Bell className="size-5" aria-hidden="true" />Notification</span><Link href="/notifications" className="group inline-flex items-center gap-2 text-sm text-[#35a4ee] transition-colors hover:text-[#75c9ff]">View<ChevronRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" /></Link></div>
          {data.notification ? <><p className="mt-10 text-xl leading-8 xl:mt-14 xl:text-2xl">{data.notification.title}</p><p className="mt-2 text-base leading-7 text-white/70 xl:text-xl">{data.notification.body}</p></> : <><p className="mt-10 text-xl leading-8 xl:mt-14 xl:text-2xl">You’re all caught up.</p><p className="mt-2 text-base leading-7 text-white/70 xl:text-lg">Account and salary split updates will appear here when there’s activity.</p></>}
          <div className="mt-auto flex items-center justify-center gap-1.5 pt-7" aria-hidden="true"><span className="h-1.5 w-11 rounded-full bg-[#35a4ee]" /><span className="size-1.5 rounded-full bg-white/20" /><span className="size-1.5 rounded-full bg-white/20" /></div>
        </div>
        <div style={{ "--stagger": 3 } as React.CSSProperties} className="animate-ps-fade-up flex flex-wrap gap-3 lg:justify-end"><Button variant="outline" onClick={() => exportDashboard(data)} className="h-[58px] border-white/25 bg-white/[0.035] px-6 text-white hover:bg-white/10 hover:text-white xl:h-[66px] xl:px-7"><Download className="mr-2 size-5" />Export</Button>{kycVerified ? <Link href="/wallets" className="inline-flex h-[58px] items-center justify-center rounded-[13px] bg-[#35a4ee] px-6 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#218ed7] active:scale-[0.985] xl:h-[66px] xl:px-7 xl:text-base"><Plus className="mr-2 size-5" />Create Wallet</Link> : <button type="button" disabled title="Complete KYC verification before creating a wallet" className="inline-flex h-[58px] cursor-not-allowed items-center justify-center rounded-[13px] bg-[#35a4ee]/45 px-6 text-sm font-medium text-white/75 xl:h-[66px] xl:px-7 xl:text-base"><Plus className="mr-2 size-5" />Create Wallet</button>}</div>
      </section>

      <section className="grid gap-4 bg-[#f8fbfd] px-6 py-6 sm:grid-cols-2 sm:px-10 sm:py-7 lg:grid-cols-[1.2fr_repeat(3,minmax(0,1fr))] lg:px-14 xl:gap-6 xl:px-16 xl:py-8" aria-label="Salary and wallet summary">
        <div className="flex min-h-[164px] flex-col justify-center px-1 py-3 sm:px-4 xl:min-h-[190px]">
          <p className="text-base text-[#373c40] xl:text-lg">Salary Account Balance</p>
          <div className="mt-3 flex items-center gap-3"><p className="truncate text-[clamp(2.3rem,3.4vw,3.75rem)] font-semibold leading-none tracking-[-0.05em] text-[#202426]">{balanceVisible ? formatNaira(data.salary_balance) : "₦••••••"}</p><button type="button" aria-label={balanceVisible ? "Hide salary account balance" : "Show salary account balance"} onClick={() => setBalanceVisible(!balanceVisible)} className="rounded-full p-2 hover:bg-[#eaf4fa]">{balanceVisible ? <Eye className="size-6" /> : <EyeOff className="size-6" />}</button></div>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#62696d]">
            {data.salary_account.account_number_last4 ? <><span>••••{data.salary_account.account_number_last4} {user.first_name} {user.last_name}</span><button type="button" disabled={!data.salary_account.account_number} onClick={async () => { if (!data.salary_account.account_number) return; await navigator.clipboard.writeText(data.salary_account.account_number); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }} className="inline-flex items-center gap-1 font-medium text-[#289de6] disabled:opacity-50" aria-label="Copy salary account number">{copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? "Copied" : "Copy"}</button></> : <span>Salary account not active</span>}
            <span aria-hidden="true" className="text-[#b5bbc0]">|</span><Link href="/settings" className="font-medium text-[#289de6] hover:underline">View Account Details</Link>
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${user.kyc_status === "approved" ? "bg-[#eaf7ed] text-[#27843a]" : "bg-[#fff7e8] text-[#996317]"}`}>Identity: {user.kyc_status.replaceAll("_", " ")}</span>
          </div>
        </div>
        <DashboardCard stagger={1} title="Split Allocation" value={formatNaira(data.current_month_allocated)} href="#salary-partition" left={<span>{data.runs.length} Split{data.runs.length === 1 ? "" : "s"} running</span>} right={<span className="inline-flex items-center gap-1 text-[#149a2c]"><ArrowUpRight className="size-5" />{monthAllocationPercent}% of Salary</span>} />
        <DashboardCard stagger={2} title="Total in Wallets" value={formatNaira(data.wallet_total)} href="#wallets" left={<span>{data.wallet_count} Active Wallets</span>} right={<span>{data.wallets.filter((wallet) => wallet.target_amount !== null).length} Target wallets</span>} />
        <DashboardCard stagger={3} title="Expected Next Split Run" value={expectedRun} href="/settings" left={<span>Fund Status:</span>} right={<span className={`rounded-full px-3 py-1 text-xs ${data.salary_account.status === "active" ? "bg-[#e7f6eb] text-[#27843a]" : "bg-[#f8ecec] text-[#c34242]"}`}>{data.salary_account.status === "active" ? "Available" : "Unavailable"}</span>} />
      </section>

      <section className="mx-5 mb-6 rounded-[28px] border border-[#e0e3e5] bg-white p-4 sm:mx-8 sm:mb-8 sm:p-6 lg:mx-10 lg:p-7 xl:mx-12 xl:p-8">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.8fr)_minmax(360px,.82fr)]">
          <div className="min-w-0 px-1 sm:px-2">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div><h2 className="text-xl font-normal sm:text-2xl">Salary Allocation &amp; Split Cash Flow</h2><div className="mt-3 flex items-baseline gap-3"><p className="text-3xl font-medium tracking-tight sm:text-4xl">{formatNaira(data.current_month_income)}</p>{previousChange !== null && <span className={`inline-flex items-center gap-1 text-xs font-medium ${previousChange >= 0 ? "text-[#159a2c]" : "text-[#cc4848]"}`}>{previousChange >= 0 ? <ArrowUpRight className="size-4" /> : <ArrowDownRight className="size-4" />}{Math.abs(previousChange)}%</span>}<span className="text-xs text-[#687076]">{previousChange === null ? "received this month" : "from last month"}</span></div></div>
              <label className="relative inline-flex h-11 items-center rounded-xl border border-[#e3e5e8] bg-[#fafafa] pl-4 pr-10 text-sm"><span className="sr-only">Chart date range</span><select value={chartMonths} onChange={(event) => setChartMonths(Number(event.target.value))} className="appearance-none bg-transparent outline-none"><option value={3}>Last 3 months</option><option value={6}>Last 6 months</option><option value={9}>{chartRange}</option></select><ChevronDown className="pointer-events-none absolute right-3 size-4" /></label>
            </div>
            <FlowChart data={chartData} />
          </div>

          <aside id="salary-partition" className="rounded-[24px] border border-[#e3e5e7] bg-[#fafafa] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-normal sm:text-2xl">Salary Partition</h2><Link href="/rules" className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-[#289de6] hover:text-[#147dc2] sm:text-base">See rules<ChevronRight className="size-5" /></Link></div>
            <div className="mt-4 rounded-[23px] border border-[#e3e5e7] bg-white p-4 sm:p-5">
              <div className="animate-ps-scale-in mx-auto grid size-[215px] place-items-center rounded-full sm:size-[245px]" style={{ background: `conic-gradient(from -90deg, #35a4ee 0% ${walletShare}%, #202324 ${walletShare}% ${allocatedShare}%, #e1e4e6 ${allocatedShare}% 100%)` }} role="img" aria-label={`${formatNaira(remaining)} remains from this month's salary`}>
                <div className="grid size-[176px] place-content-center rounded-full border border-dashed border-[#c9cdd0] bg-white text-center sm:size-[204px]"><p className="text-xs text-[#363b3e]">Salary Remaining</p><p className="mt-2 text-2xl font-semibold tracking-tight">{formatNaira(remaining)}</p><p className="mt-1 text-xs font-medium text-[#179b31]">{Math.max(0, 100 - monthAllocationPercent)}% Left</p></div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#eceef0] pt-4">
                <div className="flex items-center gap-3 border-l-[3px] border-[#35a4ee] pl-3"><div><p className="font-semibold">{formatNaira(data.current_month_wallet_allocated)}</p><p className="text-xs text-[#687076]">Wallets</p></div><ChevronRight className="ml-auto size-5" /></div>
                <div className="flex items-center gap-3 border-l-[3px] border-[#202324] pl-3"><div><p className="font-semibold">{formatNaira(data.current_month_beneficiary_allocated)}</p><p className="text-xs text-[#687076]">Beneficiaries</p></div><ChevronRight className="ml-auto size-5" /></div>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-6 grid gap-5 border-t border-[#eceef0] pt-6 xl:grid-cols-[minmax(0,1.8fr)_minmax(360px,.82fr)]">
          <section id="recent-activity" className="min-w-0 rounded-[23px] border border-[#e2e5e8] bg-[#fcfcfc] p-3 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-normal sm:text-2xl">Recent Activity &amp; Splits</h2><div className="flex min-w-0 flex-wrap items-center gap-2">
              <label className="flex h-11 w-[190px] items-center gap-2 rounded-xl border border-[#e1e4e7] bg-white px-3 text-sm text-[#7a8186] transition-colors duration-150 focus-within:border-[#35a4ee]"><Search className="size-4 shrink-0" /><span className="sr-only">Search activity</span><input id="dashboard-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search" className="min-w-0 flex-1 outline-none placeholder:text-[#92999e]" /></label>
              <div className="flex max-w-full gap-0.5 rounded-xl border border-[#e6e8ea] bg-[#f5f6f7] p-1" role="group" aria-label="Filter activity">{["All transactions", "Wallets", "Beneficiaries"].map((item) => <button type="button" key={item} onClick={() => setFilter(item)} aria-pressed={filter === item} className={`rounded-lg px-2.5 py-2 text-xs transition sm:px-3 sm:text-sm ${filter === item ? "bg-white font-medium text-[#25292c] shadow-sm" : "text-[#687076] hover:text-[#25292c]"}`}>{item}</button>)}</div>
            </div>
            </div>
            <div tabIndex={0} role="region" aria-label="Recent transaction table" className="mt-4 overflow-x-auto rounded-[20px] border border-[#e2e5e8] bg-white">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <caption className="sr-only">Recent PaySplit transactions</caption><thead className="border-b border-[#e0e3e5] text-xs text-[#5f666b]"><tr><th scope="col" className="w-12 px-4 py-3"><span className="sr-only">Select</span><input aria-label="Select all visible transactions" type="checkbox" className="size-4 accent-[#35a4ee]" onChange={(event) => { document.querySelectorAll<HTMLInputElement>("[data-transaction-checkbox]").forEach((box) => { box.checked = event.target.checked; }); }} /></th><th scope="col" className="px-3 py-3 font-medium">Destination / Rule</th><th scope="col" className="px-3 py-3 font-medium">Category</th><th scope="col" className="px-3 py-3 font-medium">Date</th><th scope="col" className="px-3 py-3 font-medium">Status</th><th scope="col" className="px-3 py-3 text-right font-medium">Amount</th><th scope="col" className="w-8 px-2 py-3" /></tr></thead>
                <tbody className="divide-y divide-[#edf0f2]">{rows.slice(0, 5).map((tx) => {
                  const isWallet = tx.type === "wallet_allocation";
                  const walletCategory = data.wallets.find((wallet) => wallet.name === tx.destination)?.category;
                  return <tr key={tx.id} className="transition-colors duration-150 hover:bg-[#fbfdfe]"><td className="px-4 py-3.5"><input data-transaction-checkbox type="checkbox" aria-label={`Select ${tx.destination || tx.type}`} className="size-4 accent-[#35a4ee]" /></td><th scope="row" className="max-w-[260px] px-3 py-3.5 font-medium"><span className="block truncate">{tx.destination || tx.narration || tx.type.replaceAll("_", " ")}</span></th><td className="px-3 py-3.5"><span className="rounded-lg border border-[#e0e3e5] px-3 py-1.5 capitalize">{isWallet ? walletCategory ?? "Wallet" : "Beneficiary"}</span></td><td className="whitespace-nowrap px-3 py-3.5 text-[#4f575c]">{date(tx.created_at, { month: "short", day: "numeric", year: "numeric" })}</td><td className="px-3 py-3.5"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${tx.status === "success" ? "bg-[#eaf7ed] text-[#4d9b5b]" : tx.status === "failed" ? "bg-[#fff0f0] text-[#bf4242]" : "bg-[#f2f4f5] text-[#667078]"}`}>{tx.status === "success" ? "Success" : tx.status}</span></td><td className={`whitespace-nowrap px-3 py-3.5 text-right font-medium ${isWallet ? "text-[#289de6]" : "text-[#25292c]"}`}>{isWallet ? "+" : "−"}{formatNaira(tx.amount)}</td><td className="px-2 py-3.5"><ChevronRight className="size-4 text-[#7b8389]" aria-hidden="true" /></td></tr>;
                })}</tbody>
              </table>
              {!rows.length ? <div className="px-4 py-8 text-center"><p className="text-sm font-medium text-[#343a3e]">{search || filter !== "All transactions" ? "No matching activity" : "No activity yet"}</p><p className="mt-1 text-xs text-[#778087]">Salary credits and allocations will appear here.</p></div> : null}
            </div>
            <p className="mt-3 flex items-center justify-between gap-2 text-xs text-[#798187]"><span>Showing {Math.min(5, rows.length)} of {data.transactions.length} activity entries</span><Link href="#recent-activity" className="inline-flex items-center gap-1 font-medium text-[#289de6] hover:underline">View Full Ledger<ChevronRight className="size-4" /></Link></p>
          </section>

          <section id="wallets" className="min-w-0 rounded-[23px] border border-[#e2e5e8] bg-[#fcfcfc] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-normal sm:text-2xl">Wallets</h2><Link href="/wallets" aria-label="View all wallets" className="rounded p-1 hover:bg-white"><ChevronRight className="size-5" /></Link></div>
            {data.wallets.length ? <ul className="mt-4 space-y-2.5">{data.wallets.slice(0, 5).map((wallet, index) => {
              const colors = ["bg-[#e9f9ed] text-[#108b35]", "bg-[#fff0e9] text-[#ed573a]", "bg-[#f1e8ff] text-[#873cf0]", "bg-[#e8f4ff] text-[#238ed2]"];
              return <li key={wallet.id} style={{ "--stagger": index } as React.CSSProperties} className="animate-ps-fade-up"><Link href={`/wallets/${wallet.id}`} className={`flex items-center justify-between gap-3 rounded-[20px] p-3.5 transition-[transform,filter] duration-200 hover:-translate-y-0.5 hover:brightness-[.98] sm:p-4 ${colors[index % colors.length]}`}><span className="flex min-w-0 items-center gap-3"><span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-current/10"><WalletCards className="size-6" aria-hidden="true" /></span><span className="min-w-0"><span className="block truncate text-sm font-medium text-[#202426]">{wallet.name}</span><span className="mt-0.5 block text-xs capitalize text-[#656d72]">{wallet.category}</span></span></span><span className="shrink-0 text-sm font-medium text-[#202426] sm:text-base">{formatNaira(wallet.balance)}</span></Link></li>;
            })}</ul> : <div className="mt-4 rounded-[18px] bg-white p-5 text-center"><span className="mx-auto flex size-11 items-center justify-center rounded-full bg-[#eaf6ff] text-[#289de6]"><WalletCards className="size-5" /></span><p className="mt-3 text-sm font-medium">No wallets yet</p><p className="mt-1 text-xs leading-5 text-[#778087]">{kycVerified ? "Create a wallet to start organising your salary." : "Complete KYC verification to create your first wallet."}</p><Link href={kycVerified ? "/wallets" : "/onboarding/kyc"} className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-[#35a4ee] px-4 text-sm font-medium text-white hover:bg-[#218ed7]">{kycVerified ? "Create wallet" : "Verify identity"}</Link></div>}
            <Link href="/wallets" className="mt-4 flex items-center justify-between border-t border-[#e5e8ea] pt-4 text-sm font-medium text-[#289de6]">View all wallets<ChevronRight className="size-4" aria-hidden="true" /></Link>
          </section>
        </div>
      </section>
    </div>
  );
}
