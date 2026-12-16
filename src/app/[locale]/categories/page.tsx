import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClosingPanel } from "@/components/ClosingPanel";
import { GateDirectory } from "@/components/GateDirectory";
import { PageIntro } from "@/components/PageIntro";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/lib/site";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale).categories;
  return { title: d.title, description: d.description, alternates: alternates(locale, "categories") };
}

export default async function CategoriesPage({ params }: Params) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const c = dict.categories;

  return (
    <>
      <PageIntro title={c.headline} lede={c.lede} />
      <section className="section" aria-label={c.title} style={{ paddingTop: "clamp(48px, 6vw, 80px)" }}>
        <div className="wrap">
          <GateDirectory locale={locale} />
        </div>
      </section>
      <ClosingPanel locale={locale} dict={dict} />
    </>
  );
}
