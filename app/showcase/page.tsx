import type { Metadata } from "next";
import Link from "next/link";

import { SHOWCASE_ITEMS, type ShowcaseStatus } from "@/lib/showcase";

export const metadata: Metadata = {
  title: "Showcase | Avery Freeman",
  description:
    "Portfolio showcase spanning local workspace projects and external engineering systems.",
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
        <h1 id="showcase-title" className="mb-4 text-balance">
          Showcase
        </h1>
        <p className="text-base-content/70 mb-8">
          Engineering projects across the active workspace and external
          repositories.
        </p>

        <div className="recent-articles-grid">
          {SHOWCASE_ITEMS.map((item) => (
            <article
              key={item.slug}
              className="card project-card h-full min-w-0 overflow-hidden"
            >
              <figure className="relative aspect-video overflow-hidden border-b border-base-content/10 bg-base-300/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnail}
                  alt={`${item.title} preview`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top"
                />
              </figure>
              <div className="card-body min-w-0">
                <div className="project-card-meta">
                  <span
                    className={`badge badge-xs ${STATUS_BADGE[item.status]}`}
                  >
                    {STATUS_LABEL[item.status]}
                  </span>
                  <span className="font-mono text-[0.68rem] opacity-75">
                    {item.location === "external" ? "External" : "Workspace"}
                  </span>
                </div>

                <h2 className="card-title text-xl break-words">{item.title}</h2>
                <p className="font-mono text-xs text-base-content/60 break-all">
                  {item.pathLabel}
                </p>
                <p className="mt-1 text-sm text-base-content/80">
                  {item.tagline}
                </p>

                <div className="mt-2 flex flex-wrap gap-1">
                  {item.stack.map((tech) => (
                    <span key={tech} className="badge badge-xs badge-outline">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="card-actions mt-auto justify-end gap-2 pt-4">
                  {item.href ? (
                    <Link href={item.href} className="btn btn-sm btn-primary">
                      Open
                    </Link>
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
    </div>
  );
}
