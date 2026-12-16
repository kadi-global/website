import Image from "next/image";
import { asset } from "@/lib/asset";
import Link from "next/link";
import { categories, categoryHref } from "@/content/categories";
import type { Locale } from "@/i18n/config";
import { ArrowIcon, CategoryIcon } from "./Icons";
import s from "./GateDirectory.module.css";

/** Full-width directory of the four gates, read like the board at a terminal entrance. */
export function GateDirectory({ locale, compact = false, headingLevel = 2 }: { locale: Locale; compact?: boolean; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <ul className={s.directory} data-compact={compact}>
      {categories.map((c) => (
        <li key={c.slug}>
          <Link href={categoryHref(locale, c.slug)} className={s.row}>
            <span className={s.gate} aria-hidden="true">
              {c.gate}
            </span>
            <span className={s.text}>
              <H className={s.name}>
                <span className="sr-only">{c.gate}: </span>
                {c.name[locale]}
              </H>
              <span className={s.short}>{c.short[locale]}</span>
              {!compact && (
                <span className={s.scope}>
                  {c.scope[locale].slice(0, 4).map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </span>
              )}
            </span>
            {!compact && (
              <span className={s.thumb}>
                <Image src={asset(`/media/${c.media}.jpg`)} alt="" fill sizes="(max-width: 900px) 100vw, 320px" />
              </span>
            )}
            <span className={s.end}>
              <CategoryIcon name={c.icon} size={30} className={s.icon} />
              <ArrowIcon size={28} className={s.arrow} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
