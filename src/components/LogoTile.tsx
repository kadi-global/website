"use client";

import { useEffect, useRef } from "react";
import s from "./LogoTile.module.css";

/**
 * The Kadi Global K. Its two arms meet the stem exactly on the tile's hinge line:
 * the crossroads point is where the flap folds. 100-unit grid, see public/brand.
 */
export const K_PATH = "M24 20H40V80H24Z M36 50 56 20H76L56 50 76 80H56Z";

type Glyph = "K" | "A" | "B" | "C" | "D";

/** Riffle through the four gates and land back on K. */
const SEQUENCE: Glyph[] = ["K", "A", "B", "C", "D", "K"];

function Glyphs() {
  return (
    <span className={s.glyphs}>
      {(["A", "B", "C", "D"] as const).map((g) => (
        <span key={g} className={s.glyph} data-glyph={g}>
          {g}
        </span>
      ))}
      <svg className={s.glyph} data-glyph="K" viewBox="0 0 100 100" focusable="false">
        <path d={K_PATH} />
      </svg>
    </span>
  );
}

function Half({ part, pos }: { part: string; pos: "top" | "bottom" }) {
  const flap = part.startsWith("flap");
  return (
    <span className={`${s.half} ${flap ? s.flap : ""}`} data-part={part} data-pos={pos} data-g="K">
      <Glyphs />
    </span>
  );
}

/**
 * The logo mark: a yellow split-flap tile, the same tile the gate signs and the
 * departure board are made of. On first sight, and again on hover or keyboard focus
 * of its link, it flips through gates A–D and lands on K. Decorative: the link
 * around it carries the name.
 */
export function LogoTile({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const tile = ref.current;
    if (!tile) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const part = (name: string) => tile.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
    const top = part("top");
    const bottom = part("bottom");
    const flapTop = part("flapTop");
    const flapBottom = part("flapBottom");
    const live = new Set<Animation>();
    let running = false;
    let alive = true;

    const run = (el: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      const a = el.animate(frames, { fill: "forwards", ...options });
      live.add(a);
      return a.finished.finally(() => live.delete(a));
    };

    const flip = async (from: Glyph, to: Glyph) => {
      top.dataset.g = to;
      bottom.dataset.g = from;
      flapTop.dataset.g = from;
      flapBottom.dataset.g = to;
      // Upper flap falls away from the viewer, darkening as it turns edge-on…
      flapTop.style.visibility = "visible";
      await run(
        flapTop,
        [
          { transform: "perspective(180px) rotateX(0deg)", filter: "brightness(1)" },
          { transform: "perspective(180px) rotateX(-90deg)", filter: "brightness(0.6)" },
        ],
        { duration: 95, easing: "cubic-bezier(0.55, 0, 1, 0.45)" },
      );
      flapTop.style.visibility = "hidden";
      // …and lands as the lower half of the next letter.
      flapBottom.style.visibility = "visible";
      await run(
        flapBottom,
        [
          { transform: "perspective(180px) rotateX(90deg)", filter: "brightness(1.3)" },
          { transform: "perspective(180px) rotateX(0deg)", filter: "brightness(1)" },
        ],
        { duration: 130, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
      bottom.dataset.g = to;
      flapBottom.style.visibility = "hidden";
    };

    const riffle = async () => {
      if (running || !alive) return;
      running = true;
      try {
        for (let i = 0; i < SEQUENCE.length - 1 && alive; i++) {
          await flip(SEQUENCE[i], SEQUENCE[i + 1]);
        }
      } catch {
        // Cancelled on unmount.
      } finally {
        running = false;
      }
    };

    // First riffle once the tile is on screen and the sign face has loaded.
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        document.fonts.ready.then(() => {
          timer = window.setTimeout(riffle, 450);
        });
      },
      { threshold: 0.6 },
    );
    io.observe(tile);

    const host = tile.closest<HTMLElement>("a, button") ?? tile;
    const onEnter = () => riffle();
    const onFocus = () => {
      if (host.matches(":focus-visible")) riffle();
    };
    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("focus", onFocus);

    return () => {
      alive = false;
      io.disconnect();
      clearTimeout(timer);
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("focus", onFocus);
      live.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <span className={`${s.rig} ${className ?? ""}`} aria-hidden="true">
      <span ref={ref} className={s.tile}>
        <span className={s.side} />
        <span className={s.base} />
        <span className={s.face}>
          <Half part="top" pos="top" />
          <Half part="bottom" pos="bottom" />
          <Half part="flapTop" pos="top" />
          <Half part="flapBottom" pos="bottom" />
          <span className={s.seam} />
        </span>
      </span>
    </span>
  );
}
