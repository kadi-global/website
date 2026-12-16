import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DepartureBoard } from "@/components/DepartureBoard";
import { GateExplorer } from "@/components/GateExplorer";
import { GateStrip } from "@/components/GateStrip";
import { Hero } from "@/components/Hero";
import { ArrowIcon } from "@/components/Icons";
import { CrossroadsMap } from "@/components/map/CrossroadsMap";
import { getMapCities, ringLabels } from "@/components/map/cities";
import { ClosingPanel } from "@/components/ClosingPanel";
import { categories, categoryHref } from "@/content/categories";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/lib/site";
import s from "./home.module.css";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: { absolute: dict.meta.homeTitle },
    description: dict.meta.homeDescription,
    alternates: alternates(locale, ""),
  };
}

export default async function HomePage({ params }: Params) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const h = dict.home;

  return (
    <>
      <Hero locale={locale} dict={dict} />
      <GateStrip locale={locale} label={dict.a11y.gatesNav} />

      <section className="section" aria-labelledby="gates-title">
        <div className="wrap">
          <header className="section-head">
            <h2 id="gates-title" className="t-h2">
              {h.gatesTitle}
            </h2>
            <p className="t-lede muted">{h.gatesLede}</p>
          </header>
          <GateExplorer
            gates={categories.map((c) => ({
              gate: c.gate,
              icon: c.icon,
              media: c.media,
              name: c.name[locale],
              short: c.short[locale],
              scope: c.scope[locale],
              href: categoryHref(locale, c.slug),
            }))}
            labels={{
              passesThrough: h.passesThrough,
              gateCta: h.gateCta,
              pauseVideo: dict.a11y.pauseVideo,
              playVideo: dict.a11y.playVideo,
              gate: dict.a11y.gatesNav,
            }}
          />
        </div>
      </section>

      <section className={`section ${s.ink}`} aria-labelledby="map-title">
        <div className="wrap">
          <header className={`section-head ${s.mapHead}`}>
            <h2 id="map-title" className="t-h2">
              {h.mapTitle}
            </h2>
            <p className="t-lede">{h.mapLede}</p>
          </header>
          <CrossroadsMap
            cities={getMapCities(locale)}
            rings={ringLabels(locale)}
            origin={dict.map.origin.toLocaleUpperCase(locale === "tr" ? "tr-TR" : "en-GB")}
            listTitle={dict.map.listTitle}
            caption={dict.map.caption}
            km={dict.map.km}
          />
          <Link href={`/${locale}/istanbul`} className={`btn btn-signal ${s.mapCta}`}>
            {h.mapCta}
            <ArrowIcon size={20} />
          </Link>
        </div>
      </section>

      <section className="section" aria-labelledby="process-title">
        <div className={`wrap ${s.process}`}>
          <header className={s.processHead}>
            <h2 id="process-title" className="t-h2">
              {h.processTitle}
            </h2>
            <p className="t-lede muted">{h.processLede}</p>
            <Link href={`/${locale}/process`} className="btn btn-ink">
              {h.processCta}
              <ArrowIcon size={20} />
            </Link>
          </header>
          <DepartureBoard
            locale={locale}
            label={dict.process.boardLabel}
            head={{ step: dict.process.step, stage: dict.process.stage, detail: dict.process.detail }}
            rows={dict.steps.map(([stage, detail], i) => ({ no: String(i + 1).padStart(2, "0"), stage, detail }))}
            showDetail={false}
          />
        </div>
      </section>

      <ClosingPanel locale={locale} dict={dict} />
    </>
  );
}
