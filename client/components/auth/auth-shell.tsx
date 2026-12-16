import type { ReactNode } from "react";
import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";

/** Frame for the sign-in and register pages. */
export function AuthShell({
  title,
  description,
  footer,
  children,
}: {
  title: string;
  description: string;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]"
      />

      <header className="relative flex h-16 items-center justify-between px-6">
        <Logo />
        <Link href="/" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
          Back to home
        </Link>
      </header>

      <div className="relative flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-[400px] animate-fade-up">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{description}</p>
          </div>
          <div className="rounded-xl border bg-card p-6 shadow-sm sm:p-8">{children}</div>
          <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>
        </div>
      </div>

      <footer className="relative flex items-center justify-between px-6 py-5 text-xs text-muted-foreground">
        <span>© 2026 TALK2BIZZ</span>
        <ThemeToggle />
      </footer>
    </main>
  );
}

/** Password input with a show/hide button. */
export function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? "Hide password" : "Show password"}
      className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
    >
      {shown ? "Hide" : "Show"}
    </button>
  );
}
