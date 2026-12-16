import { Reveal } from "@/components/ui/reveal";

const STEPS = [
  { title: "Search", text: "Pick a business type and a city." },
  { title: "Review", text: "Check each business and shortlist the good fits." },
  { title: "Approve", text: "An admin approves the call." },
  { title: "Call", text: "The call runs; an operator can take over at any time." },
  { title: "Follow up", text: "Confirm the notes, then book a callback or meeting." },
];

export default function Workflow() {
  return (
    <section id="workflow" className="scroll-mt-16 border-t">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">How it works</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Five steps, with a person in charge.</h2>
        </Reveal>

        <ol className="relative mt-14 grid gap-8 md:grid-cols-5 md:gap-6">
          <span aria-hidden className="absolute left-0 right-0 top-[15px] hidden h-px bg-border md:block" />
          {STEPS.map((step, index) => (
            <Reveal as="li" key={step.title} delay={index * 90} className="relative flex gap-4 md:block">
              <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border bg-background font-mono text-xs">
                {index + 1}
              </span>
              <div className="md:mt-5">
                <h3 className="text-sm font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
