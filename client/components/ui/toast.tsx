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
      className="rounded-xl border border-[#E8DCD1] border-l-4 bg-white text-[#443832] shadow-lg transition-[opacity,transform] duration-200 data-ending-style:translate-y-2 data-ending-style:opacity-0 data-limited:hidden data-starting-style:translate-y-2 data-starting-style:opacity-0 data-[type=error]:border-l-[#9B3B32] data-[type=success]:border-l-[#52734F] data-[type=info]:border-l-[#8B624B]"
    >
      <Toast.Content className="flex items-start gap-3 p-4">
        <div className="min-w-0 flex-1">
          <Toast.Title className="text-sm font-semibold" />
          <Toast.Description className="mt-0.5 text-sm leading-5 text-[#79685D]" />
        </div>
        <Toast.Close aria-label="Dismiss" className="rounded-lg p-1 text-[#79685D] transition hover:bg-[#F1E6DC]">
          <X size={14} />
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
