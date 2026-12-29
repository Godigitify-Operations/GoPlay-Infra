import { adminConfig } from "@/config/admin";
import { site, siteContact } from "@/config/site";
import type { AdminSettings } from "@/features/admin-settings/types";

// Initial values sourced from site config until FastAPI settings endpoints are wired.
export async function getAdminSettings(): Promise<AdminSettings> {
  return {
    siteName: site.name,
    tagline: site.description,
    phone: siteContact.phone,
    whatsapp: siteContact.whatsapp,
    email: siteContact.email,
    siteVisitPromise: "Free site visit across India",
    gstin: siteContact.gstin ?? "",
    addressLine1: siteContact.office?.line1 ?? "",
    addressLine2: siteContact.office?.line2 ?? "",
    workingHours: siteContact.office?.hours ?? "",
    visitNote: siteContact.office?.note ?? "",
    directionsUrl: siteContact.office?.directionsUrl ?? "",
    instagramUrl:
      siteContact.socials.find((s) => s.id === "instagram")?.href ?? "",
    youtubeUrl: siteContact.socials.find((s) => s.id === "youtube")?.href ?? "",
    linkedinUrl:
      siteContact.socials.find((s) => s.id === "linkedin")?.href ?? "",
    facebookUrl:
      siteContact.socials.find((s) => s.id === "facebook")?.href ?? "",
    googleReviewsUrl: "",
    metaTitle: `${site.name} — From an empty plot to the first match`,
    metaDescription: site.description,
    locale: adminConfig.locale,
    currency: adminConfig.currency,
    enquiryAlertEmail: siteContact.email,
    bulkMinQty: "25",
    showPreviewBanners: true,
  };
}
