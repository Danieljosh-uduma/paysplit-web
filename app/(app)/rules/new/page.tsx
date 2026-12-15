"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createRule,
  getBeneficiaries,
  getWallets,
  messageFromError,
  validateRule,
  type RuleInput,
} from "@/lib/api";
import {
  formatNaira,
  formatPercent,
  nairaToKobo,
  percentToBasisPoints,
  ruleValue,
} from "@/lib/money";
import { qk } from "@/lib/query-keys";

export default function NewRulePage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const wallets = useQuery({ queryKey: qk.wallets, queryFn: getWallets });
  const beneficiaries = useQuery({ queryKey: qk.beneficiaries, queryFn: getBeneficiaries });

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [destinationType, setDestinationType] = useState<"wallet" | "beneficiary">("wallet");
  const [destinationId, setDestinationId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [method, setMethod] = useState<"fixed" | "percentage">("percentage");
  const [amount, setAmount] = useState("");
  const [priority, setPriority] = useState(1);
  const [error, setError] = useState("");

  const destinations = (destinationType === "wallet" ? wallets.data : beneficiaries.data) ?? [];
  const destinationName = destinations.find((item) => item.id === destinationId)?.name ?? "";

  const value = method === "fixed" ? nairaToKobo(amount) : percentToBasisPoints(amount);

  const draft: RuleInput | null =
    destinationId && value && name.trim()
      ? {
          name: name.trim(),
          destination_type: destinationType,
          wallet_id: destinationType === "wallet" ? destinationId : null,
          beneficiary_id: destinationType === "beneficiary" ? destinationId : null,
          method,
          value,
          priority,
        }
      : null;

  const check = useQuery({
    queryKey: qk.ruleCheck(draft),
    queryFn: () => validateRule(draft as RuleInput),
    enabled: step === 3 && draft !== null,
  });

  const create = useMutation({
    mutationFn: (input: RuleInput) => createRule(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.rules });
      queryClient.invalidateQueries({ queryKey: qk.wallets });
      queryClient.invalidateQueries({ queryKey: qk.beneficiaries });
      router.push("/rules");
    },
    onError: (err) => {
      setError(messageFromError(err));
    },
  });

  function goToStepTwo() {
    if (!destinationId) return setError("Choose where the money goes.");
    setError("");
    setStep(2);
  }

  function goToStepThree() {
    if (!name.trim()) return setError("Give the rule a name.");
    if (value === null) {
      return setError(
        method === "fixed"
          ? "Enter an amount like 100000 or 100000.00."
          : "Enter a percentage from 0.01 to 100.",
      );
    }
    setError("");
    setStep(3);
  }

  return (
    <div className="mx-auto max-w-[640px] space-y-6">
      <div>
        <Link href="/rules" className="text-sm text-muted-foreground hover:text-foreground">
          ← Rules
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">New rule</h1>
        <p className="mt-1 text-sm text-muted-foreground">Step {step} of 3</p>
      </div>

      {error ? (
        <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {step === 1 ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-base font-medium">Where does the money go?</h2>

          <div className="mt-4 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Destination type">
            {(["wallet", "beneficiary"] as const).map((type) => (
              <button
                key={type}
                type="button"
                role="radio"
                aria-checked={destinationType === type}
                className={
                  destinationType === type
                    ? "rounded-lg border-2 border-primary bg-primary/5 px-4 py-3 text-left text-sm font-medium capitalize"
                    : "rounded-lg border border-border px-4 py-3 text-left text-sm capitalize text-muted-foreground"
                }
                onClick={() => {
                  setDestinationType(type);
                  setDestinationId(null);
                }}
              >
                {type === "wallet" ? "Wallet" : "Beneficiary"}
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  {type === "wallet" ? "Stays inside PaySplit" : "Paid to a bank account"}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-2">
            <Label htmlFor="destination">Choose {destinationType}</Label>
            {destinations.length === 0 ? (
              <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
                You have no {destinationType === "wallet" ? "wallets" : "beneficiaries"} yet.{" "}
                <Link
                  href={destinationType === "wallet" ? "/wallets" : "/beneficiaries"}
                  className="font-medium text-primary hover:underline"
                >
                  Add one first
                </Link>
                .
              </p>
            ) : (
              <select
                id="destination"
                className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                value={destinationId ?? ""}
                onChange={(event) => setDestinationId(Number(event.target.value) || null)}
              >
                <option value="">Choose one</option>
                {destinations.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <Button className="mt-6 h-11 w-full" onClick={goToStepTwo}>
            Next
          </Button>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-base font-medium">How much, and when?</h2>
          <p className="mt-1 text-sm text-muted-foreground">Money goes to {destinationName}.</p>

          <div className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rule-name">Rule name</Label>
              <Input
                id="rule-name"
                className="h-11"
                placeholder="Tithe"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rule-method">Method</Label>
              <select
                id="rule-method"
                className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                value={method}
                onChange={(event) => {
                  setMethod(event.target.value as "fixed" | "percentage");
                  setAmount("");
                }}
              >
                <option value="percentage">Percentage of salary</option>
                <option value="fixed">Fixed amount</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rule-amount">{method === "fixed" ? "Amount (₦)" : "Percentage"}</Label>
              <Input
                id="rule-amount"
                inputMode="decimal"
                className="h-11"
                placeholder={method === "fixed" ? "100000" : "10"}
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                {method === "fixed"
                  ? "A fixed amount must fit in what is left after the rules before it."
                  : "The percentage uses the full salary, not what is left."}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rule-priority">Priority</Label>
              <select
                id="rule-priority"
                className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                value={priority}
                onChange={(event) => setPriority(Number(event.target.value))}
              >
                {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => (
                  <option key={value} value={value}>
                    {value}
                    {value === 1 ? " (runs first)" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 flex gap-2">
            <Button variant="outline" className="h-11 flex-1" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button className="h-11 flex-1" onClick={goToStepThree}>
              Next
            </Button>
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-base font-medium">Review</h2>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Rule</dt>
              <dd className="font-medium">{name}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Destination</dt>
              <dd className="font-medium">
                {destinationName} ({destinationType})
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Amount</dt>
              <dd className="font-medium">
                {method === "fixed" ? formatNaira(value ?? 0) : formatPercent(value ?? 0)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Priority</dt>
              <dd className="font-medium">{priority}</dd>
            </div>
          </dl>

          {check.isPending ? (
            <p className="mt-5 text-sm text-muted-foreground" aria-busy="true">
              Checking your rules against a sample salary...
            </p>
          ) : null}

          {check.isError ? (
            <div className="mt-5 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              <p>We could not check the rule.</p>
              <button type="button" className="mt-1 font-medium underline" onClick={() => check.refetch()}>
                Try again
              </button>
            </div>
          ) : null}

          {check.data ? (
            <div className="mt-5 rounded-lg bg-muted px-4 py-3 text-sm">
              <p className="font-medium">
                On a ₦600,000.00 salary this rule takes{" "}
                {ruleValue(method, value ?? 0)}.
              </p>
              <p className="mt-1 text-muted-foreground">
                All rules together take {formatNaira(check.data.allocated)} and leave{" "}
                {formatNaira(check.data.remaining)} in your salary account.
              </p>
              {check.data.warnings.map((warning) => (
                <p key={warning} className="mt-2 text-destructive">
                  {warning}
                </p>
              ))}
            </div>
          ) : null}

          <div className="mt-6 flex gap-2">
            <Button variant="outline" className="h-11 flex-1" onClick={() => setStep(2)}>
              Back
            </Button>
            <Button
              className="h-11 flex-1"
              disabled={create.isPending || draft === null}
              onClick={() => draft && create.mutate(draft)}
            >
              {create.isPending ? "Creating..." : "Create rule"}
            </Button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
