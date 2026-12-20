import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { Reveal } from "@/components/reveal";

interface HeroPanelProps {
  subtitle: string;
  ctaHref: string;
  ctaLabel: string;
  ctaImageSrc: string;
  children: ReactNode;
}

export function HeroPanel({
  subtitle,
  ctaHref,
  ctaLabel,
  ctaImageSrc,
  children,
}: HeroPanelProps) {
  return (
    <section className="hero-panel" aria-labelledby="hero-title">
      <Reveal className="hero-content" parallax={16} variant="left">
        <p className="hero-eyebrow reveal reveal-left">
          § 01 · AI Seeks Cure for Cancer
        </p>
        <h1 id="hero-title" className="hero-title">
          <span className="reveal reveal-left">Anyone who</span>
          <span className="hero-title-accent reveal reveal-left">
            Demonstrates Persistence
          </span>
          <span className="reveal reveal-left">is Capable of Magic.</span>
        </h1>
        <figure className="reveal reveal-left mx-auto mt-5 max-w-2xl text-center">
          <blockquote className="text-base italic text-base-content/80">
            &quot;Sufficiently advanced technology is indistinguishable.&quot;
          </blockquote>
          <figcaption className="mt-2 text-sm text-base-content/65">
            Arthur C. Clarke, <cite>Profiles of the Future</cite> (1973).
          </figcaption>
        </figure>
      </Reveal>

      {children}

      <p className="hero-subtitle reveal reveal-left">{subtitle}</p>

      <div className="toc-card-wrap reveal">
        <Link
          href={ctaHref}
          className="toc-card sheen-cta"
          aria-label={ctaLabel}
        >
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
    </section>
  );
}
