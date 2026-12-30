/**
 * REQ-P0-01 / REQ-P0-02 / REQ-P0-03 / REQ-P0-10:
 * Single source of truth for configurable [DECISION NEEDED] company, legal,
 * free-offer, and social-proof settings. Set via environment variables in production.
 */

export type FreeOfferMode = "10_TOTAL" | "10_PER_MONTH" | "TRIAL_14_DAYS";

export interface TestimonialItem {
  quote: string;
  author: string;
  company: string;
}

export const SITE_CONFIG = {
  brandName: process.env.NEXT_PUBLIC_BRAND_NAME || "Standard eSignature",
  domain: process.env.NEXT_PUBLIC_SITE_URL || "https://standardesignature.com",
  legalEntityName: process.env.LEGAL_ENTITY_NAME || "Standard eSignature",
  legalCin: process.env.LEGAL_CIN || "",
  registeredAddress:
    process.env.LEGAL_ADDRESS || "Tamil Nadu, India",
  supportEmail: process.env.SUPPORT_EMAIL || "info@standardesignature.com",
  supportPhone: process.env.SUPPORT_PHONE || "+91 96864 75787",
  supportPhoneHref: process.env.SUPPORT_PHONE_HREF || "tel:+919686475787",
  supportWhatsAppHref: process.env.SUPPORT_WHATSAPP_HREF || "https://wa.me/919686475787",
  supportHours: process.env.SUPPORT_HOURS || "Mon–Sat, 9:30 AM – 6:30 PM IST",
  grievanceOfficer: {
    name: process.env.GRIEVANCE_OFFICER_NAME || "Grievance Officer — Standard eSignature",
    email: process.env.GRIEVANCE_OFFICER_EMAIL || "info@standardesignature.com",
    responseSla: process.env.GRIEVANCE_RESPONSE_SLA || "Acknowledgement within 48 hours; resolution within 15 business days",
  },
  freeOfferMode: (process.env.FREE_PLAN_OFFER_MODE || "10_TOTAL") as FreeOfferMode,
  get freeOfferLabel(): string {
    if (this.freeOfferMode === "10_PER_MONTH") return "10 free documents every month";
    if (this.freeOfferMode === "TRIAL_14_DAYS") return "14-day full-access trial + 10 free credits";
    return "10 free documents total · No card required · No expiry";
  },
  hostingRegion: process.env.HOSTING_REGION || "Cloud PostgreSQL & Object Storage (configurable India/global region)",
  // REQ-P0-10: Never invent customer logos/testimonials. Populate via env JSON when permissioned.
  testimonials: (() => {
    try {
      const raw = process.env.NEXT_PUBLIC_TESTIMONIALS_JSON;
      if (!raw) return [] as TestimonialItem[];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as TestimonialItem[]) : [];
    } catch {
      return [] as TestimonialItem[];
    }
  })(),
} as const;
