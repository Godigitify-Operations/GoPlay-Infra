import "server-only";

import type { components } from "@/lib/api/client";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";

import { api } from "@/lib/api/server";

/**
 * Data for the public website. Every read is cached ("use cache") and tagged, and
 * the API's worker calls /api/revalidate with the tag after an admin edit, so pages
 * update within seconds while visitors are served from the cache.
 *
 * Tags match server/app/services/jobs.py.
 */
export const TAGS = {
  catalogue: "catalogue", // categories, products, services, industries, projects, menu
  content: "content", // pages and FAQs
  redirects: "redirects",
  site: "site", // site settings, home sections, About page
} as const;

export type Schemas = components["schemas"];
export type Menu = Schemas["MenuOut"];
export type PublicMedia = Schemas["PublicMedia"];
export type PublicSeo = Schemas["PublicSeo"];
export type ProductCardData = Schemas["ProductCard"];
export type ServiceCardData = Schemas["ServiceCard"];
export type CategoryCardData = Schemas["CategoryCard"];
export type ProjectCardData = Schemas["ProjectCard"];
export type IndustryCardData = Schemas["IndustryCard"];
export type FaqData = Schemas["Faq"];
export type SiteData = Schemas["PublicSite"];
export type TestimonialData = Schemas["PublicTestimonial"];
export type CertificationData = Schemas["PublicCertification"];

/**
 * CI builds the site without a running API (BUILD_WITHOUT_API=1). Then API data is
 * left out of the build output and fetched on the first request instead. Every
 * component that reads data sits inside <Suspense>, so this is allowed.
 */
async function dataReady(): Promise<void> {
  if (process.env.BUILD_WITHOUT_API === "1") await connection();
}

type Result<T> = { data?: T; error?: unknown; response: Response };

/** The data, or null for a 404. Anything else is an error (shown by error.tsx, not cached). */
function orNull<T>({ data, error, response }: Result<T>): T | null {
  if (response.status === 404) return null;
  if (error !== undefined || data === undefined) {
    throw new Error(`API ${response.status} for ${response.url}`);
  }
  return data;
}

function required<T>(result: Result<T>): T {
  const data = orNull(result);
  if (data === null) throw new Error(`API 404 for ${result.response.url}`);
  return data;
}

// --- Catalogue ----------------------------------------------------------------------

async function menu() {
  "use cache";
  cacheTag(TAGS.catalogue);
  cacheLife("days");
  return required(await api.GET("/api/public/menu"));
}

async function home() {
  "use cache";
  cacheTag(TAGS.catalogue);
  cacheLife("days");
  return required(await api.GET("/api/public/home"));
}

async function categories() {
  "use cache";
  cacheTag(TAGS.catalogue);
  cacheLife("days");
  return required(await api.GET("/api/public/categories"));
}

async function category(slug: string) {
  "use cache";
  cacheTag(TAGS.catalogue);
  cacheLife("days");
  return orNull(await api.GET("/api/public/categories/{slug}", { params: { path: { slug } } }));
}

async function product(categorySlug: string, slug: string) {
  "use cache";
  cacheTag(TAGS.catalogue);
  cacheLife("days");
  return orNull(
    await api.GET("/api/public/categories/{category_slug}/products/{slug}", {
      params: { path: { category_slug: categorySlug, slug } },
    }),
  );
}

async function services() {
  "use cache";
  cacheTag(TAGS.catalogue);
  cacheLife("days");
  return required(await api.GET("/api/public/services"));
}

async function service(slug: string) {
  "use cache";
  cacheTag(TAGS.catalogue);
  cacheLife("days");
  return orNull(await api.GET("/api/public/services/{slug}", { params: { path: { slug } } }));
}

export type ProjectQuery = { sport?: string; industry?: string; location?: string; page?: number };

async function projects(query: ProjectQuery) {
  "use cache";
  cacheTag(TAGS.catalogue);
  cacheLife("days");
  return required(await api.GET("/api/public/projects", { params: { query } }));
}

async function project(slug: string) {
  "use cache";
  cacheTag(TAGS.catalogue);
  cacheLife("days");
  return orNull(await api.GET("/api/public/projects/{slug}", { params: { path: { slug } } }));
}

async function industries() {
  "use cache";
  cacheTag(TAGS.catalogue);
  cacheLife("days");
  return required(await api.GET("/api/public/industries"));
}

async function industry(slug: string) {
  "use cache";
  cacheTag(TAGS.catalogue);
  cacheLife("days");
  return orNull(await api.GET("/api/public/industries/{slug}", { params: { path: { slug } } }));
}

// --- Content ------------------------------------------------------------------------

async function page(slug: string) {
  "use cache";
  cacheTag(TAGS.content);
  cacheLife("days");
  return orNull(await api.GET("/api/public/pages/{slug}", { params: { path: { slug } } }));
}

async function faqs() {
  "use cache";
  cacheTag(TAGS.content);
  cacheLife("days");
  return required(await api.GET("/api/public/faqs"));
}

// --- Site ---------------------------------------------------------------------------

async function site() {
  "use cache";
  cacheTag(TAGS.site);
  cacheLife("days");
  return required(await api.GET("/api/public/site"));
}

async function homeSections() {
  "use cache";
  cacheTag(TAGS.site);
  cacheLife("days");
  return required(await api.GET("/api/public/home/sections"));
}

async function about() {
  "use cache";
  cacheTag(TAGS.site);
  cacheLife("days");
  return required(await api.GET("/api/public/about"));
}

/** Wrap each cached reader so CI builds without an API defer it to request time. */
function reader<A extends unknown[], R>(fn: (...args: A) => Promise<R>) {
  return async (...args: A): Promise<R> => {
    await dataReady();
    return fn(...args);
  };
}

export const getMenu = reader(menu);
export const getHome = reader(home);
export const getCategories = reader(categories);
export const getCategory = reader(category);
export const getProduct = reader(product);
export const getServices = reader(services);
export const getService = reader(service);
export const getProjects = reader(projects);
export const getProject = reader(project);
export const getIndustries = reader(industries);
export const getIndustry = reader(industry);
export const getPage = reader(page);
export const getFaqs = reader(faqs);
export const getSite = reader(site);
export const getHomeSections = reader(homeSections);
export const getAbout = reader(about);
