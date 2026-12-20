"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";

import { DemoVideo } from "@/components/demo-video";

import type {
  ShowcaseCategory,
  ShowcaseItem,
  ShowcaseStatus,
} from "@/lib/showcase";

interface ShowcaseCarouselProps {
  items: ShowcaseItem[];
  title?: string;
  titleAccent?: string;
  subtitle?: string;
  sectionId?: string;
  ctaHref?: string;
  ctaLabel?: string;
  carouselAriaLabel?: string;
}

const CATEGORY_LABEL: Record<ShowcaseCategory, string> = {
  policy: "Policy & Civic-Tech",
  plugins: "Developer",
  cli: "Terminal Utilities",
};

const STATUS_LABEL: Record<ShowcaseStatus, string> = {
  live: "Live",
  "in-progress": "In Progress",
  "case-study": "Case Study",
  "in-design": "In Design",
  archived: "Archived",
};

const STATUS_BADGE: Record<ShowcaseStatus, string> = {
  live: "badge-success",
  "in-progress": "badge-info",
  "case-study": "badge-secondary",
  "in-design": "badge-warning",
  archived: "badge-ghost",
};

function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

function SlideLink({
  href,
  label,
  className,
  children,
}: {
  href: string;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  if (isExternalHref(href)) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        aria-label={label}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={className} aria-label={label}>
      {children}
    </Link>
  );
}

export function ShowcaseCarousel({
  items,
  title = "Public Policy Development Accelerators",
  titleAccent = "(curing cancer)",
  subtitle = "Policy and government projects",
  sectionId = "landing-policy-title",
  ctaHref = "/policy",
  ctaLabel = "View all in Policy →",
  carouselAriaLabel = "Policy projects carousel",
}: ShowcaseCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const goTo = useCallback(
    (rawIndex: number) => {
      if (items.length === 0) return;
      const nextIndex = (rawIndex + items.length) % items.length;
      setActiveIndex(nextIndex);

      const container = carouselRef.current;
      if (container) {
        container.scrollTo({
          left: nextIndex * container.clientWidth,
          behavior: "smooth",
        });
      }
    },
    [items.length],
  );

  function handleScroll() {
    const container = carouselRef.current;
    if (!container || container.clientWidth === 0) return;
    const index = Math.round(container.scrollLeft / container.clientWidth);
    const clamped = Math.max(0, Math.min(index, items.length - 1));
    if (clamped !== activeIndex) {
      setActiveIndex(clamped);
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex + 1);
    }
  }

  if (items.length === 0) return null;

  return (
    <section
      className="mx-auto mt-12 w-full max-w-4xl border-t border-base-content/10 pt-10"
      aria-labelledby={sectionId}
    >
      <div className="reveal reveal-slow mb-5 flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 id={sectionId} className="text-3xl">
            {title}
          </h2>
          <p className="mt-1 text-sm text-base-content/70">
            Slide {activeIndex + 1} of {items.length} · {subtitle}
          </p>
          {titleAccent ? (
            <em className="mt-1 block text-xl font-normal text-base-content/75">
              {titleAccent}
            </em>
          ) : null}
        </div>
        <Link href={ctaHref} className="btn btn-sm btn-outline sheen-cta">
          {ctaLabel}
        </Link>
      </div>

      <div className="reveal reveal-slow" data-tilt>
        <div
          ref={carouselRef}
          data-tilt-surface
          className="carousel w-full rounded-box border border-base-content/15 bg-base-200/80"
          role="region"
          aria-roledescription="carousel"
          aria-label={carouselAriaLabel}
          tabIndex={0}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
        >
          {items.map((item, index) => {
            const frameHref = item.href ?? item.repoUrl;

            return (
              <div
                key={item.slug}
                id={`${sectionId}-slide-${item.slug}`}
                className="carousel-item relative w-full flex-col"
                role="group"
                aria-roledescription="slide"
                aria-label={`${item.title}, slide ${index + 1} of ${items.length}`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-base-content/10 bg-base-300/40 sm:aspect-video">
                  {frameHref ? (
                    <SlideLink
                      href={frameHref}
                      label={`Open ${item.title}`}
                      className="block h-full w-full"
                    >
                      {item.video && item.poster ? (
                        <DemoVideo
                          src={item.video}
                          poster={item.poster}
                          alt={`${item.title} preview`}
                          loading={index === 0 ? "eager" : "lazy"}
                        />
                      ) : (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.thumbnail}
                          alt={`${item.title} preview`}
                          loading={index === 0 ? "eager" : "lazy"}
                          className="h-full w-full object-cover object-top"
                        />
                      )}
                    </SlideLink>
                  ) : (
                    item.video && item.poster ? (
                      <DemoVideo
                        src={item.video}
                        poster={item.poster}
                        alt={`${item.title} preview`}
                        loading={index === 0 ? "eager" : "lazy"}
                      />
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={item.thumbnail}
                        alt={`${item.title} preview`}
                        loading={index === 0 ? "eager" : "lazy"}
                        className="h-full w-full object-cover object-top"
                      />
                    )
                  )}

                  <div className="pointer-events-none absolute left-3 right-3 top-1/2 flex -translate-y-1/2 transform justify-between sm:left-5 sm:right-5">
                    <button
                      type="button"
                      onClick={() => goTo(index - 1)}
                      className="btn btn-circle btn-sm sm:btn-md pointer-events-auto bg-base-100/85 hover:bg-base-100"
                      aria-label="Previous project"
                    >
                      ❮
                    </button>
                    <button
                      type="button"
                      onClick={() => goTo(index + 1)}
                      className="btn btn-circle btn-sm sm:btn-md pointer-events-auto bg-base-100/85 hover:bg-base-100"
                      aria-label="Next project"
                    >
                      ❯
                    </button>
                  </div>
                </div>

                <div className="card-body min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge badge-sm badge-outline">
                      {CATEGORY_LABEL[item.category]}
                    </span>
                    <span
                      className={`badge badge-sm ${STATUS_BADGE[item.status]}`}
                    >
                      {STATUS_LABEL[item.status]}
                    </span>
                    {item.warning ? (
                      <span className="badge badge-sm badge-warning">
                        {item.warning}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="card-title mt-1 text-2xl break-words">
                    {item.title}
                  </h3>
                  <p className="text-sm text-base-content/80 whitespace-pre-line">
                    {item.tagline}
                  </p>

                  <div className="card-actions mt-4 flex-wrap items-center justify-end gap-2">
                    {item.href ? (
                      isExternalHref(item.href) ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-primary"
                        >
                          Visit site ↗
                        </a>
                      ) : (
                        <Link
                          href={item.href}
                          className="btn btn-sm btn-primary"
                        >
                          Open
                        </Link>
                      )
                    ) : null}
                    {item.repoUrl ? (
                      <a
                        href={item.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`btn btn-sm ${item.href ? "btn-outline" : "btn-primary"}`}
                      >
                        GitHub ↗
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
