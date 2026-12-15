"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Modal } from "@/components/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getWallet, messageFromError, updateWallet } from "@/lib/api";
import { formatNaira, koboToNaira, nairaToKobo, ruleValue } from "@/lib/money";
import { qk } from "@/lib/query-keys";

export default function WalletDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [target, setTarget] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");

  const wallet = useQuery({ queryKey: qk.wallet(id), queryFn: () => getWallet(id) });

  useEffect(() => {
    if (!wallet.data) return;
    setName(wallet.data.name);
    setCategory(wallet.data.category);
    setTarget(
      wallet.data.target_amount === null ? "" : koboToNaira(wallet.data.target_amount),
    );
    setDescription(wallet.data.description ?? "");
  }, [wallet.data]);

  const save = useMutation({
    mutationFn: () =>
      updateWallet(id, {
        name,
        category,
        target_amount: target === "" ? null : nairaToKobo(target),
        description: description === "" ? null : description,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.wallet(id) });
      queryClient.invalidateQueries({ queryKey: qk.wallets });
      setServerError("");
      setOpen(false);
    },
    onError: (error) => {
      setServerError(messageFromError(error));
    },
  });

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return setFormError("Give the wallet a name.");
    if (target !== "" && nairaToKobo(target) === null) {
      return setFormError("Enter an amount like 50000 or 50000.00.");
    }
    setFormError("");
    save.mutate();
  }

  if (wallet.isPending) {
    return <div className="h-64 rounded-xl border border-border bg-card" aria-busy="true" />;
  }

  if (wallet.isError || !wallet.data) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <p className="text-sm text-destructive">We could not load this wallet.</p>
        <Button variant="outline" className="mt-4 h-9" onClick={() => wallet.refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const data = wallet.data;
  const progress =
    data.target_amount && data.target_amount > 0
      ? Math.min(100, Math.round((data.balance / data.target_amount) * 100))
      : null;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/wallets" className="text-sm text-muted-foreground hover:text-foreground">
          ← Wallets
        </Link>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{data.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {data.category}
              {data.description ? ` · ${data.description}` : ""}
            </p>
          </div>
          <Button variant="outline" className="h-10 px-4" onClick={() => setOpen(true)}>
            Edit wallet
          </Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-6">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Balance</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight">{formatNaira(data.balance)}</p>
          {progress === null ? (
            <p className="mt-2 text-sm text-muted-foreground">No target set.</p>
          ) : (
            <>
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {progress}% of {formatNaira(data.target_amount ?? 0)}
              </p>
            </>
          )}
        </section>

        <section className="rounded-xl border border-border bg-card p-6">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Total allocated</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight">{formatNaira(0)}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Allocations appear here after your first split.
          </p>
        </section>
      </div>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-medium">Split rule</h2>
        {data.rule ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{data.rule.name}</p>
              <p className="text-sm text-muted-foreground">
                {ruleValue(data.rule.method, data.rule.value)} · Priority {data.rule.priority} ·{" "}
                {data.rule.status}
              </p>
            </div>
            <Link href="/rules" className="text-sm font-medium text-primary hover:underline">
              Open rules
            </Link>
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">No rule sends money to this wallet yet.</p>
            <Link
              href="/rules/new"
              className="text-sm font-medium text-primary hover:underline"
            >
              Create a rule
            </Link>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-medium">Activity</h2>
        <p className="mt-2 text-sm text-muted-foreground">No activity yet.</p>
      </section>

      <Modal open={open} title="Edit wallet" onClose={() => setOpen(false)}>
        <form className="space-y-4" onSubmit={onSubmit} noValidate>
          {serverError ? (
            <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {serverError}
            </p>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="edit-name">Name</Label>
            <Input id="edit-name" className="h-11" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-category">Category</Label>
            <Input
              id="edit-category"
              className="h-11"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-target">Target</Label>
            <Input
              id="edit-target"
              inputMode="decimal"
              className="h-11"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">Leave empty to remove the target.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-description">Description</Label>
            <Input
              id="edit-description"
              className="h-11"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {formError ? <p className="text-sm text-destructive">{formError}</p> : null}

          <Button type="submit" className="h-11 w-full" disabled={save.isPending}>
            {save.isPending ? "Saving..." : "Save changes"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
