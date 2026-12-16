"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Gate, IconName } from "@/content/categories";
import { ArrowIcon, CategoryIcon } from "./Icons";
import s from "./WayfindingSign.module.css";

const BASE_YAW = 9;

export type SignItem = { gate: Gate; name: string; href: string; icon: IconName };

/**
 * The hanging gate sign: a real 3D panel (CSS transforms with depth faces)
 * that swings from its ceiling rods toward the cursor and settles on a spring.
 */
export function WayfindingSign({ items, label }: { items: SignItem[]; label: string }) {
  const rigRef = useRef<HTMLDivElement>(null);
  const signRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const rig = rigRef.current;
    const sign = signRef.current;
    if (!rig || !sign) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const host = (rig.closest("[data-sign-host]") as HTMLElement | null) ?? document.body;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let raf = 0;
    let running = false;
    let last = performance.now();
    const start = last;

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      targetX = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
      targetY = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
    };
    const onLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // Under-damped spring: the panel overshoots slightly, like something hanging.
      const k = 26;
      const d = 6.5;
      vx += ((targetX - x) * k - vx * d) * dt;
      vy += ((targetY - y) * k - vy * d) * dt;
      x += vx * dt;
      y += vy * dt;
      const t = (now - start) / 1000;
      const sway = Math.sin(t * 0.9) * 0.45 + Math.sin(t * 0.37) * 0.25;
      // Base yaw turns the panel into the hall, as it hangs in the comp.
      sign.style.transform = `rotateY(${(BASE_YAW + x * 20).toFixed(3)}deg) rotateX(${(-y * 7 + 2).toFixed(3)}deg) rotateZ(${(sway - vx * 1.6).toFixed(3)}deg)`;
      sign.style.setProperty("--sheen", `${(50 - x * 120).toFixed(1)}%`);
      raf = requestAnimationFrame(tick);
    };

    const play = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : stop()));
    io.observe(rig);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      stop();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className={s.rig} ref={rigRef}>
      <nav className={s.sign} ref={signRef} aria-label={label}>
        <span className={s.rod} data-side="l" aria-hidden="true" />
        <span className={s.rod} data-side="r" aria-hidden="true" />
        <span className={s.depthBottom} aria-hidden="true" />
        <span className={s.depthLeft} aria-hidden="true" />
        <span className={s.depthRight} aria-hidden="true" />
        <div className={s.face}>
          <ul className={s.list}>
          {items.map((item) => (
            <li key={item.gate}>
              <Link href={item.href} className={s.row}>
                <span className={s.gate}>{item.gate}</span>
                <CategoryIcon name={item.icon} size={30} className={s.icon} />
                <span className={s.name}>{item.name}</span>
                <ArrowIcon size={28} className={s.arrow} />
              </Link>
            </li>
          ))}
          </ul>
        </div>
        <span className={s.sheen} aria-hidden="true" />
      </nav>
    </div>
  );
}
