import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { MediaImage } from "@/components/sections/media-image";
import type {
  CategoryCardData,
  IndustryCardData,
  ProductCardData,
  ProjectCardData,
  ServiceCardData,
} from "@/lib/api/public";

const card =
  "group flex h-full flex-col rounded-2xl border border-line bg-white p-3 transition hover:border-brand-blue/40 hover:shadow-md focus-within:ring-2 focus-within:ring-ring";

function CardBody({
  kicker,
  title,
  text,
}: {
  kicker?: string | null;
  title: string;
  text?: string | null;
}) {
  return (
    <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
      {kicker && (
        <p className="mb-1 text-xs font-semibold tracking-wider text-slate-brand uppercase">
          {kicker}
        </p>
      )}
      <h3 className="text-lg font-semibold text-ink group-hover:text-brand-blue">{title}</h3>
      {text && <p className="mt-2 line-clamp-3 text-sm text-slate-brand">{text}</p>}
    </div>
  );
}

export function CategoryCard({ item }: { item: CategoryCardData }) {
  return (
    <Link href={`/products/${item.slug}`} className={card}>
      <MediaImage media={item.image} alt={item.name} className="aspect-[4/3]" />
      <CardBody title={item.name} text={item.summary} />
    </Link>
  );
}

export function ProductCard({ item }: { item: ProductCardData }) {
  return (
    <Link href={`/products/${item.category_slug}/${item.slug}`} className={card}>
      <MediaImage media={item.image} alt={item.name} className="aspect-square" />
      <CardBody kicker={item.category_name} title={item.name} text={item.summary} />
    </Link>
  );
}

export function ServiceCard({ item }: { item: ServiceCardData }) {
  return (
    <Link href={`/services/${item.slug}`} className={card}>
      <MediaImage media={item.image} alt={item.name} className="aspect-[4/3]" />
      <CardBody kicker={item.group_label} title={item.name} text={item.summary} />
      <span className="flex items-center gap-1 px-2 pb-2 text-sm font-semibold text-brand-blue">
        Learn more <ArrowRight className="size-4" aria-hidden />
      </span>
    </Link>
  );
}

export function ProjectCard({ item }: { item: ProjectCardData }) {
  const meta = [item.location, item.year].filter(Boolean).join(" · ");
  return (
    <Link href={`/projects/${item.slug}`} className={card}>
      <MediaImage media={item.image} alt={item.title} className="aspect-[4/3]" />
      <CardBody kicker={item.industry} title={item.title} text={meta || null} />
    </Link>
  );
}

export function IndustryCard({ item }: { item: IndustryCardData }) {
  return (
    <Link href={`/industries/${item.slug}`} className={card}>
      <CardBody title={item.name} text={item.summary} />
    </Link>
  );
}

export function CardGrid({ children, cols = 3 }: { children: React.ReactNode; cols?: 3 | 4 }) {
  return (
    <div
      data-reveal="stagger"
      className={
        cols === 4
          ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          : "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      }
    >
      {children}
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-72 animate-pulse rounded-2xl bg-paper" />
      ))}
    </div>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-slate-brand">
      {children}
    </p>
  );
}
