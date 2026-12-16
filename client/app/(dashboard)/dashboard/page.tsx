"use client";

import Link from "next/link";
import { ArrowRight, CalendarDays, PhoneCall, ShieldCheck, Users } from "lucide-react";

import { useSession } from "@/components/auth/SessionProvider";
import { Card, CardContent, CardHeader, StatCard } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STATS = [
  { label: "Leads", note: "Businesses in your workspace", icon: <Users /> },
  { label: "Waiting for approval", note: "Calls an admin has to review", icon: <ShieldCheck /> },
  { label: "Calls made", note: "Approved calls completed", icon: <PhoneCall /> },
  { label: "Meetings booked", note: "Confirmed with businesses", icon: <CalendarDays /> },
];

const STAGES = ["Discovered", "Analysed", "Shortlisted", "Approved", "Contacted", "Qualified"];

const STEPS = [
  { title: "Set up the agent", text: "Name, offer, price range and the opening notice for calls.", href: "/dashboard/settings" },
  { title: "Find businesses", text: "Search by business type and city.", href: "/dashboard/discover" },
  { title: "Review leads", text: "Check each business and shortlist the good ones.", href: "/dashboard/leads" },
  { title: "Approve calls", text: "Every call needs an admin's approval first.", href: "/dashboard/approvals" },
  { title: "Make the call", text: "Run the call, take over if needed, record the outcome.", href: "/dashboard/calling" },
];

const CHECKPOINTS = [
  "A person shortlists every lead before anything else happens.",
  "No call is made without an admin's approval.",
  "Operators can take over any call at any moment.",
  "Anyone who asks not to be called again is never called again.",
];

export default function OverviewPage() {
  const { user } = useSession();

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Welcome back, <span className="font-medium text-foreground">{user.first_name}</span>. Numbers appear here as
        leads and calls are added.
      </p>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((stat) => (
          <StatCard key={stat.label} label={stat.label} value="—" note={stat.note} icon={stat.icon} />
        ))}
      </section>

      <Card>
        <CardHeader title="Pipeline" description="How many leads are at each stage." />
        <CardContent>
          <ol className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-3 lg:grid-cols-6">
            {STAGES.map((stage, index) => (
              <li key={stage} className="bg-card px-4 py-3">
                <p className="font-mono text-[11px] text-muted-foreground">0{index + 1}</p>
                <p className="mt-1 text-sm font-medium">{stage}</p>
                <p className="mt-2 text-xl font-semibold tabular-nums">—</p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader title="Getting started" description="The order work moves through the app." />
          <ol className="divide-y">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <Link
                  href={step.href}
                  className="group flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-muted/40"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs text-muted-foreground">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{step.title}</span>
                    <span className="block text-sm text-muted-foreground">{step.text}</span>
                  </span>
                  <ArrowRight
                    className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ol>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="People stay in control" description="Checks built into every step." />
          <CardContent>
            <ul className="space-y-3">
              {CHECKPOINTS.map((item) => (
                <li key={item} className="flex gap-3 text-sm">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-foreground" aria-hidden />
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/dashboard/approvals"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-6 w-full")}
            >
              Open approvals
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
