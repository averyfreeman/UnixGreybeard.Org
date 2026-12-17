import type { Metadata } from "next";
import Link from "next/link";

import {
  SHOWCASE_CATEGORIES,
  SHOWCASE_ITEMS,
  type ShowcaseStatus,
} from "@/lib/showcase";

export const metadata: Metadata = {
  title: "Showcase | Avery Freeman",
  description:
    "Portfolio showcase spanning policy & civic-tech projects, engineering systems, and publishing platforms.",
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

export default function ShowcasePage() {
  return (
    <div className="content-panel">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>Showcase</li>
        </ul>
      </nav>

      <section aria-labelledby="showcase-title">
        <h1 id="showcase-title" className="reveal mb-4 text-balance">
          Showcase
        </h1>
        <p className="reveal text-base-content/70 mb-8">
          Engineering and policy projects across the active workspace and
          external repositories, organized by domain.
        </p>

        <div className="space-y-12">
          {SHOWCASE_CATEGORIES.map((category) => {
            const items = SHOWCASE_ITEMS.filter(
              (item) => item.category === category.id,
            );
            if (items.length === 0) return null;

            return (
              <section
                key={category.id}
                aria-labelledby={`category-${category.id}`}
                className="space-y-4"
              >
                <div className="reveal border-b border-base-content/10 pb-2">
                  <h2 id={`category-${category.id}`} className="text-2xl">
                    {category.title}
                  </h2>
                  <p className="mt-1 text-sm text-base-content/70">
                    {category.description}
                  </p>
                </div>

                <div className="recent-articles-grid">
                  {items.map((item) => (
                    <article
                      key={item.slug}
                      className="card project-card reveal h-full min-w-0 overflow-hidden"
                    >
                      <figure className="relative aspect-video overflow-hidden border-b border-base-content/10 bg-base-300/40">
                        {item.href ? (
                          isExternalHref(item.href) ? (
                            <a
                              href={item.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block h-full w-full"
                              aria-label={`Open ${item.title}`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.thumbnail}
                                alt={`${item.title} preview`}
                                loading="lazy"
                                className="h-full w-full object-cover object-top"
                              />
                            </a>
                          ) : (
                            <Link
                              href={item.href}
                              className="block h-full w-full"
                              aria-label={`Open ${item.title}`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.thumbnail}
                                alt={`${item.title} preview`}
                                loading="lazy"
                                className="h-full w-full object-cover object-top"
                              />
                            </Link>
                          )
                        ) : (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={item.thumbnail}
                            alt={`${item.title} preview`}
                            loading="lazy"
                            className="h-full w-full object-cover object-top"
                          />
                        )}
                      </figure>
                      <div className="card-body min-w-0">
                        <div className="project-card-meta">
                          <span
                            className={`badge badge-xs ${STATUS_BADGE[item.status]}`}
                          >
                            {STATUS_LABEL[item.status]}
                          </span>
                          <span className="font-mono text-[0.68rem] opacity-75">
                            {item.location === "external"
                              ? "External"
                              : "Workspace"}
                          </span>
                        </div>

                        <h3 className="card-title text-xl break-words">
                          {item.title}
                        </h3>
                        <p className="font-mono text-xs text-base-content/60 break-all">
                          {item.pathLabel}
                        </p>
                        <p className="mt-1 text-sm text-base-content/80">
                          {item.tagline}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-1">
                          {item.stack.map((tech) => (
                            <span
                              key={tech}
                              className="badge badge-xs badge-outline"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="card-actions mt-auto justify-end gap-2 pt-4">
                          {item.href ? (
                            isExternalHref(item.href) ? (
                              <a
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-sm btn-primary"
                              >
                                Open ↗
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
                              className="btn btn-sm btn-outline"
                            >
                              GitHub ↗
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </section>
    </div>
  );
}
