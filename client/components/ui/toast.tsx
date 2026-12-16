"use client";

import { useMemo, type ReactNode } from "react";
import { Toast } from "@base-ui/react/toast";
import { X } from "lucide-react";

/**
 * Short confirmations and errors after an action ("Lead shortlisted").
 * <ToastProvider> wraps the whole app in app/layout.tsx; components call useToast().
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <Toast.Provider timeout={5000} limit={3}>
      {children}
      <Toast.Portal>
        <Toast.Viewport className="fixed bottom-4 right-4 z-[70] flex w-[calc(100vw-2rem)] flex-col gap-2 sm:bottom-6 sm:right-6 sm:w-[22rem]">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

function ToastList() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((toast) => (
    <Toast.Root
      key={toast.id}
      toast={toast}
      className="group rounded-lg border bg-popover text-popover-foreground shadow-lg transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-ending-style:translate-y-2 data-ending-style:opacity-0 data-limited:hidden data-starting-style:translate-y-3 data-starting-style:opacity-0"
    >
      <Toast.Content className="flex items-start gap-3 p-4">
        <span
          aria-hidden
          className="mt-1.5 size-2 shrink-0 rounded-full bg-muted-foreground group-data-[type=error]:bg-destructive group-data-[type=success]:bg-success"
        />
        <div className="min-w-0 flex-1">
          <Toast.Title className="text-sm font-medium" />
          <Toast.Description className="mt-0.5 text-sm leading-5 text-muted-foreground" />
        </div>
        <Toast.Close aria-label="Dismiss" className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
          <X className="size-3.5" />
        </Toast.Close>
      </Toast.Content>
    </Toast.Root>
  ));
}

/** const toast = useToast(); toast.success("Lead shortlisted"); toast.error(error.message); */
export function useToast() {
  const manager = Toast.useToastManager();
  return useMemo(
    () => ({
      success: (title: string, description?: string) => manager.add({ title, description, type: "success" }),
      error: (title: string, description?: string) => manager.add({ title, description, type: "error" }),
      info: (title: string, description?: string) => manager.add({ title, description, type: "info" }),
    }),
    [manager],
  );
}
