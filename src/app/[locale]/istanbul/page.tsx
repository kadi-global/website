import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClosingPanel } from "@/components/ClosingPanel";
import { ArrowUpRightIcon, PinIcon } from "@/components/Icons";
import { LoopVideo } from "@/components/LoopVideo";
import { CrossroadsMap } from "@/components/map/CrossroadsMap";
import { getMapCities, ringLabels } from "@/components/map/cities";
import { company, mapsUrl } from "@/content/company";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/lib/site";
import p from "../pages.module.css";
import s from "./istanbul.module.css";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale).istanbul;
  return { title: d.title, description: d.description, alternates: alternates(locale, "istanbul") };
}

export default async function IstanbulPage({ params }: Params) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const d = dict.istanbul;

  return (
    <>
      <section className={s.hero} aria-labelledby="page-title">
        <LoopVideo
          name="istanbul"
          priority
          className={s.media}
          pauseLabel={dict.a11y.pauseVideo}
          playLabel={dict.a11y.playVideo}
          controls="top-right"
        />
        <div className={`wrap ${s.heroInner}`}>
          <div className={s.panel}>
            <h1 id="page-title" className={s.title}>
              {d.headline}
            </h1>
            <p className="t-lede">{d.lede}</p>
          </div>
        </div>
      </section>

      <section className={`section ${p.ink}`} aria-labelledby="map-title">
        <div className="wrap">
          <header className="section-head">
            <h2 id="map-title" className="t-h2">
              {d.mapTitle}
            </h2>
            <p className="t-lede">{dict.home.mapLede}</p>
          </header>
          <CrossroadsMap
            variant="full"
            cities={getMapCities(locale)}
            rings={ringLabels(locale)}
            origin={dict.map.origin.toLocaleUpperCase(locale === "tr" ? "tr-TR" : "en-GB")}
            listTitle={dict.map.listTitle}
            caption={dict.map.caption}
            km={dict.map.km}
          />
        </div>
      </section>

      <section className="section" aria-labelledby="facts-title">
        <div className="wrap">
          <header className="section-head">
            <h2 id="facts-title" className="t-h2">
              {d.factsTitle}
            </h2>
          </header>
          <dl className={p.facts}>
            {d.facts.map(([term, def]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{def}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={p.band} aria-labelledby="address-title">
        <div className={`wrap ${p.bandInner}`}>
          <h2 id="address-title" className="t-h2">
            {d.addressTitle}
          </h2>
          <div className={s.addressBlock}>
            <PinIcon size={28} className={s.pin} />
            <address className={s.address}>
              <strong>{company.legalName}</strong>
              {company.address.lines.map((line) => (
                <span key={line}>{line}</span>
              ))}
              <span>{company.address.country[locale]}</span>
            </address>
            <a className="btn btn-ink" href={mapsUrl()} target="_blank" rel="noopener noreferrer">
              {d.openMaps}
              <ArrowUpRightIcon size={20} />
            </a>
          </div>
        </div>
      </section>

      <ClosingPanel locale={locale} dict={dict} />
    </>
  );
}
