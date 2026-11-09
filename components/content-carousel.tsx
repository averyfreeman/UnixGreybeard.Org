"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useId, useRef, useState } from "react";

import { Reveal } from "@/components/reveal";

interface CarouselItem {
  slug: string;
  title: string;
  description?: string;
  image?: string;
  date?: string;
  tags?: string[];
  type: "article" | "project";
  url: string;
}

interface ContentCarouselProps {
  items: CarouselItem[];
  title: string;
  ariaLabel?: string;
}

export function ContentCarousel({
  items,
  title,
  ariaLabel = "Content carousel",
}: ContentCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const headingId = useId();
  const carouselRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);

  const goTo = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(index, items.length - 1));
      const carousel = carouselRef.current;
      const item = itemRefs.current[next];

      setCurrentIndex(next);
      if (carousel && item) {
        const left =
          item.offsetLeft - (carousel.clientWidth - item.clientWidth) / 2;
        carousel.scrollTo({ left, behavior: "smooth" });
      }
      dialogRef.current?.close();
    },
    [items.length],
  );

  function handleScroll() {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const center = carousel.scrollLeft + carousel.clientWidth / 2;
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    itemRefs.current.forEach((item, index) => {
      if (!item) return;
      const itemCenter = item.offsetLeft + item.clientWidth / 2;
      const distance = Math.abs(center - itemCenter);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    setCurrentIndex(nearestIndex);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(currentIndex - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(currentIndex + 1);
    }
  }

  if (items.length === 0) return null;

  return (
    <section className="mobile-carousel my-8" aria-labelledby={headingId}>
      <Reveal>
        <h2 id={headingId} className="mb-4 text-2xl">
          {title}
        </h2>

        <div
          ref={carouselRef}
          className="carousel carousel-center content-carousel"
          role="region"
          aria-label={ariaLabel}
          aria-roledescription="carousel"
          onKeyDown={handleKeyDown}
          onScroll={handleScroll}
          tabIndex={0}
        >
          {items.map((item, index) => (
            <div
              key={item.slug}
              ref={(element) => {
                itemRefs.current[index] = element;
              }}
              className="carousel-item"
              role="group"
              aria-roledescription="slide"
              aria-label={
                item.title + ", slide " + (index + 1) + " of " + items.length
              }
            >
              <article className="card project-card h-full w-full">
                {item.image ? (
                  <figure className="relative aspect-video overflow-hidden">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, 80vw"
                      className="object-cover"
                    />
                  </figure>
                ) : null}
                <div className="card-body">
                  <div className="flex items-center gap-2">
                    <span className="badge badge-sm">
                      {item.type === "article" ? "Article" : "Project"}
                    </span>
                    {item.date ? (
                      <time className="font-mono text-xs text-base-content/60">
                        {item.date}
                      </time>
                    ) : null}
                  </div>
                  <h3 className="card-title">{item.title}</h3>
                  {item.description ? (
                    <p className="line-clamp-3 text-base-content/75">
                      {item.description}
                    </p>
                  ) : null}
                  {item.tags?.length ? (
                    <div className="flex flex-wrap gap-1">
                      {item.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="badge badge-sm badge-outline"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <div className="card-actions mt-auto justify-end pt-3">
                    <Link href={item.url} className="btn btn-sm">
                      {item.type === "article" ? "Read" : "View"}
                    </Link>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => goTo(currentIndex - 1)}
            disabled={currentIndex === 0}
            aria-label="Previous slide"
          >
            ← Previous
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => dialogRef.current?.showModal()}
            aria-label="Open slide index"
          >
            {currentIndex + 1} / {items.length}
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => goTo(currentIndex + 1)}
            disabled={currentIndex === items.length - 1}
            aria-label="Next slide"
          >
            Next →
          </button>
        </div>

        <dialog ref={dialogRef} className="modal">
          <div className="modal-box">
            <form method="dialog">
              <button
                type="submit"
                className="btn btn-sm btn-circle btn-ghost absolute top-3 right-3"
                aria-label="Close slide index"
              >
                ✕
              </button>
            </form>
            <h3 className="mb-4 text-2xl">Jump to an item</h3>
            <ol className="menu max-h-[60vh] flex-nowrap overflow-y-auto">
              {items.map((item, index) => (
                <li key={item.slug}>
                  <button
                    type="button"
                    className={index === currentIndex ? "menu-active" : ""}
                    onClick={() => goTo(index)}
                  >
                    <span className="font-mono text-xs opacity-60">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{item.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <form method="dialog" className="modal-backdrop">
            <button type="submit">Close</button>
          </form>
        </dialog>
      </Reveal>
    </section>
  );
}
