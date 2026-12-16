import Link from "next/link";
import { company, mapsUrl } from "@/content/company";
import { categories, categoryHref } from "@/content/categories";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { ArrowUpRightIcon } from "./Icons";
import { Wordmark } from "./Wordmark";
import s from "./SiteFooter.module.css";

const PAGES = ["company", "categories", "process", "istanbul", "contact"] as const;

export function SiteFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const year = new Date().getFullYear();
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.grid}`}>
        <div className={s.identity}>
          <Wordmark tone="light" descriptor={dict.brand.descriptor} />
          <dl className={s.record}>
            <div>
              <dt>{dict.footer.legal}</dt>
              <dd>{company.legalName}</dd>
            </div>
            <div>
              <dt>{dict.footer.address}</dt>
              <dd>
                <address>
                  {company.address.lines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                  <span>{company.address.country[locale]}</span>
                </address>
                <a className={s.maps} href={mapsUrl()} target="_blank" rel="noopener noreferrer">
                  {dict.istanbul.openMaps}
                  <ArrowUpRightIcon size={16} />
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <nav className={s.col} aria-label={dict.footer.pages}>
          <p className={s.colTitle}>{dict.footer.pages}</p>
          <ul>
            <li>
              <Link href={`/${locale}`}>{dict.nav.home}</Link>
            </li>
            {PAGES.map((p) => (
              <li key={p}>
                <Link href={`/${locale}/${p}`}>{dict.nav[p]}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className={s.col} aria-label={dict.a11y.gatesNav}>
          <p className={s.colTitle}>{dict.nav.categories}</p>
          <ul className={s.gates}>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={categoryHref(locale, c.slug)}>
                  <span className="gate">{c.gate}</span>
                  {c.name[locale]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className={`wrap ${s.base}`}>
        <p className={s.note}>{dict.footer.imagery}</p>
        <p className={s.copy}>
          © {year} {company.shortName} {dict.footer.rights}
        </p>
      </div>
    </footer>
  );
}
