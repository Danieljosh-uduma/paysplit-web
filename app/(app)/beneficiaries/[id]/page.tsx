"use client";

import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Modal } from "@/components/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  archiveBeneficiary,
  getBeneficiary,
  messageFromError,
  updateBeneficiary,
} from "@/lib/api";
import { ruleValue } from "@/lib/money";
import { qk } from "@/lib/query-keys";

export default function BeneficiaryDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const router = useRouter();
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [narration, setNarration] = useState("");

  const beneficiary = useQuery({
    queryKey: qk.beneficiary(id),
    queryFn: () => getBeneficiary(id),
  });

  useEffect(() => {
    if (!beneficiary.data) return;
    setName(beneficiary.data.name);
    setCategory(beneficiary.data.category);
    setNarration(beneficiary.data.narration ?? "");
  }, [beneficiary.data]);

  const save = useMutation({
    mutationFn: () =>
      updateBeneficiary(id, { name, category, narration: narration === "" ? null : narration }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.beneficiary(id) });
      queryClient.invalidateQueries({ queryKey: qk.beneficiaries });
      setOpen(false);
      setServerError("");
    },
    onError: (error) => {
      setServerError(messageFromError(error));
    },
  });

  const remove = useMutation({
    mutationFn: () => archiveBeneficiary(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.beneficiaries });
      router.push("/beneficiaries");
    },
    onError: (error) => {
      setServerError(messageFromError(error));
    },
  });

  if (beneficiary.isPending) {
    return <div className="h-64 rounded-xl border border-border bg-card" aria-busy="true" />;
  }

  if (beneficiary.isError || !beneficiary.data) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <p className="text-sm text-destructive">We could not load this beneficiary.</p>
        <Button variant="outline" className="mt-4 h-9" onClick={() => beneficiary.refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const data = beneficiary.data;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/beneficiaries" className="text-sm text-muted-foreground hover:text-foreground">
          ← Beneficiaries
        </Link>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{data.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{data.category}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="h-10 px-4" onClick={() => setOpen(true)}>
              Edit
            </Button>
            <Button
              variant="destructive"
              className="h-10 px-4"
              onClick={() => remove.mutate()}
              disabled={remove.isPending}
            >
              {remove.isPending ? "Removing..." : "Remove"}
            </Button>
          </div>
        </div>
      </div>

      {serverError && !open ? (
        <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {serverError}
        </p>
      ) : null}

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-medium">Account</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Account name</dt>
            <dd className="mt-1 text-sm font-medium">{data.account_name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Bank</dt>
            <dd className="mt-1 text-sm font-medium">{data.bank_name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Account number</dt>
            <dd className="mt-1 text-sm font-medium">{data.account_number}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">Narration</dt>
            <dd className="mt-1 text-sm font-medium">{data.narration ?? "None"}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-medium">Split rule</h2>
        {data.rule ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {data.rule.name} · {ruleValue(data.rule.method, data.rule.value)} · Priority{" "}
              {data.rule.priority}
            </p>
            <Link href="/rules" className="text-sm font-medium text-primary hover:underline">
              Open rules
            </Link>
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">No rule sends money here yet.</p>
            <Link href="/rules/new" className="text-sm font-medium text-primary hover:underline">
              Create a rule
            </Link>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-base font-medium">Transfers</h2>
        <p className="mt-2 text-sm text-muted-foreground">No transfers yet.</p>
      </section>

      <Modal open={open} title="Edit beneficiary" onClose={() => setOpen(false)}>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
          noValidate
        >
          {serverError ? (
            <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {serverError}
            </p>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="edit-beneficiary-name">Name</Label>
            <Input
              id="edit-beneficiary-name"
              className="h-11"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-beneficiary-category">Category</Label>
            <Input
              id="edit-beneficiary-category"
              className="h-11"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-beneficiary-narration">Narration</Label>
            <Input
              id="edit-beneficiary-narration"
              className="h-11"
              value={narration}
              onChange={(event) => setNarration(event.target.value)}
            />
          </div>

          <Button type="submit" className="h-11 w-full" disabled={save.isPending}>
            {save.isPending ? "Saving..." : "Save changes"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
