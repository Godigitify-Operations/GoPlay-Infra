import type { ProjectQuery, Schemas } from "@/lib/api/public";

/**
 * Filters as a plain GET form: works without JavaScript and every filtered
 * view has its own shareable URL.
 */
export function ProjectFilters({
  filters,
  current,
}: {
  filters: Schemas["ProjectFilters"];
  current: ProjectQuery;
}) {
  if (filters.sports.length + filters.industries.length + filters.locations.length === 0)
    return null;
  const select =
    "h-10 w-full rounded-md border border-input bg-white px-3 text-sm text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";
  return (
    <form method="get" action="/projects" className="mb-10 grid gap-4 sm:grid-cols-4 sm:items-end">
      <label className="space-y-1.5 text-sm font-medium text-ink">
        <span>Sport</span>
        <select name="sport" defaultValue={current.sport ?? ""} className={select}>
          <option value="">All sports</option>
          {filters.sports.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-1.5 text-sm font-medium text-ink">
        <span>Industry</span>
        <select name="industry" defaultValue={current.industry ?? ""} className={select}>
          <option value="">All industries</option>
          {filters.industries.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-1.5 text-sm font-medium text-ink">
        <span>Location</span>
        <select name="location" defaultValue={current.location ?? ""} className={select}>
          <option value="">All locations</option>
          {filters.locations.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="h-10 rounded-md bg-brand-blue px-4 text-sm font-medium text-white hover:bg-brand-blue/90"
      >
        Show projects
      </button>
    </form>
  );
}
