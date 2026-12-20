import Link from "next/link";

import { DemoVideo } from "@/components/demo-video";
import type { ShowcaseItem, ShowcaseStatus } from "@/lib/showcase";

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

function CardLink({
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

export function ProjectShowcaseGrid({
  items,
  linkMode,
}: {
  items: ShowcaseItem[];
  linkMode: "site" | "repo";
}) {
  return (
    <div className="recent-articles-grid">
      {items.map((item) => {
        const frameHref =
          linkMode === "repo"
            ? (item.repoUrl ?? item.href)
            : (item.href ?? item.repoUrl);

        return (
          <article
            key={item.slug}
            className="card project-card reveal h-full min-w-0 overflow-hidden"
          >
            <figure className="relative aspect-video overflow-hidden border-b border-base-content/10 bg-base-300/40">
              {frameHref ? (
                <CardLink
                  href={frameHref}
                  label={`Open ${item.title}`}
                  className="block h-full w-full"
                >
                  {item.video && item.poster ? (
                    <DemoVideo
                      src={item.video}
                      poster={item.poster}
                      alt={`${item.title} preview`}
                    />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.thumbnail}
                      alt={`${item.title} preview`}
                      loading="lazy"
                      className="h-full w-full object-cover object-top"
                    />
                  )}
                </CardLink>
              ) : (
                item.video && item.poster ? (
                  <DemoVideo
                    src={item.video}
                    poster={item.poster}
                    alt={`${item.title} preview`}
                  />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.thumbnail}
                    alt={`${item.title} preview`}
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                )
              )}
            </figure>
            <div className="card-body min-w-0">
              <div className="project-card-meta">
                <span className={`badge badge-xs ${STATUS_BADGE[item.status]}`}>
                  {STATUS_LABEL[item.status]}
                </span>
                {item.warning ? (
                  <span className="badge badge-xs badge-warning">
                    {item.warning}
                  </span>
                ) : null}
                <span className="font-mono text-[0.68rem] opacity-75">
                  {item.location === "external" ? "External" : "Workspace"}
                </span>
              </div>

              <h3 className="card-title text-xl break-words">{item.title}</h3>
              <p className="font-mono text-xs text-base-content/60 break-all">
                {item.pathLabel}
              </p>
              <p className="mt-1 text-sm text-base-content/80 whitespace-pre-line">
                {item.tagline}
              </p>

              <div className="card-actions mt-auto justify-end gap-2 pt-4">
                {linkMode === "site" && item.href ? (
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
                    <Link href={item.href} className="btn btn-sm btn-primary">
                      Open
                    </Link>
                  )
                ) : null}
                {item.repoUrl ? (
                  <a
                    href={item.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`btn btn-sm ${linkMode === "site" ? "btn-outline" : "btn-primary"}`}
                  >
                    GitHub ↗
                  </a>
                ) : null}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
