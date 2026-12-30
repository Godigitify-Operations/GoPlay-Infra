import { routes } from "@/config/routes";
import { siteContact } from "@/config/site";

export type ContactNeedId =
  | "new-build"
  | "repair"
  | "equipment"
  | "shop-order"
  | "other";

export type ContactPlaceId =
  | "school"
  | "club"
  | "society"
  | "home"
  | "public";

export type ContactNeedOption = {
  id: ContactNeedId;
  label: string;
  placeholder: string;
};

export type ContactPlaceOption = {
  id: ContactPlaceId;
  label: string;
};

export const contactNeedOptions: readonly ContactNeedOption[] = [
  {
    id: "new-build",
    label: "New build",
    placeholder: "Tell us about the space: sport, rough size, and where it is.",
  },
  {
    id: "repair",
    label: "Repair or resurface",
    placeholder:
      "What needs fixing? Surface type, age, and what you see (cracks, fading, water).",
  },
  {
    id: "equipment",
    label: "Equipment",
    placeholder: "Which equipment, how many, and for which sport?",
  },
  {
    id: "shop-order",
    label: "Shop order",
    placeholder: "What went wrong with the order? Add the order number above.",
  },
  {
    id: "other",
    label: "Something else",
    placeholder: "How can we help?",
  },
];

export const contactPlaceOptions: readonly ContactPlaceOption[] = [
  { id: "school", label: "School" },
  { id: "club", label: "Club or academy" },
  { id: "society", label: "Society" },
  { id: "home", label: "Home" },
  { id: "public", label: "Public or govt" },
];

export const contactHeroCopy = {
  hoursPill: "Mon–Sat, 9:30 am – 6:30 pm", // TODO(content): confirm real hours
  titleLine1: "Let's talk",
  titleLine2: "about your",
  titleHighlight: "ground.",
  sub: "A new build, a repair, equipment or a Shop order. Tell us what you need and the right person gets back to you.",
  primaryCta: "Send a message",
  secondaryCta: "Call us",
  photo: "/images/photos/football-five-a-side.webp", // TODO(content): swap with real GoPlay kids-at-play photo
  photoAlt: "Five-a-side football match on a floodlit turf",
  audienceChips: [
    { label: "Schools", dot: "#1B9800" },
    { label: "Clubs", dot: "#0033B8" },
    { label: "Societies", dot: "#E6222E" },
    { label: "Homes", dot: "#D99A00" },
  ],
} as const;

export const contactPanelCopy = {
  eyebrow: "GET IN TOUCH",
  titleLine1: "Questions?",
  titleLine2: "We're here to help.",
  line: "Planning a new court, fixing an old one, or asking about an order? Our team is ready to help.",
  quoteLabel: "Every quote",
  quoteBadge: "Free",
} as const;

export const contactFormCopy = {
  badge: "SEND A MESSAGE",
  title: "How can we help you?",
  sub: "Takes about a minute. Fields with * are needed.",
  step1: "What do you need?",
  step2: "Where is it for?",
  step3: "Your details",
  shopOrderNote:
    "For faster help with delivery, size changes or returns, add your order number below.",
  consent: "You can call or WhatsApp me about this message.",
  submit: "Send message",
  sending: "Sending…",
  privacyNote: "We only use your number to reply. No spam.",
  successTitle: "Message sent.",
  successBody:
    "Thank you for writing to GoPlay Infra. Our team will get back to you soon.", // TODO(content): confirm usual reply time
  sendAnother: "Send another message",
} as const;

export type ContactInfoRow = {
  id: "address" | "phone" | "whatsapp" | "email" | "hours";
  label: string;
  value: string;
  subValue?: string;
  href?: string;
  external?: boolean;
};

export function getContactInfoRows(): ContactInfoRow[] {
  const waDigits = siteContact.whatsapp.replace(/[^\d]/g, "");
  const officeAddress = siteContact.office
    ? `${siteContact.office.line1}, ${siteContact.office.line2}`
    : "Address shared on confirmation"; // TODO(content): confirm real office address
  const officeHours = siteContact.office?.hours ?? "Mon–Sat, 9:30 am – 6:30 pm"; // TODO(content): confirm hours

  return [
    {
      id: "address",
      label: "Office address",
      value: officeAddress,
      href: "#visit",
    },
    {
      id: "phone",
      label: "Call us",
      value: siteContact.phone,
      href: `tel:${siteContact.phone.replace(/\s+/g, "")}`,
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      value: siteContact.whatsapp,
      href: `https://wa.me/${waDigits}?text=${encodeURIComponent(
        "Hi GoPlay, I have a question.",
      )}`,
      external: true,
    },
    {
      id: "email",
      label: "Email us",
      value: siteContact.email,
      href: `mailto:${siteContact.email}`,
    },
    {
      id: "hours",
      label: "Office hours",
      value: officeHours,
      subValue: "Sunday closed", // TODO(content): confirm Sunday status
    },
  ];
}

export type DeskCard = {
  tag: string;
  dot: string;
  title: string;
  line: string;
  actionLabel: string;
  href: string;
  photo: string;
  photoAlt: string;
};

// TODO(content): update shop / care / careers inboxes if separate mailboxes exist.
export const contactDesks: readonly DeskCard[] = [
  {
    tag: "SALES",
    dot: "#1B9800",
    title: "New project or quote",
    line: "Courts, turf, play areas, fitness. Tell us about the space.",
    actionLabel: "Get a free quote",
    href: routes.public.quote,
    photo: "/images/photos/football-corner.webp",
    photoAlt: "Corner of a green artificial turf football pitch with a goal",
  },
  {
    tag: "SHOP",
    dot: "#5A4FCF",
    title: "Shop orders",
    line: "Kits, T-shirts and trophies bought online: delivery, changes, returns.",
    actionLabel: siteContact.email,
    href: `mailto:${siteContact.email}?subject=Shop%20order%20help`,
    photo: "/images/photos/polo-stack.webp",
    photoAlt: "Folded polo shirts in many colours",
  },
  {
    tag: "AFTER HANDOVER",
    dot: "#0033B8",
    title: "Care and repairs",
    line: "Already built with us? Cleaning, repainting and repairs.",
    actionLabel: siteContact.email,
    href: `mailto:${siteContact.email}?subject=Care%20and%20repairs`,
    photo: "/images/photos/basketball-blue-circle.webp",
    photoAlt: "Blue painted key on an outdoor basketball court",
  },
  {
    tag: "CAREERS · PARTNERS",
    dot: "#E6222E",
    title: "Work with us",
    line: "Jobs, and suppliers or contractors who want to partner.",
    actionLabel: siteContact.email,
    href: `mailto:${siteContact.email}?subject=Careers%20and%20partnerships`,
    photo: "/images/photos/basketball-campus.webp",
    photoAlt: "Blue outdoor basketball court on a campus",
  },
];

export const contactVisitCopy = {
  eyebrow: "VISIT US",
  title: "Come and see the surfaces in person.",
  line: "Call before you come, so the right person is there to meet you.", // TODO(content): confirm whether samples are kept at office
  directionsLabel: "Get directions",
  callLabel: "Call the office",
  mapCardTitle: "GoPlay Infra office",
  mapCardFallback: "Confirm address before visiting",
} as const;

export const contactNextSteps = [
  {
    num: "1",
    title: "We call you back.",
    text: "Someone from our team calls to understand your space, sport and budget.", // TODO(content): confirm reply time
  },
  {
    num: "2",
    title: "We look at your site.",
    text: "For builds and repairs we visit and measure, so the quote matches the work.", // TODO(content): confirm site-visit policy
  },
  {
    num: "3",
    title: "You get a clear quote.",
    text: "A written quote with materials, timeline and price. The quote is free.",
  },
] as const;

export const contactExploreLinks = [
  { label: "Products", href: routes.public.products, dot: "#1B9800" },
  { label: "Services", href: routes.public.services, dot: "#0033B8" },
  { label: "Shop", href: routes.public.shop, dot: "#5A4FCF" },
  { label: "Projects", href: routes.public.projects, dot: "#E6222E" },
  { label: "About", href: routes.public.about, dot: "#D99A00" },
] as const;
