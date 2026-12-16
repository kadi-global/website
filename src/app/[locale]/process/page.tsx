import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClosingPanel } from "@/components/ClosingPanel";
import { DepartureBoard } from "@/components/DepartureBoard";
import { PageIntro } from "@/components/PageIntro";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/lib/site";
import p from "../pages.module.css";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale).process;
  return { title: d.title, description: d.description, alternates: alternates(locale, "process") };
}

export default async function ProcessPage({ params }: Params) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const d = dict.process;

  return (
    <>
      <PageIntro
        title={d.headline}
        lede={d.lede}
        image={{
          src: "/media/process.jpg",
          alt:
            locale === "tr"
              ? "Çizim: alacakaranlıkta bir yükleme rampasında forklift ve konteyner."
              : "Illustration: a forklift and a container at a loading dock at dusk.",
        }}
      />

      <section className="section" aria-label={d.boardLabel}>
        <div className="wrap">
          <DepartureBoard
            locale={locale}
            label={d.boardLabel}
            head={{ step: d.step, stage: d.stage, detail: d.detail }}
            rows={dict.steps.map(([stage, detail], i) => ({ no: String(i + 1).padStart(2, "0"), stage, detail }))}
          />
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }} aria-labelledby="docs-title">
        <div className="wrap">
          <header className="section-head">
            <h2 id="docs-title" className="t-h2">
              {d.docsTitle}
            </h2>
            <p className="t-lede muted">{d.docsLede}</p>
          </header>
          <dl className={p.facts}>
            {d.docs.map(([term, def]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{def}</dd>
              </div>
            ))}
          </dl>
          <aside className={p.note} aria-labelledby="incoterms-title">
            <span className={p.noteMark} aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M3.5 12h15.5M13 5.5 19.5 12 13 18.5" />
              </svg>
            </span>
            <div className={p.stack} style={{ gap: 8 }}>
              <h3 id="incoterms-title">{d.incotermsTitle}</h3>
              <p>{d.incotermsLede}</p>
            </div>
          </aside>
        </div>
      </section>

      <ClosingPanel locale={locale} dict={dict} />
    </>
  );
}
