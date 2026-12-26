import { routes } from "@/config/routes";

// Single source of truth for company metadata shared across Home and About.
// TODO(content): confirm GoPlay's real founding year. Set to null if unconfirmed
// (hides "Since ..." card and uses "Chapter 1..6" labels on About 02).
export const company = {
  foundedYear: "2015" as string | null,
} as const;

export type ProjectPin = {
  id: string;
  name: string;
  city: string;
  sport: string;
  lng: number;
  lat: number;
};

export const acrossIndia = {
  eyebrow: "GoPlay across India",
  title: "Grounds built across the country.",
  sub: "From school fields to society rooftops, our crews have built in every corner of India.",
  sqft: {
    value: 250000, // TODO(content)
    suffix: "+",
    labelBefore: "sq ft of sports surfaces ",
    labelPill: "installed",
  },
  projects: {
    value: 150, // TODO(content)
    suffix: "+",
    label: "projects delivered",
    monthly: [4, 6, 5, 8, 7, 9, 11, 10, 12, 14, 13, 16], // TODO(content) last 12 months
  },
  cities: {
    value: 40, // TODO(content)
    suffix: "+",
    label: "cities",
    list: [
      "Delhi",
      "Jaipur",
      "Mumbai",
      "Pune",
      "Bengaluru",
      "Hyderabad",
      "Ahmedabad",
      "Lucknow",
    ], // TODO(content)
  },
  catalogue: {
    products: 26,
    services: 19,
    label: "One team from design to handover.",
    ctaLabel: "Explore products",
    ctaHref: routes.public.products,
  },
  years: {
    value: 10, // TODO(content)
    suffix: "+",
    label: "years of experience",
    milestones: [
      { year: company.foundedYear ?? "Start", label: "First ground" }, // TODO(content)
      { year: "2019", label: "Own install crews" }, // TODO(content)
      { year: "Today", label: "Pan-India" },
    ],
  },
  // Placeholder sample pins [lng, lat] across India. Replace with real projects. TODO(content)
  pins: [
    { id: "p1", name: "Community football turf", city: "New Delhi", sport: "Football", lng: 77.21, lat: 28.61 },
    { id: "p2", name: "Society box cricket", city: "Gurugram", sport: "Cricket", lng: 77.03, lat: 28.46 },
    { id: "p3", name: "Campus basketball court", city: "Noida", sport: "Basketball", lng: 77.39, lat: 28.54 },
    { id: "p4", name: "School multi-sport court", city: "Ghaziabad", sport: "Multi-sport", lng: 77.45, lat: 28.67 },
    { id: "p5", name: "Academy cricket nets", city: "Faridabad", sport: "Cricket", lng: 77.32, lat: 28.41 },
    { id: "p6", name: "Rooftop futsal turf", city: "New Delhi", sport: "Football", lng: 77.12, lat: 28.56 },
    { id: "p7", name: "Park EPDM playground", city: "New Delhi", sport: "Playground", lng: 77.28, lat: 28.65 },
    { id: "p8", name: "Indoor badminton hall", city: "Gurugram", sport: "Badminton", lng: 77.09, lat: 28.49 },
    { id: "p9", name: "Society tennis court", city: "Noida", sport: "Tennis", lng: 77.34, lat: 28.59 },
    { id: "p10", name: "Athletics sprint lane", city: "New Delhi", sport: "Athletics", lng: 77.17, lat: 28.68 },
    { id: "p11", name: "School football turf", city: "Jaipur", sport: "Football", lng: 75.79, lat: 26.91 },
    { id: "p12", name: "Club tennis court", city: "Chandigarh", sport: "Tennis", lng: 76.78, lat: 30.73 },
    { id: "p13", name: "Campus running track", city: "Lucknow", sport: "Athletics", lng: 80.95, lat: 26.85 },
    { id: "p14", name: "Resort pickleball courts", city: "Udaipur", sport: "Pickleball", lng: 73.71, lat: 24.59 },
    { id: "p15", name: "Academy box cricket", city: "Indore", sport: "Cricket", lng: 75.86, lat: 22.72 },
    { id: "p16", name: "Society multi-sport court", city: "Ahmedabad", sport: "Multi-sport", lng: 72.57, lat: 23.02 },
    { id: "p17", name: "School playground zone", city: "Mumbai", sport: "Playground", lng: 72.88, lat: 19.08 },
    { id: "p18", name: "Acrylic basketball court", city: "Pune", sport: "Basketball", lng: 73.86, lat: 18.52 },
    { id: "p19", name: "Indoor badminton courts", city: "Hyderabad", sport: "Badminton", lng: 78.49, lat: 17.39 },
    { id: "p20", name: "Turf training arena", city: "Bengaluru", sport: "Football", lng: 77.59, lat: 12.97 },
    { id: "p21", name: "Coastal tennis court", city: "Chennai", sport: "Tennis", lng: 80.27, lat: 13.08 },
    { id: "p22", name: "Club cricket turf", city: "Kolkata", sport: "Cricket", lng: 88.36, lat: 22.57 },
    { id: "p23", name: "Public open gym park", city: "Guwahati", sport: "Open gym", lng: 91.74, lat: 26.14 },
  ] satisfies ProjectPin[],
  ctaLabel: "See all projects",
  ctaHref: routes.public.projects,
} as const;
