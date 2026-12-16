import type { ReactNode } from "react";
import { AlertCircle, Inbox, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

/** Shown while data loads. Every list and detail page uses these three states. */
export function LoadingState({ label = "Loading...", className }: { label?: string; className?: string }) {
  return (
    <div role="status" className={cn("flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground", className)}>
      <Loader2 className="size-4 animate-spin" aria-hidden />
      {label}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-12 text-center animate-fade-in", className)}>
      <div className="mb-4 flex size-10 items-center justify-center rounded-lg border bg-background text-muted-foreground shadow-xs">
        {icon ?? <Inbox className="size-[18px]" aria-hidden />}
      </div>
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
  className,
}: {
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div role="alert" className={cn("flex flex-col items-center justify-center px-6 py-12 text-center animate-fade-in", className)}>
      <div className="mb-4 flex size-10 items-center justify-center rounded-lg border border-destructive/20 bg-destructive/5 text-destructive">
        <AlertCircle className="size-[18px]" aria-hidden />
      </div>
      <p className="text-sm font-medium text-foreground">Could not load this</p>
      <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 h-8 rounded-md border bg-background px-3 text-sm font-medium shadow-xs transition-colors hover:bg-muted"
        >
          Try again
        </button>
      )}
    </div>
  );
}
