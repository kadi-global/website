import { categorySlugs } from "@/content/categories";
import { isCountryCode } from "@/content/countries";

export const DIRECTIONS = ["export", "import", "unsure"] as const;
export type Direction = (typeof DIRECTIONS)[number];

export const INCOTERMS = ["EXW", "FCA", "FAS", "FOB", "CFR", "CIF", "CPT", "CIP", "DAP", "DPU", "DDP"] as const;

export type InquiryInput = {
  name: string;
  company: string;
  email: string;
  phone: string;
  category: string;
  direction: Direction;
  country: string;
  message: string;
  incoterm: string;
  consent: boolean;
  locale: string;
  website?: string;
};

export type FieldKey = "name" | "company" | "email" | "category" | "country" | "message" | "consent";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Shared by the form and the API route, so both sides agree on what is valid. */
export function validateInquiry(v: Partial<InquiryInput>): FieldKey[] {
  const bad: FieldKey[] = [];
  const str = (x: unknown) => (typeof x === "string" ? x.trim() : "");
  if (!str(v.name) || str(v.name).length > 120) bad.push("name");
  if (!str(v.company) || str(v.company).length > 160) bad.push("company");
  if (!EMAIL.test(str(v.email)) || str(v.email).length > 200) bad.push("email");
  if (!(categorySlugs as string[]).includes(str(v.category))) bad.push("category");
  if (!isCountryCode(str(v.country))) bad.push("country");
  if (str(v.message).length < 4 || str(v.message).length > 4000) bad.push("message");
  if (v.consent !== true) bad.push("consent");
  return bad;
}

export function makeReference(now = new Date()): string {
  const y = String(now.getUTCFullYear()).slice(2);
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const tail = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `KG-${y}${m}${d}-${tail}`;
}
