import { CalendarDays, ClipboardCheck, Languages, Search, ShieldCheck, Users } from "lucide-react";

import { Reveal } from "@/components/ui/reveal";

const FEATURES = [
  {
    icon: Search,
    title: "Business search",
    text: "Search by business type and city. Duplicates are merged, so each business appears once.",
  },
  {
    icon: Users,
    title: "Shared lead list",
    text: "Every lead has a status, contacts and a full history of who changed what, and when.",
  },
  {
    icon: ShieldCheck,
    title: "Approval before every call",
    text: "An admin approves each call, with a limit on attempts and a date after which it expires.",
  },
  {
    icon: Languages,
    title: "Urdu and English calls",
    text: "Calls use everyday Urdu with the English business words people already use. The caller is told it is an AI assistant.",
  },
  {
    icon: ClipboardCheck,
    title: "Notes you can trust",
    text: "Each call keeps a transcript, an outcome and the requirements discussed. A person confirms them.",
  },
  {
    icon: CalendarDays,
    title: "Callbacks and meetings",
    text: "Agreed callbacks and meetings go on a shared schedule, with checks against double booking.",
  },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-16 border-t bg-muted/30">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Features</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Built for careful outreach.</h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            Everything a small team needs to reach businesses without losing track, and without calling anyone who did
            not agree to it.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Reveal key={feature.title} delay={(index % 3) * 80} className="group bg-card p-7 transition-colors hover:bg-background">
                <span className="flex size-9 items-center justify-center rounded-md border bg-background text-foreground shadow-xs transition-transform duration-300 group-hover:-translate-y-0.5">
                  <Icon className="size-4" aria-hidden />
                </span>
                <h3 className="mt-5 text-sm font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{feature.text}</p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
