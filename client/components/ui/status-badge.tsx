import { statusLabel, statusTone, type Tone } from "@/lib/status";
import { cn } from "@/lib/utils";

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "bg-[#F1E6DC] text-[#8B624B]",
  info: "bg-[#E6EEF5] text-[#3F6283]",
  progress: "bg-[#EEE7F6] text-[#6A4C93]",
  success: "bg-[#E8F0E7] text-[#52734F]",
  warning: "bg-[#FBF1DF] text-[#8A6420]",
  danger: "bg-[#F8E5E3] text-[#9B3B32]",
  muted: "bg-[#F0EFED] text-[#77756F]",
};

/** Coloured pill for a status value, e.g. <StatusBadge value="approved_for_calling" />. */
export function StatusBadge({ value, label, className }: { value: string; label?: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium",
        TONE_CLASSES[statusTone(value)],
        className,
      )}
    >
      {label ?? statusLabel(value)}
    </span>
  );
}
