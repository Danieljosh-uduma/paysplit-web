"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck } from "lucide-react";

import { getNotifications, markAllNotificationsRead, markNotificationRead } from "@/lib/api";
import { qk } from "@/lib/query-keys";

export default function NotificationsPage() {
  const client = useQueryClient();
  const notifications = useQuery({ queryKey: qk.notifications, queryFn: getNotifications });
  const refresh = () => client.invalidateQueries({ queryKey: qk.notifications });
  const readOne = useMutation({ mutationFn: markNotificationRead, onSuccess: refresh });
  const readAll = useMutation({ mutationFn: markAllNotificationsRead, onSuccess: refresh });
  return <div className="mx-auto max-w-4xl space-y-6"><header className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-2xl font-semibold tracking-tight">Notifications</h1><p className="mt-1 text-sm text-[#667085]">Important account and salary split updates.</p></div><button type="button" disabled={readAll.isPending || !notifications.data?.some((item) => !item.read)} onClick={() => readAll.mutate()} className="inline-flex h-10 items-center gap-2 rounded-lg border bg-white px-4 text-sm font-medium disabled:opacity-45"><CheckCheck className="size-4" />Mark all as read</button></header>
    {notifications.isPending ? <div className="h-64 animate-pulse rounded-2xl bg-white" aria-busy="true" /> : notifications.isError ? <div role="alert" className="rounded-2xl border bg-white p-6 text-sm text-[#b42318]">We couldn’t load notifications.</div> : notifications.data.length ? <ul className="overflow-hidden rounded-2xl border bg-white">{notifications.data.map((item) => <li key={item.id} className="flex gap-4 border-b p-5 last:border-b-0"><span className={`mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl ${item.read ? "bg-[#f2f4f7] text-[#667085]" : "bg-[#eaf6ff] text-[#168bd0]"}`}><Bell className="size-5" /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-medium">{item.title}{!item.read && <span className="ml-2 inline-block size-2 rounded-full bg-[#329fe8] align-middle" aria-label="Unread" />}</h2><time className="text-xs text-[#667085]">{new Date(item.created_at).toLocaleString()}</time></div><p className="mt-2 text-sm leading-6 text-[#475467]">{item.body}</p>{!item.read && <button type="button" disabled={readOne.isPending} onClick={() => readOne.mutate(item.id)} className="mt-3 text-sm font-medium text-[#168bd0] hover:underline">Mark as read</button>}</div></li>)}</ul> : <div className="rounded-2xl border bg-white p-12 text-center"><Bell className="mx-auto size-8 text-[#98a2b3]" /><h2 className="mt-3 font-medium">You’re all caught up</h2><p className="mt-1 text-sm text-[#667085]">New account updates will appear here.</p></div>}
    {(readOne.isError || readAll.isError) && <p role="alert" className="text-sm text-[#b42318]">We couldn’t update that notification. Please try again.</p>}
    <Link href="/settings" className="text-sm text-[#168bd0] hover:underline">Notification preferences and account settings</Link>
  </div>;
}
