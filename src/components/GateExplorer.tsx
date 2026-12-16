"use client";

import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { Gate, IconName } from "@/content/categories";
import { ArrowIcon, CategoryIcon } from "./Icons";
import { LoopVideo } from "./LoopVideo";
import s from "./GateExplorer.module.css";

export type ExplorerGate = {
  gate: Gate;
  icon: IconName;
  media: string;
  name: string;
  short: string;
  scope: string[];
  href: string;
};

type Props = {
  gates: ExplorerGate[];
  labels: { passesThrough: string; gateCta: string; pauseVideo: string; playVideo: string; gate: string };
};

/** Tabbed gate board: choose a gate on the black panel, its hall opens beside it. */
export function GateExplorer({ gates, labels }: Props) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % gates.length;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + gates.length) % gates.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = gates.length - 1;
    if (next >= 0) {
      e.preventDefault();
      setActive(next);
      tabs.current[next]?.focus();
    }
  };

  return (
    <div className={s.explorer}>
      <div className={s.board} role="tablist" aria-orientation="vertical" aria-label={labels.gate}>
        {gates.map((g, i) => (
          <button
            key={g.gate}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={active === i}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={active === i ? 0 : -1}
            className={s.tab}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <span className={s.gate}>{g.gate}</span>
            <CategoryIcon name={g.icon} size={28} className={s.icon} />
            <span className={s.tabName}>{g.name}</span>
            <ArrowIcon size={24} className={s.tabArrow} />
          </button>
        ))}
      </div>

      {gates.map((g, i) => (
        <div
          key={g.gate}
          role="tabpanel"
          id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`}
          hidden={active !== i}
          className={s.panel}
        >
          <LoopVideo
            name={g.media}
            className={s.media}
            pauseLabel={labels.pauseVideo}
            playLabel={labels.playVideo}
          />
          <div className={s.info}>
            <h3 className="t-h3">
              <span className={`gate ${s.infoGate}`}>{g.gate}</span> {g.name}
            </h3>
            <p className={s.short}>{g.short}</p>
            <div className={s.scopeBlock}>
              <p className={s.scopeTitle}>{labels.passesThrough}</p>
              <ul className={s.scope}>
                {g.scope.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <Link href={g.href} className="btn btn-ink">
              {labels.gateCta} {g.gate}
              <ArrowIcon size={20} />
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
