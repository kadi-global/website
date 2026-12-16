import Link from "next/link";
import { categories, categoryHref } from "@/content/categories";
import type { Locale } from "@/i18n/config";
import { ArrowIcon, CategoryIcon } from "./Icons";
import s from "./GateStrip.module.css";

/** The A–D strip that sits at the fold, one gate per column. */
export function GateStrip({ locale, label }: { locale: Locale; label: string }) {
  return (
    <nav className={s.strip} aria-label={label}>
      <div className="wrap">
        <ul className={s.list}>
        {categories.map((c) => (
          <li key={c.slug}>
            <Link href={categoryHref(locale, c.slug)} className={s.item}>
              <span className={`gate ${s.gate}`}>{c.gate}</span>
              <CategoryIcon name={c.icon} size={34} className={s.icon} />
              <span className={s.name}>{c.name[locale]}</span>
              <ArrowIcon size={22} className={s.arrow} />
            </Link>
          </li>
        ))}
        </ul>
      </div>
    </nav>
  );
}
