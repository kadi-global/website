"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { locales, switchLocalePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { ArrowIcon, CloseIcon, MenuIcon } from "./Icons";
import { Wordmark } from "./Wordmark";
import s from "./SiteHeader.module.css";

type Props = {
  locale: Locale;
  nav: Dictionary["nav"];
  a11y: Dictionary["a11y"];
  descriptor: string[];
};

const PAGES = ["company", "categories", "process", "istanbul", "contact"] as const;

export function SiteHeader({ locale, nav, a11y, descriptor }: Props) {
  const pathname = usePathname() ?? `/${locale}`;
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.classList.add("menu-open");
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("menu-open");
    };
  }, [open]);

  const isCurrent = (page: string) => {
    const base = `/${locale}/${page}`;
    return pathname === base || pathname.startsWith(`${base}/`);
  };

  const setLocaleCookie = (l: Locale) => {
    document.cookie = `NEXT_LOCALE=${l}; path=/; max-age=31536000; samesite=lax`;
  };

  const langSwitch = (
    <div className={s.lang} role="group" aria-label={a11y.language}>
      {locales.map((l, i) => (
        <span key={l} className={s.langItem}>
          {i > 0 && <span className={s.langSep} aria-hidden="true" />}
          <Link
            href={switchLocalePath(pathname, l)}
            hrefLang={l}
            lang={l}
            aria-current={l === locale ? "true" : undefined}
            className={s.langLink}
            onClick={() => setLocaleCookie(l)}
          >
            {l.toUpperCase()}
          </Link>
        </span>
      ))}
    </div>
  );

  return (
    <header className={s.header}>
      <div className={s.bar}>
        <Link href={`/${locale}`} className={s.brand} aria-label={`Kadi Global, ${nav.home}`}>
          <Wordmark descriptor={descriptor} />
        </Link>

        <nav className={s.nav} aria-label={a11y.mainNav}>
          <ul>
            {PAGES.map((p) => (
              <li key={p}>
                <Link href={`/${locale}/${p}`} className={s.navLink} aria-current={isCurrent(p) ? "page" : undefined}>
                  {nav[p]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={s.actions}>
          {langSwitch}
          <Link href={`/${locale}/contact`} className={`btn btn-signal ${s.cta}`}>
            {nav.quote}
            <ArrowIcon size={20} />
          </Link>
        </div>

        <button
          ref={buttonRef}
          type="button"
          className={s.menuButton}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
          <span className="sr-only">{open ? a11y.closeMenu : a11y.openMenu}</span>
        </button>
      </div>

      <div id="site-menu" ref={panelRef} className={s.panel} data-open={open} hidden={!open}>
        <nav aria-label={a11y.mainNav}>
          <ul className={s.panelList}>
            {PAGES.map((p) => (
              <li key={p}>
                <Link
                  href={`/${locale}/${p}`}
                  className={s.panelLink}
                  aria-current={isCurrent(p) ? "page" : undefined}
                >
                  <span>{nav[p]}</span>
                  <ArrowIcon size={22} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={s.panelFoot}>
          {langSwitch}
          <Link href={`/${locale}/contact`} className="btn btn-signal">
            {nav.quote}
            <ArrowIcon size={20} />
          </Link>
        </div>
      </div>
    </header>
  );
}
