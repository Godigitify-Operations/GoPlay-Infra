"use client";

import { useQuery } from "@tanstack/react-query";

import { EntityForm, Section } from "@/components/admin/entity-form";
import { NumberField, TextField } from "@/components/admin/fields";
import { FormLoading } from "@/components/admin/form-loading";
import { GalleryField, MediaField, MediaFolderScope } from "@/components/admin/media";
import { adminApi, unwrap } from "@/lib/admin/api";
import { siteSettingsSchema, type SiteSettingsValues } from "@/lib/admin/schemas";

const fixed = (folder: string) => () => folder;

/** One form for the details every page uses: logo, contact, social links, stats, Home and About. */
export default function SiteSettingsPage() {
  const settings = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: () => unwrap(adminApi.GET("/api/admin/settings")),
  });
  if (!settings.data) return <FormLoading error={settings.error} />;

  const s = settings.data;
  const defaults: SiteSettingsValues = {
    logo_id: s.logo?.id ?? null,
    logo_dark_id: s.logo_dark?.id ?? null,
    phone: s.phone,
    whatsapp: s.whatsapp,
    email: s.email,
    address: s.address,
    hours: s.hours,
    map_url: s.map_url,
    gstin: s.gstin,
    facebook_url: s.facebook_url,
    instagram_url: s.instagram_url,
    linkedin_url: s.linkedin_url,
    youtube_url: s.youtube_url,
    x_url: s.x_url,
    year_established: s.year_established,
    projects_completed: s.projects_completed,
    states_covered: s.states_covered,
    google_rating: s.google_rating === null ? null : String(s.google_rating),
    google_review_count: s.google_review_count,
    google_reviews_url: s.google_reviews_url,
    free_site_visit_cities: s.free_site_visit_cities,
    response_time: s.response_time,
    warranty: s.warranty,
    home_hero_image_id: s.home_hero_image?.id ?? null,
    about_hero_image_id: s.about_hero_image?.id ?? null,
    about_intro: s.about_intro,
    vision: s.vision,
    mission: s.mission,
    team_photo_ids: s.team_photos?.map((m) => m.id) ?? [],
    office_photo_ids: s.office_photos?.map((m) => m.id) ?? [],
  };

  return (
    <EntityForm
      key={s.updated_at}
      entity="settings"
      title="Site settings"
      basePath="/admin/settings"
      permission="site:write"
      schema={siteSettingsSchema}
      defaultValues={defaults}
      isNew={false}
      publishing={false}
      backLink={false}
      save={async (body) => {
        await unwrap(adminApi.PUT("/api/admin/settings", { body }));
        return { id: 1 };
      }}
    >
      <MediaFolderScope folder={fixed("brand")}>
        <Section title="Logo">
          <div className="grid gap-4 sm:grid-cols-2">
            <MediaField
              name="logo_id"
              label="Logo"
              accept="image"
              initial={s.logo}
              hint="Header, emails and share images. SVG or PNG with a clear background."
            />
            <MediaField
              name="logo_dark_id"
              label="Logo for dark backgrounds"
              accept="image"
              initial={s.logo_dark}
              hint="Footer. Without it the main logo sits on a white tile."
            />
          </div>
        </Section>
      </MediaFolderScope>

      <Section title="Contact">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="phone" label="Phone" placeholder="+91 98765 43210" />
          <TextField
            name="whatsapp"
            label="WhatsApp number"
            placeholder="919876543210"
            hint="Digits only, with the country code (91 for India)."
          />
          <TextField name="email" label="Email" placeholder="hello@goplayinfra.com" />
          <TextField
            name="hours"
            label="Office hours"
            placeholder="Mon to Sat, 9:30 am to 6:30 pm"
          />
        </div>
        <TextField name="address" label="Office address" multiline rows={3} />
        <TextField
          name="map_url"
          label="Google Maps embed link"
          hint='Google Maps, Share, Embed a map: copy the link inside src="...".'
        />
        <TextField name="gstin" label="GSTIN" placeholder="07ABCDE1234F1Z5" />
      </Section>

      <Section title="Social links">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            name="instagram_url"
            label="Instagram"
            placeholder="https://instagram.com/..."
          />
          <TextField name="facebook_url" label="Facebook" placeholder="https://facebook.com/..." />
          <TextField
            name="linkedin_url"
            label="LinkedIn"
            placeholder="https://linkedin.com/company/..."
          />
          <TextField name="youtube_url" label="YouTube" placeholder="https://youtube.com/@..." />
          <TextField name="x_url" label="X (Twitter)" placeholder="https://x.com/..." />
        </div>
      </Section>

      <Section title="Numbers and promises">
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField name="year_established" label="Year established" nullable />
          <NumberField name="projects_completed" label="Projects completed" nullable />
          <NumberField name="states_covered" label="States covered" nullable />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField name="google_rating" label="Google rating" placeholder="4.8" />
          <NumberField name="google_review_count" label="Number of Google reviews" nullable />
          <TextField name="google_reviews_url" label="Google reviews link" />
        </div>
        <TextField
          name="free_site_visit_cities"
          label="Free site visit cities"
          multiline
          rows={2}
          placeholder="Delhi NCR, Pune, Mumbai ..."
        />
        <TextField
          name="response_time"
          label="Response time"
          placeholder="We reply within 24 hours"
        />
        <TextField name="warranty" label="Warranty" multiline rows={3} />
      </Section>

      <MediaFolderScope folder={fixed("home")}>
        <Section title="Home page">
          <MediaField
            name="home_hero_image_id"
            section="hero"
            label="Hero image"
            accept="image"
            initial={s.home_hero_image}
            hint="Shown when the 3D scene can't play (older phones, reduced motion)."
          />
        </Section>
      </MediaFolderScope>

      <MediaFolderScope folder={fixed("about")}>
        <Section title="About page">
          <MediaField
            name="about_hero_image_id"
            section="hero"
            label="Hero image"
            accept="image"
            initial={s.about_hero_image}
          />
          <TextField name="about_intro" label="Who we are" multiline rows={5} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="vision" label="Vision" multiline rows={3} />
            <TextField name="mission" label="Mission" multiline rows={3} />
          </div>
          <GalleryField
            name="team_photo_ids"
            section="team"
            label="Team photos"
            initial={s.team_photos}
          />
          <GalleryField
            name="office_photo_ids"
            section="office"
            label="Office and factory photos"
            initial={s.office_photos}
          />
        </Section>
      </MediaFolderScope>
    </EntityForm>
  );
}
