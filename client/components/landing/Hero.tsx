import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PREVIEW_ROWS = [
  { name: "Zaiqa Grill House", city: "Lahore", type: "Restaurant", status: "Shortlisted", tone: "bg-blue-500" },
  { name: "Noor Beauty Lounge", city: "Karachi", type: "Salon", status: "Approved for calling", tone: "bg-violet-500" },
  { name: "Shifa Family Clinic", city: "Islamabad", type: "Clinic", status: "Qualified", tone: "bg-emerald-500" },
  { name: "Mehran Tailors", city: "Karachi", type: "Tailor", status: "Callback scheduled", tone: "bg-amber-500" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]"
      />

      <div className="relative mx-auto max-w-6xl px-6 pb-20 pt-20 text-center sm:pt-28">
        <p className="mx-auto inline-flex animate-fade-up items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground shadow-xs">
          <span className="size-1.5 rounded-full bg-success" aria-hidden />
          Outreach for local businesses in Pakistan
        </p>

        <h1 className="mx-auto mt-6 max-w-3xl animate-fade-up text-4xl font-semibold tracking-tighter [animation-delay:80ms] sm:text-6xl">
          Find local businesses. Call the right ones.
        </h1>

        <p className="mx-auto mt-6 max-w-xl animate-fade-up text-base leading-7 text-muted-foreground [animation-delay:160ms] sm:text-lg">
          Search for businesses, review them as a team, and run calls in Urdu and English. A person approves every call
          before it is made.
        </p>

        <div className="mt-9 flex animate-fade-up flex-wrap items-center justify-center gap-3 [animation-delay:240ms]">
          <Link href="/register" className={cn(buttonVariants({ size: "lg" }), "h-10 px-5")}>
            Get started <ArrowRight />
          </Link>
          <a href="#workflow" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 px-5")}>
            See how it works
          </a>
        </div>

        {/* Static preview of the Leads screen (illustrative data). */}
        <div className="mx-auto mt-16 max-w-4xl animate-fade-up [animation-delay:360ms]">
          <div className="overflow-hidden rounded-xl border bg-card text-left shadow-[0_20px_60px_-20px_rgb(0_0_0/0.25)]">
            <div className="flex h-10 items-center gap-2 border-b bg-muted/40 px-4">
              <span className="size-2.5 rounded-full bg-border" />
              <span className="size-2.5 rounded-full bg-border" />
              <span className="size-2.5 rounded-full bg-border" />
              <span className="ml-3 font-mono text-[11px] text-muted-foreground">talk2bizz / leads</span>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 sm:grid-cols-[1.5fr_1fr_1fr_1.3fr] sm:gap-0 border-b px-5 py-2.5 text-xs text-muted-foreground">
              <span>Business</span>
              <span className="hidden sm:block">City</span>
              <span className="hidden sm:block">Type</span>
              <span>Status</span>
            </div>
            <ul className="divide-y">
              {PREVIEW_ROWS.map((row) => (
                <li key={row.name} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 sm:grid-cols-[1.5fr_1fr_1fr_1.3fr] sm:gap-0 items-center px-5 py-3 text-sm">
                  <span className="truncate font-medium">{row.name}</span>
                  <span className="hidden text-muted-foreground sm:block">{row.city}</span>
                  <span className="hidden text-muted-foreground sm:block">{row.type}</span>
                  <span className="inline-flex items-center gap-2 truncate text-muted-foreground">
                    <span className={cn("size-1.5 shrink-0 rounded-full", row.tone)} aria-hidden />
                    {row.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
