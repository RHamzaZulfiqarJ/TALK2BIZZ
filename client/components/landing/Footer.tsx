import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "What it does", href: "#about" },
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#workflow" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Create account", href: "/register" },
    ],
  },
];

export default function Footer() {
  return (
    <>
      <section className="border-t">
        <Reveal className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-20 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Start with your first search.</h2>
            <p className="mt-2 text-muted-foreground">Create an account and add your team.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/register" className={cn(buttonVariants({ size: "lg" }), "h-10 px-5")}>
              Get started <ArrowRight />
            </Link>
            <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 px-5")}>
              Sign in
            </Link>
          </div>
        </Reveal>
      </section>

      <footer className="border-t">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
              Outreach for local businesses, with a person approving every call.
            </p>
          </div>
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-sm font-medium">{column.title}</p>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mx-auto flex max-w-6xl items-center justify-between border-t px-6 py-5 text-xs text-muted-foreground">
          <span>© 2026 TALK2BIZZ</span>
          <ThemeToggle />
        </div>
      </footer>
    </>
  );
}
