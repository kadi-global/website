import data from "@/content/crossroads.json";
import type { Locale } from "@/i18n/config";

export type Anchor = "l" | "r" | "t" | "b";

export type MapCity = {
  id: string;
  name: string;
  label: string;
  km: number;
  kmLabel: string;
  x: number;
  y: number;
  anchor: Anchor;
};

/** Label side per city, chosen so neighbours in the Europe cluster do not collide. */
const ANCHORS: Record<string, Anchor> = {
  london: "l",
  rotterdam: "t",
  berlin: "r",
  milan: "l",
  moscow: "r",
  baku: "r",
  tashkent: "r",
  tehran: "r",
  baghdad: "r",
  riyadh: "l",
  dubai: "r",
  cairo: "l",
  algiers: "l",
  lagos: "l",
  nairobi: "r",
};

type RawCity = { id: string; en: string; tr: string; x: number; y: number; km: number };

export function getMapCities(locale: Locale): MapCity[] {
  const fmt = new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-GB");
  return (data.cities as RawCity[])
    .map((c) => ({
      id: c.id,
      name: c[locale],
      label: c[locale].toLocaleUpperCase(locale === "tr" ? "tr-TR" : "en-GB"),
      km: c.km,
      kmLabel: fmt.format(c.km),
      x: c.x,
      y: c.y,
      anchor: ANCHORS[c.id] ?? "r",
    }))
    .sort((a, b) => a.km - b.km);
}

export function ringLabels(locale: Locale): string[] {
  const fmt = new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-GB");
  return [1000, 2000, 3000, 4000, 5000].map((km) => `${fmt.format(km)} km`);
}
