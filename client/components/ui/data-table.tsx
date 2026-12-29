"use client";

import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { ApiError, Page } from "@/lib/api";
import { cn } from "@/lib/utils";

import { EmptyState, ErrorState, LoadingState } from "./states";

export interface Column<T> {
  /** Unique column id. */
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  /** A page from a list endpoint; undefined until the first load finishes. */
  page: Page<T> | undefined;
  rowKey: (row: T) => string;
  loading?: boolean;
  error?: ApiError;
  onRetry?: () => void;
  empty: { title: string; description?: string; action?: ReactNode };
  onRowClick?: (row: T) => void;
  onPageChange?: (page: number) => void;
  /** Accessible table caption (visually hidden). */
  caption: string;
}

/**
 * Table for list endpoints. Handles the loading, error and empty states and the
 * standard pagination from GET /api/...?page=&page_size=.
 */
export function DataTable<T>({
  columns,
  page,
  rowKey,
  loading,
  error,
  onRetry,
  empty,
  onRowClick,
  onPageChange,
  caption,
}: DataTableProps<T>) {
  let body: ReactNode;
  if (error && !page) {
    body = <ErrorState message={error.message} onRetry={onRetry} />;
  } else if (!page) {
    body = <LoadingState />;
  } else if (page.items.length === 0) {
    body = <EmptyState {...empty} />;
  }

  const lastPage = page ? Math.max(1, Math.ceil(page.total / page.page_size)) : 1;
  const first = page && page.total > 0 ? (page.page - 1) * page.page_size + 1 : 0;
  const last = page ? Math.min(page.page * page.page_size, page.total) : 0;

  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
      {body ?? (
        <div className={cn("relative overflow-x-auto transition-opacity", loading && "opacity-60")} aria-busy={loading}>
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">{caption}</caption>
            <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
              <tr>
                {columns.map((column) => (
                  <th key={column.key} scope="col" className={cn("h-10 px-4 font-medium", column.className)}>
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {page!.items.map((row) => (
                <tr
                  key={rowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn("transition-colors hover:bg-muted/40", onRowClick && "cursor-pointer")}
                >
                  {columns.map((column) => (
                    <td key={column.key} className={cn("px-4 py-3", column.className)}>
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {error && page && (
        <p role="alert" className="border-t bg-destructive/5 px-4 py-2 text-xs text-destructive">
          {error.message}
        </p>
      )}

      {page && page.total > 0 && onPageChange && (
        <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
          <span className="tabular-nums">
            {first}-{last} of {page.total}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous page"
              disabled={page.page <= 1 || loading}
              onClick={() => onPageChange(page.page - 1)}
              className="flex size-8 items-center justify-center rounded-md border bg-background transition-colors disabled:opacity-40 enabled:hover:bg-muted"
            >
              <ChevronLeft size={15} />
            </button>
            <span className="tabular-nums">
              Page {page.page} of {lastPage}
            </span>
            <button
              type="button"
              aria-label="Next page"
              disabled={page.page >= lastPage || loading}
              onClick={() => onPageChange(page.page + 1)}
              className="flex size-8 items-center justify-center rounded-md border bg-background transition-colors disabled:opacity-40 enabled:hover:bg-muted"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
