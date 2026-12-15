"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAdminUsers, messageFromError } from "@/lib/api";
import { qk } from "@/lib/query-keys";
import { label } from "@/lib/format";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const users = useQuery({ queryKey: [...qk.adminUsers, search], queryFn: () => getAdminUsers(search) });
  return <div className="mx-auto max-w-6xl space-y-5"><header><h1 className="text-2xl font-semibold">Users</h1><p className="mt-1 text-sm text-[#667085]">Search accounts and inspect their verification and setup state.</p></header><input aria-label="Search users" className="h-11 w-full max-w-md rounded-lg border bg-white px-3 text-sm" placeholder="Search name or email" value={search} onChange={(e) => setSearch(e.target.value)} />{users.isPending ? <p>Loading users…</p> : users.isError ? <p role="alert" className="text-sm text-[#b42318]">{messageFromError(users.error, "Could not load users.")}</p> : users.data.length ? <div className="overflow-x-auto rounded-2xl border bg-white"><table className="w-full min-w-[700px] text-left text-sm"><thead className="border-b bg-[#f9fafb] text-[#667085]"><tr>{["User", "Email", "Email status", "KYC", "Salary account", ""].map((v) => <th key={v} className="px-4 py-3 font-medium">{v}</th>)}</tr></thead><tbody>{users.data.map((u) => <tr key={u.id} className="border-b last:border-0"><td className="px-4 py-4 font-medium">{u.first_name} {u.last_name}</td><td className="px-4 py-4">{u.email}</td><td className="px-4 py-4">{u.email_verified ? "Verified" : "Unverified"}</td><td className="px-4 py-4">{label(u.kyc_status)}</td><td className="px-4 py-4">{label(u.salary_account_status ?? "not started")}</td><td className="px-4 py-4"><Link className="text-[#168bd0] hover:underline" href={`/admin/users/${u.id}`}>View</Link></td></tr>)}</tbody></table></div> : <div className="rounded-2xl border bg-white p-10 text-center text-sm text-[#667085]">No users match this search.</div>}</div>;
}
