import "server-only";

import type {
  AdminEnquiry,
  EnquiriesSummary,
} from "@/features/admin-enquiries/types";

const MOCK_ENQUIRIES: AdminEnquiry[] = [
  {
    id: "enq-1042",
    enquiryNo: "GP-ENQ-1042",
    contactName: "Greenfield Public School",
    organization: "Greenfield Education Trust",
    phone: "+91 98220 41230",
    email: "principal@greenfieldschool.edu.in",
    location: "Pune",
    sport: "Multi-sport turf",
    setting: "Outdoor",
    siteSize: "90 ft × 60 ft",
    groundToday: "Soil or grass",
    surface: "FIFA-grade artificial turf (40mm)",
    extras: ["Floodlights", "Perimeter fencing", "Drainage"],
    budget: "₹18L – ₹25L",
    timeline: "In 1 to 3 months",
    source: "website_quote",
    message:
      "Need a multi-sport turf usable for football and box cricket during school hours and after-school coaching.",
    status: "new",
    followUpDate: "2026-12-26",
    createdAt: "2026-12-23T11:20:00Z",
    updatedAt: "2026-12-23T11:20:00Z",
    notes: [
      {
        id: "note-1042-1",
        author: "Admin",
        body: "Enquiry received via website quote form. Waiting for first discovery call.",
        createdAt: "2026-12-23T11:25:00Z",
      },
    ],
  },
  {
    id: "enq-1041",
    enquiryNo: "GP-ENQ-1041",
    contactName: "Arjun Kulkarni",
    organization: "Kulkarni Sports Ventures",
    phone: "+91 98901 77412",
    email: "arjun.kulkarni@example.com",
    location: "Nashik",
    sport: "Box cricket arena",
    setting: "Outdoor",
    siteSize: "100 ft × 50 ft",
    groundToday: "Concrete",
    surface: "Cricket turf mat (15mm)",
    extras: ["High net cage", "LED floodlights", "Dugout seating"],
    budget: "₹12L – ₹16L",
    timeline: "As soon as possible",
    source: "website_quote",
    message:
      "Converting a vacant commercial plot into a pay-and-play box cricket turf with night lighting.",
    status: "contacted",
    followUpDate: "2026-12-25",
    createdAt: "2026-12-23T08:45:00Z",
    updatedAt: "2026-12-24T10:15:00Z",
    notes: [
      {
        id: "note-1041-1",
        author: "Admin",
        body: "Spoke with Arjun. Existing slab is level; requested site photos and pillar layout.",
        createdAt: "2026-12-24T10:15:00Z",
      },
    ],
  },
  {
    id: "enq-1040",
    enquiryNo: "GP-ENQ-1040",
    contactName: "Lotus Residency Society",
    organization: "Lotus Co-operative Housing Society",
    phone: "+91 99004 55318",
    email: "committee@lotusresidency.in",
    location: "Bengaluru",
    sport: "Kids play area",
    setting: "Outdoor",
    siteSize: "2,400 sq ft",
    groundToday: "Concrete",
    surface: "EPDM safety flooring (20mm)",
    extras: ["Multi-play station", "Swings", "Rubber border curbing"],
    budget: "₹8L – ₹12L",
    timeline: "In 1 to 3 months",
    source: "product_page",
    message:
      "Safe cushioned play zone for ages 3–12 near Tower B podium. Low maintenance and UV resistant.",
    status: "site_visit",
    followUpDate: "2026-12-27",
    createdAt: "2026-12-22T14:10:00Z",
    updatedAt: "2026-12-24T16:30:00Z",
    notes: [
      {
        id: "note-1040-1",
        author: "Admin",
        body: "Site visit completed with committee members. Podium waterproofing clearance confirmed.",
        createdAt: "2026-12-24T16:30:00Z",
      },
      {
        id: "note-1040-2",
        author: "Admin",
        body: "Preparing 3D layout option with blue and yellow EPDM theme.",
        createdAt: "2026-12-24T17:05:00Z",
      },
    ],
  },
  {
    id: "enq-1039",
    enquiryNo: "GP-ENQ-1039",
    contactName: "Apex Sports Academy",
    organization: "Apex Athletics Pvt. Ltd.",
    phone: "+91 98205 66219",
    email: "ops@apexsportsacademy.in",
    location: "Mumbai",
    sport: "Acrylic basketball court",
    setting: "Outdoor",
    siteSize: "94 ft × 50 ft",
    groundToday: "Concrete",
    surface: "8-layer cushioned acrylic",
    extras: ["FIBA hoop posts", "Line marking", "Chain-link fencing"],
    budget: "₹14L – ₹18L",
    timeline: "In 1 to 3 months",
    source: "website_quote",
    message:
      "Full-size outdoor basketball court with cushioned layers to reduce knee strain for junior players.",
    status: "quoted",
    followUpDate: "2026-12-28",
    createdAt: "2026-12-22T09:30:00Z",
    updatedAt: "2026-12-23T18:00:00Z",
    notes: [
      {
        id: "note-1039-1",
        author: "Admin",
        body: "Sent BOQ quote GP-QT-209 covering 8-layer acrylic system and movable hoop pair.",
        createdAt: "2026-12-23T18:00:00Z",
      },
    ],
  },
  {
    id: "enq-1038",
    enquiryNo: "GP-ENQ-1038",
    contactName: "St. Xavier High School",
    organization: "St. Xavier Education Board",
    phone: "+91 98250 11904",
    email: "admin@stxavierahd.edu.in",
    location: "Ahmedabad",
    sport: "EPDM running track",
    setting: "Outdoor",
    siteSize: "200 m × 4 lanes",
    groundToday: "Soil or grass",
    surface: "Sandwich-system EPDM track",
    extras: ["Lane marking", "Sub-base compaction", "Edge kerb stones"],
    budget: "₹35L – ₹45L",
    timeline: "As soon as possible",
    source: "phone",
    message:
      "Annual sports meet is in February. Need rapid mobilization for 4-lane synthetic practice track.",
    status: "won",
    followUpDate: null,
    createdAt: "2026-12-21T16:05:00Z",
    updatedAt: "2026-12-23T12:10:00Z",
    notes: [
      {
        id: "note-1038-1",
        author: "Admin",
        body: "Purchase order signed and advance received. Handed over to project execution team.",
        createdAt: "2026-12-23T12:10:00Z",
      },
    ],
  },
  {
    id: "enq-1037",
    enquiryNo: "GP-ENQ-1037",
    contactName: "Sunrise Sports Club",
    organization: "Sunrise Recreation Club",
    phone: "+91 98241 33408",
    email: "manager@sunrisesports.in",
    location: "Surat",
    sport: "Badminton court mat",
    setting: "Indoor",
    siteSize: "4 courts",
    groundToday: "Indoor floor",
    surface: "PVC vinyl badminton mat (5mm)",
    extras: ["Net posts", "Court line welding"],
    budget: "₹6L – ₹9L",
    timeline: "In 1 to 3 months",
    source: "whatsapp",
    message:
      "Replacing worn mats in our indoor hall. Interested in shock-absorbent green BWF-style mats.",
    status: "contacted",
    followUpDate: "2026-12-26",
    createdAt: "2026-12-20T13:40:00Z",
    updatedAt: "2026-12-21T11:20:00Z",
    notes: [
      {
        id: "note-1037-1",
        author: "Admin",
        body: "Shared color swatch PDF on WhatsApp. Club committee reviewing this weekend.",
        createdAt: "2026-12-21T11:20:00Z",
      },
    ],
  },
  {
    id: "enq-1036",
    enquiryNo: "GP-ENQ-1036",
    contactName: "Oakridge International",
    organization: "Oakridge Schools Group",
    phone: "+91 98480 99012",
    email: "facilities@oakridgehyd.edu.in",
    location: "Hyderabad",
    sport: "Football turf 5-a-side",
    setting: "Outdoor",
    siteSize: "130 ft × 75 ft",
    groundToday: "Soil or grass",
    surface: "Monofilament football turf (50mm)",
    extras: ["Goal posts", "Drainage channels", "Spectator benches"],
    budget: "₹28L – ₹34L",
    timeline: "Later this year",
    source: "website_quote",
    message:
      "Expanding campus sports wing with a dedicated 5-a-side football turf for middle school.",
    status: "quoted",
    followUpDate: "2026-12-29",
    createdAt: "2026-12-19T10:15:00Z",
    updatedAt: "2026-12-21T15:45:00Z",
    notes: [
      {
        id: "note-1036-1",
        author: "Admin",
        body: "Revised quote sent with optional cork infill upgrade.",
        createdAt: "2026-12-21T15:45:00Z",
      },
    ],
  },
  {
    id: "enq-1035",
    enquiryNo: "GP-ENQ-1035",
    contactName: "Vikramaditya Academy",
    organization: "Vikramaditya Sports Trust",
    phone: "+91 98260 44817",
    email: "director@vikramadityaacademy.in",
    location: "Indore",
    sport: "Skating rink flooring",
    setting: "Covered or rooftop",
    siteSize: "140 ft × 65 ft",
    groundToday: "Concrete",
    surface: "Synthetic polyurethane skating coat",
    extras: ["Safety guard rails", "Corner banking"],
    budget: "₹15L – ₹20L",
    timeline: "In 1 to 3 months",
    source: "product_page",
    message:
      "Looking for smooth, skid-controlled outdoor skating surface suitable for speed skating practice.",
    status: "site_visit",
    followUpDate: "2026-12-27",
    createdAt: "2026-12-18T15:20:00Z",
    updatedAt: "2026-12-20T09:00:00Z",
    notes: [
      {
        id: "note-1035-1",
        author: "Admin",
        body: "Engineer visit scheduled to verify concrete slope and curing status.",
        createdAt: "2026-12-20T09:00:00Z",
      },
    ],
  },
  {
    id: "enq-1034",
    enquiryNo: "GP-ENQ-1034",
    contactName: "Metro Fitness Arena",
    organization: "Metro Arena LLP",
    phone: "+91 98290 71563",
    email: "hello@metrofitnessarena.in",
    location: "Jaipur",
    sport: "Pickleball court",
    setting: "Covered or rooftop",
    siteSize: "3 courts (64 ft × 34 ft each)",
    groundToday: "Concrete",
    surface: "Acrylic pickleball court system",
    extras: ["Tournament nets", "LED lighting", "Acoustic side mesh"],
    budget: "₹10L – ₹14L",
    timeline: "As soon as possible",
    source: "website_quote",
    message:
      "Setting up Jaipur's first dedicated rooftop pickleball facility with 3 tournament-sized courts.",
    status: "new",
    followUpDate: "2026-12-25",
    createdAt: "2026-12-17T09:50:00Z",
    updatedAt: "2026-12-17T09:50:00Z",
    notes: [],
  },
  {
    id: "enq-1033",
    enquiryNo: "GP-ENQ-1033",
    contactName: "Silver Oak Society",
    organization: "Silver Oak Residency",
    phone: "+91 98230 22891",
    email: "secretary@silveroaksociety.in",
    location: "Pune",
    sport: "Open gym equipment",
    setting: "Outdoor",
    siteSize: "1,200 sq ft",
    groundToday: "Soil or grass",
    surface: "Interlocking rubber tiles (25mm)",
    extras: ["10-station fitness set", "Instruction boards"],
    budget: "₹4L – ₹6L",
    timeline: "In 1 to 3 months",
    source: "phone",
    message:
      "Outdoor fitness equipment along the jogging track for senior citizens and morning walkers.",
    status: "won",
    followUpDate: null,
    createdAt: "2026-12-16T14:00:00Z",
    updatedAt: "2026-12-19T17:20:00Z",
    notes: [
      {
        id: "note-1033-1",
        author: "Admin",
        body: "Order confirmed. Dispatch scheduled for first week of January.",
        createdAt: "2026-12-19T17:20:00Z",
      },
    ],
  },
  {
    id: "enq-1032",
    enquiryNo: "GP-ENQ-1032",
    contactName: "Coastal Sports Complex",
    organization: "Coastal Recreation Board",
    phone: "+91 98470 50214",
    email: "tenders@coastalsports.in",
    location: "Kochi",
    sport: "Volleyball court",
    setting: "Outdoor",
    siteSize: "60 ft × 30 ft",
    groundToday: "Soil or grass",
    surface: "Synthetic acrylic outdoor court",
    extras: ["Poles & net", "Drainage"],
    budget: "₹5L – ₹8L",
    timeline: "Just planning",
    source: "website_quote",
    message:
      "Preliminary budget estimate for community volleyball court renovation.",
    status: "lost",
    followUpDate: null,
    createdAt: "2026-12-15T11:30:00Z",
    updatedAt: "2026-12-18T14:40:00Z",
    notes: [
      {
        id: "note-1032-1",
        author: "Admin",
        body: "Client deferred project to next financial year due to municipal budget freeze.",
        createdAt: "2026-12-18T14:40:00Z",
      },
    ],
  },
  {
    id: "enq-1031",
    enquiryNo: "GP-ENQ-1031",
    contactName: "Deccan Public School",
    organization: "Deccan Vidya Samiti",
    phone: "+91 98221 88405",
    email: "trustee@deccanpublic.edu.in",
    location: "Nagpur",
    sport: "Kids EPDM play zone",
    setting: "Outdoor",
    siteSize: "3,000 sq ft",
    groundToday: "Concrete",
    surface: "Seamless EPDM safety turf",
    extras: ["Shade sails", "Slides & seesaw", "Custom mascot inlay"],
    budget: "₹12L – ₹16L",
    timeline: "Later this year",
    source: "product_page",
    message:
      "Colorful pre-primary play zone with shade protection for peak summer temperatures.",
    status: "quoted",
    followUpDate: "2026-12-30",
    createdAt: "2026-12-14T16:45:00Z",
    updatedAt: "2026-12-17T13:10:00Z",
    notes: [
      {
        id: "note-1031-1",
        author: "Admin",
        body: "Shared two shade-sail design options with pricing.",
        createdAt: "2026-12-17T13:10:00Z",
      },
    ],
  },
];

/**
 * Returns all admin enquiries.
 *
 * Replace with GET /api/v1/admin/enquiries once backend endpoints are ready.
 */
export async function getAdminEnquiries(): Promise<AdminEnquiry[]> {
  return MOCK_ENQUIRIES;
}

/**
 * Returns a single admin enquiry by ID, or null if not found.
 *
 * Replace with GET /api/v1/admin/enquiries/:id once backend endpoints are ready.
 */
export async function getAdminEnquiryById(
  id: string,
): Promise<AdminEnquiry | null> {
  return MOCK_ENQUIRIES.find((item) => item.id === id) ?? null;
}

export function computeEnquiriesSummary(
  items: AdminEnquiry[],
): EnquiriesSummary {
  const newCount = items.filter((item) => item.status === "new").length;
  const followUpsDue = items.filter(
    (item) =>
      item.followUpDate !== null &&
      item.status !== "won" &&
      item.status !== "lost",
  ).length;
  const wonCount = items.filter((item) => item.status === "won").length;

  return {
    total: items.length,
    newCount,
    followUpsDue,
    wonCount,
  };
}
