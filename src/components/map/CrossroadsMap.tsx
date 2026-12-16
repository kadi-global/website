"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { MapCity } from "./cities";
import s from "./CrossroadsMap.module.css";

const Scene = dynamic(() => import("./CrossroadsScene"), { ssr: false });

type Props = {
  cities: MapCity[];
  rings: string[];
  origin: string;
  listTitle: string;
  caption: string;
  km: string;
  variant?: "preview" | "full";
};

/**
 * The crossroads map: an azimuthal-equidistant dot map centred on the office,
 * rendered in WebGL once it scrolls into view, with the same data as a list.
 */
export function CrossroadsMap({ cities, rings, origin, listTitle, caption, km, variant = "preview" }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setMounted(true);
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className={s.map} data-variant={variant}>
      <figure className={s.figure}>
        <div ref={stageRef} className={s.stage}>
          {mounted && (
            <Scene
              cities={cities}
              rings={rings}
              origin={origin}
              active={active}
              reduced={reduced}
              paused={!visible}
            />
          )}
        </div>
        <figcaption className={s.caption}>{caption}</figcaption>
      </figure>

      <div className={s.listBlock}>
        <p className={s.listTitle}>{listTitle}</p>
        <ol className={s.list} onMouseLeave={() => setActive(null)}>
          {cities.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className={s.city}
                aria-pressed={active === c.id}
                onMouseEnter={() => setActive(c.id)}
                onFocus={() => setActive(c.id)}
                onBlur={() => setActive(null)}
                onClick={() => setActive((v) => (v === c.id ? null : c.id))}
              >
                <span className={s.cityName}>{c.name}</span>
                <span className={s.cityKm}>
                  {c.kmLabel} <span className={s.unit}>{km}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
