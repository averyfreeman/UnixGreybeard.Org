import Image from "next/image";
import Link from "next/link";

import { Reveal } from "@/components/reveal";

interface HeroPanelProps {
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  ctaHref: string;
  ctaLabel: string;
  ctaImageSrc: string;
}

export function HeroPanel({
  subtitle,
  imageSrc,
  imageAlt,
  ctaHref,
  ctaLabel,
  ctaImageSrc,
}: HeroPanelProps) {
  return (
    <section className="hero-panel" aria-labelledby="hero-title">
      <Reveal className="hero-content" parallax={16}>
        <p className="hero-eyebrow">§ 01 · Persistence as a practice</p>
        <h1 id="hero-title" className="hero-title">
          <span>Anyone who</span>
          <span className="hero-title-accent">Demonstrates Persistence</span>
          <span>is Capable of Magic.</span>
        </h1>

        <figure className="hero-image-frame">
          <Image
            src={imageSrc}
            alt={imageAlt}
            width={1200}
            height={900}
            preload
            sizes="(max-width: 1024px) 100vw, 760px"
          />
        </figure>

        <p className="hero-subtitle">{subtitle}</p>

        <div className="toc-card-wrap">
          <Link href={ctaHref} className="toc-card" aria-label={ctaLabel}>
            <Image
              src={ctaImageSrc}
              alt=""
              width={64}
              height={64}
              loading="lazy"
              sizes="(max-width: 768px) 80vw, 64px"
            />
            <span className="toc-card-label">{ctaLabel}</span>
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
