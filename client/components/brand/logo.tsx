import Link from "next/link";

import { cn } from "@/lib/utils";

/** The TALK2BIZZ mark: a rounded square with three voice bars. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-6", className)}>
      <rect width="24" height="24" rx="6" className="fill-foreground" />
      <rect x="6" y="9" width="2.5" height="6" rx="1.25" className="fill-background" />
      <rect x="10.75" y="5.5" width="2.5" height="13" rx="1.25" className="fill-background" />
      <rect x="15.5" y="8" width="2.5" height="8" rx="1.25" className="fill-background" />
    </svg>
  );
}

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn("flex items-center gap-2 text-[15px] font-semibold tracking-tight text-foreground", className)}
    >
      <LogoMark />
      <span>TALK2BIZZ</span>
    </Link>
  );
}
