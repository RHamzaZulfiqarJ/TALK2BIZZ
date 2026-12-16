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
        <AlertDialog.Backdrop className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <AlertDialog.Popup className="fixed left-1/2 top-1/2 z-[61] w-[26rem] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-popover p-6 text-popover-foreground shadow-lg transition-[scale,opacity] duration-200 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0">
          <AlertDialog.Title className="text-base font-semibold tracking-tight">{title}</AlertDialog.Title>
          {description && (
            <AlertDialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
              {description}
            </AlertDialog.Description>
          )}

          {error && (
            <p role="alert" className="mt-4 rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs leading-5 text-destructive">
              {error}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <AlertDialog.Close
              disabled={pending}
              className="h-9 rounded-md border bg-background px-4 text-sm font-medium shadow-xs transition-colors hover:bg-muted disabled:opacity-50"
            >
              {cancelLabel}
            </AlertDialog.Close>
            <button
              type="button"
              onClick={confirm}
              disabled={pending}
              className={cn(
                "h-9 rounded-md px-4 text-sm font-medium shadow-xs transition-colors disabled:opacity-60",
                tone === "danger"
                  ? "bg-destructive text-white hover:bg-destructive/90"
                  : "bg-primary text-primary-foreground hover:bg-primary/90",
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
