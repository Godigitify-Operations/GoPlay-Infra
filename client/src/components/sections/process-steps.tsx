import { Section } from "@/components/sections/section";
import { processCopy } from "@/content/en/pages";

export function ProcessSteps({ muted }: { muted?: boolean }) {
  return (
    <Section title={processCopy.title} muted={muted}>
      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
        {processCopy.steps.map((step, index) => (
          <li key={step.title} className="flex flex-col gap-2">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
              {index + 1}
            </span>
            <h3 className="text-lg font-semibold">{step.title}</h3>
            <p className="text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
