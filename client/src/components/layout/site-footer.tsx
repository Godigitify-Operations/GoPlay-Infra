import Image from "next/image";
import Link from "next/link";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaWhatsapp, FaYoutube } from "react-icons/fa6";
import { LuArrowRight, LuMail, LuPhone } from "react-icons/lu";

import { routes } from "@/config/routes";
import { site, siteContact } from "@/config/site";
import { pageTitles } from "@/content/en/pages";
import { footerColumns, footerCopy } from "@/content/footer";

import { FooterColumns } from "./footer-accordion";
import { FooterNewsletter } from "./footer-newsletter";
import {
  BackToTopButton,
  FooterSignOff,
  FooterStripesAndReveal,
} from "./footer-sign-off";

type FooterLink = { label: string; href: string };

type SiteFooterProps = {
  products?: FooterLink[];
  services?: FooterLink[];
  phone?: string;
  email?: string;
};

const BRAND_STRIPES = [
  "#0033B8",
  "#1B9800",
  "#00A9E0",
  "#FFCC0D",
  "#E6222E",
] as const;

const DEV_SOCIALS = [
  { id: "instagram" as const, label: "Instagram", href: "#" },
  { id: "youtube" as const, label: "YouTube", href: "#" },
  { id: "linkedin" as const, label: "LinkedIn", href: "#" },
  { id: "facebook" as const, label: "Facebook", href: "#" },
];

function SocialIcon({
  id,
}: {
  id: "instagram" | "youtube" | "linkedin" | "facebook";
}) {
  switch (id) {
    case "instagram":
      return <FaInstagram className="h-4 w-4" aria-hidden="true" />;
    case "youtube":
      return <FaYoutube className="h-4 w-4" aria-hidden="true" />;
    case "linkedin":
      return <FaLinkedinIn className="h-4 w-4" aria-hidden="true" />;
    case "facebook":
      return <FaFacebookF className="h-4 w-4" aria-hidden="true" />;
  }
}

export function SiteFooter({ phone, email }: SiteFooterProps) {
  const displayPhone = phone || siteContact.phone;
  const displayEmail = email || siteContact.email;
  const waDigits = (phone || siteContact.whatsapp).replace(/[^\d]/g, "");
  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    "Hi GoPlay, I want a quote for a sports ground.",
  )}`;

  const isDev = process.env.NODE_ENV !== "production";
  const office = siteContact.office ?? (isDev ? footerCopy.officeFallback : null);
  const gstin = siteContact.gstin ?? (isDev ? "[to be added]" : null);
  const socials =
    siteContact.socials.length > 0
      ? siteContact.socials
      : isDev
        ? DEV_SOCIALS
        : [];
  const year = 2026;

  return (
    <footer
      data-section="footer"
      data-name="Footer"
      data-theme="dark"
      data-minute="90"
      className="relative overflow-hidden bg-[#0B1626] text-[#C9D4E0]"
    >
      <FooterStripesAndReveal>
        {/* Top 6px 5-colour brand stripe */}
        <div
          aria-hidden="true"
          className="grid h-[6px] w-full grid-cols-5"
        >
          {BRAND_STRIPES.map((color) => (
            <span
              key={color}
              data-ft="stripe"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>

        <div className="mx-auto max-w-[1328px] px-4 pt-12 md:px-10 md:pt-16 lg:px-14 lg:pt-20">
          {/* Top row: Brand & contacts | Newsletter */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-12">
            <div data-ft="reveal">
              <Link
                href={routes.home}
                className="inline-block focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-[#00A9E0]"
              >
                <Image
                  src="/images/logo.png"
                  alt={site.name}
                  width={180}
                  height={76}
                  className="h-[60px] w-auto rounded-lg object-contain lg:h-[72px]"
                />
              </Link>

              <p className="mt-4 max-w-[460px] text-[15.5px] leading-[1.55] text-[#B8C5D3] md:text-[16.5px]">
                {footerCopy.tagline}
              </p>

              {/* Contact pills */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <a
                  href={`tel:${displayPhone.replace(/\s+/g, "")}`}
                  className="inline-flex h-11 items-center gap-2 rounded-[12px] border border-white/15 bg-white/[0.04] px-4 text-[13.5px] font-semibold text-white transition-colors hover:border-white/35 hover:bg-white/[0.1]"
                >
                  <LuPhone className="h-4 w-4 text-[#C9D4E0]" aria-hidden="true" />
                  <span>{displayPhone}</span>
                </a>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-[12px] border border-white/15 bg-white/[0.04] px-4 text-[13.5px] font-semibold text-white transition-colors hover:border-white/35 hover:bg-white/[0.1]"
                >
                  <FaWhatsapp className="h-4 w-4 text-[#C9D4E0]" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>

                <a
                  href={`mailto:${displayEmail}`}
                  className="inline-flex h-11 items-center gap-2 rounded-[12px] border border-white/15 bg-white/[0.04] px-4 text-[13.5px] font-semibold text-white transition-colors hover:border-white/35 hover:bg-white/[0.1]"
                >
                  <LuMail className="h-4 w-4 text-[#C9D4E0]" aria-hidden="true" />
                  <span>{displayEmail}</span>
                </a>
              </div>

              {/* Social square buttons */}
              {socials.length > 0 ? (
                <div className="mt-4 flex items-center gap-2.5">
                  {socials.map((soc) => (
                    <a
                      key={soc.id}
                      href={soc.href}
                      aria-label={soc.label}
                      target={soc.href.startsWith("http") ? "_blank" : undefined}
                      rel={
                        soc.href.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="flex size-[42px] items-center justify-center rounded-[12px] border border-white/15 bg-white/[0.03] text-[#C9D4E0] transition-colors hover:border-white hover:bg-white hover:text-[#142438]"
                    >
                      <SocialIcon id={soc.id} />
                    </a>
                  ))}
                </div>
              ) : null}
            </div>

            <FooterNewsletter />
          </div>

          <div
            aria-hidden="true"
            className="my-10 h-[1px] w-full bg-white/10 lg:mt-12 lg:mb-10"
          />

          {/* Links row: 5 columns + Head office card */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[5fr_1.35fr] lg:items-start lg:gap-8">
            <FooterColumns columns={footerColumns} />

            {office ? (
              <div
                data-ft="col"
                className="rounded-[18px] border border-dashed border-white/18 bg-white/[0.025] p-5"
              >
                <p className="text-[11px] font-bold tracking-[0.14em] text-[#7F93A8] uppercase">
                  {footerCopy.officeHeading}
                </p>
                <p className="mt-2.5 text-[14.5px] font-bold text-white">
                  {office.line1}
                </p>
                <p className="text-[13.5px] text-[#9FB3C8]">{office.line2}</p>

                <div
                  aria-hidden="true"
                  className="my-3.5 h-[1px] w-full bg-white/10"
                />

                <p className="text-[13px] text-[#9FB3C8]">{office.hours}</p>
                <p className="text-[13px] text-[#9FB3C8]">{office.note}</p>

                <Link
                  href={office.directionsUrl}
                  className="mt-3.5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#FFCC0D] hover:underline"
                >
                  <span>Get directions</span>
                  <LuArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : null}
          </div>

          {/* Giant "Let's play." with rolling yellow ball */}
          <FooterSignOff />

          {/* Bottom legal bar */}
          <div className="flex flex-col gap-4 border-t border-white/10 py-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] text-[#8FA0B5]">
              © {year} {site.name}
              {gstin ? ` · GSTIN ${gstin}` : ""}
            </p>

            <div className="flex items-center justify-between gap-4 sm:justify-end sm:gap-6">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-[#8FA0B5]">
                <Link href={routes.public.privacy} className="hover:text-white">
                  Privacy
                </Link>
                <span aria-hidden="true">·</span>
                <Link href={routes.public.terms} className="hover:text-white">
                  Terms
                </Link>
                <span aria-hidden="true">·</span>
                <Link
                  href={routes.public.shippingReturns}
                  className="hover:text-white"
                >
                  Shipping, cancellation and returns
                </Link>
                <span aria-hidden="true">·</span>
                <Link
                  href={routes.public.photoCredits}
                  className="hover:text-white"
                >
                  {pageTitles.photoCredits}
                </Link>
                <span aria-hidden="true">·</span>
                <Link href="/sitemap.xml" className="hover:text-white">
                  Sitemap
                </Link>
              </div>

              <BackToTopButton />
            </div>
          </div>
        </div>
      </FooterStripesAndReveal>
    </footer>
  );
}
