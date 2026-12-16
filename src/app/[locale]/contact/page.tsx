import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRightIcon, PinIcon } from "@/components/Icons";
import { InquiryForm } from "@/components/InquiryForm";
import { categories } from "@/content/categories";
import { company, mapsUrl } from "@/content/company";
import { getCountries } from "@/content/countries";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates } from "@/lib/site";
import s from "./contact.module.css";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale).contact;
  return { title: d.title, description: d.description, alternates: alternates(locale, "contact") };
}

export default async function ContactPage({ params }: Params) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const d = dict.contact;

  return (
    <>
      <section className={s.page} aria-labelledby="page-title">
        <div className={`wrap ${s.layout}`}>
          <header className={s.head}>
            <h1 id="page-title" className={s.title}>
              {d.headline}
            </h1>
            <p className="t-lede muted">{d.lede}</p>
          </header>

          <div id="inquiry" className={s.formArea}>
            <InquiryForm
              locale={locale}
              t={dict.form}
              categories={categories.map((c) => ({ slug: c.slug, gate: c.gate, name: c.name[locale] }))}
              countries={getCountries(locale)}
            />
          </div>

          <aside className={s.office} aria-labelledby="office-title">
            <h2 id="office-title" className={s.officeTitle}>
              {d.officeTitle}
            </h2>
            <div className={s.officeBody}>
              <PinIcon size={24} />
              <address className={s.address}>
                <strong>{company.legalName}</strong>
                {company.address.lines.map((line) => (
                  <span key={line}>{line}</span>
                ))}
                <span>{company.address.country[locale]}</span>
              </address>
            </div>
            <a className={s.maps} href={mapsUrl()} target="_blank" rel="noopener noreferrer">
              {dict.istanbul.openMaps}
              <ArrowUpRightIcon size={18} />
            </a>
            {(company.phone || company.email) ? (
              <dl className={s.channels}>
                {company.phone && (
                  <div>
                    <dt>{dict.form.phone}</dt>
                    <dd>
                      <a href={`tel:${company.phone.replace(/\s/g, "")}`}>{company.phone}</a>
                    </dd>
                  </div>
                )}
                {company.email && (
                  <div>
                    <dt>{dict.form.email}</dt>
                    <dd>
                      <a href={`mailto:${company.email}`}>{company.email}</a>
                    </dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className={s.note}>{d.channelsNote}</p>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
