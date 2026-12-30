export type FieldType =
  | "signature"
  | "initials"
  | "stamp"
  | "name"
  | "date"
  | "text"
  | "checkbox"
  | "selfie";

export type DocumentCategory =
  | "QUOTATION_BOQ"
  | "FABRICATION_DRAWING"
  | "WORK_ORDER"
  | "HANDOVER_CERTIFICATE"
  | "HR_EMPLOYEE"
  | "GENERAL";

export type CorporateRecipientRole =
  | "SIGNER"
  | "WITNESS"
  | "APPROVER"
  | "IN_PERSON_SIGNER"
  | "CC"
  | "MANAGES_RECIPIENTS";

export const CORPORATE_ROLE_META: Record<
  CorporateRecipientRole,
  { label: string; shortLabel: string; description: string }
> = {
  SIGNER: {
    label: "Needs to sign",
    shortLabel: "Signer",
    description: "Executes the agreement with signature and optional identity evidence.",
  },
  WITNESS: {
    label: "Signs with witness (Attests identity)",
    shortLabel: "Witness",
    description: "Records witness details, timestamp, optional selfie/GPS, and attaches a Witness Attestation Block.",
  },
  APPROVER: {
    label: "Approver",
    shortLabel: "Approver",
    description: "Must approve the document before downstream signing proceeds.",
  },
  IN_PERSON_SIGNER: {
    label: "In-person signer",
    shortLabel: "In-person",
    description: "Hosted signing performed directly on the sender's device.",
  },
  CC: {
    label: "Receives a copy (CC)",
    shortLabel: "CC",
    description: "Receives the final completed PDF and audit certificate only.",
  },
  MANAGES_RECIPIENTS: {
    label: "Manages recipients",
    shortLabel: "Manager",
    description: "Assigns or updates downstream signer details before routing continues.",
  },
};

export interface SignerRole {
  name: string;
  color: string;
  roleType?: CorporateRecipientRole;
}

export interface DocumentField {
  id: string;
  role: string;
  type: FieldType;
  label: string;
  page: number; // 1-based page index
  x: number; // normalized 0..1 from left
  y: number; // normalized 0..1 from top
  width: number; // normalized 0..1
  height: number; // normalized 0..1
  required: boolean;
}

export const CATEGORY_LABELS: Record<DocumentCategory, string> = {
  QUOTATION_BOQ: "Quotation / BOQ",
  FABRICATION_DRAWING: "Fabrication Drawing",
  WORK_ORDER: "Work Order / Subcontractor",
  HANDOVER_CERTIFICATE: "Site Handover & Warranty",
  HR_EMPLOYEE: "HR & Employee Policy",
  GENERAL: "General Document",
};

export const ROLE_COLORS = [
  "#991B1B", // Standard Roofs Crimson
  "#0F766E", // Teal
  "#1D4ED8", // Cobalt
  "#B45309", // Amber
];

export const DRIVE_PLANS = {
  STARTER_10GB: {
    id: "STARTER_10GB",
    label: "Personal — Limited Storage",
    quotaBytes: BigInt(1024 * 1024 * 1024),
    priceLabel: "Free",
  },
  PRO_100GB: {
    id: "PRO_100GB",
    label: "Standard — Unlimited* Storage",
    quotaBytes: BigInt(100) * BigInt(1024 * 1024 * 1024),
    priceLabel: "₹499 / mo",
  },
  ENTERPRISE_1TB: {
    id: "ENTERPRISE_1TB",
    label: "Business — Unlimited* Storage",
    quotaBytes: BigInt(250) * BigInt(1024 * 1024 * 1024),
    priceLabel: "₹1,499 / mo",
  },
  VAULT_5TB: {
    id: "VAULT_5TB",
    label: "Business Pro — Custom Storage",
    quotaBytes: BigInt(5120) * BigInt(1024 * 1024 * 1024),
    priceLabel: "Custom",
  },
} as const;

export function formatBytes(bytes: number | bigint): string {
  const n = typeof bytes === "bigint" ? Number(bytes) : bytes;
  if (n <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(n) / Math.log(1024)));
  return `${(n / Math.pow(1024, i)).toFixed(i >= 2 ? 2 : 0)} ${units[i]}`;
}

export const FIELD_TYPE_META: Record<
  FieldType,
  { label: string; defaultWidth: number; defaultHeight: number }
> = {
  signature: { label: "Signature", defaultWidth: 0.22, defaultHeight: 0.065 },
  initials: { label: "Initials", defaultWidth: 0.11, defaultHeight: 0.045 },
  stamp: { label: "Company Stamp", defaultWidth: 0.16, defaultHeight: 0.075 },
  name: { label: "Full Name", defaultWidth: 0.22, defaultHeight: 0.03 },
  date: { label: "Date", defaultWidth: 0.14, defaultHeight: 0.03 },
  text: { label: "Text", defaultWidth: 0.22, defaultHeight: 0.03 },
  checkbox: { label: "Checkbox", defaultWidth: 0.03, defaultHeight: 0.025 },
  selfie: { label: "Selfie Photo Box", defaultWidth: 0.18, defaultHeight: 0.18 },
};

