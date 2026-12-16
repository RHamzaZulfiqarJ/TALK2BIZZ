import type { ReactNode } from "react";
import { AlertCircle, Inbox, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

/** Shown while data loads. Every list and detail page uses these three states. */
export function LoadingState({ label = "Loading...", className }: { label?: string; className?: string }) {
  return (
    <div role="status" className={cn("flex items-center justify-center gap-2 py-12 text-sm text-[#79685D]", className)}>
      <Loader2 size={16} className="animate-spin" aria-hidden />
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
    <div className={cn("flex flex-col items-center justify-center px-6 py-12 text-center", className)}>
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1E6DC] text-[#8B624B]">
        {icon ?? <Inbox size={20} aria-hidden />}
      </div>
      <p className="text-sm font-semibold text-[#443832]">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm leading-6 text-[#79685D]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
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
    <div role="alert" className={cn("flex flex-col items-center justify-center px-6 py-12 text-center", className)}>
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8E5E3] text-[#9B3B32]">
        <AlertCircle size={20} aria-hidden />
      </div>
      <p className="text-sm font-semibold text-[#443832]">Could not load this</p>
      <p className="mt-1 max-w-sm text-sm leading-6 text-[#79685D]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-xl border border-[#E8DCD1] bg-white px-4 py-2 text-sm font-medium text-[#443832] transition hover:bg-[#F1E6DC]"
        >
          Try again
        </button>
      )}
    </div>
  );
}
