"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpRight,
  BadgeHelp,
  Bell,
  CreditCard,
  Search,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Split,
  ShieldCheck,
  UsersRound,
  WalletCards,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ApiError, getMe, getSalaryAccount, logout } from "@/lib/api";
import { label } from "@/lib/format";
import { qk } from "@/lib/query-keys";

const NAV = [
  { href: "/dashboard", name: "Overview", icon: LayoutDashboard },
  { href: "/wallets", name: "My wallets", icon: WalletCards },
  { href: "/beneficiaries", name: "Beneficiaries", icon: UsersRound },
  { href: "/splits", name: "Split history", icon: Split },
  { href: "/history", name: "Transactions", icon: ReceiptText },
  { href: "/notifications", name: "Notifications", icon: Bell },
  { href: "/rules", name: "Split rules", icon: CreditCard },
  { href: "/settings", name: "Profile & settings", icon: BadgeHelp },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <>
      {NAV.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={
              active
                ? "flex items-center gap-3 rounded-xl bg-[#eaf4ff] px-3.5 py-3 text-[13px] font-semibold text-[#1674c4]"
                : "flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium text-[#667085] transition-colors hover:bg-[#f4f7fb] hover:text-[#182230]"
            }
          >
            <item.icon className="size-[17px]" strokeWidth={1.8} aria-hidden="true" />
            {item.name}
          </Link>
        );
      })}
    </>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const me = useQuery({ queryKey: qk.me, queryFn: getMe });
  const salaryAccount = useQuery({ queryKey: qk.salaryAccount, queryFn: getSalaryAccount });
  const [profileOpen, setProfileOpen] = useState(false);
  const profileDialog = useRef<HTMLDialogElement>(null);

  const signOut = useMutation({
    mutationFn: logout,
    onSettled: () => {
      queryClient.clear();
      router.replace("/login");
    },
  });

  useEffect(() => {
    if (me.error instanceof ApiError && me.error.status === 401) {
      router.replace("/login");
    }
  }, [me.error, router]);

  useEffect(() => {
    const dialog = profileDialog.current;
    if (!dialog) return;
    if (profileOpen && !dialog.open) dialog.showModal();
    if (!profileOpen && dialog.open) dialog.close();
  }, [profileOpen]);

  if (me.isPending) {
    return (
      <div className="min-h-dvh bg-[#f5f7fa] text-[#182230]">
        <header className="flex min-h-[76px] items-center border-b border-[#eaecf0] bg-white px-4 sm:px-7 lg:px-10" aria-label="Loading navigation">
          <div className="h-8 w-32 animate-pulse rounded-lg bg-[#eef2f5]" />
        </header>
        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-9">
          <div className="app-page">{children}</div>
        </main>
      </div>
    );
  }

  if (me.isError) {
    return (
      <div className="min-h-dvh bg-[#f5f7fa] text-[#182230]">
        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-9">
          <div className="app-page">{children}</div>
        </main>
      </div>
    );
  }

  const user = me.data;
  const pageTitle = NAV.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))?.name ?? "PaySplit";
  const initials = `${user.first_name?.[0] ?? "P"}${user.last_name?.[0] ?? "S"}`.toUpperCase();

  if (pathname.startsWith("/onboarding")) {
    return (
      <div className="min-h-dvh bg-[#f8fbfd] text-[#182230]">
        <header className="border-b border-[#e4e7eb] bg-white">
          <div className="mx-auto flex min-h-[76px] max-w-[1500px] items-center justify-between gap-5 px-4 sm:px-7 lg:px-10">
            <Link href="/dashboard" className="flex shrink-0 items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-[13px] bg-[#329fe8] text-white"><svg viewBox="0 0 48 48" aria-hidden="true" className="size-6"><path d="M12 34 35 11M16 13h19v19" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
              <span className="text-lg font-semibold tracking-tight">PaySplit</span>
            </Link>
            <nav className="hidden items-center gap-1 self-stretch md:flex" aria-label="Main">
              {NAV.slice(0, 4).map((item) => (
                <Link key={item.href} href={item.href} className="flex h-full items-center border-b-2 border-transparent px-4 text-sm text-[#344054] transition hover:border-[#329fe8] hover:text-[#1674c4]">{item.href === "/dashboard" ? "Dashboard" : item.name === "My wallets" ? "My Wallet" : item.name === "Split rules" ? "Split Rules" : "Beneficiaries"}</Link>
              ))}
            </nav>
            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-[#344054] sm:inline">{user.first_name}</span>
              <Button variant="outline" size="sm" onClick={() => signOut.mutate()} disabled={signOut.isPending}>{signOut.isPending ? "Signing out…" : "Sign out"}</Button>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">{children}</main>
      </div>
    );
  }

  if (!pathname.startsWith("/admin")) {
    const topLinks = [
      { href: "/dashboard", label: "Dashboard" },
      { href: "/history", label: "Transactions" },
      { href: "/wallets", label: "Destination" },
      { href: "/rules", label: "Split Rules" },
    ];
    const account = salaryAccount.data;
    const activeFor = (href: string) => href === "/wallets"
      ? pathname.startsWith("/wallets") || pathname.startsWith("/beneficiaries")
      : pathname === href || pathname.startsWith(`${href}/`);
    return (
      <div className="min-h-dvh bg-[#f7fafc] text-[#202124]">
        <header className="sticky top-0 z-30 border-b border-[#e4e7eb] bg-white">
          <div className="mx-auto flex min-h-[72px] max-w-[2400px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
            <Link href="/dashboard" className="flex shrink-0 items-center gap-3" aria-label="PaySplit home">
              <span className="flex size-10 items-center justify-center rounded-[13px] bg-[#35a4ee] text-white"><svg viewBox="0 0 48 48" aria-hidden="true" className="size-7"><rect x="5" y="5" width="38" height="38" rx="11" fill="currentColor" /><path d="M10 37 38 9" stroke="white" strokeWidth="4" strokeLinecap="round" /></svg></span>
              <span className="text-lg font-medium tracking-tight">PaySplit</span>
            </Link>
            <nav className="hidden h-[72px] items-stretch gap-1 md:flex" aria-label="Primary">
              {topLinks.map((item) => {
                const active = activeFor(item.href);
                return <Link key={item.label} href={item.href} aria-current={active ? "page" : undefined} className={`flex items-center border-b-[3px] px-3 text-[14px] transition-colors ${active ? "border-[#35a4ee] font-semibold text-[#202124]" : "border-transparent text-[#303238] hover:text-[#168bd0]"}`}>{item.label}</Link>;
              })}
            </nav>
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" aria-label="Search dashboard activity" onClick={() => document.getElementById("dashboard-search")?.focus()} className="flex size-11 items-center justify-center rounded-2xl border border-[#e3e5e8] text-[#26292c] transition-[background-color,transform] duration-150 hover:bg-[#f7fafc] active:scale-[0.96]"><Search className="size-5" aria-hidden="true" /></button>
              <Link href="/notifications" aria-label="View notifications" className="flex size-11 items-center justify-center rounded-2xl border border-[#e3e5e8] text-[#26292c] transition-[background-color,transform] duration-150 hover:bg-[#f7fafc] active:scale-[0.96]"><Bell className="size-5" aria-hidden="true" /></Link>
              <button type="button" onClick={() => setProfileOpen(true)} aria-label={`Open ${user.first_name}'s profile`} className="ml-1 flex items-center gap-2 rounded-2xl border border-[#e3e5e8] py-1.5 pl-2 pr-3 transition-[background-color,transform] duration-150 hover:bg-[#f7fafc] active:scale-[0.97]">
                <span className="flex size-7 items-center justify-center rounded-full bg-[#e8f5ff] text-[11px] font-bold text-[#168bd0]">{initials}</span>
                <span className="hidden max-w-24 truncate text-sm sm:inline">{user.first_name}</span>
              </button>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-2 md:hidden" aria-label="Primary mobile">
          {topLinks.map((item) => <Link key={item.label} href={item.href} aria-current={activeFor(item.href) ? "page" : undefined} className={`shrink-0 rounded-lg px-3 py-2 text-sm ${activeFor(item.href) ? "bg-[#eaf6ff] font-semibold text-[#168bd0]" : "text-[#344054] hover:bg-[#f2f8fc]"}`}>{item.label}</Link>)}
          </nav>
        </header>
        <main key={pathname} className="animate-ps-fade-up app-page mx-auto w-full max-w-[2400px] px-4 py-6 sm:px-7 lg:px-10">{children}</main>
        <dialog ref={profileDialog} onClose={() => setProfileOpen(false)} className="ps-drawer m-0 ml-auto h-dvh max-h-dvh w-[min(620px,94vw)] max-w-none overflow-y-auto rounded-l-[28px] border-0 bg-white p-0 text-[#202124] shadow-2xl backdrop:bg-black/30 backdrop:backdrop-blur-[2px]">
          <div className="flex items-center justify-between border-b border-[#e5e7eb] px-7 py-6">
            <div className="flex items-center gap-4"><span className="flex size-14 items-center justify-center rounded-full bg-[#e8f5ff] text-lg font-bold text-[#168bd0]">{initials}</span><div><h2 className="text-xl font-semibold">{user.first_name} {user.last_name}</h2><p className="text-sm text-[#8b8b8b]">{label(user.kyc_status)}</p></div></div>
            <button type="button" aria-label="Close profile" onClick={() => setProfileOpen(false)} className="rounded-full p-2 text-[#667085] hover:bg-[#f3f4f6]"><X className="size-6" /></button>
          </div>
          <div className="space-y-6 px-7 py-7"><div><p className="text-sm text-[#888]">Account Number</p><p className="mt-1 text-3xl font-medium">{account?.account_number ?? "Not available"}</p></div><div><p className="text-sm text-[#888]">Account Name</p><p className="mt-1 text-lg">{account?.account_name ?? `${user.first_name} ${user.last_name}`}</p></div><div><p className="text-sm text-[#888]">Bank Name</p><p className="mt-1 text-lg">{account?.bank_name ?? "Not available"}</p></div></div>
          <div className="flex gap-3 border-t border-[#e5e7eb] px-7 py-6"><Button variant="outline" className="h-12 flex-1" onClick={() => signOut.mutate()} disabled={signOut.isPending}>{signOut.isPending ? "Signing out…" : "Log Out"}</Button><Button className="h-12 flex-1 bg-[#35a4ee] hover:bg-[#258bcf]" onClick={() => { setProfileOpen(false); router.push("/settings"); }}>View Profile</Button></div>
        </dialog>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#f5f7fa] text-[#182230] md:grid md:grid-cols-[252px_minmax(0,1fr)]">
      <aside className="hidden min-h-dvh flex-col border-r border-[#eaecf0] bg-white px-5 py-7 md:flex">
        <Link href="/dashboard" className="flex items-center gap-3 px-2.5">
          <span className="flex size-10 items-center justify-center rounded-[14px] bg-[#101d2b] text-white">
            <svg viewBox="0 0 48 48" aria-hidden="true" className="size-[22px]">
              <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeWidth="3" />
              <path d="M14 31 31 14M17 20h14v14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span>
            <span className="block text-[16px] font-bold leading-tight tracking-[-0.04em]">PaySplit</span>
            <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.13em] text-[#98a2b3]">Salary, simplified</span>
          </span>
        </Link>

        <div className="mt-10 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#98a2b3]">Workspace</div>
        <nav className="mt-3 flex flex-col gap-1" aria-label="Main">
          <NavLinks />
          {user.is_admin ? <Link href="/admin" className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium ${pathname.startsWith("/admin") ? "bg-[#eaf4ff] font-semibold text-[#1674c4]" : "text-[#667085] hover:bg-[#f4f7fb]"}`}><ShieldCheck className="size-[17px]" />Administration</Link> : null}
        </nav>

        <div className="mt-auto">
          <div className="rounded-2xl border border-[#e8eef5] bg-[#f7f9fc] p-4">
            <div className="flex size-8 items-center justify-center rounded-[10px] bg-white text-[#398fce] shadow-sm">
              <BadgeHelp className="size-4" aria-hidden="true" />
            </div>
            <p className="mt-3 text-[12px] font-semibold text-[#344054]">Need a hand?</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#7b8797]">Your salary plan is easier when everything is in one place.</p>
            <Link href="/rules" className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#277bb7] hover:underline">
              Review your plan <ArrowUpRight className="size-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 flex items-center gap-3 border-t border-[#eaecf0] px-1 pt-5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#e6f2fb] text-[12px] font-bold text-[#277bb7]">{initials}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold">{user.first_name} {user.last_name}</p>
              <p className="mt-0.5 truncate text-[10px] text-[#98a2b3]">{user.email}</p>
              <p className="mt-1 text-[10px] font-medium text-[#667085]">Identity: {label(user.kyc_status)}</p>
            </div>
            <button
              type="button"
              aria-label={signOut.isPending ? "Signing out" : "Sign out"}
              title="Sign out"
              onClick={() => signOut.mutate()}
              disabled={signOut.isPending}
              className="rounded-lg p-2 text-[#98a2b3] transition-colors hover:bg-white hover:text-[#344054] disabled:opacity-50"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="border-b border-[#eaecf0] bg-white md:sticky md:top-0 md:z-20">
          <div className="flex min-h-[76px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="flex items-center gap-2 font-bold tracking-tight md:hidden">
                <span className="flex size-8 items-center justify-center rounded-[11px] bg-[#101d2b] text-white">P</span>
                PaySplit
              </Link>
              <div className="hidden md:block">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#98a2b3]">Your workspace</p>
                <h1 className="mt-1 text-[18px] font-semibold tracking-[-0.025em] text-[#182230]">{pageTitle}</h1>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <p className="hidden text-right sm:block">
                <span className="block text-[11px] text-[#98a2b3]">Welcome back,</span>
                <span className="text-[12px] font-semibold text-[#344054]">{user.first_name}</span>
              </p>
              <span className="flex size-9 items-center justify-center rounded-full border border-[#dcebf7] bg-[#eff7fc] text-[11px] font-bold text-[#277bb7] md:hidden">{initials}</span>
              <Button
                variant="outline"
                size="sm"
                className="border-[#e4e7ec] text-[#667085] md:hidden"
                onClick={() => signOut.mutate()}
                disabled={signOut.isPending}
              >
                {signOut.isPending ? "Signing out..." : "Sign out"}
              </Button>
            </div>
          </div>
          <div className="overflow-x-auto px-3 pb-3 md:hidden">
            <nav className="flex min-w-max gap-1" aria-label="Main">
              <NavLinks />
              {user.is_admin ? <Link href="/admin" className="shrink-0 rounded-xl px-3.5 py-3 text-[13px] font-medium text-[#667085]">Administration</Link> : null}
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-9">
          <h1 className="mb-5 text-[20px] font-semibold tracking-[-0.03em] text-[#182230] md:hidden">{pageTitle}</h1>
          <div key={pathname} className="animate-ps-fade-up app-page">{children}</div>
        </main>
      </div>
    </div>
  );
}
