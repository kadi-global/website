"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { asset } from "@/lib/asset";
import { PauseIcon, PlayIcon } from "./Icons";
import s from "./LoopVideo.module.css";

type Props = {
  name: string;
  pauseLabel: string;
  playLabel: string;
  priority?: boolean;
  className?: string;
  controls?: "top-right" | "bottom-right" | "bottom-left";
  /** Overlay drawn above the video and below the pause control (e.g. a legibility wash). */
  children?: ReactNode;
};

/**
 * A slow, muted, looping illustration video. Plays only while on screen,
 * stays on its poster under prefers-reduced-motion, and always offers a pause.
 */
export function LoopVideo({ name, pauseLabel, playLabel, priority, className, controls = "bottom-right", children }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) userPaused.current = true;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused.current) {
          video.play().catch(() => setPlaying(false));
        } else if (!entry.isIntersecting) {
          video.pause();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      video.play().catch(() => setPlaying(false));
    } else {
      userPaused.current = true;
      video.pause();
    }
  };

  return (
    <div className={`${s.frame} ${className ?? ""}`}>
      <video
        ref={ref}
        className={s.video}
        muted
        loop
        playsInline
        preload={priority ? "auto" : "none"}
        poster={asset(`/media/${name}-poster.jpg`)}
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <source src={asset(`/media/${name}.mp4`)} type="video/mp4" />
      </video>
      {children}
      <button type="button" className={s.toggle} data-pos={controls} onClick={toggle} aria-pressed={!playing}>
        {playing ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
        <span className="sr-only">{playing ? pauseLabel : playLabel}</span>
      </button>
    </div>
  );
}
