import type { EnquiryStatus } from "@/features/dashboard/types";

export interface EnquiryNote {
  id: string;
  author: string;
  body: string;
  createdAt: string;
}

export interface AdminEnquiry {
  id: string;
  enquiryNo: string;
  contactName: string;
  organization: string | null;
  phone: string;
  email: string;
  location: string;
  sport: string;
  setting: string;
  siteSize: string;
  groundToday: string;
  surface: string;
  extras: string[];
  budget: string;
  timeline: string;
  source: "website_quote" | "product_page" | "phone" | "whatsapp";
  message: string;
  status: EnquiryStatus;
  followUpDate: string | null;
  createdAt: string;
  updatedAt: string;
  notes: EnquiryNote[];
}

export interface EnquiriesSummary {
  total: number;
  newCount: number;
  followUpsDue: number;
  wonCount: number;
}
