import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClosingPanel } from "@/components/ClosingPanel";
import { GateDirectory } from "@/components/GateDirectory";
import { ArrowIcon } from "@/components/Icons";
import { PageIntro } from "@/components/PageIntro";
import { company } from "@/content/company";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/lib/site";
import p from "../pages.module.css";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale).company;
  return { title: d.title, description: d.description, alternates: alternates(locale, "company") };
}

export default async function CompanyPage({ params }: Params) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const c = dict.company;

  return (
    <>
      <PageIntro
        title={c.headline}
        lede={c.lede}
        image={{
          src: "/media/company.jpg",
          alt:
            locale === "tr"
              ? "Çizim: Fatih'te tarihi yarımadanın çatıları ve camileri."
              : "Illustration: rooftops and mosques of the historic peninsula in Fatih.",
        }}
      />

      <section className="section" aria-labelledby="record-title">
        <div className={`wrap ${p.split}`}>
          <div className={p.plaque}>
            <h2 id="record-title" className={p.plaqueTitle}>
              {c.plaqueTitle}
            </h2>
            <dl className={p.plaqueList}>
              <div>
                <dt>{c.plaque.legalName}</dt>
                <dd className={p.legal}>{company.legalName}</dd>
              </div>
              <div>
                <dt>{c.plaque.type}</dt>
                <dd>{c.plaque.typeValue}</dd>
              </div>
              <div>
                <dt>{c.plaque.activity}</dt>
                <dd>{c.plaque.activityValue}</dd>
              </div>
              <div>
                <dt>{c.plaque.address}</dt>
                <dd>
                  <address className={p.address}>
                    {company.address.lines.map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                    <span>{company.address.country[locale]}</span>
                  </address>
                </dd>
              </div>
            </dl>
          </div>

          <div className={p.stack}>
            <header className="section-head">
              <h2 className="t-h2">{c.tradeTitle}</h2>
              <p className="t-lede muted">{c.tradeLede}</p>
            </header>
            <GateDirectory locale={locale} compact headingLevel={3} />
          </div>
        </div>
      </section>

      <section className={p.band} aria-labelledby="place-title">
        <div className={`wrap ${p.bandInner}`}>
          <h2 id="place-title" className="t-h2">
            {c.placeTitle}
          </h2>
          <div className={p.stack}>
            <p className="t-lede">{c.placeLede}</p>
            <Link href={`/${locale}/istanbul`} className="btn btn-ink">
              {c.placeCta}
              <ArrowIcon size={20} />
            </Link>
          </div>
        </div>
      </section>

      <ClosingPanel locale={locale} dict={dict} />
    </>
  );
}
