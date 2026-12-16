import Image from "next/image";
import { asset } from "@/lib/asset";
import type { ReactNode } from "react";
import s from "./PageIntro.module.css";

type Props = {
  title: string;
  lede: string;
  image?: { src: string; alt: string };
  children?: ReactNode;
};

/** Inner-page opening: headline and one sentence, with an illustration bleeding to the edge. */
export function PageIntro({ title, lede, image, children }: Props) {
  return (
    <section className={s.intro} data-has-image={Boolean(image)} aria-labelledby="page-title">
      <div className={`wrap ${s.inner}`}>
        <div className={s.copy}>
          <h1 id="page-title" className={s.title}>
            {title}
          </h1>
          <p className="t-lede">{lede}</p>
          {children}
        </div>
      </div>
      {image && (
        <div className={s.media}>
          <Image src={asset(image.src)} alt={image.alt} fill priority sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
      )}
    </section>
  );
}
