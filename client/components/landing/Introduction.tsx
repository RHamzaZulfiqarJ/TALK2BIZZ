import { Reveal } from "@/components/ui/reveal";

const POINTS = [
  {
    title: "Find",
    text: "Choose a business type and a city. Every business found is saved as a lead you can review.",
  },
  {
    title: "Review",
    text: "See what each business already has online and where it could use help. Shortlist the good fits.",
  },
  {
    title: "Talk",
    text: "Call shortlisted businesses in everyday Urdu with familiar English terms, and keep notes of every call.",
  },
];

export default function Introduction() {
  return (
    <section id="about" className="scroll-mt-16 border-t">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">What it does</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            One place for finding, reviewing and calling businesses.
          </h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            Outreach usually means scattered spreadsheets, call notes in different places and forgotten follow-ups.
            TALK2BIZZ keeps the whole process in one workspace.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {POINTS.map((point, index) => (
            <Reveal key={point.title} delay={index * 100}>
              <p className="font-mono text-sm text-muted-foreground">0{index + 1}</p>
              <h3 className="mt-3 text-lg font-semibold tracking-tight">{point.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{point.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
