import Link from "next/link";
import { ArrowIcon, CloseIcon } from "@/components/Icons";
import s from "./not-found.module.css";

/** Bilingual: not-found receives no params, so it speaks both languages of the site. */
export default function NotFound() {
  return (
    <section className={s.page} aria-labelledby="nf-title">
      <div className={`wrap ${s.inner}`}>
        <div className={s.sign}>
          <span className={s.gate} aria-hidden="true">
            <CloseIcon size={52} />
          </span>
          <div className={s.text}>
            <h1 id="nf-title" className={s.title}>
              This gate is closed.
            </h1>
            <p lang="tr" className={s.alt}>
              Bu kapı kapalı.
            </p>
          </div>
        </div>
        <div className={s.links}>
          <Link href="/en" className="btn btn-signal" hrefLang="en">
            Back to the hub
            <ArrowIcon size={20} />
          </Link>
          <Link href="/tr" className="btn btn-ink" hrefLang="tr" lang="tr">
            Ana salona dön
            <ArrowIcon size={20} />
          </Link>
        </div>
      </div>
    </section>
  );
}
