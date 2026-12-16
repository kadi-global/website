import { categories, categoryHref } from "@/content/categories";
import { getCountries } from "@/content/countries";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { LoopVideo } from "./LoopVideo";
import { QuotePanel } from "./QuotePanel";
import { WayfindingSign } from "./WayfindingSign";
import s from "./Hero.module.css";

export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const h = dict.home;
  return (
    <section className={s.hero} data-sign-host aria-labelledby="hero-title">
      <LoopVideo
        name="hero-hub"
        priority
        className={s.media}
        pauseLabel={dict.a11y.pauseVideo}
        playLabel={dict.a11y.playVideo}
        controls="top-right"
      >
        <div className={s.scrim} aria-hidden="true" />
      </LoopVideo>

      <div className={`wrap ${s.inner}`}>
        <div className={s.copy}>
          <h1 id="hero-title" className={`t-display ${s.title}`}>
            {h.headline}
          </h1>
          <p className={`t-lede ${s.lede}`}>{h.lede}</p>
        </div>

        <div className={s.sign}>
          <WayfindingSign
            label={dict.a11y.gatesNav}
            items={categories.map((c) => ({
              gate: c.gate,
              name: c.name[locale],
              href: categoryHref(locale, c.slug),
              icon: c.icon,
            }))}
          />
        </div>

        <div className={s.quote}>
          <QuotePanel
            locale={locale}
            labels={{
              title: h.quoteTitle,
              category: h.category,
              categoryPlaceholder: h.categoryPlaceholder,
              country: h.country,
              countryPlaceholder: h.countryPlaceholder,
              send: h.send,
            }}
            categories={categories.map((c) => ({ slug: c.slug, gate: c.gate, name: c.name[locale] }))}
            countries={getCountries(locale)}
          />
        </div>
      </div>
    </section>
  );
}
