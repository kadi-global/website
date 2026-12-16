import Link from "next/link";
import { company } from "@/content/company";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { ArrowIcon, PinIcon } from "./Icons";
import s from "./ClosingPanel.module.css";

/** The last sign before the exit: one action, and where the office is. */
export function ClosingPanel({ locale, dict, title, lede }: { locale: Locale; dict: Dictionary; title?: string; lede?: string }) {
  return (
    <section className={s.closing} aria-labelledby="closing-title">
      <div className={`wrap ${s.inner}`}>
        <div className={s.copy}>
          <h2 id="closing-title" className="t-h2">
            {title ?? dict.home.closingTitle}
          </h2>
          <p className="t-lede">{lede ?? dict.home.closingLede}</p>
        </div>
        <div className={s.actions}>
          <Link href={`/${locale}/contact`} className={`btn btn-ink ${s.cta}`}>
            {dict.nav.quote}
            <ArrowIcon size={22} />
          </Link>
          <p className={s.address}>
            <PinIcon size={20} />
            <span>
              {company.address.lines[1]}, {company.address.lines[3]}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
