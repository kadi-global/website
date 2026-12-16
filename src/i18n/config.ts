export const locales = ["en", "tr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Localized string pair used by content files. */
export type L = Record<Locale, string>;
export type LList = Record<Locale, string[]>;

export const htmlLang: Record<Locale, string> = { en: "en", tr: "tr" };

export function otherLocale(locale: Locale): Locale {
  return locale === "en" ? "tr" : "en";
}

/** Swap the locale segment of a pathname, keeping the rest of the route. */
export function switchLocalePath(pathname: string, to: Locale): string {
  const parts = pathname.split("/");
  if (parts.length > 1 && isLocale(parts[1])) {
    parts[1] = to;
    return parts.join("/") || `/${to}`;
  }
  return `/${to}${pathname === "/" ? "" : pathname}`;
}

export function upper(text: string, locale: Locale): string {
  return text.toLocaleUpperCase(locale === "tr" ? "tr-TR" : "en-GB");
}
