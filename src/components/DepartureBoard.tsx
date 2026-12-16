"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { Locale } from "@/i18n/config";
import s from "./DepartureBoard.module.css";

export type BoardRow = { no: string; stage: string; detail: string };

type Props = {
  rows: BoardRow[];
  locale: Locale;
  label: string;
  head: { step: string; stage: string; detail: string };
  cells?: number;
  showDetail?: boolean;
};

const CHARSET = {
  en: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  tr: "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ0123456789",
};

/**
 * A split-flap departure board. The server renders the final letters; once the
 * board scrolls into view, each tile riffles through the alphabet and lands.
 */
export function DepartureBoard({ rows, locale, label, head, cells = 9, showDetail = true }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const upper = (t: string) => t.toLocaleUpperCase(locale === "tr" ? "tr-TR" : "en-GB");

  useEffect(() => {
    const board = ref.current;
    if (!board) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tiles = Array.from(board.querySelectorAll<HTMLElement>("[data-final]"));
    const charset = CHARSET[locale];
    let timers: number[] = [];

    const run = () => {
      tiles.forEach((tile, i) => {
        const final = tile.dataset.final ?? "";
        const row = Number(tile.dataset.row ?? 0);
        const col = Number(tile.dataset.col ?? 0);
        const flips = final.trim() ? 5 + ((col * 7 + row * 3) % 6) + row : 2;
        let n = 0;
        const step = () => {
          n += 1;
          const done = n >= flips;
          tile.textContent = done ? final : charset[Math.floor(Math.random() * charset.length)];
          tile.animate(
            [
              { transform: "perspective(240px) rotateX(-80deg)", filter: "brightness(1.5)" },
              { transform: "perspective(240px) rotateX(0deg)", filter: "brightness(1)" },
            ],
            { duration: 90, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          );
          if (!done) timers.push(window.setTimeout(step, 62));
        };
        timers.push(window.setTimeout(step, 120 + row * 140 + col * 28 + (i % 3) * 6));
      });
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(board);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
      timers = [];
    };
  }, [locale]);

  return (
    <div ref={ref} className={s.board} data-detail={showDetail} style={{ "--cells": cells } as CSSProperties}>
      <div className={s.head} aria-hidden="true">
        <span>{head.step}</span>
        <span>{head.stage}</span>
        {showDetail && <span className={s.headDetail}>{head.detail}</span>}
      </div>
      <ol className={s.rows} aria-label={label}>
        {rows.map((r, ri) => {
          const stage = upper(r.stage).padEnd(cells, " ").slice(0, cells);
          return (
            <li key={r.no} className={s.row}>
              <span className="sr-only">
                {r.no}. {r.stage}
                {showDetail ? "" : `: ${r.detail}`}
              </span>
              <span className={s.flaps} aria-hidden="true" data-kind="no">
                {r.no.split("").map((ch, ci) => (
                  <span key={ci} className={`${s.tile} ${s.tileNo}`} data-final={ch} data-row={ri} data-col={ci}>
                    {ch}
                  </span>
                ))}
              </span>
              <span className={s.flaps} aria-hidden="true">
                {stage.split("").map((ch, ci) => (
                  <span key={ci} className={s.tile} data-final={ch} data-row={ri} data-col={ci + 2}>
                    {ch}
                  </span>
                ))}
              </span>
              {showDetail && <p className={s.detail}>{r.detail}</p>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
