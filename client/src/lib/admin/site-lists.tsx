/**
 * The site lists edited in /admin/site/<list>: home sports, testimonials, client logos,
 * certifications, leadership, milestones and industry packages. One config each; the
 * list and edit pages are shared. Uploads go to the list's page/section folder.
 */
import type { ReactNode } from "react";
import type { FieldValues } from "react-hook-form";
import type { z } from "zod";

import {
  NumberField,
  RowsField,
  SelectField,
  SwitchField,
  TextField,
} from "@/components/admin/fields";
import { MediaField, type Media } from "@/components/admin/media";
import type { Schemas } from "@/lib/admin/api";
import {
  certificationSchema,
  clientLogoSchema,
  fromRows,
  homeSportSchema,
  industryPackageSchema,
  leaderSchema,
  milestoneSchema,
  testimonialSchema,
  toRows,
} from "@/lib/admin/schemas";
import { mediaFolder } from "@/lib/media-folders";

type Options = Schemas["AdminOptions"];
export type SiteRow = { id: number; status: string; sort_order: number; updated_at: string };

export type SiteListConfig<T extends SiteRow = SiteRow> = {
  path: SiteListPath;
  title: string;
  singular: string;
  description: string;
  schema: z.ZodType<FieldValues, FieldValues>;
  /** Folder for this item's uploads (sections are added by each field). */
  folder: (values: FieldValues, options: Options) => string | null;
  defaults: (item: T | undefined, options: Options) => FieldValues;
  toBody?: (values: FieldValues) => FieldValues;
  label: (item: T) => string;
  detail?: (item: T, options: Options) => string | null | undefined;
  thumb?: (item: T) => Media | null | undefined;
  fields: (props: { item: T | undefined; options: Options }) => ReactNode;
};

export type SiteListPath =
  | "home-sports"
  | "testimonials"
  | "client-logos"
  | "certifications"
  | "leaders"
  | "milestones"
  | "industry-packages";

const byId = (list: { id: number; name: string }[], id: number | null | undefined) =>
  id ? (list.find((o) => o.id === id)?.name ?? null) : null;

const choices = (list: { id: number; name: string }[]) =>
  list.map((o) => ({ value: String(o.id), label: o.name }));

const base = <T extends SiteRow>(item: T | undefined) => ({
  status: item?.status ?? "draft",
  sort_order: item?.sort_order ?? 0,
});

function define<T extends SiteRow>(config: SiteListConfig<T>): SiteListConfig {
  return config as unknown as SiteListConfig;
}

type HomeSport = Schemas["HomeSportOut"];
type Testimonial = Schemas["TestimonialOut"];
type ClientLogo = Schemas["ClientLogoOut"];
type Certification = Schemas["CertificationOut"];
type Leader = Schemas["LeaderOut"];
type Milestone = Schemas["MilestoneOut"];
type IndustryPackage = Schemas["IndustryPackageOut"];

export const SITE_LISTS: Record<SiteListPath, SiteListConfig> = {
  "home-sports": define<HomeSport>({
    path: "home-sports",
    title: "Home sports",
    singular: "sport",
    description: "The main sports on the home page (8 photos), each linking to its products.",
    schema: homeSportSchema,
    folder: () => "home",
    defaults: (s) => ({
      ...base(s),
      name: s?.name ?? "",
      category_id: s?.category_id ?? null,
      image_id: s?.image?.id ?? null,
    }),
    label: (s) => s.name,
    detail: (s, o) => byId(o.categories, s.category_id),
    thumb: (s) => s.image,
    fields: ({ item, options }) => (
      <>
        <TextField name="name" label="Sport" placeholder="e.g. Cricket" />
        <SelectField
          name="category_id"
          label="Links to products"
          numeric
          allowNone="No link"
          choices={options.categories.map((c) => ({
            value: String(c.id),
            label: c.name,
            group: c.group,
          }))}
        />
        <MediaField
          name="image_id"
          section="sports"
          label="Photo"
          accept="image"
          initial={item?.image}
        />
      </>
    ),
  }),

  testimonials: define<Testimonial>({
    path: "testimonials",
    title: "Testimonials",
    singular: "testimonial",
    description: "Client quotes for the home page, and for their project or industry page.",
    schema: testimonialSchema,
    folder: () => "home",
    defaults: (t) => ({
      ...base(t),
      name: t?.name ?? "",
      role: t?.role ?? null,
      organisation: t?.organisation ?? null,
      quote: t?.quote ?? "",
      rating: t?.rating ?? null,
      photo_id: t?.photo?.id ?? null,
      project_id: t?.project_id ?? null,
      industry_id: t?.industry_id ?? null,
      show_on_home: t?.show_on_home ?? false,
    }),
    label: (t) => t.name,
    detail: (t) => [t.role, t.organisation].filter(Boolean).join(", ") || null,
    thumb: (t) => t.photo,
    fields: ({ item, options }) => (
      <>
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField name="name" label="Name" />
          <TextField name="role" label="Role" placeholder="e.g. Principal" />
          <TextField name="organisation" label="Organisation" />
        </div>
        <TextField name="quote" label="Quote" multiline rows={4} />
        <NumberField name="rating" label="Rating (1 to 5)" nullable />
        <MediaField
          name="photo_id"
          section="testimonials"
          label="Photo"
          accept="image"
          initial={item?.photo}
        />
        <SwitchField name="show_on_home" label="Show on the home page" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            name="project_id"
            label="Project"
            numeric
            allowNone="None"
            choices={choices(options.projects)}
            hint="Also shown on this project's page."
          />
          <SelectField
            name="industry_id"
            label="Industry"
            numeric
            allowNone="None"
            choices={choices(options.industries)}
            hint="Also shown on this industry's page."
          />
        </div>
      </>
    ),
  }),

  "client-logos": define<ClientLogo>({
    path: "client-logos",
    title: "Client logos",
    singular: "client",
    description: "Logos on the home page (6 to 12). Use only with the client's permission.",
    schema: clientLogoSchema,
    folder: () => "home",
    defaults: (c) => ({
      ...base(c),
      name: c?.name ?? "",
      logo_id: c?.logo?.id ?? null,
      website_url: c?.website_url ?? null,
    }),
    label: (c) => c.name,
    thumb: (c) => c.logo,
    fields: ({ item }) => (
      <>
        <TextField name="name" label="Client name" />
        <MediaField
          name="logo_id"
          section="clients"
          label="Logo"
          accept="image"
          initial={item?.logo}
        />
        <TextField name="website_url" label="Website" placeholder="https://..." />
      </>
    ),
  }),

  certifications: define<Certification>({
    path: "certifications",
    title: "Certifications",
    singular: "certification",
    description:
      "Shown on the home and About pages. A claim is published only with its certificate.",
    schema: certificationSchema,
    folder: () => "home",
    defaults: (c) => ({
      ...base(c),
      name: c?.name ?? "",
      issuer: c?.issuer ?? null,
      summary: c?.summary ?? null,
      image_id: c?.image?.id ?? null,
      document_id: c?.document?.id ?? null,
    }),
    label: (c) => c.name,
    detail: (c) => c.issuer,
    thumb: (c) => c.image,
    fields: ({ item }) => (
      <>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="name" label="Name" placeholder="e.g. ISO 9001:2015" />
          <TextField name="issuer" label="Issued by" />
        </div>
        <TextField name="summary" label="What it means" multiline rows={3} />
        <div className="grid gap-4 sm:grid-cols-2">
          <MediaField
            name="image_id"
            section="certifications"
            label="Badge or certificate image"
            accept="image"
            initial={item?.image}
          />
          <MediaField
            name="document_id"
            section="certifications"
            label="Certificate PDF"
            accept="document"
            initial={item?.document}
          />
        </div>
      </>
    ),
  }),

  leaders: define<Leader>({
    path: "leaders",
    title: "Leadership",
    singular: "person",
    description: "The leadership team on the About page (4 to 6 people).",
    schema: leaderSchema,
    folder: () => "about",
    defaults: (p) => ({
      ...base(p),
      name: p?.name ?? "",
      role: p?.role ?? "",
      bio: p?.bio ?? null,
      photo_id: p?.photo?.id ?? null,
      linkedin_url: p?.linkedin_url ?? null,
    }),
    label: (p) => p.name,
    detail: (p) => p.role,
    thumb: (p) => p.photo,
    fields: ({ item }) => (
      <>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="name" label="Name" />
          <TextField name="role" label="Role" placeholder="e.g. Founder and CEO" />
        </div>
        <TextField name="bio" label="Short bio" multiline rows={4} />
        <MediaField
          name="photo_id"
          section="leadership"
          label="Photo"
          accept="image"
          initial={item?.photo}
        />
        <TextField name="linkedin_url" label="LinkedIn" placeholder="https://linkedin.com/in/..." />
      </>
    ),
  }),

  milestones: define<Milestone>({
    path: "milestones",
    title: "Milestones",
    singular: "milestone",
    description: "The timeline on the About page, shown by year.",
    schema: milestoneSchema,
    folder: () => "about",
    defaults: (m) => ({
      ...base(m),
      year: m?.year ?? new Date().getFullYear(),
      title: m?.title ?? "",
      text: m?.text ?? null,
      image_id: m?.image?.id ?? null,
    }),
    label: (m) => `${m.year} · ${m.title}`,
    thumb: (m) => m.image,
    fields: ({ item }) => (
      <>
        <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
          <NumberField name="year" label="Year" />
          <TextField name="title" label="Title" placeholder="e.g. 100th project handed over" />
        </div>
        <TextField name="text" label="Details" multiline rows={3} />
        <MediaField
          name="image_id"
          section="milestones"
          label="Photo"
          accept="image"
          initial={item?.image}
        />
      </>
    ),
  }),

  "industry-packages": define<IndustryPackage>({
    path: "industry-packages",
    title: "Industry packages",
    singular: "package",
    description: "Packages on each industry page, e.g. a starter playground for schools.",
    schema: industryPackageSchema,
    folder: (v, o) =>
      mediaFolder("industries", o.industries.find((i) => i.id === v.industry_id)?.slug),
    defaults: (k, o) => ({
      ...base(k),
      industry_id: k?.industry_id ?? o.industries[0]?.id ?? 0,
      name: k?.name ?? "",
      summary: k?.summary ?? null,
      items: toRows(k?.items ?? []),
      image_id: k?.image?.id ?? null,
    }),
    toBody: ({ items, ...rest }) => ({ ...rest, items: fromRows(items as { value: string }[]) }),
    label: (k) => k.name,
    detail: (k, o) => byId(o.industries, k.industry_id),
    thumb: (k) => k.image,
    fields: ({ item, options }) => (
      <>
        <SelectField
          name="industry_id"
          label="Industry"
          numeric
          choices={choices(options.industries)}
        />
        <TextField name="name" label="Package name" placeholder="e.g. School playground starter" />
        <TextField name="summary" label="Summary" multiline rows={3} />
        <RowsField
          name="items"
          label="What's included"
          addLabel="Add item"
          columns={[{ key: "value", label: "e.g. 2 swings and 1 slide" }]}
        />
        <MediaField
          name="image_id"
          section="packages"
          label="Photo"
          accept="image"
          initial={item?.image}
        />
      </>
    ),
  }),
};

export function siteList(path: string): SiteListConfig | null {
  return path in SITE_LISTS ? SITE_LISTS[path as SiteListPath] : null;
}
