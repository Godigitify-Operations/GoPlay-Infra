import Image from "next/image";

import { RevealSection } from "@/components/motion/reveal-section";

import { IndustryLabel } from "./industry-icon";

const HOW_IT_WORKS_STEPS = [
  {
    num: "01",
    title: "Free site visit",
    line: "We measure, check the base and listen.",
    image: "/images/home/athletics-before.jpg",
    alt: "Open sports ground measured during a site visit",
  },
  {
    num: "02",
    title: "Design and quote",
    line: "Drawing, surface and a written quote.",
    image: "/images/home/badminton-after.jpg",
    alt: "Clean court layout and crisp surface markings",
  },
  {
    num: "03",
    title: "Build",
    line: "Our own crew, photo updates at each stage.",
    image: "/images/home/football-after.jpg",
    alt: "Completed artificial turf football ground installation",
  },
  {
    num: "04",
    title: "Care",
    line: "Care sheet, warranty and yearly checks.",
    image: "/images/home/goplay-court-after.jpg",
    alt: "Finished multi-sport court maintained for daily play",
  },
] as const;

export function HubProcess() {
  return (
    <RevealSection
      aria-labelledby="ind-process-heading"
      className="flex items-center bg-[#F4F6F8] py-16 md:py-20 lg:min-h-[72svh] lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <IndustryLabel>How it works</IndustryLabel>

        <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <h2
            id="ind-process-heading"
            data-reveal="heading"
            className="text-[32px] leading-[1.06] font-semibold tracking-[-0.035em] text-goplay-ink sm:text-[40px] lg:text-[48px]"
          >
            Same care,
            <br />
            every project.
          </h2>
          <p
            data-reveal="text"
            className="max-w-[360px] text-[15.5px] leading-relaxed text-[#5E6E82]"
          >
            Whoever you are, the steps stay the same. Only the plan changes to
            fit your ground.
          </p>
        </div>

        {/* Desktop 4-col grid; mobile horizontal scroll */}
        <div className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] sm:grid sm:grid-cols-2 sm:overflow-visible lg:mt-12 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <article
              key={step.num}
              data-reveal="card"
              className="group w-[260px] shrink-0 snap-start sm:w-auto"
            >
              <div className="relative h-[220px] w-full overflow-hidden rounded-[22px] bg-goplay-ink sm:h-[260px] lg:h-[300px]">
                <Image
                  src={step.image}
                  alt={step.alt}
                  fill
                  sizes="(max-width: 640px) 260px, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1626]/78 via-[#0B1626]/10 to-transparent"
                />
                <span className="absolute bottom-4 left-5 text-[42px] leading-none font-semibold tracking-[-0.04em] text-white tabular-nums lg:text-[52px]">
                  {step.num}
                </span>
              </div>
              <h3 className="mt-4 text-[19px] font-semibold tracking-[-0.02em] text-goplay-ink">
                {step.title}
              </h3>
              <p className="mt-1 text-[14.5px] leading-relaxed text-[#5E6E82]">
                {step.line}
              </p>
            </article>
          ))}
        </div>
      </div>
    </RevealSection>
  );
}
