import type { Locale } from "@/i18n/config";
import { locales } from "@/i18n/config";

export function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  // On Vercel, fall back to the deployment's own URL so previews get correct absolute links.
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export type PageKey = "" | "company" | "categories" | "process" | "istanbul" | "contact";

export function href(locale: Locale, page: PageKey | string = ""): string {
  return page ? `/${locale}/${page}` : `/${locale}`;
}

/** hreflang alternates for a route below the locale segment ("" for home). */
export function alternates(locale: Locale, path: string) {
  const suffix = path ? `/${path}` : "";
  return {
    canonical: `/${locale}${suffix}`,
    languages: Object.fromEntries([
      ...locales.map((l) => [l, `/${l}${suffix}`]),
      ["x-default", `/en${suffix}`],
    ]),
  };
}
