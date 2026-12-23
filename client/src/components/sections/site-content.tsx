import { cn } from "@/lib/utils";
import { Download, FileText, MessageCircle, Quote, Star } from "lucide-react";
import Image from "next/image";

import { MediaImage } from "@/components/sections/media-image";
import { Section, SectionHeading } from "@/components/layout/section";
import type {
  CertificationData,
  PublicMedia,
  Schemas,
  SiteData,
  TestimonialData,
} from "@/lib/api/public";
import { whatsappHref, youtubeEmbed } from "@/lib/site";

/** Sections filled from Admin > Site and Admin > Settings. Each renders nothing when empty. */

type PublicFile = Schemas["PublicFile"];

export function Rating({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5", className)} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          aria-hidden
          className={cn(
            "size-4",
            i <= Math.round(value) ? "fill-brand-yellow text-brand-yellow" : "text-line",
          )}
        />
      ))}
    </span>
  );
}

export function TestimonialCard({ item }: { item: TestimonialData }) {
  const by = [item.role, item.organisation].filter(Boolean).join(", ");
  return (
    <figure className="flex h-full flex-col rounded-2xl border border-line bg-white p-6">
      <Quote className="size-7 text-brand-blue" aria-hidden />
      {item.rating ? <Rating value={item.rating} className="mt-4" /> : null}
      <blockquote className="mt-3 flex-1 text-ink">{item.quote}</blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        {item.photo?.type === "image" && (
          <MediaImage
            media={item.photo}
            alt={item.name}
            className="size-11 shrink-0 rounded-full"
            sizes="44px"
          />
        )}
        <span>
          <span className="block font-semibold text-ink">{item.name}</span>
          {by && <span className="block text-sm text-slate-brand">{by}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

export function TestimonialsSection({
  items,
  tone = "paper",
  title = "What our clients say",
}: {
  items: TestimonialData[];
  tone?: "white" | "paper";
  title?: string;
}) {
  if (items.length === 0) return null;
  return (
    <Section tone={tone}>
      <SectionHeading eyebrow="Testimonials" title={title} />
      <div data-reveal="stagger" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((t) => (
          <TestimonialCard key={`${t.name}-${t.quote.slice(0, 20)}`} item={t} />
        ))}
      </div>
    </Section>
  );
}

export function CertificationsSection({
  items,
  tone = "white",
}: {
  items: CertificationData[];
  tone?: "white" | "paper";
}) {
  if (items.length === 0) return null;
  return (
    <Section tone={tone}>
      <SectionHeading
        eyebrow="Certifications"
        title="Tested, certified, verified"
        intro="Only certifications we hold and can show are listed here."
      />
      <ul data-reveal="stagger" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((c) => (
          <li key={c.name} className="flex flex-col rounded-2xl border border-line bg-white p-5">
            {c.image?.type === "image" && (
              <div className="relative mb-4 h-20">
                <Image
                  src={c.image.url}
                  alt={c.image.alt ?? c.name}
                  fill
                  sizes="200px"
                  className="object-contain object-left"
                />
              </div>
            )}
            <p className="font-semibold text-ink">{c.name}</p>
            {c.issuer && <p className="text-sm text-slate-brand">{c.issuer}</p>}
            {c.summary && <p className="mt-2 text-sm text-slate-brand">{c.summary}</p>}
            {c.document && (
              <FileLink file={c.document} label="View certificate" className="mt-auto pt-4" />
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function ClientLogos({
  items,
}: {
  items: { name: string; logo: PublicMedia | null; website_url: string | null }[];
}) {
  const shown = items.filter((c) => c.logo?.type === "image");
  if (shown.length === 0) return null;
  return (
    <section className="border-y border-line bg-white py-10">
      <div className="mx-auto max-w-[87rem] px-4 sm:px-6 lg:px-8">
        <p className="mb-6 text-center text-xs font-bold tracking-widest text-slate-brand uppercase">
          Trusted by
        </p>
        <ul
          data-reveal="stagger"
          className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6"
        >
          {shown.map((c) => {
            const img = (
              <span className="relative block h-12 w-32">
                <Image
                  src={c.logo!.url}
                  alt={c.name}
                  fill
                  sizes="128px"
                  className="object-contain grayscale transition hover:grayscale-0"
                />
              </span>
            );
            return (
              <li key={c.name}>
                {c.website_url ? (
                  <a href={c.website_url} target="_blank" rel="noreferrer" title={c.name}>
                    {img}
                  </a>
                ) : (
                  img
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Numbers from Admin > Settings. Any number not filled in is left out. */
export function StatsStrip({ site }: { site: SiteData | null }) {
  if (!site) return null;
  const stats = [
    { value: site.years_experience, suffix: "+", label: "Years of experience" },
    { value: site.projects_completed, suffix: "+", label: "Projects completed" },
    { value: site.states_covered, suffix: "", label: "States covered" },
    { value: site.sports_categories || null, suffix: "", label: "Sports and play categories" },
  ].filter((s): s is { value: number; suffix: string; label: string } => !!s.value);
  const rating = site.google_rating ? Number(site.google_rating) : null;
  // One lonely number looks unfinished: wait until there are at least two.
  if (stats.length + (rating ? 1 : 0) < 2) return null;
  return (
    <section className="bg-brand-blue py-10 text-white">
      <div className="mx-auto grid max-w-[87rem] grid-cols-2 gap-8 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
        {stats.map((s) => (
          <div key={s.label}>
            <p className="text-4xl font-bold tracking-tight">
              <span data-reveal="count" data-count={s.value} data-suffix={s.suffix}>
                {s.value.toLocaleString("en-IN")}
                {s.suffix}
              </span>
            </p>
            <p className="mt-1 text-sm text-white/80">{s.label}</p>
          </div>
        ))}
        {rating ? (
          <div>
            <p className="flex items-center gap-2 text-4xl font-bold tracking-tight">
              {rating.toFixed(1)}
              <Star className="size-7 fill-brand-yellow text-brand-yellow" aria-hidden />
            </p>
            <p className="mt-1 text-sm text-white/80">
              {site.google_reviews_url ? (
                <a
                  href={site.google_reviews_url}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-4 hover:text-white"
                >
                  Google rating
                  {site.google_review_count
                    ? `, ${site.google_review_count.toLocaleString("en-IN")} reviews`
                    : ""}
                </a>
              ) : (
                "Google rating"
              )}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function fileSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** A download link for a PDF from the media library. */
export function FileLink({
  file,
  label,
  className,
}: {
  file: PublicFile;
  label: string;
  className?: string;
}) {
  return (
    <a
      href={file.url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "inline-flex items-center gap-2 text-sm font-semibold text-brand-blue hover:underline",
        className,
      )}
    >
      <Download className="size-4" aria-hidden />
      {label}
      {file.size_bytes ? (
        <span className="font-normal text-slate-brand">({fileSize(file.size_bytes)})</span>
      ) : null}
    </a>
  );
}

/** A larger download card, for a brochure or catalogue. */
export function DownloadCard({
  file,
  title,
  text,
}: {
  file: PublicFile;
  title: string;
  text: string;
}) {
  return (
    <a
      href={file.url}
      target="_blank"
      rel="noreferrer"
      className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-5 hover:border-brand-blue"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-blue text-white">
        <FileText className="size-6" aria-hidden />
      </span>
      <span className="flex-1">
        <span className="block font-semibold text-ink group-hover:text-brand-blue">{title}</span>
        <span className="block text-sm text-slate-brand">
          {text}
          {file.size_bytes ? ` · PDF, ${fileSize(file.size_bytes)}` : ""}
        </span>
      </span>
      <Download className="size-5 text-brand-blue" aria-hidden />
    </a>
  );
}

/** An uploaded video, or else a YouTube link shown through youtube-nocookie. */
export function VideoBlock({
  video,
  url,
  title,
}: {
  video: PublicMedia | null;
  url: string | null;
  title: string;
}) {
  if (video?.type === "video") {
    return (
      <video
        controls
        preload="metadata"
        className="aspect-video w-full rounded-2xl bg-ink"
        aria-label={title}
      >
        <source src={video.url} />
      </video>
    );
  }
  const embed = youtubeEmbed(url);
  if (!embed) return null;
  return (
    <iframe
      src={embed}
      title={title}
      loading="lazy"
      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
      className="aspect-video w-full rounded-2xl bg-ink"
    />
  );
}

/** Image grid for galleries that are not the page's main gallery (applications, team, office). */
export function PhotoGrid({ items, alt }: { items: PublicMedia[]; alt: string }) {
  const images = items.filter((m) => m.type === "image");
  if (images.length === 0) return null;
  return (
    <div data-reveal="stagger" className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
      {images.map((m, i) => (
        <MediaImage
          key={m.url}
          media={m}
          alt={`${alt}, photo ${i + 1}`}
          className="aspect-[4/3]"
          sizes="(min-width: 1024px) 25vw, 50vw"
        />
      ))}
    </div>
  );
}

/** Floating WhatsApp button, bottom right, when a WhatsApp number is set. */
export function WhatsAppButton({ number }: { number: string | null | undefined }) {
  if (!number) return null;
  return (
    <a
      href={whatsappHref(number, "Hi GoPlay Infra, I would like to know more.")}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed right-5 bottom-5 z-40 flex size-14 items-center justify-center rounded-full bg-brand-green text-white shadow-lg ring-4 ring-white transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
    >
      <MessageCircle className="size-7" aria-hidden />
    </a>
  );
}
