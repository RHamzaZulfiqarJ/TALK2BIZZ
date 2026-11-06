import {
  Search,
  BrainCircuit,
  ClipboardCheck,
  PhoneCall,
  Database,
  ShieldCheck,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Discover Businesses",
    description:
      "The admin enters search criteria, and the AI Discovery Agent finds potential businesses.",
    role: "AI AGENT",
    icon: Search,
  },
  {
    number: "02",
    title: "Analyze Opportunities",
    description:
      "The AI analyzes available business information to identify potential needs and sales opportunities.",
    role: "AI AGENT",
    icon: BrainCircuit,
  },
  {
    number: "03",
    title: "Review & Approve",
    description:
      "The admin reviews potential leads, selects businesses, and explicitly approves each outbound call.",
    role: "ADMIN CONTROL",
    icon: ClipboardCheck,
  },
  {
    number: "04",
    title: "AI Voice Calling",
    description:
      "The AI Voice Agent makes the approved call. If it cannot continue, the admin can take over.",
    role: "AI + HUMAN",
    icon: PhoneCall,
  },
  {
    number: "05",
    title: "Manage Results",
    description:
      "Call outcomes, summaries, and meeting details are saved in the CRM for the admin to manage.",
    role: "CRM",
    icon: Database,
  },
];

export default function Workflow() {
  return (
    <section
      id="workflow"
      className="relative overflow-hidden bg-[#FAF8F5] px-6 py-24 text-[#443832] md:px-12 md:py-32"
    >
      <div className="mx-auto max-w-[1440px]">

        {/* Heading */}
        <div className="mb-20 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="mb-6 text-xs font-semibold uppercase tracking-[0.22em] text-[#8B624B]">
              03 — How It Works
            </p>

            <h2 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
              From discovery
              <span className="font-serif font-normal italic text-[#8B624B]">
                {" "}to connection.
              </span>
            </h2>
          </div>

          <p className="max-w-md text-base leading-7 text-[#79685D]">
            A structured workflow where AI handles repetitive tasks while
            administrators remain in control of important decisions.
          </p>
        </div>

        {/* Workflow Steps */}
        <div className="relative">

          {/* Connecting Line - Desktop */}
          <div className="absolute left-0 right-0 top-7 hidden h-px bg-[#D8B99F]/70 lg:block" />

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <div key={step.number} className="group relative">

                  {/* Step Number and Icon */}
                  <div className="relative z-10 mb-8 flex items-center justify-between lg:justify-start">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E8DCD1] bg-[#F1E6DC] shadow-sm transition-all duration-300 ease-out group-hover:scale-105 group-hover:border-[#C18B68] group-hover:bg-[#E8DCD1]">
                      <Icon
                        className="h-6 w-6 text-[#8B624B]"
                        strokeWidth={1.6}
                      />
                    </div>

                    <span className="text-sm font-semibold tracking-wider text-[#8B624B] lg:ml-4">
                      {step.number}
                    </span>
                  </div>

                  {/* Step Content */}
                  <div className="h-full rounded-2xl border border-[#E8DCD1] bg-white p-6 shadow-sm transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:border-[#C18B68] group-hover:shadow-md md:p-7">
                    <span className="mb-5 inline-block rounded-full border border-[#E8DCD1] bg-[#F5EEE8] px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#8B624B]">
                      {step.role}
                    </span>

                    <h3 className="mb-4 text-xl font-semibold tracking-tight text-[#443832]">
                      {step.title}
                    </h3>

                    <p className="text-sm leading-7 text-[#79685D]">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Human Supervision Highlight */}
        <div className="mt-16 flex flex-col gap-5 rounded-2xl border border-[#E8DCD1] bg-[#F1E6DC] p-7 shadow-sm transition-all duration-300 hover:border-[#D8B99F] md:flex-row md:items-center md:justify-between md:p-9">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E8DCD1] bg-[#FAF8F5]">
              <ShieldCheck className="h-6 w-6 text-[#8B624B]" />
            </div>

            <div>
              <h3 className="mb-2 text-lg font-semibold text-[#443832]">
                Human control at every critical step.
              </h3>

              <p className="max-w-2xl text-sm leading-7 text-[#79685D]">
                Every outbound call requires explicit admin approval.
                Administrators can review leads, monitor outcomes, and take
                over conversations whenever necessary.
              </p>
            </div>
          </div>

          <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-[#8B624B]">
            AI + Human Control
          </span>
        </div>

      </div>
    </section>
  );
}