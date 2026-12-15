"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { AsyncList } from "@/components/async-list";
import { Modal } from "@/components/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createBeneficiary,
  getBanks,
  getBeneficiaries,
  messageFromError,
  resolveAccount,
} from "@/lib/api";
import { ruleValue } from "@/lib/money";
import { qk } from "@/lib/query-keys";

const CATEGORIES = ["Family", "Rent", "School fees", "Business", "Other"];

export default function BeneficiariesPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState("");
  const [formError, setFormError] = useState("");
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Family");
  const [narration, setNarration] = useState("");

  const beneficiaries = useQuery({ queryKey: qk.beneficiaries, queryFn: getBeneficiaries });
  const banks = useQuery({ queryKey: qk.banks, queryFn: getBanks, retry: false });

  const find = useMutation({
    mutationFn: () => resolveAccount({ bank_code: bankCode, account_number: accountNumber }),
    onSuccess: (result) => {
      setAccountName(result.account_name);
      setFormError("");
      if (!name.trim()) setName(result.account_name);
    },
    onError: (error) => {
      setAccountName(null);
      setFormError(messageFromError(error));
    },
  });

  const create = useMutation({
    mutationFn: () => {
      const bank = banks.data?.find((item) => item.code === bankCode);
      return createBeneficiary({
        name,
        category,
        bank_code: bankCode,
        bank_name: bank?.name ?? "",
        account_number: accountNumber,
        account_name: accountName ?? "",
        narration: narration === "" ? null : narration,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.beneficiaries });
      setServerError("");
      setOpen(false);
    },
    onError: (error) => {
      setServerError(messageFromError(error));
    },
  });

  function reset() {
    setOpen(false);
    setServerError("");
    setFormError("");
    setBankCode("");
    setAccountNumber("");
    setAccountName(null);
    setName("");
    setNarration("");
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!bankCode) return setFormError("Choose a bank.");
    if (!/^\d{10}$/.test(accountNumber)) return setFormError("Enter the 10 digits of the account number.");
    if (!accountName) return setFormError("Look up the account name first.");
    if (!name.trim()) return setFormError("Give this beneficiary a name.");
    if (!create.isPending) create.mutate();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Beneficiaries</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            People and bills that get a transfer when your salary lands.
          </p>
        </div>
        <Button className="h-10 px-4" onClick={() => setOpen(true)}>
          Add beneficiary
        </Button>
      </div>

      <AsyncList
        query={beneficiaries}
        isEmpty={(data) => data.length === 0}
        emptyTitle="No beneficiaries yet"
        emptyBody="Add a bank account. We look up the account name with HePaid before you save it."
        emptyAction="Add beneficiary"
        emptyHref="/beneficiaries"
      >
        {(data) => (
          <ul className="space-y-3">
            {data.map((beneficiary) => (
              <li key={beneficiary.id}>
                <Link
                  href={`/beneficiaries/${beneficiary.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-5 hover:border-primary/40"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{beneficiary.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {beneficiary.account_name} · {beneficiary.bank_name} ·{" "}
                      {beneficiary.account_number}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                      {beneficiary.category}
                    </span>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      {beneficiary.rule
                        ? `Rule: ${ruleValue(beneficiary.rule.method, beneficiary.rule.value)}`
                        : "No rule yet"}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </AsyncList>

      <Modal open={open} title="Add beneficiary" onClose={reset}>
        <form className="space-y-4" onSubmit={onSubmit} noValidate>
          {serverError ? (
            <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {serverError}
            </p>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="bank">Bank</Label>
            {banks.isError ? (
              <div className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                <p>We could not load the bank list.</p>
                <button
                  type="button"
                  className="mt-1 font-medium underline"
                  onClick={() => banks.refetch()}
                >
                  Try again
                </button>
              </div>
            ) : (
              <select
                id="bank"
                className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                value={bankCode}
                onChange={(event) => {
                  setBankCode(event.target.value);
                  setAccountName(null);
                }}
                disabled={banks.isPending}
              >
                <option value="">{banks.isPending ? "Loading banks..." : "Choose a bank"}</option>
                {(banks.data ?? []).map((bank) => (
                  <option key={bank.code} value={bank.code}>
                    {bank.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="account-number">Account number</Label>
            <div className="flex gap-2">
              <Input
                id="account-number"
                inputMode="numeric"
                maxLength={10}
                className="h-11"
                placeholder="0123456789"
                value={accountNumber}
                onChange={(event) => {
                  setAccountNumber(event.target.value.replace(/\D/g, ""));
                  setAccountName(null);
                }}
              />
              <Button
                type="button"
                variant="outline"
                className="h-11 shrink-0 px-4"
                onClick={() => find.mutate()}
                disabled={find.isPending || !bankCode || accountNumber.length !== 10}
              >
                {find.isPending ? "Looking..." : "Look up"}
              </Button>
            </div>
            {accountName ? (
              <p className="text-sm font-medium text-primary">{accountName}</p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Look up the account name before you save.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="beneficiary-name">Name</Label>
            <Input
              id="beneficiary-name"
              className="h-11"
              placeholder="Mum"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="beneficiary-category">Category</Label>
            <select
              id="beneficiary-category"
              className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="beneficiary-narration">Narration (optional)</Label>
            <Input
              id="beneficiary-narration"
              className="h-11"
              placeholder="PaySplit rent"
              value={narration}
              onChange={(event) => setNarration(event.target.value)}
            />
          </div>

          {formError ? <p className="text-sm text-destructive">{formError}</p> : null}

          <Button type="submit" className="h-11 w-full" disabled={create.isPending}>
            {create.isPending ? "Saving..." : "Save beneficiary"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
