import { statusLabel, statusTone, type Tone } from "@/lib/status";
import { cn } from "@/lib/utils";

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "border-border bg-muted text-foreground/80",
  info: "border-transparent bg-blue-500/10 text-blue-700 dark:text-blue-300",
  progress: "border-transparent bg-violet-500/10 text-violet-700 dark:text-violet-300",
  success: "border-transparent bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  warning: "border-transparent bg-amber-500/10 text-amber-800 dark:text-amber-300",
  danger: "border-transparent bg-red-500/10 text-red-700 dark:text-red-300",
  muted: "border-border bg-transparent text-muted-foreground",
};

/** Small status pill, e.g. <StatusBadge value="approved_for_calling" />. */
export function StatusBadge({ value, label, className }: { value: string; label?: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-xs font-medium",
        TONE_CLASSES[statusTone(value)],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current opacity-80" aria-hidden />
      {label ?? statusLabel(value)}
    </span>
  );
}
