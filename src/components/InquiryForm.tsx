"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { Gate } from "@/content/categories";
import type { CountryOption } from "@/content/countries";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { company, mapsUrl } from "@/content/company";
import { DIRECTIONS, INCOTERMS, validateInquiry, type Direction, type FieldKey } from "@/lib/inquiry";
import { ArrowIcon, ArrowUpRightIcon } from "./Icons";
import s from "./InquiryForm.module.css";

type Props = {
  locale: Locale;
  t: Dictionary["form"];
  categories: { slug: string; gate: Gate; name: string }[];
  countries: CountryOption[];
};

type Status = "idle" | "sending" | "success" | "error";

const EMPTY = {
  name: "",
  company: "",
  email: "",
  phone: "",
  category: "",
  direction: "export" as Direction,
  country: "",
  message: "",
  incoterm: "",
  consent: false,
  website: "",
};

/** The inquiry, issued as a boarding pass: the stub fills in as you type and is stamped on success. */
export function InquiryForm({ locale, t, categories, countries }: Props) {
  const id = useId();
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldKey[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<"" | "network" | "unavailable">("");
  const [ref, setRef] = useState("");
  const [today, setToday] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const category = q.get("category") ?? "";
    const country = (q.get("country") ?? "").toUpperCase();
    setV((prev) => ({
      ...prev,
      category: categories.some((c) => c.slug === category) ? category : prev.category,
      country: countries.some((c) => c.code === country) ? country : prev.country,
    }));
  }, [categories, countries]);

  useEffect(() => {
    if (status !== "success" || !successRef.current) return;
    successRef.current.focus({ preventScroll: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    successRef.current.closest("[data-state]")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  }, [status]);

  useEffect(() => {
    const tag = locale === "tr" ? "tr-TR" : "en-GB";
    setToday(new Intl.DateTimeFormat(tag, { day: "2-digit", month: "short", year: "numeric" }).format(new Date()));
  }, [locale]);

  const set = <K extends keyof typeof EMPTY>(key: K, value: (typeof EMPTY)[K]) => {
    setV((prev) => ({ ...prev, [key]: value }));
    if (errors.includes(key as FieldKey)) setErrors((e) => e.filter((x) => x !== key));
  };

  const fid = (k: string) => `${id}-${k}`;
  const err = (k: FieldKey) => errors.includes(k);
  const errProps = (k: FieldKey) =>
    err(k) ? { "aria-invalid": true as const, "aria-describedby": `${fid(k)}-error` } : {};

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError("");
    const bad = validateInquiry(v);
    setErrors(bad);
    if (bad.length) {
      const first = formRef.current?.querySelector<HTMLElement>(`[name="${bad[0]}"]`);
      first?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, locale }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; ref?: string; error?: string };
      if (res.ok && data.ok && data.ref) {
        setRef(data.ref);
        setStatus("success");
        return;
      }
      // 404/405: no inquiry endpoint behind this host (the static preview), same as "not connected".
      const missing = res.status === 404 || res.status === 405;
      setServerError(data.error === "unavailable" || missing ? "unavailable" : "network");
      setStatus("error");
    } catch {
      setServerError("network");
      setStatus("error");
    }
  };

  const reset = () => {
    setV({ ...EMPTY });
    setErrors([]);
    setRef("");
    setStatus("idle");
  };

  const cat = categories.find((c) => c.slug === v.category);
  const code = v.country || "···";
  const [from, to] = v.direction === "import" ? [code, "IST"] : ["IST", code];
  const done = status === "success";

  return (
    <div className={s.pass} data-state={status}>
      <div className={s.main}>
        <div className={s.passHead}>
          <span className={s.passTitle}>{t.passTitle}</span>
          <span className={s.passBrand} aria-hidden="true">
            <strong>KADI</strong> GLOBAL
          </span>
        </div>

        {done ? (
          <div ref={successRef} className={s.success} tabIndex={-1} role="status">
            <h2 className={s.successTitle}>{t.success.title}</h2>
            <p>
              {t.success.body.split("{ref}")[0]}
              <strong className={s.refInline}>{ref}</strong>
              {t.success.body.split("{ref}")[1]}
            </p>
            <button type="button" className="btn btn-ink" onClick={reset}>
              {t.success.again}
              <ArrowIcon size={20} />
            </button>
          </div>
        ) : (
          <form ref={formRef} className={s.form} onSubmit={onSubmit} noValidate aria-describedby={errors.length ? `${id}-summary` : undefined}>
            {errors.length > 0 && (
              <p id={`${id}-summary`} ref={summaryRef} className={s.summary} role="alert">
                {t.errors.summary}
              </p>
            )}

            <div className={s.grid}>
              <div className="field">
                <label htmlFor={fid("name")}>{t.name}</label>
                <input
                  id={fid("name")}
                  name="name"
                  className="control"
                  autoComplete="name"
                  value={v.name}
                  onChange={(e) => set("name", e.target.value)}
                  {...errProps("name")}
                />
                {err("name") && <p id={`${fid("name")}-error`} className="field-error">{t.errors.name}</p>}
              </div>

              <div className="field">
                <label htmlFor={fid("company")}>{t.company}</label>
                <input
                  id={fid("company")}
                  name="company"
                  className="control"
                  autoComplete="organization"
                  value={v.company}
                  onChange={(e) => set("company", e.target.value)}
                  {...errProps("company")}
                />
                {err("company") && <p id={`${fid("company")}-error`} className="field-error">{t.errors.company}</p>}
              </div>

              <div className="field">
                <label htmlFor={fid("email")}>{t.email}</label>
                <input
                  id={fid("email")}
                  name="email"
                  type="email"
                  inputMode="email"
                  className="control"
                  autoComplete="email"
                  spellCheck={false}
                  value={v.email}
                  onChange={(e) => set("email", e.target.value)}
                  {...errProps("email")}
                />
                {err("email") && <p id={`${fid("email")}-error`} className="field-error">{t.errors.email}</p>}
              </div>

              <div className="field">
                <label htmlFor={fid("phone")}>
                  {t.phone} <span className={s.optional}>({t.optional})</span>
                </label>
                <input
                  id={fid("phone")}
                  name="phone"
                  type="tel"
                  className="control"
                  autoComplete="tel"
                  value={v.phone}
                  onChange={(e) => set("phone", e.target.value)}
                />
              </div>

              <div className={`field ${s.wide}`}>
                <label htmlFor={fid("category")}>{t.category}</label>
                <select
                  id={fid("category")}
                  name="category"
                  className="control"
                  value={v.category}
                  onChange={(e) => set("category", e.target.value)}
                  {...errProps("category")}
                >
                  <option value="">{t.categoryPlaceholder}</option>
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.gate} · {c.name}
                    </option>
                  ))}
                </select>
                {err("category") && <p id={`${fid("category")}-error`} className="field-error">{t.errors.category}</p>}
              </div>

              <fieldset className={`${s.direction} ${s.wide}`}>
                <legend className="label">{t.direction}</legend>
                <div className={s.segments}>
                  {DIRECTIONS.map((dir) => (
                    <label key={dir} className={s.segment}>
                      <input
                        type="radio"
                        name="direction"
                        value={dir}
                        checked={v.direction === dir}
                        onChange={() => set("direction", dir)}
                      />
                      <span>{t.directions[dir]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="field">
                <label htmlFor={fid("country")}>{t.country}</label>
                <select
                  id={fid("country")}
                  name="country"
                  className="control"
                  value={v.country}
                  onChange={(e) => set("country", e.target.value)}
                  aria-describedby={err("country") ? `${fid("country")}-error` : `${fid("country")}-hint`}
                  aria-invalid={err("country") || undefined}
                >
                  <option value="">{t.countryPlaceholder}</option>
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {err("country") ? (
                  <p id={`${fid("country")}-error`} className="field-error">{t.errors.country}</p>
                ) : (
                  <p id={`${fid("country")}-hint`} className={s.hint}>{t.countryHint}</p>
                )}
              </div>

              <div className="field">
                <label htmlFor={fid("incoterm")}>
                  {t.incoterm} <span className={s.optional}>({t.optional})</span>
                </label>
                <select
                  id={fid("incoterm")}
                  name="incoterm"
                  className="control"
                  value={v.incoterm}
                  onChange={(e) => set("incoterm", e.target.value)}
                >
                  <option value="">{t.incotermUnsure}</option>
                  {INCOTERMS.map((term) => (
                    <option key={term} value={term}>
                      {term}
                    </option>
                  ))}
                </select>
              </div>

              <div className={`field ${s.wide}`}>
                <label htmlFor={fid("message")}>{t.message}</label>
                <textarea
                  id={fid("message")}
                  name="message"
                  className="control"
                  rows={5}
                  placeholder={t.messagePlaceholder}
                  value={v.message}
                  onChange={(e) => set("message", e.target.value)}
                  {...errProps("message")}
                />
                {err("message") && <p id={`${fid("message")}-error`} className="field-error">{t.errors.message}</p>}
              </div>

              <div className={s.honeypot} aria-hidden="true">
                <label htmlFor={fid("website")}>Website</label>
                <input
                  id={fid("website")}
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={v.website}
                  onChange={(e) => set("website", e.target.value)}
                />
              </div>

              <div className={`${s.wide} ${s.consentRow}`}>
                <label className={s.consent}>
                  <input
                    type="checkbox"
                    name="consent"
                    checked={v.consent}
                    onChange={(e) => set("consent", e.target.checked)}
                    {...errProps("consent")}
                  />
                  <span>{t.consent}</span>
                </label>
                {err("consent") && <p id={`${fid("consent")}-error`} className="field-error">{t.errors.consent}</p>}
              </div>
            </div>

            {status === "error" && (
              <div className={serverError === "unavailable" ? s.notice : s.serverError} role="alert">
                <p>{serverError === "unavailable" ? t.errors.unavailable : t.errors.network}</p>
                {serverError === "unavailable" && (
                  <div className={s.fallback}>
                    <address>
                      <strong>{company.shortName}</strong>
                      {company.address.lines.map((line) => (
                        <span key={line}>{line}</span>
                      ))}
                    </address>
                    <a className={s.fallbackLink} href={mapsUrl()} target="_blank" rel="noopener noreferrer">
                      {t.errors.openMaps}
                      <ArrowUpRightIcon size={16} />
                    </a>
                  </div>
                )}
              </div>
            )}

            <button type="submit" className={`btn btn-signal ${s.submit}`} disabled={status === "sending"} aria-disabled={status === "sending"}>
              {status === "sending" ? t.sending : t.submit}
              <ArrowIcon size={20} />
            </button>
          </form>
        )}
      </div>

      <aside className={s.stub} aria-label={t.passTitle}>
        <div className={s.stubRow}>
          <span className={s.stubLabel}>{t.stub.gate}</span>
          <span className={s.stubGate} data-empty={!cat}>
            {cat?.gate ?? ""}
          </span>
        </div>
        <div className={s.route}>
          <div>
            <span className={s.stubLabel}>{t.stub.from}</span>
            <span className={s.code}>{from}</span>
          </div>
          <ArrowIcon size={28} className={s.routeArrow} />
          <div>
            <span className={s.stubLabel}>{t.stub.to}</span>
            <span className={s.code}>{to}</span>
          </div>
        </div>
        <div className={s.stubRow}>
          <span className={s.stubLabel}>{t.stub.company}</span>
          <span className={s.stubValue}>{v.company.trim() || "—"}</span>
        </div>
        <div className={s.stubRow}>
          <span className={s.stubLabel}>{t.stub.date}</span>
          <span className={s.stubValue}>{today || "—"}</span>
        </div>
        <div className={s.stubRow}>
          <span className={s.stubLabel}>{t.stub.ref}</span>
          <span className={s.stubRef} data-done={done}>
            {done ? ref : t.stub.pending}
          </span>
        </div>
      </aside>
    </div>
  );
}
