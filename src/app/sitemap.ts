import type { MetadataRoute } from "next";
import { categorySlugs } from "@/content/categories";
import { locales } from "@/i18n/config";
import { siteUrl, slash } from "@/lib/site";

export const dynamic = "force-static";

const PAGES = ["", "company", "categories", "process", "istanbul", "contact"];

/** Every page in both languages, each listing its other-language twin. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const paths = [...PAGES, ...categorySlugs.map((slug) => `categories/${slug}`)];
  const url = (locale: string, path: string) => `${base}/${locale}${path ? `/${path}` : ""}${slash}`;
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: url(locale, path),
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, url(l, path)])) },
    })),
  );
}
