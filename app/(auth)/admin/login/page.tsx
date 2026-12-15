"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AuthHeading, AuthModal } from "@/components/auth/auth-ui";
import { login, logout, messageFromError } from "@/lib/api";
import { qk } from "@/lib/query-keys";

export default function AdminLoginPage() {
  const router = useRouter();
  const client = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const auth = useMutation({ mutationFn: () => login({ email: email.trim(), password }), onSuccess: (user) => { if (!user.is_admin) { client.removeQueries({ queryKey: qk.me }); void logout(); setError("This account does not have administrator access."); return; } client.setQueryData(qk.me, user); router.replace("/admin"); }, onError: (err) => setError(messageFromError(err)) });
  return <AuthModal><AuthHeading title="Administrator sign in" subtitle="Sign in with an account that has admin access." /><form className="mt-6 space-y-4" onSubmit={(event) => { event.preventDefault(); setError(""); auth.mutate(); }}><label className="grid gap-2 text-sm font-medium">Email<input required autoComplete="username" type="email" className="h-11 rounded-lg border px-3" value={email} onChange={(event) => setEmail(event.target.value)} /></label><label className="grid gap-2 text-sm font-medium">Password<input required autoComplete="current-password" type="password" className="h-11 rounded-lg border px-3" value={password} onChange={(event) => setPassword(event.target.value)} /></label>{error && <p role="alert" className="text-sm text-[#b42318]">{error}</p>}<button disabled={auth.isPending} className="h-11 w-full rounded-lg bg-[#329fe8] font-semibold text-white disabled:opacity-50">{auth.isPending ? "Signing in…" : "Sign in"}</button></form><p className="mt-5 text-center text-sm text-[#667085]"><Link href="/login" className="text-[#168bd0] hover:underline">Return to member sign in</Link></p></AuthModal>;
}
