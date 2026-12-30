import Image from "next/image";
import Link from "next/link";
import {
  LuArrowRight,
  LuActivity,
  LuDumbbell,
  LuFlame,
  LuSmile,
  LuTarget,
  LuTrophy,
} from "react-icons/lu";

import { IndustryLabel } from "@/components/industries/industry-icon";
import { RevealSection } from "@/components/motion/reveal-section";
import { routes } from "@/config/routes";
import type { ProjectSportTile } from "@/lib/api/projects";

function SportIcon({ slug }: { slug: string }) {
  const cls = "size-4 text-goplay-blue";
  switch (slug) {
    case "football":
    case "cricket":
      return <LuTrophy aria-hidden className={cls} />;
    case "basketball":
    case "tennis":
      return <LuTarget aria-hidden className={cls} />;
    case "running":
      return <LuActivity aria-hidden className={cls} />;
    case "play-areas":
      return <LuSmile aria-hidden className={cls} />;
    case "fitness":
      return <LuDumbbell aria-hidden className={cls} />;
    default:
      return <LuFlame aria-hidden className={cls} />;
  }
}

export function SportTiles({
  tiles,
}: {
  tiles: readonly ProjectSportTile[];
}) {
  if (tiles.length < 2) return null;

  return (
    <RevealSection
      aria-labelledby="prj-sports-heading"
      className="bg-[#F4F6F8] py-12 md:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <IndustryLabel>BROWSE BY SPORT</IndustryLabel>

        <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <h2
            id="prj-sports-heading"
            data-reveal="heading"
            className="text-[32px] leading-[1.08] font-semibold tracking-[-0.03em] text-goplay-ink lg:text-[44px]"
          >
            What do
            <br />
            you play?
          </h2>
          <p
            data-reveal="text"
            className="max-w-[340px] text-[15.5px] leading-[1.6] text-[#4A5B73]"
          >
            Pick a sport to see the grounds we built for it.
          </p>
        </div>

        {/* Desktop 4x2 grid; mobile horizontal scroll */}
        <div className="mt-9 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4 lg:gap-5 [&::-webkit-scrollbar]:hidden">
          {tiles.map((tile) => (
            <Link
              key={tile.slug}
              href={`${routes.public.projects}?sport=${encodeURIComponent(tile.slug)}`}
              data-reveal="card"
              className="group relative h-[170px] w-[200px] shrink-0 snap-start overflow-hidden rounded-[22px] bg-goplay-ink text-white sm:h-[220px] sm:w-auto lg:h-[250px] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-goplay-blue focus-visible:ring-offset-4"
            >
              <Image
                src={tile.image}
                alt={tile.imageAlt}
                fill
                sizes="(max-width: 640px) 200px, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1626]/82 via-[#0B1626]/18 to-[#0B1626]/20"
              />

              <span className="absolute top-4 left-4 flex size-9 items-center justify-center rounded-full bg-white shadow-sm">
                <SportIcon slug={tile.slug} />
              </span>

              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2">
                <span className="text-[20px] leading-tight font-semibold tracking-[-0.02em] text-white lg:text-[24px]">
                  {tile.name}
                </span>
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-goplay-ink transition-all duration-200 group-hover:bg-goplay-blue group-hover:text-white group-hover:-rotate-45"
                >
                  <LuArrowRight className="size-4" />
                </span>
              </div>
            </Link>
          ))}

          {/* Fixed blue "NOT LISTED?" tile */}
          <Link
            href={routes.public.quote}
            data-reveal="card"
            className="group flex h-[170px] w-[200px] shrink-0 snap-start flex-col justify-between rounded-[22px] bg-goplay-blue p-5 text-white transition-transform duration-200 hover:-translate-y-0.5 sm:h-[220px] sm:w-auto lg:h-[250px] lg:p-6"
          >
            <span className="text-[10.5px] font-bold tracking-[0.14em] text-white/75 uppercase">
              NOT LISTED?
            </span>
            <div>
              <p className="text-[20px] leading-[1.15] font-semibold tracking-[-0.02em] lg:text-[24px]">
                Tell us what
                <br />
                you play.
              </p>
              <span className="mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-bold text-white/95">
                <span>Free site visit</span>
                <LuArrowRight
                  aria-hidden
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-1"
                />
              </span>
            </div>
          </Link>
        </div>
      </div>
    </RevealSection>
  );
}
