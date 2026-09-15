"use client";

import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

/** Describes the `ProjectDetailsCarouselItem` data contract. */
export interface ProjectDetailsCarouselItem {
  slug: string;
  title: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  topics: string[];
  url: string;
  readmeBaseUrl: string;
  content: string;
}

interface ProjectDetailsCarouselProps {
  items: ProjectDetailsCarouselItem[];
  initialSlug: string;
}

function resolveReadmeUrl(url: string, baseUrl: string) {
  if (!baseUrl || /^(?:[a-z][a-z\d+.-]*:|\/|#)/i.test(url)) return url;

  try {
    return new URL(url, baseUrl).toString();
  } catch {
    return url;
  }
}

/** Handles the `ProjectDetailsCarousel` operation. */
export function ProjectDetailsCarousel({
  items,
  initialSlug,
}: ProjectDetailsCarouselProps) {
  const initialIndex = Math.max(
    0,
    items.findIndex((item) => item.slug === initialSlug),
  );
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const headingId = useId();
  const carouselRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);

  const goTo = useCallback(
    (index: number, behavior: ScrollBehavior = "smooth") => {
      const next = Math.max(0, Math.min(index, items.length - 1));
      const carousel = carouselRef.current;
      const item = itemRefs.current[next];

      setCurrentIndex(next);
      if (carousel && item) {
        carousel.scrollTo({ left: item.offsetLeft, behavior });
      }
      dialogRef.current?.close();
    },
    [items.length],
  );

  useLayoutEffect(() => {
    const carousel = carouselRef.current;
    const item = itemRefs.current[initialIndex];
    if (carousel && item) {
      carousel.scrollTo({ left: item.offsetLeft, behavior: "auto" });
    }
  }, [initialIndex]);

  useEffect(() => {
    let cancelled = false;

    function alignAfterFonts() {
      if (cancelled) return;
      const carousel = carouselRef.current;
      const item = itemRefs.current[initialIndex];
      if (carousel && item) {
        carousel.scrollTo({ left: item.offsetLeft, behavior: "auto" });
      }
    }

    void document.fonts.ready.then(() => {
      requestAnimationFrame(alignAfterFonts);
    });

    return () => {
      cancelled = true;
    };
  }, [initialIndex]);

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
    <section
      className="project-details-carousel"
      aria-labelledby={headingId}
    >
      <h1 id={headingId} className="sr-only">
        Project README carousel
      </h1>

      <div
        ref={carouselRef}
        className="carousel content-carousel expanded-content-carousel"
        role="region"
        aria-label="Expanded project README carousel"
        aria-roledescription="carousel"
        onKeyDown={handleKeyDown}
        onScroll={handleScroll}
        tabIndex={0}
      >
        {items.map((item, index) => (
          <article
            key={item.slug}
            ref={(element) => {
              itemRefs.current[index] = element;
            }}
            className="project-detail-slide content-panel"
            role="group"
            aria-roledescription="slide"
            aria-label={`${item.title}, slide ${index + 1} of ${items.length}`}
          >
            <header className="article-header border-b border-base-content/10 pb-6">
              <div className="project-card-meta">
                <span className="badge badge-outline">
                  {item.language || "Repository"}
                </span>
                <span>
                  ★ {item.stars} · Forks {item.forks}
                </span>
              </div>
              <h2 className="mt-4 text-balance">{item.title}</h2>
              <p className="mt-4 max-w-2xl text-lg text-base-content/75">
                {item.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {item.topics.map((topic) => (
                  <span key={topic} className="badge badge-sm badge-ghost">
                    {topic}
                  </span>
                ))}
              </div>
            </header>

            <div className="prose project-readme-content mt-8">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                urlTransform={(url) => resolveReadmeUrl(url, item.readmeBaseUrl)}
              >
                {item.content}
              </ReactMarkdown>
            </div>

            <a
              href={item.url}
              className="btn mt-8"
              target="_blank"
              rel="noopener noreferrer"
            >
              View repository on GitHub ↗
            </a>

            <p className="mt-4 text-sm text-base-content/60">
              This view is sourced from the first 50 lines of the repository
              README. Add or edit the MDX profile to curate the excerpt.
            </p>
          </article>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => goTo(currentIndex - 1)}
          disabled={currentIndex === 0}
          aria-label="Previous project"
        >
          ← Previous
        </button>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => dialogRef.current?.showModal()}
          aria-label="Open project index"
        >
          {currentIndex + 1} / {items.length}
        </button>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => goTo(currentIndex + 1)}
          disabled={currentIndex === items.length - 1}
          aria-label="Next project"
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
              aria-label="Close project index"
            >
              ✕
            </button>
          </form>
          <h2 className="mb-4 text-2xl">Jump to a project</h2>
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

      <Link href="/projects" className="btn btn-ghost mt-6">
        Back to project index
      </Link>
    </section>
  );
}
