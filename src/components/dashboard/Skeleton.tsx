import type { ReactNode } from "react";

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton rounded ${className}`} />;
}

export function LoadingRegion({ label, children }: { label: string; children: ReactNode }) {
  return <div role="status" aria-label={label} className="w-full space-y-4"><div aria-hidden="true" className="space-y-4">{children}</div></div>;
}

export function PendingItemsSkeleton({ label, rows = 3 }: { label: string; rows?: number }) {
  return <LoadingRegion label={label}>{Array.from({ length: rows }, (_, index) => <div key={index} data-skeleton-row className="border-stc-border flex min-h-12 items-center gap-3 rounded-2xl border px-4 py-3"><Skeleton className="h-6 w-6 shrink-0" /><Skeleton className="h-5 w-2/3" /></div>)}</LoadingRegion>;
}

export function BillingListSkeleton() {
  return <LoadingRegion label="Cargando cuentas">
    <div className="gap-stc-group grid rounded-2xl border border-stc-divider p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <div key={index} className="space-y-2"><Skeleton className="h-5 w-28" /><Skeleton className="h-12 w-full" /></div>)}</div>
    <div className="flex flex-wrap gap-2">{Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-11 w-36" />)}</div>
    {Array.from({ length: 3 }, (_, index) => <div key={index} data-skeleton-row className="space-y-stc-group rounded-2xl border border-stc-divider p-4 sm:p-5">
      <div className="flex justify-between gap-4"><div className="w-2/3 space-y-2"><Skeleton className="h-11 w-3/4" /><Skeleton className="h-5 w-2/3" /></div><Skeleton className="h-8 w-24" /></div>
      <div className="flex gap-10">{[0, 1].map((value) => <div key={value} className="space-y-2"><Skeleton className="h-5 w-32" /><Skeleton className="h-5 w-24" /></div>)}</div>
      <div className="flex gap-2 border-t border-stc-divider pt-4"><Skeleton className="h-11 w-24" /><Skeleton className="h-11 w-32" /><Skeleton className="h-11 w-11" /></div>
    </div>)}
  </LoadingRegion>;
}

export function FormSkeleton({ label = "Cargando información" }: { label?: string }) {
  return <LoadingRegion label={label}><Skeleton className="h-7 w-64 max-w-full" /><div className="grid gap-5 sm:grid-cols-2">{Array.from({ length: 4 }, (_, index) => <div key={index} className="space-y-2"><Skeleton className="h-5 w-32" /><Skeleton className="h-12 w-full" /></div>)}</div><Skeleton className="h-24 w-full" /><Skeleton className="h-12 w-full sm:w-40" /></LoadingRegion>;
}

export function ActorListSkeleton({ label, cards }: { label: string; cards?: boolean }) {
  return <LoadingRegion label={label}>{cards ? <div className="space-y-3">{[0, 1, 2].map((index) => <div key={index} className="rounded-2xl border border-stc-border p-4 sm:flex sm:items-center sm:justify-between sm:gap-4"><div className="space-y-1"><Skeleton className="h-6 w-40" /><Skeleton className="h-5 w-32" /><Skeleton className="h-5 w-48" /></div><div className="mt-3 flex gap-2 sm:mt-0"><Skeleton className="h-11 w-11" /><Skeleton className="h-11 w-11" /></div></div>)}</div> : <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100"><table className="table w-full max-md:block"><thead className="max-md:sr-only"><tr>{[0, 1, 2, 3, 4].map((index) => <th key={index}><Skeleton className="h-5 w-24" /></th>)}</tr></thead><tbody className="max-md:block">{[0, 1, 2].map((index) => <tr key={index} className="max-md:block max-md:border-b max-md:border-base-300 max-md:p-4">{[0, 1, 2, 3].map((column) => <td key={column} className="max-md:block max-md:px-0 max-md:py-1"><Skeleton className="h-5 w-32 max-w-full" /></td>)}<td className="max-md:block max-md:px-0 max-md:pt-3"><div className="flex gap-2"><Skeleton className="h-11 w-11" /><Skeleton className="h-11 w-11" /></div></td></tr>)}</tbody></table></div>}</LoadingRegion>;
}
