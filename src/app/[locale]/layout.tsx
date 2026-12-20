import type { Metadata, Viewport } from "next";
import { Barlow_Semi_Condensed, Figtree } from "next/font/google";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { siteUrl } from "@/lib/site";
import "../globals.css";

const sans = Figtree({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const sign = Barlow_Semi_Condensed({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  variable: "--font-sign",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export const viewport: Viewport = {
  themeColor: "#f4f1ec",
  colorScheme: "light",
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: dict.meta.homeTitle, template: `%s · ${dict.meta.siteName}` },
    description: dict.meta.homeDescription,
    applicationName: dict.meta.siteName,
    // NOINDEX=1 keeps a temporary preview build out of search results.
    ...(process.env.NOINDEX === "1" ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: "website",
      siteName: dict.meta.siteName,
      locale: locale === "tr" ? "tr_TR" : "en_GB",
      // Link preview with the logo panel (scripts/build-og.mjs).
      images: [{ url: `/og/home-${locale}.jpg`, width: 1200, height: 630, alt: dict.meta.siteName }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <html lang={locale} className={`${sans.variable} ${sign.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          {dict.a11y.skip}
        </a>
        <SiteHeader locale={locale} nav={dict.nav} a11y={dict.a11y} descriptor={dict.brand.descriptor} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter locale={locale} dict={dict} />
      </body>
    </html>
  );
}
