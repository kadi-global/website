import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowIcon, ArrowLeftIcon, CategoryIcon } from "@/components/Icons";
import { LoopVideo } from "@/components/LoopVideo";
import { categories, categoryHref, categorySlugs, getCategory } from "@/content/categories";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/lib/site";
import s from "./category.module.css";

type Params = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return categorySlugs.map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params;
  const cat = getCategory(slug);
  if (!isLocale(locale) || !cat) return {};
  const d = getDictionary(locale).categories;
  return {
    title: `${d.gate} ${cat.gate}: ${cat.name[locale]}`,
    description: cat.lede[locale],
    alternates: alternates(locale, `categories/${slug}`),
    // Link preview: the category photo with the Kadi Global sign and this gate (scripts/build-og.mjs).
    openGraph: {
      type: "website",
      siteName: getDictionary(locale).meta.siteName,
      locale: locale === "tr" ? "tr_TR" : "en_GB",
      images: [{ url: `/og/${cat.slug}-${locale}.jpg`, width: 1200, height: 630, alt: `Kadi Global · ${cat.gate} ${cat.name[locale]}` }],
    },
  };
}

export default async function CategoryPage({ params }: Params) {
  const { locale, slug } = await params;
  const cat = getCategory(slug);
  if (!isLocale(locale) || !cat) notFound();
  const dict = getDictionary(locale);
  const d = dict.categories;
  const i = categories.indexOf(cat);
  const prev = categories[(i - 1 + categories.length) % categories.length];
  const next = categories[(i + 1) % categories.length];

  return (
    <>
      <section className={s.hero} aria-labelledby="page-title">
        <LoopVideo
          name={cat.media}
          priority
          className={s.media}
          pauseLabel={dict.a11y.pauseVideo}
          playLabel={dict.a11y.playVideo}
          controls="top-right"
        />
        <p className="sr-only">{cat.alt[locale]}</p>
        <div className={`wrap ${s.heroInner}`}>
          <div className={s.sign}>
            <span className={s.gate} aria-hidden="true">
              {cat.gate}
            </span>
            <div className={s.signText}>
              <h1 id="page-title" className={s.title}>
                <span className="sr-only">
                  {d.gate} {cat.gate}:{" "}
                </span>
                {cat.name[locale]}
              </h1>
              <p className={s.short}>{cat.short[locale]}</p>
            </div>
            <CategoryIcon name={cat.icon} size={44} className={s.signIcon} />
          </div>
        </div>
      </section>

      <section className="section" aria-label={d.scopeTitle}>
        <div className={`wrap ${s.body}`}>
          <p className={`t-lede ${s.lede}`}>{cat.lede[locale]}</p>

          <div className={s.columns}>
            <div className={s.block}>
              <h2 className={s.blockTitle}>{d.scopeTitle}</h2>
              <ul className={s.scope}>
                {cat.scope[locale].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className={`${s.block} ${s.inquiry}`}>
              <h2 className={s.blockTitle}>{d.inquiryTitle}</h2>
              <ul className={s.checklist}>
                {cat.inquiry[locale].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <Link href={`/${locale}/contact?category=${cat.slug}#inquiry`} className="btn btn-signal">
                {d.cta}
                <ArrowIcon size={20} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className={s.hsSection} aria-labelledby="hs-title">
        <div className="wrap">
          <header className="section-head">
            <h2 id="hs-title" className="t-h2">
              {d.hsTitle}
            </h2>
            <p className="t-lede muted">{d.hsLede}</p>
          </header>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th scope="col">{d.hsCode}</th>
                  <th scope="col">{d.hsDescription}</th>
                </tr>
              </thead>
              <tbody>
                {cat.hs.map((row) => (
                  <tr key={row.code}>
                    <th scope="row" className={s.code}>
                      {row.code}
                    </th>
                    <td>{row.label[locale]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <nav className={s.gateNav} aria-label={dict.a11y.gatesNav}>
        <div className={`wrap ${s.gateNavInner}`}>
          <Link href={categoryHref(locale, prev.slug)} className={s.navLink} rel="prev">
            <ArrowLeftIcon size={26} className={s.navArrow} />
            <span className={s.navGate}>{prev.gate}</span>
            <span className={s.navText}>
              <span className={s.navLabel}>{d.prev}</span>
              <span className={s.navName}>{prev.name[locale]}</span>
            </span>
          </Link>
          <Link href={`/${locale}/categories`} className={s.navAll}>
            {d.all}
          </Link>
          <Link href={categoryHref(locale, next.slug)} className={`${s.navLink} ${s.navNext}`} rel="next">
            <span className={s.navText}>
              <span className={s.navLabel}>{d.next}</span>
              <span className={s.navName}>{next.name[locale]}</span>
            </span>
            <span className={s.navGate}>{next.gate}</span>
            <ArrowIcon size={26} className={s.navArrow} />
          </Link>
        </div>
      </nav>
    </>
  );
}
