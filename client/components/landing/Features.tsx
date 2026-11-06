"use client";

import {
  Search,
  BrainCircuit,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";

const features = [
  {
    number: "01",
    icon: Search,
    title: "Business Discovery",
    description:
      "Find potential businesses based on industry, location, and your target criteria.",
  },
  {
    number: "02",
    icon: BrainCircuit,
    title: "Business Analysis",
    description:
      "Analyze public business information to identify potential needs and opportunities.",
  },
  {
    number: "03",
    icon: PhoneCall,
    title: "AI Voice Calling",
    description:
      "Conduct individually approved sales calls and record conversation outcomes.",
  },
  {
    number: "04",
    icon: ShieldCheck,
    title: "Human Supervision",
    description:
      "Stay in control with lead reviews, call approvals, notifications, and human takeover.",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="relative overflow-hidden bg-[#F1E6DC] px-6 py-20 text-[#443832] transition-colors duration-500 md:px-12 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#8B624B]">
              02 — What We Do
            </p>

            <h2 className="text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
              Everything you need to
              <span className="font-serif font-normal italic text-[#8B624B]">
                {" "}connect.
              </span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-6 text-[#79685D]">
            From discovering potential customers to managing sales
            conversations, TALK2BIZZ brings the process together.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.number}
                className="group flex items-start gap-4 rounded-xl border border-[#E8DCD1] bg-[#FAF8F5] p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#C18B68] hover:shadow-md md:p-6"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F1E6DC] transition-colors duration-300 group-hover:bg-[#E8DCD1]">
                  <Icon
                    className="h-5 w-5 text-[#8B624B]"
                    strokeWidth={1.7}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="text-[10px] font-semibold tracking-wider text-[#C18B68]">
                      {feature.number}
                    </span>
                    <h3 className="text-base font-semibold tracking-tight text-[#443832]">
                      {feature.title}
                    </h3>
                  </div>

                  <p className="text-sm leading-6 text-[#79685D]">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}