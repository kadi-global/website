import { LogoTile } from "./LogoTile";
import s from "./Wordmark.module.css";

/** Logo lockup: the K split-flap tile, the name, and the descriptor line. */
export function Wordmark({ descriptor, tone = "ink" }: { descriptor?: string[]; tone?: "ink" | "light" }) {
  return (
    <span className={s.mark} data-tone={tone}>
      <LogoTile className={s.tile} />
      <span className={s.text}>
        <span className={s.word}>
          <span className={s.strong}>KADI</span> <span className={s.light}>GLOBAL</span>
        </span>
        {descriptor && (
          <span className={s.descriptor}>
            {descriptor.map((d, i) => (
              <span key={d}>
                {i > 0 && (
                  <span className={s.dot} aria-hidden="true">
                    ·
                  </span>
                )}
                {d}
              </span>
            ))}
          </span>
        )}
      </span>
    </span>
  );
}
