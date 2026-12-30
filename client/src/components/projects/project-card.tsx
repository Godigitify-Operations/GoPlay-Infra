import Image from "next/image";
import Link from "next/link";

import { StockPhotoTag } from "@/components/shared/stock-photo-tag";
import { routes } from "@/config/routes";
import type { ProjectCardItem } from "@/lib/api/projects";

export function ProjectCard({ project }: { project: ProjectCardItem }) {
  return (
    <article data-reveal="card" className="group">
      <Link
        href={routes.public.project(project.slug)}
        className="block rounded-[22px] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-goplay-blue focus-visible:ring-offset-4"
      >
        <div className="relative h-[220px] w-full overflow-hidden rounded-[22px] bg-[#EEF2F6] sm:h-[270px] lg:h-[310px]">
          <Image
            src={project.cover}
            alt={project.coverAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] motion-reduce:transition-none"
          />

          {/* Hover-to-before cross-fade */}
          {project.before && (
            <>
              <Image
                src={project.before}
                alt={project.beforeAlt || `Before ${project.name}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover opacity-0 transition-opacity duration-[600ms] ease-out group-hover:opacity-100 motion-reduce:hidden"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-4 left-4 z-10 rounded-full bg-white px-3 py-1 text-[10.5px] font-extrabold tracking-[0.12em] text-goplay-ink uppercase opacity-0 shadow-sm transition-opacity duration-300 group-hover:opacity-100 motion-reduce:hidden"
              >
                BEFORE
              </span>
            </>
          )}

          <StockPhotoTag src={project.cover} />

          {/* Hover round white "View project" bubble */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 z-10 hidden size-[100px] -translate-x-1/2 -translate-y-1/2 scale-75 items-center justify-center rounded-full bg-white px-3 text-center text-[12.5px] leading-tight font-bold text-goplay-ink opacity-0 shadow-[0_18px_40px_-14px_rgba(11,22,38,0.45)] transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 lg:flex motion-reduce:hidden"
          >
            View project
          </span>
        </div>

        {/* Meta line */}
        <div className="mt-3.5 flex items-center justify-between gap-3 text-[11.5px] font-bold tracking-[0.1em] text-[#64748B] uppercase">
          <span className="inline-flex min-w-0 items-center gap-2 truncate">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: project.industry.color }}
            />
            <span className="truncate">
              {`${project.no} · ${project.industry.short}`}
            </span>
          </span>
          <span className="shrink-0 tabular-nums">{project.handedOver}</span>
        </div>

        <h3 className="mt-2 text-[21px] leading-[1.2] font-semibold tracking-[-0.02em] text-goplay-ink transition-colors group-hover:text-goplay-blue">
          {project.name}
        </h3>

        <p className="mt-1.5 text-[14.5px] leading-[1.5] text-[#5E6E82]">
          <strong className="font-semibold text-goplay-ink">
            {project.city}.
          </strong>{" "}
          {project.tagline}
        </p>
      </Link>
    </article>
  );
}
