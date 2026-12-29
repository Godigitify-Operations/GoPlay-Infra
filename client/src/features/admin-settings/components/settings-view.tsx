"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  HiOutlineAdjustmentsHorizontal,
  HiOutlineArrowPath,
  HiOutlineBuildingOffice2,
  HiOutlineChatBubbleLeftRight,
  HiOutlineCheckCircle,
  HiOutlineFolder,
  HiOutlineShare,
  HiOutlineSquares2X2,
} from "react-icons/hi2";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import type { AdminSettings } from "@/features/admin-settings/types";
import { showStatusToast } from "@/features/admin-shared/components/status-toast";
import { cn } from "@/lib/utils";

type SettingsTab = "general" | "office" | "social" | "seo";

interface SettingsViewProps {
  initialSettings: AdminSettings;
}

function Field({
  id,
  label,
  value,
  placeholder,
  helper,
  type = "text",
  onChange,
  className,
}: {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  helper?: string;
  type?: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="text-xs font-semibold text-foreground">
        {label}
      </label>
      <Input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-md border-border/70 bg-background"
      />
      {helper ? (
        <p className="text-[11px] text-muted-foreground">{helper}</p>
      ) : null}
    </div>
  );
}

function LivePreviewCard({
  activeTab,
  form,
}: {
  activeTab: SettingsTab;
  form: AdminSettings;
}) {
  const socials = [
    { label: "Instagram", href: form.instagramUrl },
    { label: "YouTube", href: form.youtubeUrl },
    { label: "LinkedIn", href: form.linkedinUrl },
    { label: "Facebook", href: form.facebookUrl },
  ].filter((item) => item.href.trim().length > 0);

  return (
    <aside className="flex flex-col gap-3 lg:sticky lg:top-6">
      <div className="space-y-0.5 px-1">
        <h2 className="text-sm font-semibold text-foreground">
          On your website
        </h2>
        <p className="text-xs text-muted-foreground">
          Where these details appear.
        </p>
      </div>

      {activeTab === "general" ? (
        <div className="overflow-hidden rounded-lg border border-border/70 bg-card shadow-xs">
          {/* Mini browser chrome */}
          <div className="flex items-center gap-2 border-b border-border/60 bg-muted/50 px-3 py-2">
            <div className="flex items-center gap-1" aria-hidden="true">
              <span className="size-2 rounded-full bg-border" />
              <span className="size-2 rounded-full bg-border" />
              <span className="size-2 rounded-full bg-border" />
            </div>
            <div className="flex-1 rounded-md border border-border/60 bg-card px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              goplayinfra.com
            </div>
          </div>

          {/* Mini top bar */}
          <div className="flex items-center justify-between gap-2 bg-sidebar px-4 py-2 text-[11px] font-medium text-sidebar-foreground">
            <span className="truncate">
              {form.siteVisitPromise || "Top bar promise"}
            </span>
            <span className="shrink-0 tabular-nums">
              {form.phone || "Phone"}
            </span>
          </div>

          {/* Mini hero/brand block */}
          <div className="space-y-1.5 px-4 py-4">
            <p className="text-base font-bold tracking-tight text-foreground">
              {form.siteName || "Brand name"}
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {form.tagline || "Site tagline preview."}
            </p>
          </div>

          {/* Mini contact footer */}
          <div className="flex items-center justify-between gap-3 border-t border-border/60 px-4 py-3">
            <span className="truncate text-xs text-foreground">
              {form.email || "email@example.com"}
            </span>
            <span className="inline-flex shrink-0 items-center rounded-full bg-chart-peak px-3 py-1 text-[11px] font-semibold text-white">
              WhatsApp
            </span>
          </div>
        </div>
      ) : null}

      {activeTab === "office" ? (
        <div className="overflow-hidden rounded-lg border border-border/70 bg-card p-5 shadow-xs">
          <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Head office
          </p>
          <p className="mt-2 text-sm font-semibold text-foreground">
            {form.addressLine1 || "Address line 1 not set"}
          </p>
          <p className="text-xs text-muted-foreground">
            {form.addressLine2 || "City, state, PIN code"}
          </p>
          <div className="my-3.5 h-px bg-border/60" />
          <p className="text-xs text-foreground">
            {form.workingHours || "Working hours not set"}
          </p>
          {form.visitNote ? (
            <p className="mt-1 text-xs text-muted-foreground">
              {form.visitNote}
            </p>
          ) : null}
        </div>
      ) : null}

      {activeTab === "social" ? (
        <div className="overflow-hidden rounded-lg border border-border/70 bg-card p-5 shadow-xs">
          <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Visible links
          </p>
          {socials.length === 0 ? (
            <p className="mt-2 text-xs text-muted-foreground">
              No social links set yet. Empty links stay hidden on the public
              site.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {socials.map((item) => (
                <span
                  key={item.label}
                  className="inline-flex items-center rounded-full border border-border/70 bg-background px-3 py-1 text-xs font-medium text-foreground"
                >
                  {item.label}
                </span>
              ))}
            </div>
          )}
          <div className="mt-4 border-t border-border/60 pt-3">
            <p className="text-xs text-muted-foreground">
              Google Reviews:{" "}
              <span className="font-medium text-foreground">
                {form.googleReviewsUrl.trim() ? "Connected" : "Hidden"}
              </span>
            </p>
          </div>
        </div>
      ) : null}

      {activeTab === "seo" ? (
        <div className="overflow-hidden rounded-lg border border-border/70 bg-card p-5 shadow-xs">
          <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Search preview
          </p>
          <p className="mt-2.5 text-sm leading-snug font-semibold text-primary">
            {form.metaTitle || form.siteName}
          </p>
          <p className="mt-0.5 text-[11px] text-chart-peak">
            goplayinfra.com
          </p>
          <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
            {form.metaDescription || form.tagline}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
            <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium text-foreground">
              {form.locale}
            </span>
            <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium text-foreground">
              {form.currency}
            </span>
            <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium text-foreground">
              Bulk {form.bulkMinQty || "25"}+
            </span>
          </div>
        </div>
      ) : null}
    </aside>
  );
}

export function SettingsView({ initialSettings }: SettingsViewProps) {
  const copy = adminCopy.settings;
  const [savedSnapshot, setSavedSnapshot] =
    useState<AdminSettings>(initialSettings);
  const [form, setForm] = useState<AdminSettings>(initialSettings);
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");

  const isDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(savedSnapshot),
    [form, savedSnapshot],
  );

  function update<K extends keyof AdminSettings>(
    key: K,
    value: AdminSettings[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavedSnapshot(form);
    showStatusToast({
      title: copy.savedToast,
      icon: HiOutlineCheckCircle,
    });
  }

  function handleReset() {
    setForm(savedSnapshot);
    showStatusToast({
      title: copy.resetToast,
      icon: HiOutlineArrowPath,
    });
  }

  const tabs: {
    key: SettingsTab;
    label: string;
    icon: typeof HiOutlineAdjustmentsHorizontal;
  }[] = [
    {
      key: "general",
      label: copy.tabs.general,
      icon: HiOutlineAdjustmentsHorizontal,
    },
    { key: "office", label: copy.tabs.office, icon: HiOutlineBuildingOffice2 },
    { key: "social", label: copy.tabs.social, icon: HiOutlineShare },
    { key: "seo", label: copy.tabs.seo, icon: HiOutlineFolder },
  ];

  return (
    <form
      onSubmit={handleSave}
      className="mx-auto flex w-full max-w-[1280px] flex-col gap-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {copy.title}
          </h1>
          <p className="text-sm text-muted-foreground">{copy.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={routes.admin.dashboard}
            className="group inline-flex h-10 items-center gap-2 rounded-full border border-border/70 bg-card pr-3.5 pl-1.5 text-sm font-medium text-foreground shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:outline-none"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <HiOutlineSquares2X2 className="size-3.5" />
            </span>
            <span>{copy.backToDashboard}</span>
          </Link>

          {isDirty ? (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border/70 bg-card px-4 text-sm font-medium text-foreground shadow-xs transition-colors hover:border-primary/40 hover:bg-muted/50"
            >
              <HiOutlineArrowPath className="size-4 text-muted-foreground" />
              <span>{copy.resetChanges}</span>
            </button>
          ) : null}

          <button
            type="submit"
            disabled={!isDirty}
            className="group inline-flex h-10 items-center gap-2 rounded-full bg-primary pr-4 pl-1.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow focus-visible:ring-2 focus-visible:ring-primary/35 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-primary-foreground/15">
              <HiOutlineCheckCircle className="size-4" />
            </span>
            <span>{copy.saveChanges}</span>
          </button>
        </div>
      </div>

      {/* Underline tabs */}
      <div
        role="tablist"
        aria-label={copy.title}
        className="flex gap-1 overflow-x-auto border-b border-border/70 [scrollbar-width:none]"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "relative inline-flex shrink-0 items-center gap-2 px-4 py-3 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none",
                active
                  ? "text-primary after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 2-column content + live website preview */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-8">
          {activeTab === "general" ? (
            <Card className="divide-y divide-border/50 rounded-2xl border-border/60 bg-card shadow-xs">
              {/* Business section */}
              <CardContent className="flex flex-col gap-5 px-6 py-6">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary"
                    >
                      <HiOutlineBuildingOffice2 className="size-4" />
                    </span>
                    <h2 className="text-base font-semibold text-foreground">
                      Business
                    </h2>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Your name and how you describe what you do.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    id="settings-site-name"
                    label={copy.general.siteNameLabel}
                    value={form.siteName}
                    onChange={(v) => update("siteName", v)}
                  />
                  <Field
                    id="settings-gstin"
                    label={copy.general.gstinLabel}
                    value={form.gstin}
                    placeholder={copy.general.gstinPlaceholder}
                    onChange={(v) => update("gstin", v)}
                  />
                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="settings-tagline"
                      className="text-xs font-semibold text-foreground"
                    >
                      {copy.general.taglineLabel}
                    </label>
                    <textarea
                      id="settings-tagline"
                      rows={3}
                      value={form.tagline}
                      onChange={(e) => update("tagline", e.target.value)}
                      className="w-full resize-none rounded-md border border-border/70 bg-background px-3 py-2 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    />
                  </div>
                </div>
              </CardContent>

              {/* Contact section */}
              <CardContent className="flex flex-col gap-5 px-6 py-6">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary"
                    >
                      <HiOutlineChatBubbleLeftRight className="size-4" />
                    </span>
                    <h2 className="text-base font-semibold text-foreground">
                      Contact
                    </h2>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Used in the header, footer, WhatsApp button and quote forms.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Field
                    id="settings-email"
                    label={copy.general.emailLabel}
                    type="email"
                    value={form.email}
                    onChange={(v) => update("email", v)}
                  />
                  <Field
                    id="settings-phone"
                    label={copy.general.phoneLabel}
                    value={form.phone}
                    onChange={(v) => update("phone", v)}
                  />
                  <Field
                    id="settings-whatsapp"
                    label={copy.general.whatsappLabel}
                    value={form.whatsapp}
                    helper="Country code first, no spaces."
                    onChange={(v) => update("whatsapp", v)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    id="settings-site-visit"
                    label={copy.general.siteVisitLabel}
                    value={form.siteVisitPromise}
                    placeholder={copy.general.siteVisitPlaceholder}
                    helper="One short line above the header."
                    onChange={(v) => update("siteVisitPromise", v)}
                  />
                </div>
              </CardContent>

              {/* Card footer action bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/25 px-6 py-4">
                <p className="text-xs text-muted-foreground">
                  Changes appear on your website after you save.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!isDirty}
                    onClick={handleReset}
                    className="inline-flex h-9 items-center justify-center rounded-md border border-border/70 bg-card px-4 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted/60 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    disabled={!isDirty}
                    className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {copy.saveChanges}
                  </button>
                </div>
              </div>
            </Card>
          ) : null}

          {activeTab === "office" ? (
            <Card className="rounded-2xl border-border/60 bg-card shadow-xs">
              <CardContent className="flex flex-col gap-5 px-6 py-6">
                <div className="space-y-0.5 border-b border-border/50 pb-4">
                  <h2 className="text-base font-semibold text-foreground">
                    {copy.office.title}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {copy.office.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    id="settings-addr-1"
                    label={copy.office.addressLine1Label}
                    value={form.addressLine1}
                    placeholder={copy.office.addressLine1Placeholder}
                    onChange={(v) => update("addressLine1", v)}
                  />
                  <Field
                    id="settings-addr-2"
                    label={copy.office.addressLine2Label}
                    value={form.addressLine2}
                    placeholder={copy.office.addressLine2Placeholder}
                    onChange={(v) => update("addressLine2", v)}
                  />
                  <Field
                    id="settings-hours"
                    label={copy.office.hoursLabel}
                    value={form.workingHours}
                    placeholder={copy.office.hoursPlaceholder}
                    onChange={(v) => update("workingHours", v)}
                  />
                  <Field
                    id="settings-note"
                    label={copy.office.noteLabel}
                    value={form.visitNote}
                    placeholder={copy.office.notePlaceholder}
                    onChange={(v) => update("visitNote", v)}
                  />
                  <Field
                    id="settings-directions"
                    label={copy.office.directionsUrlLabel}
                    type="url"
                    value={form.directionsUrl}
                    placeholder={copy.office.directionsUrlPlaceholder}
                    onChange={(v) => update("directionsUrl", v)}
                    className="sm:col-span-2"
                  />
                </div>
              </CardContent>
            </Card>
          ) : null}

          {activeTab === "social" ? (
            <Card className="rounded-2xl border-border/60 bg-card shadow-xs">
              <CardContent className="flex flex-col gap-5 px-6 py-6">
                <div className="space-y-0.5 border-b border-border/50 pb-4">
                  <h2 className="text-base font-semibold text-foreground">
                    {copy.social.title}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {copy.social.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    id="settings-instagram"
                    label={copy.social.instagramLabel}
                    type="url"
                    value={form.instagramUrl}
                    placeholder={copy.social.urlPlaceholder}
                    onChange={(v) => update("instagramUrl", v)}
                  />
                  <Field
                    id="settings-youtube"
                    label={copy.social.youtubeLabel}
                    type="url"
                    value={form.youtubeUrl}
                    placeholder={copy.social.urlPlaceholder}
                    onChange={(v) => update("youtubeUrl", v)}
                  />
                  <Field
                    id="settings-linkedin"
                    label={copy.social.linkedinLabel}
                    type="url"
                    value={form.linkedinUrl}
                    placeholder={copy.social.urlPlaceholder}
                    onChange={(v) => update("linkedinUrl", v)}
                  />
                  <Field
                    id="settings-facebook"
                    label={copy.social.facebookLabel}
                    type="url"
                    value={form.facebookUrl}
                    placeholder={copy.social.urlPlaceholder}
                    onChange={(v) => update("facebookUrl", v)}
                  />
                  <Field
                    id="settings-google-reviews"
                    label={copy.social.googleReviewsLabel}
                    type="url"
                    value={form.googleReviewsUrl}
                    placeholder={copy.social.urlPlaceholder}
                    onChange={(v) => update("googleReviewsUrl", v)}
                    className="sm:col-span-2"
                  />
                </div>
              </CardContent>
            </Card>
          ) : null}

          {activeTab === "seo" ? (
            <Card className="rounded-2xl border-border/60 bg-card shadow-xs">
              <CardContent className="flex flex-col gap-5 px-6 py-6">
                <div className="space-y-0.5 border-b border-border/50 pb-4">
                  <h2 className="text-base font-semibold text-foreground">
                    {copy.seo.title}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {copy.seo.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    id="settings-meta-title"
                    label={copy.seo.metaTitleLabel}
                    value={form.metaTitle}
                    onChange={(v) => update("metaTitle", v)}
                    className="sm:col-span-2"
                  />
                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="settings-meta-description"
                      className="text-xs font-semibold text-foreground"
                    >
                      {copy.seo.metaDescriptionLabel}
                    </label>
                    <textarea
                      id="settings-meta-description"
                      rows={3}
                      value={form.metaDescription}
                      onChange={(e) => update("metaDescription", e.target.value)}
                      className="w-full resize-none rounded-md border border-border/70 bg-background px-3 py-2 text-sm text-foreground transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    />
                  </div>
                  <Field
                    id="settings-locale"
                    label={copy.seo.localeLabel}
                    value={form.locale}
                    onChange={(v) => update("locale", v)}
                  />
                  <Field
                    id="settings-currency"
                    label={copy.seo.currencyLabel}
                    value={form.currency}
                    onChange={(v) => update("currency", v)}
                  />
                  <Field
                    id="settings-alert-email"
                    label={copy.seo.enquiryEmailLabel}
                    type="email"
                    value={form.enquiryAlertEmail}
                    onChange={(v) => update("enquiryAlertEmail", v)}
                  />
                  <Field
                    id="settings-bulk-qty"
                    label={copy.seo.bulkMinQtyLabel}
                    type="number"
                    value={form.bulkMinQty}
                    onChange={(v) => update("bulkMinQty", v)}
                  />

                  <button
                    type="button"
                    aria-pressed={form.showPreviewBanners}
                    onClick={() =>
                      update("showPreviewBanners", !form.showPreviewBanners)
                    }
                    className={cn(
                      "flex items-center justify-between gap-4 rounded-lg border p-4 text-left transition-colors sm:col-span-2",
                      form.showPreviewBanners
                        ? "border-primary/40 bg-primary/8"
                        : "border-border/60 bg-background hover:border-primary/30",
                    )}
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-foreground">
                        {copy.seo.maintenanceModeLabel}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {copy.seo.maintenanceModeDescription}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors",
                        form.showPreviewBanners ? "bg-primary" : "bg-muted",
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-0.5 size-5 rounded-full bg-card shadow-xs transition-transform",
                          form.showPreviewBanners
                            ? "translate-x-5.5"
                            : "translate-x-0.5",
                        )}
                      />
                    </span>
                  </button>
                </div>
              </CardContent>
            </Card>
          ) : null}

          <p className="px-1 text-xs text-muted-foreground">
            {copy.previewNote}
          </p>
        </div>

        {/* Right sticky live preview */}
        <div className="lg:col-span-4">
          <LivePreviewCard activeTab={activeTab} form={form} />
        </div>
      </div>
    </form>
  );
}
