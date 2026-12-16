"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import type { Gate } from "@/content/categories";
import type { CountryOption } from "@/content/countries";
import type { Locale } from "@/i18n/config";
import { ArrowIcon } from "./Icons";
import s from "./QuotePanel.module.css";

type Labels = {
  title: string[];
  category: string;
  categoryPlaceholder: string;
  country: string;
  countryPlaceholder: string;
  send: string;
};

type Props = {
  locale: Locale;
  labels: Labels;
  categories: { slug: string; gate: Gate; name: string }[];
  countries: CountryOption[];
};

/** The black quote panel: picks a gate and a country, then hands over to the full pass on Contact. */
export function QuotePanel({ locale, labels, categories, countries }: Props) {
  const router = useRouter();
  const id = useId();
  const [category, setCategory] = useState("");
  const [country, setCountry] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (category) q.set("category", category);
    if (country) q.set("country", country);
    const qs = q.toString();
    router.push(`/${locale}/contact${qs ? `?${qs}` : ""}#inquiry`);
  };

  return (
    <form className={s.panel} onSubmit={onSubmit} aria-labelledby={`${id}-title`}>
      <div className={s.title} id={`${id}-title`}>
        <span className={s.badge} aria-hidden="true">
          <ArrowIcon size={26} />
        </span>
        <span>
          {labels.title[0]}{" "}
          <br />
          {labels.title[1]}
        </span>
      </div>

      <div className={s.field}>
        <label htmlFor={`${id}-cat`}>{labels.category}</label>
        <select
          id={`${id}-cat`}
          className="control"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">{labels.categoryPlaceholder}</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.gate} · {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className={s.field}>
        <label htmlFor={`${id}-country`}>{labels.country}</label>
        <select
          id={`${id}-country`}
          className="control"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
        >
          <option value="">{labels.countryPlaceholder}</option>
          {countries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <button type="submit" className={`btn btn-signal ${s.submit}`}>
        {labels.send}
        <ArrowIcon size={20} />
      </button>
    </form>
  );
}
