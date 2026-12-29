"use client";

import type { ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Dialog around a form: title, scrolling fields and a fixed footer.
 * A click outside does not close it, so a half-filled form is not lost by
 * accident, and it cannot be closed while `saving`. Its content is unmounted
 * when closed, so keep the form state in a child component to start empty.
 *
 *   <FormDialog open={open} onOpenChange={setOpen} saving={saving} title="Add user" description="...">
 *     <form className={formDialogForm}>
 *       <FormDialogBody>...fields...</FormDialogBody>
 *       <FormDialogFooter saving={saving} submitLabel="Add user" error={formError} onCancel={close} />
 *     </form>
 *   </FormDialog>
 */
export function FormDialog({
  open,
  onOpenChange,
  saving = false,
  closeOnOutsideClick = false,
  title,
  description,
  className,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  saving?: boolean;
  /** For read-only content, where nothing can be lost. */
  closeOnOutsideClick?: boolean;
  title: string;
  description: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !saving && onOpenChange(next)} disablePointerDismissal={!closeOnOutsideClick}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          className={cn(
            "fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[40rem] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border bg-popover text-popover-foreground shadow-lg transition-[scale,opacity] duration-200 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0",
            className,
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b px-6 py-4">
            <div>
              <Dialog.Title className="text-base font-semibold tracking-tight">{title}</Dialog.Title>
              <Dialog.Description className="mt-0.5 text-sm text-muted-foreground">{description}</Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close"
              disabled={saving}
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" aria-hidden />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Class for the <form> inside a FormDialog, so only the fields scroll. */
export const formDialogForm = "flex min-h-0 flex-col";

export function FormDialogBody({ children }: { children: ReactNode }) {
  return <div className="grid gap-5 overflow-y-auto px-6 py-5 sm:grid-cols-2">{children}</div>;
}

export function FormDialogFooter({
  saving,
  submitLabel,
  error,
  onCancel,
}: {
  saving: boolean;
  submitLabel: string;
  error?: string;
  onCancel: () => void;
}) {
  return (
    <div className="border-t px-6 py-4">
      {error && (
        <p role="alert" className="mb-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" size="lg" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" size="lg" disabled={saving}>
          {saving && <Loader2 className="animate-spin" aria-hidden />} {submitLabel}
        </Button>
      </div>
    </div>
  );
}
