"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { DevSampleText } from "@/components/shared/dev-sample-text";
import { DevTodoChip } from "@/components/shared/dev-todo-chip";
import type { ProjectCardItem } from "@/lib/api/projects";

import { ProjectCard } from "./project-card";

type ProjectsGridProps = {
  items: readonly ProjectCardItem[];
  total: number;
  page: number;
  per: number;
};

function ProjectsGridInner({ items, total, page }: ProjectsGridProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  if (items.length === 0) {
    return (
      <div className="rounded-[24px] border border-[#DCE2E8] bg-[#F5F7FA] px-6 py-16 text-center">
        <p className="text-[19px] font-semibold text-goplay-ink">
          No projects match these filters yet.
        </p>
        <p className="mt-2 text-[14.5px] text-[#5E6E82]">
          Try another sport, city or search word.
        </p>
        <button
          type="button"
          onClick={() => router.replace("/projects", { scroll: false })}
          className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-goplay-ink bg-white px-6 text-[14px] font-bold text-goplay-ink transition-colors hover:bg-goplay-ink hover:text-white"
        >
          Clear filters
        </button>
      </div>
    );
  }

  const hasMore = items.length < total;
  const hasSample = items.some((p) => p.isSample);

  function handleLoadMore() {
    const next = new URLSearchParams(searchParams.toString());
    next.set("page", String(page + 1));
    router.replace(`/projects?${next.toString()}`, { scroll: false });
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>

      {hasMore && (
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={handleLoadMore}
            className="inline-flex h-12 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-goplay-ink bg-white px-7 text-[14.5px] font-bold text-goplay-ink transition-colors hover:bg-goplay-ink hover:text-white"
          >
            Load more projects
          </button>
        </div>
      )}

      {hasSample && (
        <DevSampleText className="mt-8 block text-center text-[12px] text-[#64748B]">
          Sample projects
          <DevTodoChip label="TODO content" />
          <span className="ml-1.5">
            Real projects load from admin automatically once published.
          </span>
        </DevSampleText>
      )}
    </div>
  );
}

export function ProjectsGrid(props: ProjectsGridProps) {
  return (
    <Suspense fallback={null}>
      <ProjectsGridInner {...props} />
    </Suspense>
  );
}
