import Link from "next/link";

import { routes } from "@/config/routes";
import type { ProjectCityChip } from "@/lib/api/projects";

export function ProjectsCities({
  cities,
}: {
  cities: readonly ProjectCityChip[];
}) {
  if (cities.length < 3) return null;

  const loop = [...cities, ...cities];

  return (
    <div
      aria-label="Cities we have built in"
      className="group overflow-hidden border-b border-[#DCE2E8] bg-white pt-6 pb-8"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <p className="text-[11px] font-bold tracking-[0.14em] text-[#8A96A5] uppercase">
          WE HAVE BUILT IN
        </p>
      </div>

      <div className="relative mt-3 overflow-hidden [mask-image:linear-gradient(90deg,transparent_0%,#000_8%,#000_92%,transparent_100%)]">
        <ul className="prj-cities-marquee flex w-max items-center gap-6 px-4 group-hover:[animation-play-state:paused] sm:gap-8">
          {loop.map((city, idx) => (
            <li
              key={`${city.slug}-${idx}`}
              className="flex shrink-0 items-center gap-6 sm:gap-8"
            >
              <Link
                href={`${routes.public.projects}?city=${encodeURIComponent(city.slug)}`}
                className="text-[32px] leading-none font-semibold tracking-[-0.03em] text-[#C9D2DC] transition-colors duration-200 hover:text-goplay-ink sm:text-[46px] lg:text-[56px]"
              >
                {city.name}
              </Link>
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full bg-goplay-blue"
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
