import {
  Search,
  BrainCircuit,
  PhoneCall,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const stages = [
  {
    number: "01",
    icon: Search,
    title: "Discover",
    description: "Find businesses that match your target criteria.",
  },
  {
    number: "02",
    icon: BrainCircuit,
    title: "Understand",
    description: "Analyze public information to uncover potential opportunities.",
  },
  {
    number: "03",
    icon: PhoneCall,
    title: "Connect",
    description: "Reach out through individually approved AI calls.",
  },
];

export default function Introduction() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#F5EEE8] px-6 py-24 text-[#443832] transition-colors duration-500 md:px-12 md:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">

          {/* Left: Main message */}
          <div>
            <p className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#8B624B]">
              <Sparkles size={14} />
              01 — A Smarter Approach
            </p>

            <h2 className="max-w-xl text-4xl font-semibold leading-[1.12] tracking-tight">
              Business development,
              <span className="mt-2 block font-serif font-normal italic text-[#8B624B]">
                made simpler.
              </span>
            </h2>

            <p className="mt-7 max-w-lg text-base leading-8 text-[#79685D]">
              Finding the right businesses and starting meaningful
              conversations takes time. TALK2BIZZ brings discovery,
              analysis, and AI-powered outreach into one connected
              workflow — while keeping important decisions in human hands.
            </p>

            <div className="mt-10 flex items-center gap-3 border-t border-[#E8DCD1] pt-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8DCD1]">
                <Sparkles size={18} className="text-[#8B624B]" />
              </div>
              <p className="max-w-xs text-sm font-medium leading-6 text-[#443832]">
                Less time searching. More time building connections.
              </p>
            </div>
          </div>

          {/* Right: Process visual */}
          <div className="relative">
            <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[#D8B99F]/40 blur-3xl" />

            <div className="relative rounded-2xl border border-[#E8DCD1] bg-[#EDE0D4] p-6 shadow-sm transition-all duration-500 hover:shadow-md md:p-8">
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#8B624B]">
                    The process
                  </p>
                  <h3 className="mt-1 text-xl font-semibold">
                    From search to conversation
                  </h3>
                </div>
                <span className="rounded-full border border-[#E8DCD1] bg-[#FAF8F5] px-3 py-1.5 text-[10px] font-medium text-[#8B624B]">
                  3 STAGES
                </span>
              </div>

              <div className="space-y-3">
                {stages.map((stage, index) => {
                  const Icon = stage.icon;

                  return (
                    <div key={stage.number}>
                      <div className="group flex items-center gap-4 rounded-xl border border-[#E8DCD1] bg-[#FAF8F5] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C18B68] hover:shadow-md md:p-5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1E6DC] transition-colors duration-300 group-hover:bg-[#E8DCD1]">
                          <Icon
                            size={20}
                            strokeWidth={1.7}
                            className="text-[#8B624B]"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-semibold text-[#C18B68]">
                              {stage.number}
                            </span>
                            <h4 className="text-sm font-semibold">
                              {stage.title}
                            </h4>
                          </div>
                          <p className="mt-1 text-xs leading-5 text-[#79685D]">
                            {stage.description}
                          </p>
                        </div>

                        <ArrowRight
                          size={17}
                          className="shrink-0 text-[#C18B68] transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </div>

                      {index !== stages.length - 1 && (
                        <div className="ml-9 h-3 w-px bg-[#C18B68]/50" />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex items-center gap-3 border-t border-[#D8B99F]/60 pt-5">
                <div className="h-2 w-2 rounded-full bg-[#8B624B]" />
                <p className="text-xs text-[#79685D]">
                  Human approval stays part of the process.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}