"use client";

import { useState, type ReactNode } from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";

import { toApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** "danger" for actions that cannot be undone (reject, revoke, do-not-contact). */
  tone?: "default" | "danger";
  /** May be async; the dialog stays open and shows the error if it throws. */
  onConfirm: () => void | Promise<void>;
}

/**
 * Ask before an important action (human approval points, irreversible changes).
 *
 *   <ConfirmDialog open={open} onOpenChange={setOpen} title="Reject this lead?"
 *     tone="danger" confirmLabel="Reject" onConfirm={rejectLead} />
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
  onConfirm,
}: ConfirmDialogProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    setPending(true);
    setError("");
    try {
      await onConfirm();
      onOpenChange(false);
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        if (!next) setError("");
        onOpenChange(next);
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-[60] bg-[#443832]/30 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <AlertDialog.Popup className="fixed left-1/2 top-1/2 z-[61] w-[26rem] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#E8DCD1] bg-white p-6 text-[#443832] shadow-xl transition-[scale,opacity] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <AlertDialog.Title className="text-base font-semibold">{title}</AlertDialog.Title>
          {description && (
            <AlertDialog.Description className="mt-2 text-sm leading-6 text-[#79685D]">
              {description}
            </AlertDialog.Description>
          )}

          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-[#F8E5E3] px-3 py-2 text-xs leading-5 text-[#9B3B32]">
              {error}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <AlertDialog.Close
              disabled={pending}
              className="rounded-xl border border-[#E8DCD1] px-4 py-2 text-sm font-medium transition hover:bg-[#F1E6DC] disabled:opacity-50"
            >
              {cancelLabel}
            </AlertDialog.Close>
            <button
              type="button"
              onClick={confirm}
              disabled={pending}
              className={cn(
                "rounded-xl px-4 py-2 text-sm font-medium text-white transition disabled:opacity-60",
                tone === "danger" ? "bg-[#9B3B32] hover:bg-[#7F2F28]" : "bg-[#8B624B] hover:bg-[#C18B68]",
              )}
            >
              {pending ? "Working..." : confirmLabel}
            </button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
