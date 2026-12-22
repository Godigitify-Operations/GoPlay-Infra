import { Handshake, PencilRuler, ShieldCheck, Wrench } from "lucide-react";

import { IconTile } from "@/components/sections/icon-tile";
import { Section, SectionHeading } from "@/components/layout/section";

// From the website design. TODO(content): the two marked points need the client's facts.
const REASONS = [
  {
    icon: Handshake,
    title: "One partner, start to finish",
    text: "Site survey, design, supply, installation and handover.",
  },
  {
    icon: ShieldCheck,
    title: "Safety-first materials",
    text: "TODO(content): the safety standards GoPlay Infra follows.",
  },
  {
    icon: PencilRuler,
    title: "Designed for your site",
    text: "Layouts planned around your space, users and budget.",
  },
  {
    icon: Wrench,
    title: "Support after handover",
    text: "TODO(content): warranty and maintenance terms.",
  },
];

export const PROCESS = [
  "Consultation",
  "Site survey and design",
  "Quote and approval",
  "Manufacture and install",
  "Handover and support",
];

export function WhyUs() {
  return (
    <Section tone="blue">
      <SectionHeading eyebrow="Why GoPlay Infra" title="Why clients choose us" inverted />
      <div data-reveal="stagger" className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {REASONS.map((r) => (
          <div key={r.title}>
            <IconTile icon={r.icon} tone="yellow" className="mb-4" />
            <h3 className="text-xl font-semibold">{r.title}</h3>
            <p className="mt-2 text-base text-white/80">{r.text}</p>
          </div>
        ))}
      </div>
      <OurProcess inverted />
    </Section>
  );
}

export function OurProcess({ inverted = false }: { inverted?: boolean }) {
  return (
    <div className={inverted ? "mt-14" : undefined}>
      <h3
        className={inverted ? "mb-6 text-h3 font-semibold" : "mb-6 text-h3 font-semibold text-ink"}
      >
        Our process
      </h3>
      <ol data-reveal="stagger" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {PROCESS.map((step, i) => (
          <li
            key={step}
            className={
              inverted
                ? "rounded-xl border border-white/15 bg-white/5 p-5"
                : "rounded-xl border border-line bg-white p-5"
            }
          >
            <span
              className={
                inverted
                  ? "text-2xl font-bold text-brand-yellow"
                  : "text-2xl font-bold text-brand-blue"
              }
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <p className={inverted ? "mt-2 font-semibold" : "mt-2 font-semibold text-ink"}>
              {step}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
