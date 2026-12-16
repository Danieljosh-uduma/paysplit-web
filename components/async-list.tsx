"use client";

import Link from "next/link";
import type { UseQueryResult } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";

type AsyncListProps<T> = {
  query: UseQueryResult<T>;
  isEmpty: (data: T) => boolean;
  emptyTitle: string;
  emptyBody: string;
  emptyHref?: string;
  emptyAction?: string;
  children: (data: T) => React.ReactNode;
};

export function AsyncList<T>({
  query,
  isEmpty,
  emptyTitle,
  emptyBody,
  emptyHref,
  emptyAction,
  children,
}: AsyncListProps<T>) {
  if (query.isPending) {
    return (
      <div className="space-y-3" aria-busy="true">
        {[0, 1, 2].map((row) => (
          <div key={row} className="h-24 animate-pulse rounded-xl border border-border bg-card" />
        ))}
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="animate-ps-fade-in rounded-xl border border-border bg-card p-6">
        <p className="text-sm text-destructive">We could not load this list.</p>
        <Button variant="outline" className="mt-4 h-9" onClick={() => query.refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  if (query.data === undefined || isEmpty(query.data)) {
    return (
      <div className="animate-ps-fade-up rounded-xl border border-dashed border-border bg-card p-10 text-center">
        <h2 className="text-base font-medium">{emptyTitle}</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{emptyBody}</p>
        {emptyHref && emptyAction ? (
          <Link
            href={emptyHref}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-[background-color,transform] duration-150 hover:bg-primary/90 active:scale-[0.985]"
          >
            {emptyAction}
          </Link>
        ) : null}
      </div>
    );
  }

  return <div className="animate-ps-fade-up">{children(query.data)}</div>;
}
