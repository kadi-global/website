/**
 * Facts about the company as supplied by the owner. Contact channels stay null
 * until the owner confirms them; components hide whatever is null.
 */
export const company = {
  legalName: "KADI GLOBAL OTOMOTİV ANONİM ŞİRKETİ",
  shortName: "Kadi Global Otomotiv A.Ş.",
  wordmark: ["KADI", "GLOBAL"] as const,
  address: {
    lines: [
      "Yavuz Sultan Selim Mah.",
      "Dr. Sadık Ahmet Cad. No: 24",
      "İç Kapı No: 1",
      "Fatih / İstanbul",
    ],
    country: { en: "Türkiye", tr: "Türkiye" },
    mapsQuery:
      "Yavuz Sultan Selim Mah. Dr. Sadık Ahmet Cad. No: 24, Fatih, İstanbul",
  },
  phone: null as string | null,
  email: null as string | null,
  whatsapp: null as string | null,
};

export function mapsUrl(): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(company.address.mapsQuery)}`;
}
